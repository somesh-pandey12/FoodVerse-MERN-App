import { BACKEND_URL } from "../api";

export const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=500&auto=format&fit=crop";

export const imgSrc = (image = "") => (image.startsWith("http") ? image : `${BACKEND_URL}/images/${image}`);

export const rupees = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export const shortId = (id = "") => String(id).slice(-6).toUpperCase();

export const formatDate = (d) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export const STATUS_STYLE = {
  "Order Placed": "bg-blue-50 text-blue-700",
  Preparing: "bg-amber-50 text-amber-700",
  "Out for Delivery": "bg-purple-50 text-purple-700",
  Delivered: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700"
};

export const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    const timer = setTimeout(() => resolve(false), 15000);
    script.onload = script.onerror = () => {
      clearTimeout(timer);
      resolve(Boolean(window.Razorpay));
    };
    document.body.appendChild(script);
  });
