import { useContext, useEffect, useRef, useState } from "react";
import api from "../../api";
import { StoreContext } from "../../context/StoreContext";

const GREETING = {
  role: "assistant",
  content: "Hi! I'm Arohi 👋 Your FoodVerse assistant. I can suggest dishes, track your order and answer payment questions."
};

const QUICK_REPLIES = ["Where is my order?", "Suggest something veg", "How do refunds work?", "Mujhe kuch spicy chahiye"];

const Arohi = () => {
  const { user } = useContext(StoreContext);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const send = async (text) => {
    const message = text.trim();
    if (!message || loading) return;

    // history = everything BEFORE this message (without the greeting)
    const history = messages.slice(1).map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setInput("");
    setLoading(true);

    try {
      const { data } = await api.post("/api/chat/message", { message, history });
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (error) {
      const reply = error.response?.data?.reply || "I couldn't reach the server. Please try again in a moment 🙏";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        aria-label="Chat with Arohi"
        className="fixed bottom-20 right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-gray-900 text-2xl text-white shadow-xl transition hover:scale-105 sm:bottom-6 sm:right-6"
      >
        {open ? "✕" : "💬"}
      </button>

      {open && (
        <div className="fixed inset-x-3 bottom-36 z-40 flex h-[28rem] max-h-[70vh] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-gray-200 sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-96">
          <div className="flex items-center justify-between bg-gray-900 px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-lg">🤖</span>
              <div>
                <p className="text-sm font-semibold leading-tight">Arohi</p>
                <p className="flex items-center gap-1 text-xs text-green-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400" /> Online
                </p>
              </div>
            </div>
            <button onClick={() => setMessages([GREETING])} className="text-xs text-gray-300 hover:text-white">
              Clear
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50 p-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <p className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                  m.role === "user" ? "rounded-br-sm bg-brand text-white" : "rounded-bl-sm bg-white text-gray-800 shadow-sm"
                }`}>
                  {m.content}
                </p>
              </div>
            ))}

            {loading && (
              <div className="flex gap-1 pl-1">
                {[0, 150, 300].map((d) => (
                  <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: `${d}ms` }} />
                ))}
              </div>
            )}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK_REPLIES.map((q) => (
                  <button key={q} onClick={() => send(q)} className="rounded-full border border-brand bg-white px-3 py-1 text-xs font-medium text-brand hover:bg-brand-soft">
                    {q}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-gray-100 bg-white p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder={`Ask Arohi, ${user?.name?.split(" ")[0] || "foodie"}…`}
              className="flex-1 rounded-full border border-gray-200 px-4 py-2 text-sm outline-none focus:border-brand"
            />
            <button disabled={loading || !input.trim()} className="rounded-full bg-brand px-4 text-sm font-bold text-white disabled:opacity-40">
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default Arohi;
