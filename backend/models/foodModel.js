import mongoose from "mongoose";

export const CATEGORIES = [
    "Burger", "Rolls", "Pizza", "Pure Veg", "Salad", "Sandwich",
    "Pasta", "Noodles", "Cake", "Desserts"
];

const foodSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 1 },
        image: { type: String, required: true },
        category: { type: String, required: true, enum: CATEGORIES },
        isVeg: { type: Boolean, default: true },
        inStock: { type: Boolean, default: true },
        rating: { type: Number, default: 4.2, min: 1, max: 5 }
    },
    { timestamps: true }
);

foodSchema.index({ name: "text", description: "text" });

export default mongoose.models.food || mongoose.model("food", foodSchema);
