import { useContext, useMemo, useState } from "react";
import { StoreContext } from "../../context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";

const SORTS = {
  relevance: () => 0,
  rating: (a, b) => b.rating - a.rating,
  priceLow: (a, b) => a.price - b.price,
  priceHigh: (a, b) => b.price - a.price
};

const Skeleton = () => (
  <div className="animate-pulse overflow-hidden rounded-2xl bg-white ring-1 ring-gray-100">
    <div className="h-44 bg-gray-200" />
    <div className="space-y-3 p-4">
      <div className="h-4 w-2/3 rounded bg-gray-200" />
      <div className="h-3 w-full rounded bg-gray-100" />
      <div className="h-8 w-1/3 rounded bg-gray-200" />
    </div>
  </div>
);

const Chip = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
      active ? "border-brand bg-brand-soft text-brand" : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
    }`}
  >
    {children}
  </button>
);

const FoodDisplay = ({ category }) => {
  const { food_list, foodLoading, menuError, retryMenu } = useContext(StoreContext);
  const [search, setSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [topRated, setTopRated] = useState(false);
  const [sort, setSort] = useState("relevance");

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return food_list
      .filter((f) => category === "All" || f.category === category)
      .filter((f) => !vegOnly || f.isVeg)
      .filter((f) => !topRated || f.rating >= 4)
      .filter((f) => !q || f.name.toLowerCase().includes(q) || f.description.toLowerCase().includes(q))
      .sort(SORTS[sort]);
  }, [food_list, category, search, vegOnly, topRated, sort]);

  return (
    <section id="food-display" className="mt-10">
      <h2 className="mb-4 text-xl font-bold">{category === "All" ? "Order online" : category}</h2>

      <div className="mb-6 space-y-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍  Search for dishes, e.g. paneer, burger…"
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand"
        />
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          <Chip active={vegOnly} onClick={() => setVegOnly(!vegOnly)}>🟢 Pure Veg</Chip>
          <Chip active={topRated} onClick={() => setTopRated(!topRated)}>⭐ Rating 4.0+</Chip>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="shrink-0 rounded-full border border-gray-200 bg-white px-4 py-1.5 text-sm font-medium text-gray-600 outline-none"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="rating">Rating: High to Low</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="priceHigh">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {foodLoading
          ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} />)
          : list.map((item) => <FoodItem key={item._id} item={item} />)}
      </div>

      {menuError && (
        <div role="alert" className="rounded-2xl bg-white py-10 text-center">
          <p className="font-semibold">The menu is temporarily unavailable.</p>
          <p className="mt-1 text-sm text-gray-500">The server may be starting. Try again in a minute.</p>
          <button type="button" onClick={retryMenu} className="mt-4 rounded-full bg-brand px-5 py-2 text-white">Retry menu</button>
        </div>
      )}
      {!foodLoading && !menuError && list.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <p className="text-4xl">🍽️</p>
          <p className="mt-2 font-semibold">No dishes found</p>
          <p className="text-sm text-gray-500">Try a different category or clear the filters.</p>
        </div>
      )}
    </section>
  );
};

export default FoodDisplay;
