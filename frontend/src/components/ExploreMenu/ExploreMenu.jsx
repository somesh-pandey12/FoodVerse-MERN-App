const CATEGORIES = [
  { name: "Burger", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=150" },
  { name: "Pizza", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=150" },
  { name: "Rolls", image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=150" },
  { name: "Pure Veg", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=150" },
  { name: "Salad", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=150" },
  { name: "Sandwich", image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=150" },
  { name: "Pasta", image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=150" },
  { name: "Noodles", image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=150" },
  { name: "Cake", image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=150" },
  { name: "Desserts", image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=150" }
];

const ExploreMenu = ({ category, setCategory }) => (
  <section id="explore-menu">
    <h2 className="mb-4 text-xl font-bold">What's on your mind?</h2>
    <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
      {CATEGORIES.map((c) => {
        const active = category === c.name;
        return (
          <button
            key={c.name}
            onClick={() => setCategory(active ? "All" : c.name)}
            className="flex shrink-0 flex-col items-center gap-2"
          >
            <img
              src={c.image}
              alt={c.name}
              className={`h-20 w-20 rounded-full object-cover transition ${active ? "ring-4 ring-brand" : "ring-1 ring-gray-200 hover:scale-105"}`}
            />
            <span className={`text-sm font-medium ${active ? "text-brand" : "text-gray-600"}`}>{c.name}</span>
          </button>
        );
      })}
    </div>
  </section>
);

export default ExploreMenu;
