import { useContext } from "react";
import { StoreContext } from "../../context/StoreContext";
import { FALLBACK_IMAGE, imgSrc, rupees } from "../../utils/helpers";

const VegMark = ({ isVeg }) => (
  <span className={`grid h-4 w-4 shrink-0 place-items-center border-2 ${isVeg ? "border-green-600" : "border-red-600"}`} title={isVeg ? "Veg" : "Non-veg"}>
    <span className={`h-1.5 w-1.5 rounded-full ${isVeg ? "bg-green-600" : "bg-red-600"}`} />
  </span>
);

const FoodItem = ({ item }) => {
  const { cartItems, addToCart, removeFromCart } = useContext(StoreContext);
  const qty = cartItems[item._id] || 0;

  return (
    <article className={`flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 transition hover:shadow-lg ${!item.inStock ? "opacity-70" : ""}`}>
      <div className="relative">
        <img
          src={imgSrc(item.image)}
          alt={item.name}
          loading="lazy"
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMAGE; }}
          className={`h-44 w-full object-cover ${!item.inStock ? "grayscale" : ""}`}
        />
        <span className="absolute bottom-2 left-2 rounded-md bg-green-600 px-1.5 py-0.5 text-xs font-bold text-white">
          {item.rating?.toFixed(1)} ★
        </span>
        {!item.inStock && (
          <span className="absolute inset-0 grid place-items-center bg-black/40 text-sm font-bold uppercase tracking-wider text-white">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-2">
          <VegMark isVeg={item.isVeg} />
          <h3 className="line-clamp-1 font-semibold">{item.name}</h3>
        </div>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-gray-500">{item.description}</p>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-lg font-bold">{rupees(item.price)}</span>

          {!item.inStock ? (
            <span className="text-xs font-medium text-gray-400">Unavailable</span>
          ) : qty === 0 ? (
            <button
              onClick={() => addToCart(item._id)}
              className="rounded-lg border border-brand bg-brand-soft px-6 py-1.5 text-sm font-bold text-brand transition hover:bg-brand hover:text-white active:scale-95"
            >
              ADD
            </button>
          ) : (
            <div className="flex items-center rounded-lg bg-brand text-white">
              <button onClick={() => removeFromCart(item._id)} className="px-3 py-1.5 text-lg font-bold" aria-label="Remove one">−</button>
              <span className="min-w-5 text-center text-sm font-bold">{qty}</span>
              <button onClick={() => addToCart(item._id)} className="px-3 py-1.5 text-lg font-bold" aria-label="Add one">+</button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default FoodItem;
