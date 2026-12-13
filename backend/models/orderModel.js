import mongoose from "mongoose";

export const ORDER_STATUSES = [
    "Pending Payment",
    "Order Placed",
    "Preparing",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
];

const orderSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true, index: true },
        items: [
            {
                foodId: { type: String, required: true },
                name: String,
                price: Number,
                image: String,
                isVeg: Boolean,
                quantity: { type: Number, required: true, min: 1 }
            }
        ],
        address: { type: Object, required: true },

        subtotal: { type: Number, required: true },
        deliveryFee: { type: Number, default: 0 },
        tax: { type: Number, default: 0 },
        amount: { type: Number, required: true }, // grand total

        paymentMethod: { type: String, enum: ["COD", "ONLINE"], required: true },
        payment: { type: Boolean, default: false }, // true once paid (COD: marked paid on delivery)
        razorpayOrderId: { type: String, default: "" },
        razorpayPaymentId: { type: String, default: "" },

        status: { type: String, enum: ORDER_STATUSES, default: "Pending Payment", index: true },
        statusHistory: [{ status: String, at: { type: Date, default: Date.now } }],

        deliveryBoyId: { type: mongoose.Schema.Types.ObjectId, ref: "delivery", default: null },
        deliveryStatus: {
            type: String,
            enum: ["Not Assigned", "Assigned", "Picked Up", "On the way", "Delivered"],
            default: "Not Assigned"
        }
    },
    { timestamps: true }
);

export default mongoose.models.order || mongoose.model("order", orderSchema);
