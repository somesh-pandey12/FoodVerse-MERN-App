import express from "express";
import authMiddleware from "../middleware/auth.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import {
    paymentMethods, placeOrder, verifyPayment, paymentFailed, myOrders, getOrder, cancelOrder,
    listOrders, updateStatus, dashboardStats
} from "../controllers/orderController.js";

const orderRouter = express.Router();

orderRouter.use(authMiddleware);

// customer
orderRouter.get("/payment-methods", paymentMethods);
orderRouter.post("/place", placeOrder);
orderRouter.post("/verify", verifyPayment);
orderRouter.post("/payment-failed", paymentFailed);
orderRouter.post("/cancel", cancelOrder);
orderRouter.get("/my", myOrders);

// admin (keep these above "/:id")
orderRouter.get("/list", adminMiddleware, listOrders);
orderRouter.get("/stats", adminMiddleware, dashboardStats);
orderRouter.post("/status", adminMiddleware, updateStatus);

orderRouter.get("/:id", getOrder);

export default orderRouter;
