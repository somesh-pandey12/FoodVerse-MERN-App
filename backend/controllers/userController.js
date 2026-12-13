import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import validator from "validator";
import userModel from "../models/userModel.js";

const createToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const safeUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    savedAddress: user.savedAddress
});

const sendAuth = (res, user, status = 200) =>
    res.status(status).json({ success: true, token: createToken(user._id), user: safeUser(user) });

export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name?.trim()) return res.status(400).json({ success: false, message: "Name is required" });
        if (!validator.isEmail(email || "")) return res.status(400).json({ success: false, message: "Enter a valid email" });
        if (!password || password.length < 6)
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });

        if (await userModel.findOne({ email: email.toLowerCase() }))
            return res.status(409).json({ success: false, message: "Account already exists, please login" });

        const hashed = await bcrypt.hash(password, 10);
        const user = await userModel.create({ name, email, password: hashed });

        sendAuth(res, user, 201);
    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ success: false, message: "Could not create account" });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email: (email || "").toLowerCase() });

        if (!user || !(await bcrypt.compare(password || "", user.password))) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }
        sendAuth(res, user);
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ success: false, message: "Login failed" });
    }
};

// Admin panel login: same users collection, but role must be "admin"
export const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email: (email || "").toLowerCase() });

        if (!user || user.role !== "admin" || !(await bcrypt.compare(password || "", user.password))) {
            return res.status(401).json({ success: false, message: "Invalid admin credentials" });
        }
        sendAuth(res, user);
    } catch (error) {
        console.error("Admin login error:", error);
        res.status(500).json({ success: false, message: "Login failed" });
    }
};

// Google sign-in. We NEVER trust the email sent by the browser; the Firebase ID token is verified with Google.
export const googleAuth = async (req, res) => {
    try {
        const { idToken } = req.body;
        if (!idToken) return res.status(400).json({ success: false, message: "Missing Google token" });
        if (!process.env.FIREBASE_API_KEY)
            return res.status(503).json({ success: false, message: "Google login is not configured on server" });

        const verify = await fetch(
            `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${process.env.FIREBASE_API_KEY}`,
            { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken }) }
        );
        const data = await verify.json();
        const google = data.users?.[0];

        if (!verify.ok || !google?.email) {
            return res.status(401).json({ success: false, message: "Google verification failed" });
        }

        let user = await userModel.findOne({ email: google.email.toLowerCase() });
        if (!user) {
            const randomPassword = await bcrypt.hash(`${Date.now()}${Math.random()}`, 10);
            user = await userModel.create({
                name: google.displayName || google.email.split("@")[0],
                email: google.email,
                password: randomPassword
            });
        }
        sendAuth(res, user);
    } catch (error) {
        console.error("Google auth error:", error);
        res.status(500).json({ success: false, message: "Google login failed" });
    }
};

export const getProfile = async (req, res) => {
    const user = await userModel.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, user: safeUser(user) });
};
