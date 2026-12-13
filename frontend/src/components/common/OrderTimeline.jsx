const STEPS = [
  { key: "Order Placed", icon: "🧾", text: "Order confirmed" },
  { key: "Preparing", icon: "👨‍🍳", text: "Preparing your food" },
  { key: "Out for Delivery", icon: "🛵", text: "On the way" },
  { key: "Delivered", icon: "🏠", text: "Delivered" }
];

const OrderTimeline = ({ status }) => {
  if (status === "Cancelled") {
    return <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">This order was cancelled.</div>;
  }

  const current = STEPS.findIndex((s) => s.key === status);

  return (
    <ol className="space-y-0">
      {STEPS.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step.key} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span className={`grid h-9 w-9 place-items-center rounded-full text-base ${done ? "bg-green-500 text-white" : "bg-gray-100 text-gray-400"}`}>
                {done ? "✓" : step.icon}
              </span>
              {i < STEPS.length - 1 && <span className={`h-8 w-0.5 ${i < current ? "bg-green-500" : "bg-gray-200"}`} />}
            </div>
            <div className="pb-6 pt-1.5">
              <p className={`text-sm font-semibold ${done ? "text-gray-900" : "text-gray-400"}`}>{step.key}</p>
              <p className="text-xs text-gray-500">{step.text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default OrderTimeline;
