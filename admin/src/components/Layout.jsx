import { NavLink, Outlet } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./Toast";
import { shortId, rupees } from "../api";

const links = [
  { to: "/dashboard", icon: "📊", label: "Dashboard" },
  { to: "/orders", icon: "🧾", label: "Orders" },
  { to: "/foods", icon: "🍔", label: "Menu items" },
  { to: "/foods/add", icon: "➕", label: "Add dish" },
  { to: "/delivery-partners", icon: "🛵", label: "Delivery partners" }
];

const Layout = () => {
  const { admin, logout, socket } = useAuth();
  const toast = useToast();

  // global alert for every page, not only on the Orders screen
  useEffect(() => {
    if (!socket) return;
    const onNew = (o) => toast(`🔔 New order #${o.shortId || shortId(o.orderId)} · ${rupees(o.amount)}`, "info");
    socket.on("order:new", onNew);
    return () => socket.off("order:new", onNew);
  }, [socket, toast]);

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">foodverse<span>ADMIN</span></div>
        <nav>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <span>{l.icon}</span> {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <div />
          <div className="topbar-right">
            <span className="admin-chip">👤 {admin?.name}</span>
            <button className="btn btn-ghost" onClick={logout}>Logout</button>
          </div>
        </header>
        <div className="content"><Outlet /></div>
      </div>
    </div>
  );
};

export default Layout;
