const perks = [
  ["🛵", "Free delivery", "Orders above ₹499"],
  ["💵", "Easy payment", "Online or on delivery"],
  ["🥗", "Your choice", "Veg and non-veg"],
];

export default function Hero() {
  return (
    <section className="mb-10">
      <div className="grid items-center gap-6 rounded-3xl bg-brand px-6 py-12 text-white sm:grid-cols-2 sm:px-12">
        <div>
          <p className="mb-3 text-sm font-semibold text-amber-300">Food Junction</p>
          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">Bhookh lagi? Order karo.</h1>
          <p className="mt-4 text-white/80">Apna favourite khana chuno, hum ghar tak pahunchayenge.</p>
          <button
            onClick={() => window.scrollBy({ top: 500, behavior: "smooth" })}
            className="mt-6 rounded-full bg-amber-400 px-7 py-3 font-bold text-black hover:bg-amber-300"
          >
            Menu dekho
          </button>
        </div>
        <div className="hidden text-center text-9xl sm:block" aria-hidden="true">🍛</div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {perks.map(([icon, title, text]) => (
          <div key={title} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
            <span className="text-3xl">{icon}</span>
            <div>
              <p className="font-bold">{title}</p>
              <p className="text-sm text-gray-500">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}