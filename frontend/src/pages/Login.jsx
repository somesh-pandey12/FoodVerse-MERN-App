import {
  GoogleOAuthProvider,
  GoogleLogin,
} from "@react-oauth/google";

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

  const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
    console.log("Google Client ID loaded:", Boolean(googleClientId));

  const [mode, setMode] = useState("login");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  if (token) {
    return <Navigate to={redirectTo} replace />;
  }

  const onChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const finish = (data) => {
    if (!data?.success || !data?.token || !data?.user) {
      toast.error(data?.message || "Authentication failed");
      return;
    }

    login(data.token, data.user);

    toast.success(
      `Welcome, ${data.user.name?.split(" ")[0] || "User"}!`
    );

    navigate(redirectTo, { replace: true });
  };

  // Email and password login / signup
  const submit = async (e) => {
    e.preventDefault();

    if (busy || googleBusy) return;

    setBusy(true);

    try {
      const endpoint =
        mode === "login"
          ? "/api/user/login"
          : "/api/user/register";

      const { data } = await api.post(endpoint, {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      finish(data);
    } catch (error) {
      toast.error(
        errorMessage(error, "Could not reach the server")
      );
    } finally {
      setBusy(false);
    }
  };

  // Google login and signup
  const handleGoogleLogin = async (credentialResponse) => {
    if (busy || googleBusy) return;

    try {
      setGoogleBusy(true);

      const credential = credentialResponse?.credential;

      if (!credential) {
        toast.error("Google credential not received");
        return;
      }

      const { data } = await api.post(
        "/api/user/google-login",
        { credential }
      );

      finish(data);
    } catch (error) {
      toast.error(
        errorMessage(error, "Google login failed")
      );
    } finally {
      setGoogleBusy(false);
    }
  };

  const input =
    "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-brand";

  return (
    <div className="grid min-h-screen lg:grid-cols-2">

      {/* Left Brand Panel */}
      <div
        className="relative hidden bg-cover bg-center lg:block"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200)",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

        <div className="absolute bottom-12 left-12 right-12 text-white">
          <p className="text-5xl font-extrabold italic">
            foodverse
          </p>

          <p className="mt-3 text-2xl font-semibold">
            Hungry? Get your favourite food delivered fast.
          </p>

          <p className="mt-2 text-white/80">
            Fresh meals · Live order tracking · Easy payments
          </p>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">

          <p className="mb-8 text-4xl font-extrabold italic text-brand lg:hidden">
            foodverse
          </p>

          <h1 className="text-3xl font-bold">
            {mode === "login"
              ? "Welcome back"
              : "Create your account"}
          </h1>

          <p className="mb-8 mt-1 text-gray-500">
            {mode === "login"
              ? "Login to order your favourite food"
              : "Sign up to start ordering in a minute"}
          </p>

          {/* Login and Signup Form */}
          <form onSubmit={submit} className="space-y-4">

            {mode === "signup" && (
              <input
                name="name"
                type="text"
                value={form.name}
                onChange={onChange}
                placeholder="Full name"
                autoComplete="name"
                required
                className={input}
              />
            )}

            <input
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              placeholder="Email address"
              autoComplete="email"
              required
              className={input}
            />

            <input
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              placeholder="Password (min 6 characters)"
              autoComplete={
                mode === "login"
                  ? "current-password"
                  : "new-password"
              }
              required
              minLength={6}
              className={input}
            />

            <button
              type="submit"
              disabled={busy || googleBusy}
              className="w-full cursor-pointer rounded-xl bg-brand py-3 font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
            >
              {busy
                ? "Please wait..."
                : mode === "login"
                ? "Login"
                : "Create account"}
            </button>

          </form>

          {/* Google Login */}
          {googleClientId && (
            <GoogleOAuthProvider
              clientId={googleClientId}
              onScriptLoadError={() =>
                toast.error("Unable to load Google Sign-In")
              }
            >
              {/* Divider */}
              <div className="my-6 flex items-center gap-3 text-xs text-gray-400">
                <span className="h-px flex-1 bg-gray-200" />

                OR

                <span className="h-px flex-1 bg-gray-200" />
              </div>

              {/* Google Sign In Button */}
              <div className="flex w-full items-center justify-center">

                {googleBusy ? (
                  <div className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 py-3">

                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-brand" />

                    <span className="text-sm font-medium text-gray-600">
                      Signing in with Google...
                    </span>

                  </div>
                ) : (
                  <div
                    className={
                      busy
                        ? "pointer-events-none opacity-50"
                        : ""
                    }
                  >
                    <GoogleLogin
                      onSuccess={handleGoogleLogin}
                      onError={() => {
                        toast.error(
                          "Google login failed. Please try again."
                        );
                      }}
                      theme="outline"
                      size="large"
                      shape="rectangular"
                      text="continue_with"
                      logo_alignment="left"
                      ux_mode="popup"
                    />
                  </div>
                )}

              </div>
            </GoogleOAuthProvider>
          )}

          {/* Switch Login and Signup */}
          <p className="mt-8 text-center text-sm text-gray-500">
            {mode === "login"
              ? "New to FoodVerse?"
              : "Already have an account?"}{" "}

            <button
              type="button"
              disabled={busy || googleBusy}
              onClick={() => {
                setMode(
                  mode === "login" ? "signup" : "login"
                );

                setForm({
                  name: "",
                  email: "",
                  password: "",
                });
              }}
              className="cursor-pointer font-semibold text-brand hover:underline"
            >
              {mode === "login"
                ? "Create account"
                : "Login"}
            </button>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Login;