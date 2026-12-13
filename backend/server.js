import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import { createServer } from "http";
import { fileURLToPath } from "url";

import { connectDB } from "./config/db.js";
import { initSocket } from "./utils/socket.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import chatRouter from "./routes/chatRoute.js";
import deliveryRouter from "./routes/deliveryRoute.js";

if (!process.env.JWT_SECRET) {
    console.error("❌ JWT_SECRET missing in .env file");
    process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 8000;

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173,http://localhost:5174")
    .split(",")
    .map((o) => o.trim());

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } })); // images are loaded from another origin
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

app.use("/images", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => res.json({ status: "FoodVerse API running 🍔" }));
app.use("/api/user", userRouter);
app.use("/api/food", foodRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);
app.use("/api/chat", chatRouter);
app.use("/api/delivery", deliveryRouter);

// Unknown route
app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));

// Central error handler (multer errors, bad JSON, etc.)
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err.message);
    res.status(err.status || 400).json({ success: false, message: err.message || "Something went wrong" });
});

const httpServer = createServer(app);
initSocket(httpServer, allowedOrigins);

await connectDB();
httpServer.listen(port, () => console.log(`🚀 Server running on port ${port}`));
