import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import validator from "validator";
import userModel from "../models/userModel.js";

const googleClient = new OAuth2Client();

const createToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const safeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  savedAddress: user.savedAddress,
  profileImage: user.profileImage || "",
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

        if (
  !user ||
  !user.password ||
  !(await bcrypt.compare(password || "", user.password))
) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }
        sendAuth(res, user);
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ success: false, message: "Login failed" });
    }
};

export const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email: (email || "").toLowerCase() });

        if (
  !user ||
  user.role !== "admin" ||
  !user.password ||
  !(await bcrypt.compare(password || "", user.password))
) {
            return res.status(401).json({ success: false, message: "Invalid admin credentials" });
        }
        sendAuth(res, user);
    } catch (error) {
        console.error("Admin login error:", error);
        res.status(500).json({ success: false, message: "Login failed" });
    }
};


export const getProfile = async (req, res) => {
    const user = await userModel.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, user: safeUser(user) });
};
export const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential || typeof credential !== "string") {
      return res.status(400).json({
        success: false,
        message: "Google credential is required",
      });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({
        success: false,
        message: "Google login is not configured",
      });
    }

    let ticket;

    try {
      ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
    } catch {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired Google token",
      });
    }

    const payload = ticket.getPayload();

    if (
      !payload?.email ||
      !payload?.sub ||
      !payload.email_verified
    ) {
      return res.status(401).json({
        success: false,
        message: "Google email verification failed",
      });
    }

    const googleId = payload.sub;
    const email = payload.email.toLowerCase();

    // Check existing Google account
    let user = await userModel.findOne({ googleId });

    if (user) {
      if (user.role !== "user") {
        return res.status(403).json({
          success: false,
          message: "Please use the admin login",
        });
      }

      return sendAuth(res, user);
    }

    // Prevent automatic linking to an existing account
    const existingUser = await userModel.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          "This email is already registered. Please login with your password.",
      });
    }

    // Create new MongoDB user
    user = await userModel.create({
      name: payload.name || email.split("@")[0],
      email,
      googleId,
      profileImage: payload.picture || "",
      role: "user",
    });

    return sendAuth(res, user, 201);

  } catch (error) {
    console.error("Google login error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Account already exists. Please try again.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Google login failed",
    });
  }
};
