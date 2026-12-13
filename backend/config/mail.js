import nodemailer from "nodemailer";

// Email is optional. If credentials are missing we simply skip sending.
const transporter =
    process.env.EMAIL_USER && process.env.EMAIL_PASS
        ? nodemailer.createTransport({
              service: "gmail",
              auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
          })
        : null;

export const sendMail = async ({ to, subject, html }) => {
    if (!transporter || !to) return;
    try {
        await transporter.sendMail({ from: `"FoodVerse" <${process.env.EMAIL_USER}>`, to, subject, html });
    } catch (error) {
        console.error("Email failed:", error.message);
    }
};
