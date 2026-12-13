import jwt from "jsonwebtoken";

const deliveryAuth = (req, res, next) => {
    const token = req.headers.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ success: false, message: "Not authorized, login again" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.type !== "delivery") throw new Error("not a delivery token");
        req.body.deliveryId = decoded.id;
        next();
    } catch {
        res.status(401).json({ success: false, message: "Invalid token" });
    }
};

export default deliveryAuth;
