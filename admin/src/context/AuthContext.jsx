/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import api, { BACKEND_URL } from "../api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("admin_token") || "");
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [socket, setSocket] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem("admin_token");
    setToken("");
    setAdmin(null);
  }, []);

  const login = (newToken, user) => {
    localStorage.setItem("admin_token", newToken);
    setToken(newToken);
    setAdmin(user);
  };

  useEffect(() => {
    window.addEventListener("admin:logout", logout);
    return () => window.removeEventListener("admin:logout", logout);
  }, [logout]);

  // validate stored token on page load
  useEffect(() => {
    if (!token) return;
    api.get("/api/user/me")
      .then((res) => (res.data.user.role === "admin" ? setAdmin(res.data.user) : logout()))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, logout]);

  // one live connection for the whole panel (new orders appear instantly)
  useEffect(() => {
    if (!token || !admin?._id) return;
    const s = io(BACKEND_URL, {
      auth: { token },
      reconnectionAttempts: 3,
      reconnectionDelay: 5000,
      reconnectionDelayMax: 30000
    });
    setSocket(s); // eslint-disable-line react-hooks/set-state-in-effect
    return () => { s.disconnect(); setSocket(null); };
  }, [token, admin?._id]);

  return (
    <AuthContext.Provider value={{ token, admin, loading, login, logout, socket }}>
      {children}
    </AuthContext.Provider>
  );
};
