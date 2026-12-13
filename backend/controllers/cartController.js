import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";

export const addToCart = async (req, res) => {
    try {
        const { itemId } = req.body;
        const food = itemId && (await foodModel.findById(itemId).select("inStock"));

        if (!food) return res.status(404).json({ success: false, message: "Dish not found" });
        if (!food.inStock) return res.status(409).json({ success: false, message: "This dish is currently sold out" });

        // atomic increment, safe even if user taps Add very fast
        await userModel.updateOne({ _id: req.userId }, { $inc: { [`cartData.${itemId}`]: 1 } });
        res.json({ success: true });
    } catch (error) {
        console.error("Add to cart error:", error);
        res.status(500).json({ success: false, message: "Could not add to cart" });
    }
};

export const removeFromCart = async (req, res) => {
    try {
        const { itemId } = req.body;
        const user = await userModel.findById(req.userId).select("cartData");
        const cart = user?.cartData || {};

        if (cart[itemId] > 1) cart[itemId] -= 1;
        else delete cart[itemId];

        await userModel.updateOne({ _id: req.userId }, { cartData: cart });
        res.json({ success: true });
    } catch (error) {
        console.error("Remove from cart error:", error);
        res.status(500).json({ success: false, message: "Could not update cart" });
    }
};

export const getCart = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId).select("cartData");
        const cart = user?.cartData || {};

        // drop dishes that admin has deleted since the user added them
        const ids = Object.keys(cart);
        if (ids.length) {
            const existing = new Set((await foodModel.find({ _id: { $in: ids } }).select("_id")).map((f) => String(f._id)));
            const cleaned = Object.fromEntries(Object.entries(cart).filter(([id]) => existing.has(id)));
            if (Object.keys(cleaned).length !== ids.length) {
                await userModel.updateOne({ _id: req.userId }, { cartData: cleaned });
            }
            return res.json({ success: true, cartData: cleaned });
        }
        res.json({ success: true, cartData: {} });
    } catch (error) {
        console.error("Get cart error:", error);
        res.status(500).json({ success: false, message: "Could not load cart" });
    }
};

export const clearCart = async (req, res) => {
    await userModel.updateOne({ _id: req.userId }, { cartData: {} });
    res.json({ success: true });
};
