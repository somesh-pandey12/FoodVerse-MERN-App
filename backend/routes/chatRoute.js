import express from "express";
import { rateLimit } from "express-rate-limit";
import { chatWithArohi } from "../controllers/chatController.js";
import { optionalAuth } from "../middleware/auth.js";

const chatRouter = express.Router();

const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 15,
    message: { success: false, reply: "You're sending messages too fast. Please wait a moment 🙏" }
});

chatRouter.post("/message", chatLimiter, optionalAuth, chatWithArohi);

export default chatRouter;
