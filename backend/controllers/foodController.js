import fs from "fs";
import path from "path";
import foodModel from "../models/foodModel.js";

export const addFood = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: "Food image is required" });

        const { name, description, price, category, isVeg } = req.body;

        await foodModel.create({
            name,
            description,
            price: Number(price),
            category,
            isVeg: isVeg !== "false",
            image: req.file.filename
        });

        res.status(201).json({ success: true, message: "Dish added" });
    } catch (error) {
        // remove uploaded file if DB validation failed
        if (req.file) fs.unlink(path.join("uploads", req.file.filename), () => {});
        res.status(400).json({ success: false, message: error.message });
    }
};

export const listFood = async (req, res) => {
    try {
        const foods = await foodModel.find({}).sort({ createdAt: -1 });
        res.json({ success: true, data: foods });
    } catch (error) {
        console.error("List food error:", error);
        res.status(500).json({ success: false, message: "Could not load menu" });
    }
};

export const removeFood = async (req, res) => {
    try {
        const food = await foodModel.findByIdAndDelete(req.body.id);
        if (!food) return res.status(404).json({ success: false, message: "Dish not found" });

        if (!food.image.startsWith("http")) fs.unlink(path.join("uploads", food.image), () => {});
        res.json({ success: true, message: "Dish removed" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Could not remove dish" });
    }
};

// Admin: mark dish available / sold out
export const toggleStock = async (req, res) => {
    try {
        const food = await foodModel.findById(req.body.id);
        if (!food) return res.status(404).json({ success: false, message: "Dish not found" });

        food.inStock = !food.inStock;
        await food.save();
        res.json({ success: true, inStock: food.inStock });
    } catch (error) {
        res.status(500).json({ success: false, message: "Could not update stock" });
    }
};
