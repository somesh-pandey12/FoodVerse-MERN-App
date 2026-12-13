import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { StoreContext } from "../context/StoreContext";
import { STATUS_STYLE, formatDate, rupees, shortId } from "../utils/helpers";

const MyOrders = () => {
  const { socket } = useContext(StoreContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    api.get("/api/order/my").then((res) => setOrders(res.data.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  // refresh the list when admin changes an order status
  useEffect(() => {
    if (!socket) return;
    socket.on("order:status", load);
    return () => socket.off("order:status", load);
  }, [socket]);

  if (loading) return <p className="py-20 text-center text-gray-400">Loading your orders…</p>;

  if (orders.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-6xl">📦</p>
        <h2 className="mt-4 text-2xl font-bold">No orders yet</h2>
        <p className="mt-1 text-gray-500">When you order something, it will show up here.</p>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 font-bold text-white">Order now</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-5 text-2xl font-bold">My orders</h1>
      <div className="space-y-4">
        {orders.map((o) => (
          <Link key={o._id} to={`/orders/${o._id}`} className="block rounded-2xl bg-white p-5 ring-1 ring-gray-100 transition hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">Order #{shortId(o._id)}</p>
                <p className="text-xs text-gray-500">{formatDate(o.createdAt)}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[o.status]}`}>{o.status}</span>
            </div>
            <p className="mt-3 line-clamp-2 text-sm text-gray-600">{o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}</p>
            <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
              <span className="font-bold">{rupees(o.amount)}</span>
              <span className="font-semibold text-brand">{["Delivered", "Cancelled"].includes(o.status) ? "View details" : "Track order"} ›</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MyOrders;
