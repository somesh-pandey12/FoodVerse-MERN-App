import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import { createServer } from "http";
import { fileURLToPath } from "url";

import { connectDB, dbReady } from "./config/db.js";
import { initSocket } from "./utils/socket.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import chatRouter from "./routes/chatRoute.js";
import deliveryRouter from "./routes/deliveryRoute.js";

const uri = process.env.MONGODB_URI?.trim() || process.env.MONGO_URI?.trim();
const issues = [];
if (!process.env.JWT_SECRET?.trim() || process.env.JWT_SECRET.trim() === "put_a_long_random_string_here")
    issues.push("JWT_SECRET is missing or still uses the example value");
if (!uri || !/^mongodb(\+srv)?:\/\//.test(uri) || /[<>]/.test(uri))
    issues.push("MONGODB_URI must be a complete MongoDB connection string");
if (issues.length) {
    console.error("Check Render Environment or backend/.env:", issues.join(". "));
    process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 8000;

// Use the same exact origins for Express and Socket.IO.
const allowedOrigins = new Set(["https://food-verse-mern-app.vercel.app"]);
if (process.env.NODE_ENV !== "production") {
    allowedOrigins.add("http://localhost:5173");
    allowedOrigins.add("http://localhost:5174");
}
for (const entry of [process.env.FRONTEND_URL, process.env.ADMIN_URL]) {
    for (const value of (entry || "").split(",").map(v => v.trim()).filter(Boolean)) {
        try {
            const url = new URL(value);
            if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new Error();
            allowedOrigins.add(url.origin);
        } catch {
            console.warn("Ignored invalid frontend or admin URL. Use a full HTTPS URL.");
        }
    }
}
const origins = [...allowedOrigins];

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } })); // images are loaded from another origin
app.use(cors({ origin: origins }));
app.use(express.json({ limit: "1mb" }));

app.use("/images", express.static(path.join(__dirname, "uploads")));

app.get("/health", (req, res) => {
    const ready = dbReady();
    res.status(ready ? 200 : 503).json({ status: ready ? "ready" : "database unavailable" });
});
app.use("/api", (req, res, next) => {
    if (dbReady()) return next();
    res.status(503).json({ success: false, message: "Database unavailable. Please retry shortly." });
});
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
initSocket(httpServer, origins);

httpServer.listen(port, "0.0.0.0", async () => {
    console.log(`FoodVerse listening on port ${port}. Check /health for database readiness.`);
    try {
        await connectDB(uri);
    } catch {
        console.error("MongoDB startup failed. Review the diagnostics above.");
        process.exit(1);
    }
});
