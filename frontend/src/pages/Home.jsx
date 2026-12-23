import { useContext, useState } from "react";
import { StoreContext } from "../context/StoreContext";
import Hero from "../components/Hero/Hero";
import ExploreMenu from "../components/ExploreMenu/ExploreMenu";
import FoodDisplay from "../components/FoodDisplay/FoodDisplay";

const Home = () => {
  const { user } = useContext(StoreContext);
  const [category, setCategory] = useState("All");

  return (
    <div>
      <section className="relative mb-10 overflow-hidden rounded-3xl bg-gradient-to-r from-brand to-orange-500 px-6 py-10 text-white sm:px-12 sm:py-14">
        <p className="text-sm font-medium text-white/80">Hey {user?.name?.split(" ")[0]} 👋</p>
        <h1 className="mt-1 max-w-lg text-3xl font-extrabold leading-tight sm:text-4xl">
          Order your favourite food, delivered hot.
        </h1>
        <p className="mt-3 max-w-md text-white/90">Free delivery on orders above ₹499. Pay online or on delivery.</p>
        <a href="#food-display" className="mt-6 inline-block rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-brand shadow">
          Explore menu
        </a>
        <span className="pointer-events-none absolute -bottom-6 right-4 text-[8rem] opacity-20 sm:text-[11rem]">🍔</span>
      </section>

      <ExploreMenu category={category} setCategory={setCategory} />
      <FoodDisplay category={category} />
    </div>
  );
};

export default Home;
