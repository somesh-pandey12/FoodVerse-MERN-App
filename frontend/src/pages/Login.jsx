import { useContext, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errorMessage } from "../api";
import { StoreContext } from "../context/StoreContext";
import { auth, googleProvider, signInWithPopup } from "../config/firebase";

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

  const googleLogin = async () => {
    setBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      const { data } = await api.post("/api/user/google-login", { idToken });
      finish(data);
    } catch (error) {
      if (error.code !== "auth/popup-closed-by-user") toast.error(errorMessage(error, "Google login failed"));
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

          <div className="my-6 flex items-center gap-3 text-xs text-gray-400">
            <span className="h-px flex-1 bg-gray-200" /> or <span className="h-px flex-1 bg-gray-200" />
          </div>

          <button
            onClick={googleLogin}
            disabled={busy}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 py-3 font-medium transition hover:bg-gray-50 disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
            Continue with Google
          </button>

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
