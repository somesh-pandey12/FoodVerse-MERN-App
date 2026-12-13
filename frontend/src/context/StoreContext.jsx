/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { toast } from "react-toastify";
import api, { BACKEND_URL, errorMessage } from "../api";
import { shortId } from "../utils/helpers";

export const StoreContext = createContext(null);

const StoreContextProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem("token")));

  const [food_list, setFoodList] = useState([]);
  const [foodLoading, setFoodLoading] = useState(true);
  const [cartItems, setCartItems] = useState({});
  const [socket, setSocket] = useState(null);

  // ---------- session ----------
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
    setCartItems({});
  }, []);

  const login = useCallback((newToken, newUser) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setUser(newUser);
  }, []);

  useEffect(() => {
    window.addEventListener("auth:expired", logout);
    return () => window.removeEventListener("auth:expired", logout);
  }, [logout]);

  // ---------- menu (public) ----------
  useEffect(() => {
    api
      .get("/api/food/list")
      .then((res) => res.data.success && setFoodList(res.data.data))
      .catch(() => toast.error("Could not load menu. Is the server running?"))
      .finally(() => setFoodLoading(false));
  }, []);

  // ---------- user + cart (runs whenever token changes) ----------
  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    (async () => {
      try {
        const [me, cart] = await Promise.all([api.get("/api/user/me"), api.get("/api/cart/get")]);
        if (cancelled) return;
        setUser(me.data.user);
        setCartItems(cart.data.cartData || {});
      } catch {
        /* 401 is handled by the api interceptor */
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [token]);

  // ---------- live order updates ----------
  useEffect(() => {
    if (!token) return;

    const s = io(BACKEND_URL, { auth: { token } });
    s.on("order:status", ({ orderId, status }) => {
      toast.info(`Order #${shortId(orderId)} is now ${status}`);
    });
    setSocket(s); // eslint-disable-line react-hooks/set-state-in-effect

    return () => { s.disconnect(); setSocket(null); };
  }, [token]);

  // ---------- cart actions (optimistic UI, rolls back on failure) ----------
  const addToCart = async (itemId) => {
    setCartItems((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
    try {
      await api.post("/api/cart/add", { itemId });
    } catch (error) {
      setCartItems((prev) => {
        const next = { ...prev, [itemId]: (prev[itemId] || 1) - 1 };
        if (next[itemId] <= 0) delete next[itemId];
        return next;
      });
      toast.error(errorMessage(error, "Could not add to cart"));
    }
  };

  const removeFromCart = async (itemId) => {
    setCartItems((prev) => {
      const next = { ...prev };
      if (next[itemId] > 1) next[itemId] -= 1;
      else delete next[itemId];
      return next;
    });
    try {
      await api.post("/api/cart/remove", { itemId });
    } catch (error) {
      setCartItems((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
      toast.error(errorMessage(error, "Could not update cart"));
    }
  };

  const getTotalCartAmount = useCallback(
    () =>
      Object.entries(cartItems).reduce((sum, [id, qty]) => {
        const item = food_list.find((f) => f._id === id);
        return item ? sum + item.price * qty : sum;
      }, 0),
    [cartItems, food_list]
  );

  const cartCount = Object.values(cartItems).reduce((a, b) => a + b, 0);

  const value = useMemo(
    () => ({
      token, user, setUser, authLoading, login, logout,
      food_list, foodLoading,
      cartItems, setCartItems, cartCount, addToCart, removeFromCart, getTotalCartAmount,
      socket
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token, user, authLoading, food_list, foodLoading, cartItems, socket]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export default StoreContextProvider;
