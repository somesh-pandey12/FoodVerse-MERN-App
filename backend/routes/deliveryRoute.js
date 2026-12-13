import express from "express";
import {
    registerDelivery, loginDelivery, getAvailableOrders, acceptOrder, getMyOrders,
    updateDeliveryStatus, updateLocation, getAllDelivery, approveDelivery
} from "../controllers/deliveryController.js";
import deliveryAuth from "../middleware/deliveryAuth.js";
import authMiddleware from "../middleware/auth.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const deliveryRouter = express.Router();

// delivery partner app
deliveryRouter.post("/register", registerDelivery);
deliveryRouter.post("/login", loginDelivery);
deliveryRouter.get("/available-orders", deliveryAuth, getAvailableOrders);
deliveryRouter.post("/accept-order", deliveryAuth, acceptOrder);
deliveryRouter.post("/my-orders", deliveryAuth, getMyOrders);
deliveryRouter.post("/update-status", deliveryAuth, updateDeliveryStatus);
deliveryRouter.post("/update-location", deliveryAuth, updateLocation);

// admin panel
deliveryRouter.get("/all", authMiddleware, adminMiddleware, getAllDelivery);
deliveryRouter.post("/approve", authMiddleware, adminMiddleware, approveDelivery);

export default deliveryRouter;
