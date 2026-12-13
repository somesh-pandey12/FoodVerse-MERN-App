import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errorMessage } from "../api";
import { StoreContext } from "../context/StoreContext";
import OrderTimeline from "../components/common/OrderTimeline";
import { formatDate, rupees, shortId } from "../utils/helpers";

const OrderTracking = () => {
  const { id } = useParams();
  const { socket } = useContext(StoreContext);
  const [order, setOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(
    () => api.get(`/api/order/${id}`).then((res) => setOrder(res.data.data)).catch(() => setNotFound(true)),
    [id]
  );

  useEffect(() => { load(); }, [load]);

  // live updates: server pushes an event whenever the status changes
  useEffect(() => {
    if (!socket) return;
    const handler = (e) => e.orderId === id && load();
    socket.on("order:status", handler);
    return () => socket.off("order:status", handler);
  }, [socket, id, load]);

  const cancel = async () => {
    if (!window.confirm("Cancel this order?")) return;
    try {
      const { data } = await api.post("/api/order/cancel", { orderId: id });
      toast.success(data.message);
      load();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  if (notFound) return <p className="py-20 text-center text-gray-500">Order not found. <Link to="/orders" className="text-brand">Go to orders</Link></p>;
  if (!order) return <p className="py-20 text-center text-gray-400">Loading…</p>;

  const a = order.address;

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
      <section className="rounded-2xl bg-white p-6 ring-1 ring-gray-100">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Order #{shortId(order._id)}</h1>
            <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
          </div>
          <Link to="/orders" className="text-sm font-semibold text-brand">All orders</Link>
        </div>

        <OrderTimeline status={order.status} />

        {order.deliveryBoyId && (
          <div className="mt-2 rounded-xl bg-gray-50 p-3 text-sm">
            🛵 <b>{order.deliveryBoyId.name}</b> is your delivery partner
            {order.deliveryBoyId.phone && <> · <a href={`tel:${order.deliveryBoyId.phone}`} className="text-brand">{order.deliveryBoyId.phone}</a></>}
          </div>
        )}

        {order.status === "Order Placed" && (
          <button onClick={cancel} className="mt-5 w-full rounded-xl border border-red-200 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50">
            Cancel order
          </button>
        )}
      </section>

      <section className="space-y-4">
        <div className="rounded-2xl bg-white p-6 ring-1 ring-gray-100">
          <h2 className="mb-3 font-bold">Items</h2>
          <ul className="space-y-2 text-sm">
            {order.items.map((i) => (
              <li key={i.foodId} className="flex justify-between">
                <span>{i.name} × {i.quantity}</span>
                <span>{rupees(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1.5 border-t border-dashed border-gray-300 pt-3 text-sm text-gray-600">
            <div className="flex justify-between"><span>Item total</span><span>{rupees(order.subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery fee</span><span>{order.deliveryFee ? rupees(order.deliveryFee) : "FREE"}</span></div>
            <div className="flex justify-between"><span>GST</span><span>{rupees(order.tax)}</span></div>
            <div className="flex justify-between pt-1 text-base font-bold text-gray-900"><span>Total</span><span>{rupees(order.amount)}</span></div>
          </div>
          <p className="mt-3 text-xs text-gray-500">
            {order.paymentMethod === "COD" ? (order.payment ? "Paid in cash" : "Pay cash on delivery") : "Paid online"}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 text-sm ring-1 ring-gray-100">
          <h2 className="mb-2 font-bold">Delivering to</h2>
          <p>{a.firstName} {a.lastName} · {a.phone}</p>
          <p className="text-gray-500">{a.street}, {a.city}, {a.state} - {a.zipCode}</p>
        </div>
      </section>
    </div>
  );
};

export default OrderTracking;
