import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import { rupees, shortId } from "../utils/helpers";

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    api.get(`/api/order/${id}`, { signal: controller.signal, timeout: 15000 })
      .then(({ data }) => setOrder(data.data))
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [id]);

  if (failed || ["Pending Payment", "Cancelled"].includes(order?.status)) {
    return (
      <section className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center">
        <h1 className="text-xl font-bold">{failed ? "Could not confirm order status" : order.status}</h1>
        <p className="my-4">Check order #{shortId(id)} before ordering again.</p>
        <Link className="font-bold text-brand" to="/orders">Check My Orders</Link>
      </section>
    );
  }
  if (!order) return <p role="status" className="p-8 text-center">Checking order #{shortId(id)}…</p>;

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-gray-100">
      <div className="pop mx-auto grid h-20 w-20 place-items-center rounded-full bg-green-500 text-4xl text-white">✓</div>
      <h1 className="mt-5 text-2xl font-extrabold">Order placed!</h1>
      <p className="mt-1 text-gray-500">The kitchen has received your order.</p>

      <div className="mt-6 space-y-1 rounded-2xl bg-gray-50 p-4 text-sm">
        <p>Order ID: <b>#{shortId(id)}</b></p>
        {order && <p>Amount: <b>{rupees(order.amount)}</b> ({order.paymentMethod === "COD" ? "Pay on delivery" : "Paid online"})</p>}
        <p className="text-gray-500">Estimated delivery: 30-40 min</p>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Link to={`/orders/${id}`} className="rounded-xl bg-brand py-3 font-bold text-white hover:bg-brand-dark">Track order</Link>
        <Link to="/" className="rounded-xl border border-gray-200 py-3 font-semibold hover:bg-gray-50">Back to home</Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
