import axios from "axios";

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
export const imgSrc = (image = "") => (image.startsWith("http") ? image : `${BACKEND_URL}/images/${image}`);
export const rupees = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
export const shortId = (id = "") => String(id).slice(-6).toUpperCase();
export const formatDate = (d) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export const errorMessage = (e, fallback = "Something went wrong") => e?.response?.data?.message || fallback;

const api = axios.create({ baseURL: BACKEND_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    if ((status === 401 || status === 403) && localStorage.getItem("admin_token")) {
      localStorage.removeItem("admin_token");
      window.dispatchEvent(new Event("admin:logout"));
    }
    return Promise.reject(error);
  }
);

export default api;
