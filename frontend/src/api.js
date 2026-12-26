import axios from "axios";

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

const api = axios.create({ baseURL: BACKEND_URL });

// attach login token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && config.url !== "/api/food/list") config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// if the server says token is invalid/expired, log the user out everywhere
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  }
);

export const errorMessage = (error, fallback = "Something went wrong") =>
  error?.response?.data?.message || fallback;

export default api;
