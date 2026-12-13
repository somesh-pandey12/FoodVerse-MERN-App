import jwt from "jsonwebtoken";

const readToken = (req) => {
    const header = req.headers.authorization;
    if (header && header.startsWith("Bearer ")) return header.split(" ")[1];
    return req.headers.token || null; // old clients
};

// Blocks the request if the user is not logged in
const authMiddleware = (req, res, next) => {
    const token = readToken(req);

    if (!token) {
        return res.status(401).json({ success: false, message: "Please login to continue" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.type === "delivery") throw new Error("wrong token type");
        req.userId = decoded.id;
        next();
    } catch {
        return res.status(401).json({ success: false, message: "Session expired, please login again" });
    }
};

// Lets the request pass even without login (used by chatbot to personalise replies)
export const optionalAuth = (req, res, next) => {
    const token = readToken(req);
    if (token) {
        try {
            req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
        } catch {
            /* ignore invalid token */
        }
    }
    next();
};

export default authMiddleware;
