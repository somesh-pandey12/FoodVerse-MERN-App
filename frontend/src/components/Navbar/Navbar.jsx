import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";

const Navbar = () => {
  const { user, logout, cartCount } = useContext(StoreContext);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // close dropdown when clicking outside
  useEffect(() => {
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${isActive ? "text-brand" : "text-gray-600 hover:text-brand"}`;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-extrabold italic tracking-tight text-brand">
            foodverse
          </Link>
          <nav className="hidden items-center gap-6 sm:flex">
            <NavLink to="/" end className={linkClass}>Home</NavLink>
            <NavLink to="/orders" className={linkClass}>My Orders</NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/cart" className="relative rounded-full p-2 text-xl hover:bg-gray-100" aria-label="Cart">
            🛒
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-2 rounded-full border border-gray-200 py-1 pl-1 pr-3 hover:bg-gray-50"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-sm font-bold text-white">
                {(user?.name || "U")[0].toUpperCase()}
              </span>
              <span className="hidden max-w-24 truncate text-sm font-medium sm:block">{user?.name?.split(" ")[0]}</span>
            </button>

            {open && (
              <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl">
                <div className="border-b border-gray-100 px-4 py-3">
                  <p className="truncate text-sm font-semibold">{user?.name}</p>
                  <p className="truncate text-xs text-gray-500">{user?.email}</p>
                </div>
                <Link to="/orders" onClick={() => setOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-gray-50">
                  📦 My Orders
                </Link>
                <button onClick={handleLogout} className="block w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50">
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
