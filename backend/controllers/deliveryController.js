import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import validator from "validator";
import deliveryModel from "../models/deliveryModel.js";
import orderModel from "../models/orderModel.js";
import { emitToAdmins, emitToUser } from "../utils/socket.js";

const createToken = (id) => jwt.sign({ id, type: "delivery" }, process.env.JWT_SECRET, { expiresIn: "30d" });

export const registerDelivery = async (req, res) => {
    try {
        const { name, email, password, phone, vehicleNumber } = req.body;

        if (!validator.isEmail(email || "")) return res.status(400).json({ success: false, message: "Enter a valid email" });
        if (!password || password.length < 8) return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
        if (await deliveryModel.findOne({ email })) return res.status(409).json({ success: false, message: "Partner already exists" });

        await deliveryModel.create({ name, email, phone, vehicleNumber, password: await bcrypt.hash(password, 10) });
        res.status(201).json({ success: true, message: "Registered! Wait for admin approval." });
    } catch (error) {
        res.status(500).json({ success: false, message: "Registration failed" });
    }
};

export const loginDelivery = async (req, res) => {
    try {
        const { email, password } = req.body;
        const partner = await deliveryModel.findOne({ email });

        if (!partner || !(await bcrypt.compare(password || "", partner.password)))
            return res.status(401).json({ success: false, message: "Invalid credentials" });
        if (!partner.isApproved)
            return res.status(403).json({ success: false, message: "Account not approved by admin yet" });

        res.json({ success: true, token: createToken(partner._id), name: partner.name });
    } catch (error) {
        res.status(500).json({ success: false, message: "Login failed" });
    }
};

export const getAvailableOrders = async (req, res) => {
    const orders = await orderModel
        .find({ deliveryStatus: "Not Assigned", status: { $in: ["Order Placed", "Preparing"] } })
        .sort({ createdAt: 1 });
    res.json({ success: true, data: orders });
};

export const acceptOrder = async (req, res) => {
    try {
        const { orderId, deliveryId } = req.body;

        // atomic: only one partner can win the order
        const order = await orderModel.findOneAndUpdate(
            { _id: orderId, deliveryBoyId: null },
            { deliveryBoyId: deliveryId, deliveryStatus: "Assigned" },
            { new: true }
        );
        if (!order) return res.status(409).json({ success: false, message: "Order already assigned or not found" });

        await deliveryModel.updateOne({ _id: deliveryId }, { status: "busy" });
        emitToAdmins("order:updated", { orderId: order._id, status: order.status });
        res.json({ success: true, message: "Order accepted" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Could not accept order" });
    }
};

export const getMyOrders = async (req, res) => {
    const orders = await orderModel.find({ deliveryBoyId: req.body.deliveryId }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
};

export const updateDeliveryStatus = async (req, res) => {
    try {
        const { orderId, deliveryStatus, deliveryId } = req.body;
        const order = await orderModel.findOne({ _id: orderId, deliveryBoyId: deliveryId });
        if (!order) return res.status(404).json({ success: false, message: "Order not found" });

        order.deliveryStatus = deliveryStatus;

        if (["Picked Up", "On the way"].includes(deliveryStatus) && order.status !== "Out for Delivery") {
            order.status = "Out for Delivery";
            order.statusHistory.push({ status: "Out for Delivery" });
        }
        if (deliveryStatus === "Delivered") {
            order.status = "Delivered";
            order.payment = true;
            order.statusHistory.push({ status: "Delivered" });
            await deliveryModel.updateOne({ _id: deliveryId }, { status: "available", $inc: { totalDeliveries: 1 } });
        }
        await order.save();

        emitToUser(order.userId, "order:status", { orderId: order._id, status: order.status });
        emitToAdmins("order:updated", { orderId: order._id, status: order.status });
        res.json({ success: true, message: "Status updated" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Could not update status" });
    }
};

export const updateLocation = async (req, res) => {
    const { deliveryId, lat, lng } = req.body;
    await deliveryModel.updateOne({ _id: deliveryId }, { currentLocation: { lat, lng } });
    res.json({ success: true });
};

// ---- admin only ----
export const getAllDelivery = async (req, res) => {
    const data = await deliveryModel.find({}).select("-password").sort({ createdAt: -1 });
    res.json({ success: true, data });
};

export const approveDelivery = async (req, res) => {
    await deliveryModel.updateOne({ _id: req.body.id }, { isApproved: true });
    res.json({ success: true, message: "Delivery partner approved" });
};
