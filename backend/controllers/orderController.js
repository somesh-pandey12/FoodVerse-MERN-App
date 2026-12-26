import crypto from "crypto";
import Razorpay from "razorpay";
import orderModel, { ORDER_STATUSES } from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";
import { calculateBill } from "../config/pricing.js";
import { sendMail } from "../config/mail.js";
import { emitToAdmins, emitToUser } from "../utils/socket.js";

const razorpay =
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
        ? new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
        : null;

export const paymentMethods = (_req, res) => {
    res.set("Cache-Control", "no-store").json({ cod: true, online: Boolean(razorpay) });
};

const shortId = (order) => String(order._id).slice(-6).toUpperCase();

// ---------- helpers ----------
const validateAddress = (a = {}) => {
    const required = ["firstName", "lastName", "street", "city", "state", "zipCode", "phone"];
    for (const field of required) {
        if (!String(a[field] || "").trim()) return `${field} is required`;
    }
    if (!/^\d{10}$/.test(a.phone)) return "Enter a valid 10 digit mobile number";
    if (!/^\d{6}$/.test(a.zipCode)) return "Enter a valid 6 digit pincode";
    return null;
};

const finalizeOrder = async (order) => {
    order.status = "Order Placed";
    order.statusHistory.push({ status: "Order Placed" });
    await order.save();

    // A saved order must not look like a failed checkout if cart cleanup fails.
    try {
        await userModel.updateOne({ _id: order.userId }, { $set: { cartData: {}, savedAddress: order.address } });
    } catch (err) {
        console.error("Order saved but cart cleanup failed", order._id, err.name);
    }

    emitToAdmins("order:new", { orderId: order._id, amount: order.amount, shortId: shortId(order) });
    emitToUser(order.userId, "order:status", { orderId: order._id, status: order.status });

    sendMail({
        to: order.address.email,
        subject: `Order #${shortId(order)} confirmed 🍔`,
        html: `<h2>Thanks for ordering with FoodVerse!</h2>
               <p>Your order <b>#${shortId(order)}</b> of <b>₹${order.amount}</b> is confirmed.</p>
               <p>Payment: ${order.paymentMethod === "COD" ? "Cash on delivery" : "Paid online"}</p>`
    });
};

// ---------- customer ----------
export const placeOrder = async (req, res) => {
    try {
        const { address, paymentMethod } = req.body || {};
        if (!address || typeof address !== "object")
            return res.status(400).json({ success: false, message: "Add a delivery address" });

        const addressError = validateAddress(address);
        if (addressError) return res.status(400).json({ success: false, message: addressError });
        if (!["COD", "ONLINE"].includes(paymentMethod))
            return res.status(400).json({ success: false, message: "Select a payment method" });
        if (paymentMethod === "ONLINE" && !razorpay)
            return res.status(503).json({ success: false, message: "Online payment is not available right now, please choose Cash on Delivery" });

        // Price always comes from DB, never from the browser
        const user = await userModel.findById(req.userId).select("cartData");
        const cart = user?.cartData || {};
        const foods = await foodModel.find({ _id: { $in: Object.keys(cart) } });

        if (!foods.length) return res.status(400).json({ success: false, message: "Your cart is empty" });

        const soldOut = foods.find((f) => !f.inStock);
        if (soldOut) return res.status(409).json({ success: false, message: `${soldOut.name} is sold out, please remove it from cart` });

        const items = foods.map((f) => ({
            foodId: String(f._id),
            name: f.name,
            price: f.price,
            image: f.image,
            isVeg: f.isVeg,
            quantity: Number(cart[String(f._id)])
        }));
        if (items.length !== Object.keys(cart).length || items.some(i => !Number.isSafeInteger(i.quantity) || i.quantity < 1))
            return res.status(409).json({ success: false, message: "Your cart has changed. Refresh and review it before ordering." });
        const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
        const bill = calculateBill(subtotal);

        const order = new orderModel({
            userId: req.userId,
            items,
            address,
            subtotal: bill.subtotal,
            deliveryFee: bill.deliveryFee,
            tax: bill.tax,
            amount: bill.total,
            paymentMethod,
            status: "Pending Payment"
        });

        if (paymentMethod === "COD") {
            await finalizeOrder(order);
            return res.status(201).json({ success: true, orderId: order._id });
        }

        const rzpOrder = await razorpay.orders.create({
            amount: Math.round(bill.total * 100),
            currency: "INR",
            receipt: `fv_${order._id}`
        });
        order.razorpayOrderId = rzpOrder.id;
        await order.save();

        res.status(201).json({
            success: true,
            orderId: order._id,
            razorpay: { key: process.env.RAZORPAY_KEY_ID, orderId: rzpOrder.id, amount: rzpOrder.amount, currency: rzpOrder.currency }
        });
    } catch (error) {
        console.error("Place order error:", error.name, error.code, error.statusCode);
        if (error.statusCode && req.body?.paymentMethod === "ONLINE")
            return res.status(502).json({ success: false, message: "Online payment could not start. Try Cash on Delivery." });
        res.status(500).json({ success: false, message: "Could not place order, please try again" });
    }
};

export const verifyPayment = async (req, res) => {
    try {
        const { orderId, razorpay_payment_id, razorpay_signature } = req.body;
        const order = await orderModel.findOne({ _id: orderId, userId: req.userId });

        if (!order) return res.status(404).json({ success: false, message: "Order not found" });
        if (order.payment) return res.json({ success: true, orderId: order._id }); // already verified

        const expected = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${order.razorpayOrderId}|${razorpay_payment_id}`)
            .digest("hex");

        const valid =
            razorpay_signature &&
            expected.length === razorpay_signature.length &&
            crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature));

        if (!valid) return res.status(400).json({ success: false, message: "Payment verification failed" });

        order.payment = true;
        order.razorpayPaymentId = razorpay_payment_id;
        await finalizeOrder(order);

        res.json({ success: true, orderId: order._id });
    } catch (error) {
        console.error("Verify payment error:", error);
        res.status(500).json({ success: false, message: "Could not verify payment" });
    }
};

export const paymentFailed = async (req, res) => {
    await orderModel.updateOne(
        { _id: req.body.orderId, userId: req.userId, status: "Pending Payment" },
        { status: "Cancelled" }
    );
    res.json({ success: true });
};

export const myOrders = async (req, res) => {
    try {
        const orders = await orderModel
            .find({ userId: req.userId, status: { $ne: "Pending Payment" } })
            .sort({ createdAt: -1 });
        res.json({ success: true, data: orders });
    } catch (error) {
        res.status(500).json({ success: false, message: "Could not load orders" });
    }
};

export const getOrder = async (req, res) => {
    try {
        const order = await orderModel.findById(req.params.id).populate("deliveryBoyId", "name phone vehicleNumber");
        const user = await userModel.findById(req.userId).select("role");

        if (!order || (String(order.userId) !== req.userId && user?.role !== "admin"))
            return res.status(404).json({ success: false, message: "Order not found" });

        res.json({ success: true, data: order });
    } catch {
        res.status(404).json({ success: false, message: "Order not found" });
    }
};

export const cancelOrder = async (req, res) => {
    try {
        const order = await orderModel.findOne({ _id: req.body.orderId, userId: req.userId });
        if (!order) return res.status(404).json({ success: false, message: "Order not found" });

        if (order.status !== "Order Placed")
            return res.status(400).json({ success: false, message: "Order can't be cancelled once the kitchen has started preparing it" });

        order.status = "Cancelled";
        order.statusHistory.push({ status: "Cancelled" });

        let refunded = false;
        if (order.paymentMethod === "ONLINE" && order.payment && order.razorpayPaymentId && razorpay) {
            try {
                await razorpay.payments.refund(order.razorpayPaymentId, { amount: order.amount * 100 });
                refunded = true;
            } catch (err) {
                console.error("Refund failed:", err?.error?.description || err.message);
            }
        }
        await order.save();

        emitToAdmins("order:updated", { orderId: order._id, status: order.status });
        res.json({
            success: true,
            message: refunded ? "Order cancelled. Refund will reach you in 5-7 days." : "Order cancelled."
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Could not cancel order" });
    }
};

// ---------- admin ----------
export const listOrders = async (req, res) => {
    try {
        const { status, search = "", page = 1, limit = 20 } = req.query;
        const filter = { status: { $ne: "Pending Payment" } };

        if (status && ORDER_STATUSES.includes(status)) filter.status = status;
        if (search) {
            const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
            filter.$or = [{ "address.firstName": rx }, { "address.lastName": rx }, { "address.phone": rx }];
        }

        const skip = (Number(page) - 1) * Number(limit);
        const [data, total] = await Promise.all([
            orderModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).populate("deliveryBoyId", "name phone"),
            orderModel.countDocuments(filter)
        ]);

        res.json({ success: true, data, total, pages: Math.ceil(total / Number(limit)) });
    } catch (error) {
        console.error("List orders error:", error);
        res.status(500).json({ success: false, message: "Could not load orders" });
    }
};

export const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;
        const allowed = ORDER_STATUSES.filter((s) => s !== "Pending Payment");

        if (!allowed.includes(status)) return res.status(400).json({ success: false, message: "Invalid status" });

        const order = await orderModel.findById(orderId);
        if (!order) return res.status(404).json({ success: false, message: "Order not found" });
        if (["Delivered", "Cancelled"].includes(order.status))
            return res.status(400).json({ success: false, message: `Order already ${order.status.toLowerCase()}` });

        order.status = status;
        order.statusHistory.push({ status });
        if (status === "Delivered") {
            order.payment = true; // COD cash is collected on delivery
            order.deliveryStatus = "Delivered";
        }
        await order.save();

        emitToUser(order.userId, "order:status", { orderId: order._id, status });
        emitToAdmins("order:updated", { orderId: order._id, status });

        res.json({ success: true, message: "Status updated" });
    } catch (error) {
        console.error("Update status error:", error);
        res.status(500).json({ success: false, message: "Could not update status" });
    }
};

export const dashboardStats = async (req, res) => {
    try {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const sevenDaysAgo = new Date(startOfToday);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

        const real = { status: { $nin: ["Pending Payment"] } };
        const earned = { payment: true, status: { $ne: "Cancelled" } };

        const [totals, today, statusCounts, daily, topItems, customers] = await Promise.all([
            orderModel.aggregate([
                { $match: real },
                { $group: { _id: null, orders: { $sum: 1 } } }
            ]),
            orderModel.aggregate([
                { $match: { ...real, createdAt: { $gte: startOfToday } } },
                { $group: { _id: null, orders: { $sum: 1 } } }
            ]),
            orderModel.aggregate([{ $match: real }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
            orderModel.aggregate([
                { $match: { ...real, createdAt: { $gte: sevenDaysAgo } } },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                        orders: { $sum: 1 },
                        revenue: { $sum: { $cond: [{ $and: [{ $eq: ["$payment", true] }, { $ne: ["$status", "Cancelled"] }] }, "$amount", 0] } }
                    }
                }
            ]),
            orderModel.aggregate([
                { $match: { ...real, status: { $ne: "Cancelled" } } },
                { $unwind: "$items" },
                { $group: { _id: "$items.name", qty: { $sum: "$items.quantity" } } },
                { $sort: { qty: -1 } },
                { $limit: 5 }
            ]),
            userModel.countDocuments({ role: "user" })
        ]);

        const revenueAgg = await orderModel.aggregate([{ $match: earned }, { $group: { _id: null, revenue: { $sum: "$amount" } } }]);
        const todayRevenueAgg = await orderModel.aggregate([
            { $match: { ...earned, createdAt: { $gte: startOfToday } } },
            { $group: { _id: null, revenue: { $sum: "$amount" } } }
        ]);

        // fill missing days with zeros so the chart always shows 7 bars
        const dailyMap = Object.fromEntries(daily.map((d) => [d._id, d]));
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(sevenDaysAgo);
            d.setDate(d.getDate() + i);
            const key = d.toLocaleDateString("en-CA"); // YYYY-MM-DD in server's local time
            return { date: key, orders: dailyMap[key]?.orders || 0, revenue: dailyMap[key]?.revenue || 0 };
        });

        res.json({
            success: true,
            data: {
                totalOrders: totals[0]?.orders || 0,
                totalRevenue: revenueAgg[0]?.revenue || 0,
                todayOrders: today[0]?.orders || 0,
                todayRevenue: todayRevenueAgg[0]?.revenue || 0,
                customers,
                statusCounts: Object.fromEntries(statusCounts.map((s) => [s._id, s.count])),
                last7Days,
                topItems: topItems.map((t) => ({ name: t._id, qty: t.qty }))
            }
        });
    } catch (error) {
        console.error("Stats error:", error);
        res.status(500).json({ success: false, message: "Could not load dashboard" });
    }
};
