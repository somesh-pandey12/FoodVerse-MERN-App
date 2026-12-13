import { useCallback, useEffect, useState } from "react";
import api, { errorMessage, formatDate, rupees, shortId } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";

const TABS = ["All", "Order Placed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

// the one-click button on each card (what a restaurant would do next)
const NEXT_ACTION = {
  "Order Placed": { label: "Accept & start preparing", next: "Preparing" },
  Preparing: { label: "Out for delivery", next: "Out for Delivery" },
  "Out for Delivery": { label: "Mark delivered", next: "Delivered" }
};

const Orders = () => {
  const { socket } = useAuth();
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const params = { page, limit: 10, search };
      if (tab !== "All") params.status = tab;
      const { data } = await api.get("/api/order/list", { params });
      setOrders(data.data);
      setPages(data.pages || 1);
    } catch (e) {
      toast(errorMessage(e, "Could not load orders"), "error");
    } finally {
      setLoading(false);
    }
  }, [tab, search, page, toast]);

  useEffect(() => {
    const t = setTimeout(load, 250); // small debounce while typing in search
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    if (!socket) return;
    socket.on("order:new", load);
    socket.on("order:updated", load);
    return () => { socket.off("order:new", load); socket.off("order:updated", load); };
  }, [socket, load]);

  const setStatus = async (orderId, status) => {
    try {
      await api.post("/api/order/status", { orderId, status });
      toast(`Order moved to "${status}"`);
      load();
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };

  return (
    <>
      <h1 className="page-title">Orders</h1>

      <div className="toolbar">
        <div className="tabs">
          {TABS.map((t) => (
            <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => { setTab(t); setPage(1); }}>{t}</button>
          ))}
        </div>
        <input className="search" placeholder="Search customer name or phone" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>

      {loading ? <p className="muted">Loading orders…</p> : orders.length === 0 ? (
        <div className="card empty">No orders found.</div>
      ) : (
        <div className="order-list">
          {orders.map((o) => {
            const action = NEXT_ACTION[o.status];
            return (
              <div key={o._id} className="card order-card">
                <div className="order-head">
                  <div>
                    <b>#{shortId(o._id)}</b> <span className="muted small">· {formatDate(o.createdAt)}</span>
                  </div>
                  <span className={`badge badge-${o.status.replace(/\s/g, "")}`}>{o.status}</span>
                </div>

                <div className="order-body">
                  <div>
                    <p className="label">Items</p>
                    {o.items.map((i) => <p key={i.foodId}>{i.name} × {i.quantity}</p>)}
                  </div>
                  <div>
                    <p className="label">Customer</p>
                    <p>{o.address.firstName} {o.address.lastName}</p>
                    <p className="muted small">📞 {o.address.phone}</p>
                    <p className="muted small">{o.address.street}, {o.address.city} - {o.address.zipCode}</p>
                  </div>
                  <div>
                    <p className="label">Payment</p>
                    <p><b>{rupees(o.amount)}</b></p>
                    <p className="muted small">{o.paymentMethod === "COD" ? "Cash on delivery" : "Paid online"} · {o.payment ? "Paid ✅" : "Pending"}</p>
                    {o.deliveryBoyId && <p className="muted small">🛵 {o.deliveryBoyId.name}</p>}
                  </div>
                </div>

                {(action || o.status === "Order Placed") && (
                  <div className="order-actions">
                    {o.status === "Order Placed" && (
                      <button className="btn btn-danger-outline" onClick={() => window.confirm("Cancel this order?") && setStatus(o._id, "Cancelled")}>Reject</button>
                    )}
                    {action && <button className="btn btn-primary" onClick={() => setStatus(o._id, action.next)}>{action.label}</button>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {pages > 1 && (
        <div className="pager">
          <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>‹ Prev</button>
          <span className="muted">Page {page} of {pages}</span>
          <button className="btn btn-ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next ›</button>
        </div>
      )}
    </>
  );
};

export default Orders;
