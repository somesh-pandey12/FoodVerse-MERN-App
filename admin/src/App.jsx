import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import Foods from "./pages/Foods";
import AddFood from "./pages/AddFood";
import DeliveryPartners from "./pages/DeliveryPartners";

const App = () => {
  const { token, admin, loading } = useAuth();

  if (loading) return <div className="center-screen muted">Loading…</div>;

  if (!token || !admin) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/foods" element={<Foods />} />
        <Route path="/foods/add" element={<AddFood />} />
        <Route path="/delivery-partners" element={<DeliveryPartners />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
};

export default App;
