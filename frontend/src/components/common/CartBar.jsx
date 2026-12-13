import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import { rupees } from "../../utils/helpers";

// Sticky "2 items | ₹450  View Cart" strip, just like Zomato / Swiggy
const CartBar = () => {
  const { cartCount, getTotalCartAmount } = useContext(StoreContext);
  const { pathname } = useLocation();

  if (cartCount === 0 || ["/cart", "/checkout"].includes(pathname) || pathname.startsWith("/order-success")) return null;

  return (
    <Link
      to="/cart"
      className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-xl items-center justify-between rounded-2xl bg-brand px-5 py-3.5 text-white shadow-2xl shadow-red-300 transition hover:bg-brand-dark"
    >
      <span className="text-sm font-semibold">
        {cartCount} {cartCount === 1 ? "item" : "items"} | {rupees(getTotalCartAmount())}
      </span>
      <span className="text-sm font-bold">View Cart ›</span>
    </Link>
  );
};

export default CartBar;
