import userModel from "../models/userModel.js";

// Always use after authMiddleware
const adminMiddleware = async (req, res, next) => {
    try {
        const user = await userModel.findById(req.userId).select("role");

        if (!user || user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Admin access only" });
        }
        next();
    } catch (error) {
        console.error("Admin check failed:", error.message);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

export default adminMiddleware;
