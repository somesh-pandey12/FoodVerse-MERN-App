import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import userModel from "../models/userModel.js";

// Run once:  npm run create-admin
// Credentials come from ADMIN_EMAIL / ADMIN_PASSWORD in your .env
const { ADMIN_NAME = "FoodVerse Admin", ADMIN_EMAIL, ADMIN_PASSWORD, MONGODB_URI } = process.env;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("❌ Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first");
    process.exit(1);
}

await mongoose.connect(MONGODB_URI);

const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
const email = ADMIN_EMAIL.toLowerCase();

await userModel.findOneAndUpdate(
    { email },
    { name: ADMIN_NAME, email, password: hashed, role: "admin" },
    { upsert: true, setDefaultsOnInsert: true }
);

console.log(`✅ Admin ready → ${email}`);
process.exit(0);
