import { useContext, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errorMessage } from "../api";
import { StoreContext } from "../context/StoreContext";

const Login = () => {
  const { token, login } = useContext(StoreContext);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);

  if (token) return <Navigate to={redirectTo} replace />;

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const finish = (data) => {
    login(data.token, data.user);
    toast.success(`Welcome, ${data.user.name.split(" ")[0]}!`);
    navigate(redirectTo, { replace: true });
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const endpoint = mode === "login" ? "/api/user/login" : "/api/user/register";
      const { data } = await api.post(endpoint, form);
      finish(data);
    } catch (error) {
      toast.error(errorMessage(error, "Could not reach the server"));
    } finally {
      setBusy(false);
    }
  };


  const input = "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-brand";

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* left: brand panel */}
      <div
        className="relative hidden bg-cover bg-center lg:block"
        style={{ backgroundImage: "url(https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200)" }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <p className="text-5xl font-extrabold italic">foodverse</p>
          <p className="mt-3 text-2xl font-semibold">Hungry? Get your favourite food delivered fast.</p>
          <p className="mt-2 text-white/80">Fresh meals · Live order tracking · Easy payments</p>
        </div>
      </div>

      {/* right: form */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <p className="mb-8 text-4xl font-extrabold italic text-brand lg:hidden">foodverse</p>
          <h1 className="text-3xl font-bold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="mb-8 mt-1 text-gray-500">
            {mode === "login" ? "Login to order your favourite food" : "Sign up to start ordering in a minute"}
          </p>

          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <input name="name" value={form.name} onChange={onChange} placeholder="Full name" required className={input} />
            )}
            <input name="email" type="email" value={form.email} onChange={onChange} placeholder="Email address" required className={input} />
            <input name="password" type="password" value={form.password} onChange={onChange} placeholder="Password (min 6 characters)" required minLength={6} className={input} />

            <button disabled={busy} className="w-full rounded-xl bg-brand py-3 font-bold text-white transition hover:bg-brand-dark disabled:opacity-60">
              {busy ? "Please wait…" : mode === "login" ? "Login" : "Create account"}
            </button>
          </form>


          <p className="mt-8 text-center text-sm text-gray-500">
            {mode === "login" ? "New to FoodVerse?" : "Already have an account?"}{" "}
            <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="font-semibold text-brand">
              {mode === "login" ? "Create account" : "Login"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
