import express from "express";
import { rateLimit } from "express-rate-limit";
import { registerUser, loginUser, adminLogin, googleAuth, getProfile } from "../controllers/userController.js";
import authMiddleware from "../middleware/auth.js";

const userRouter = express.Router();

// Slow down password guessing
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    message: { success: false, message: "Too many attempts, try again after 15 minutes" }
});

userRouter.post("/register", authLimiter, registerUser);
userRouter.post("/login", authLimiter, loginUser);
userRouter.post("/admin-login", authLimiter, adminLogin);
userRouter.post("/google-login", authLimiter, googleAuth);
userRouter.get("/me", authMiddleware, getProfile);

export default userRouter;
