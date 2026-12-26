import { useContext, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errorMessage } from "../api";
import { StoreContext } from "../context/StoreContext";
import { BillDetails } from "./Cart";
import { loadRazorpay } from "../utils/helpers";

const EMPTY = { firstName: "", lastName: "", email: "", phone: "", street: "", city: "", state: "", zipCode: "" };

const buildInitialAddress = (user) => {
  const [firstName = "", ...rest] = (user?.name || "").split(" ");
  return { ...EMPTY, firstName, lastName: rest.join(" "), email: user?.email || "", ...(user?.savedAddress || {}) };
};

const Field = ({ className = "", ...props }) => (
  <input
    required
    {...props}
    className={`w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-brand ${className}`}
  />
);

const Checkout = () => {
  const { user, cartCount, getTotalCartAmount, setCartItems } = useContext(StoreContext);
  const navigate = useNavigate();

  const [address, setAddress] = useState(() => buildInitialAddress(user)); // prefilled from last order
  const [method, setMethod] = useState("COD");
  const [busy, setBusy] = useState(false);

  const [online, setOnline] = useState(false);
  const [issue, setIssue] = useState("");
  const [unconfirmed, setUnconfirmed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api.get("/api/order/payment-methods", { signal: controller.signal, timeout: 10000 })
      .then(({ data }) => setOnline(data.online === true))
      .catch(() => {}); // COD remains available even on an older server.
    return () => controller.abort();
  }, []);

  // A successful order clears the cart in the same render. Confirmation takes priority.
  const [confirmedId, setConfirmedId] = useState(null);
  if (confirmedId) return <Navigate to={`/order-success/${confirmedId}`} replace />;
  if (cartCount === 0) return <Navigate to="/cart" replace />;

  const onChange = (e) => setAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const completeOrder = (orderId) => {
    setConfirmedId(orderId);
    setCartItems({});
  };

  const openRazorpay = async (orderId, rzp) => {
    if (!(await loadRazorpay())) {
      api.post("/api/order/payment-failed", { orderId }).catch(() => {});
      setIssue("Payment gateway unavailable. Select Cash on Delivery or try again.");
      setBusy(false);
      return;
    }

    const checkout = new window.Razorpay({
      key: rzp.key,
      amount: rzp.amount,
      currency: rzp.currency,
      order_id: rzp.orderId,
      name: "FoodVerse",
      description: "Food order",
      prefill: { name: `${address.firstName} ${address.lastName}`, email: address.email, contact: address.phone },
      theme: { color: "#e23744" },
      handler: async (response) => {
        try {
          await api.post("/api/order/verify", { orderId, ...response });
          completeOrder(orderId);
        } catch {
          setBusy(false);
          setUnconfirmed(true);
          setIssue("Payment could not be confirmed. Check My Orders and contact support before paying again. Reference: " + orderId);
        }
      },
      modal: {
        ondismiss: () => {
          api.post("/api/order/payment-failed", { orderId }).catch(() => {});
          toast.warn("Payment cancelled. Your cart is safe.");
          setBusy(false);
        }
      }
    });
    checkout.on("payment.failed", () => toast.error("Payment failed, please try again."));
    checkout.open();
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    if (busy || unconfirmed) return;
    setIssue("");
    setBusy(true);
    try {
      const { data } = await api.post("/api/order/place", { address, paymentMethod: method }, { timeout: 65000 });
      if (!data.success || !data.orderId) throw new Error("Missing order confirmation");
      if (method === "COD") return completeOrder(data.orderId);
      await openRazorpay(data.orderId, data.razorpay);
    } catch (error) {
      if (method === "COD" && (!error.response || error.response.status >= 500)) {
        setUnconfirmed(true);
        setIssue("Order confirmation unavailable. Check My Orders before ordering again.");
      } else {
        setIssue(errorMessage(error, "Could not start checkout. Please try again."));
      }
      setBusy(false);
      return;
    }

  };

  const option = (value, title, subtitle) => (
    <label className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 ${method === value ? "border-brand bg-brand-soft" : "border-gray-200"}`}>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>
      <input disabled={busy || unconfirmed} type="radio" name="method" checked={method === value} onChange={() => setMethod(value)} className="accent-brand" />
    </label>
  );

  return (
    <form onSubmit={placeOrder} className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        <section className="rounded-2xl bg-white p-5 ring-1 ring-gray-100">
          <h2 className="mb-4 text-lg font-bold">📍 Delivery address</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="firstName" value={address.firstName} onChange={onChange} placeholder="First name" />
            <Field name="lastName" value={address.lastName} onChange={onChange} placeholder="Last name" />
            <Field name="email" type="email" value={address.email} onChange={onChange} placeholder="Email" />
            <Field name="phone" value={address.phone} onChange={onChange} placeholder="10 digit mobile number" pattern="\d{10}" maxLength={10} title="Enter 10 digit mobile number" />
            <Field name="street" value={address.street} onChange={onChange} placeholder="House no, building, street, area" className="sm:col-span-2" />
            <Field name="city" value={address.city} onChange={onChange} placeholder="City" />
            <Field name="state" value={address.state} onChange={onChange} placeholder="State" />
            <Field name="zipCode" value={address.zipCode} onChange={onChange} placeholder="6 digit pincode" pattern="\d{6}" maxLength={6} title="Enter 6 digit pincode" />
          </div>
        </section>

        <section className="rounded-2xl bg-white p-5 ring-1 ring-gray-100">
          <h2 className="mb-4 text-lg font-bold">💳 Payment method</h2>
          <div className="space-y-3">
            {option("COD", "Cash on delivery", "Pay when your food arrives")}
            {online && option("ONLINE", "Pay online", "UPI, cards, netbanking, wallets (Razorpay)")}
          </div>
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-2xl bg-white p-5 ring-1 ring-gray-100 lg:sticky lg:top-20">
        <h2 className="text-lg font-bold">Order summary</h2>
        <BillDetails subtotal={getTotalCartAmount()} />
        {issue && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{issue}</p>}
        {unconfirmed && <button type="button" onClick={() => navigate("/orders")} className="font-bold text-brand">Check My Orders</button>}
        <button type="submit" disabled={busy || unconfirmed} className="w-full rounded-xl bg-brand py-3 font-bold text-white hover:bg-brand-dark disabled:opacity-60">
          {busy ? "Please wait…" : method === "ONLINE" ? "Pay & place order" : "Place order"}
        </button>
      </aside>
    </form>
  );
};

export default Checkout;
