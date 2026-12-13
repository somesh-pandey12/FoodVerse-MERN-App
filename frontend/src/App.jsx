import { useContext } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";

import { StoreContext } from "./context/StoreContext";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import CartBar from "./components/common/CartBar";
import Somu from "./components/Somu/Somu";

import Login from "./pages/Login";
import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import MyOrders from "./pages/MyOrders";
import OrderTracking from "./pages/OrderTracking";

// Everything inside needs a logged-in user, otherwise we send them to /login first
const ProtectedLayout = () => {
  const { token, authLoading } = useContext(StoreContext);
  const location = useLocation();

  if (authLoading) {
    return <div className="grid min-h-screen place-items-center text-gray-400">Loading FoodVerse…</div>;
  }
  if (!token) return <Navigate to="/login" state={{ from: location.pathname }} replace />;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <Footer />
      <CartBar />
      <Somu />
    </div>
  );
};

const App = () => (
  <Routes>
    <Route path="/login" element={<Login />} />

    <Route element={<ProtectedLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-success/:id" element={<OrderSuccess />} />
      <Route path="/orders" element={<MyOrders />} />
      <Route path="/orders/:id" element={<OrderTracking />} />
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
