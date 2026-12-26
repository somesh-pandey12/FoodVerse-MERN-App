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
    setAuthLoading(false);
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
  const [menuError, setMenuError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retryMenu = useCallback(() => {
    setMenuError(false);
    setFoodLoading(true);
    setAttempt(n => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    api.get("/api/food/list", { signal: controller.signal, timeout: 65000 })
      .then(({ data }) => {
        if (!data.success || !Array.isArray(data.data)) throw new Error("Invalid menu");
        setFoodList(data.data);
      })
      .catch(() => { if (!controller.signal.aborted) setMenuError(true); })
      .finally(() => { if (!controller.signal.aborted) setFoodLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  // ---------- user + cart (runs whenever token changes) ----------
  useEffect(() => {
    if (!token || foodLoading) return;
    if (menuError) {
      setAuthLoading(false); // eslint-disable-line react-hooks/set-state-in-effect
      return;
    }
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
  }, [token, foodLoading, menuError]);

  // ---------- live order updates ----------
  useEffect(() => {
    if (!token || !user?._id || foodLoading || menuError) return;

    const s = io(BACKEND_URL, {
      auth: { token },
      reconnectionAttempts: 3,
      reconnectionDelay: 5000,
      reconnectionDelayMax: 30000
    });
    s.on("order:status", ({ orderId, status }) => {
      toast.info(`Order #${shortId(orderId)} is now ${status}`);
    });
    setSocket(s); // eslint-disable-line react-hooks/set-state-in-effect

    return () => { s.disconnect(); setSocket(null); };
  }, [token, user?._id, foodLoading, menuError]);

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
      food_list, foodLoading, menuError, retryMenu,
      cartItems, setCartItems, cartCount, addToCart, removeFromCart, getTotalCartAmount,
      socket
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token, user, authLoading, food_list, foodLoading, menuError, retryMenu, cartItems, socket]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export default StoreContextProvider;
