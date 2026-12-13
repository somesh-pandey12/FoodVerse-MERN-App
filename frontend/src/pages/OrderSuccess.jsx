import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import { rupees, shortId } from "../utils/helpers";

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/api/order/${id}`).then((res) => setOrder(res.data.data)).catch(() => {});
  }, [id]);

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
