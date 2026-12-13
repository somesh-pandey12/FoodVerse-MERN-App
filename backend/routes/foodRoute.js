import express from "express";
import fs from "fs";
import multer from "multer";
import path from "path";
import { addFood, listFood, removeFood, toggleStock } from "../controllers/foodController.js";
import authMiddleware from "../middleware/auth.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

fs.mkdirSync("uploads", { recursive: true });

const upload = multer({
    storage: multer.diskStorage({
        destination: "uploads",
        filename: (req, file, cb) => cb(null, `${Date.now()}${path.extname(file.originalname).toLowerCase()}`)
    }),
    limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
    fileFilter: (req, file, cb) =>
        file.mimetype.startsWith("image/") ? cb(null, true) : cb(new Error("Only image files are allowed"))
});

const foodRouter = express.Router();

foodRouter.get("/list", listFood); // public
foodRouter.post("/add", authMiddleware, adminMiddleware, upload.single("image"), addFood);
foodRouter.post("/remove", authMiddleware, adminMiddleware, removeFood);
foodRouter.post("/toggle-stock", authMiddleware, adminMiddleware, toggleStock);

export default foodRouter;
