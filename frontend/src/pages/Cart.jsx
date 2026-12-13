import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import { calculateBill, FREE_DELIVERY_ABOVE } from "../utils/pricing";
import { FALLBACK_IMAGE, imgSrc, rupees } from "../utils/helpers";

const Row = ({ label, value, free }) => (
  <div className="flex justify-between text-sm text-gray-600">
    <span>{label}</span>
    <span className={free ? "font-semibold text-green-600" : ""}>{value}</span>
  </div>
);

export const BillDetails = ({ subtotal }) => {
  const bill = calculateBill(subtotal);

  return (
    <div className="space-y-2.5">
      <Row label="Item total" value={rupees(bill.subtotal)} />
      <Row label="Delivery fee" value={bill.deliveryFee === 0 ? "FREE" : rupees(bill.deliveryFee)} free={bill.deliveryFee === 0} />
      <Row label="GST (5%)" value={rupees(bill.tax)} />
      <div className="flex justify-between border-t border-dashed border-gray-300 pt-3 text-base font-bold">
        <span>To pay</span>
        <span>{rupees(bill.total)}</span>
      </div>
    </div>
  );
};

const Cart = () => {
  const { cartItems, food_list, addToCart, removeFromCart, getTotalCartAmount } = useContext(StoreContext);
  const navigate = useNavigate();

  const items = food_list.filter((f) => cartItems[f._id] > 0);
  const subtotal = getTotalCartAmount();

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-6xl">🛒</p>
        <h2 className="mt-4 text-2xl font-bold">Your cart is empty</h2>
        <p className="mt-1 text-gray-500">Good food is always cooking. Go ahead, order some yummy items.</p>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark">
          Browse menu
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section className="rounded-2xl bg-white p-5 ring-1 ring-gray-100">
        <h1 className="mb-4 text-xl font-bold">Your cart ({items.length} {items.length === 1 ? "dish" : "dishes"})</h1>

        <ul className="divide-y divide-gray-100">
          {items.map((item) => (
            <li key={item._id} className="flex items-center gap-4 py-4">
              <img
                src={imgSrc(item.image)}
                alt={item.name}
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMAGE; }}
                className="h-16 w-16 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{item.name}</p>
                <p className="text-sm text-gray-500">{rupees(item.price)}</p>
              </div>
              <div className="flex items-center rounded-lg border border-brand text-brand">
                <button onClick={() => removeFromCart(item._id)} className="px-3 py-1 text-lg font-bold">−</button>
                <span className="min-w-5 text-center text-sm font-bold">{cartItems[item._id]}</span>
                <button onClick={() => addToCart(item._id)} className="px-3 py-1 text-lg font-bold">+</button>
              </div>
              <p className="w-16 text-right font-semibold">{rupees(item.price * cartItems[item._id])}</p>
            </li>
          ))}
        </ul>
      </section>

      <aside className="h-fit space-y-4 rounded-2xl bg-white p-5 ring-1 ring-gray-100 lg:sticky lg:top-20">
        <h2 className="text-lg font-bold">Bill details</h2>
        {subtotal < FREE_DELIVERY_ABOVE && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Add items worth {rupees(FREE_DELIVERY_ABOVE - subtotal)} more to get free delivery
          </p>
        )}
        <BillDetails subtotal={subtotal} />
        <button onClick={() => navigate("/checkout")} className="w-full rounded-xl bg-brand py-3 font-bold text-white hover:bg-brand-dark">
          Proceed to checkout
        </button>
      </aside>
    </div>
  );
};

export default Cart;
