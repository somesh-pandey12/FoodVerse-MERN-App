import { useEffect, useState } from "react";
import api, { rupees } from "../api";
import { useAuth } from "../context/AuthContext";

const STATUS_ORDER = ["Order Placed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

const Stat = ({ icon, label, value, tone }) => (
  <div className="card stat">
    <span className={`stat-icon ${tone}`}>{icon}</span>
    <div>
      <p className="muted small">{label}</p>
      <p className="stat-value">{value}</p>
    </div>
  </div>
);

const BarChart = ({ days }) => {
  const max = Math.max(...days.map((d) => d.revenue), 1);
  return (
    <div className="bars">
      {days.map((d) => (
        <div key={d.date} className="bar-col" title={`${d.orders} orders · ${rupees(d.revenue)}`}>
          <span className="bar-amount">{d.revenue ? rupees(d.revenue) : ""}</span>
          <div className="bar" style={{ height: `${Math.max((d.revenue / max) * 100, d.revenue ? 4 : 1)}%` }} />
          <span className="bar-label">{new Date(d.date).toLocaleDateString("en-IN", { weekday: "short" })}</span>
        </div>
      ))}
    </div>
  );
};

const Dashboard = () => {
  const { socket } = useAuth();
  const [stats, setStats] = useState(null);

  const load = () => api.get("/api/order/stats").then((res) => setStats(res.data.data)).catch(() => {});

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on("order:new", load);
    socket.on("order:updated", load);
    return () => { socket.off("order:new", load); socket.off("order:updated", load); };
  }, [socket]);

  if (!stats) return <p className="muted">Loading dashboard…</p>;

  return (
    <>
      <h1 className="page-title">Dashboard</h1>

      <div className="grid-4">
        <Stat icon="🧾" tone="blue" label="Orders today" value={stats.todayOrders} />
        <Stat icon="💰" tone="green" label="Revenue today" value={rupees(stats.todayRevenue)} />
        <Stat icon="📈" tone="orange" label="Total revenue" value={rupees(stats.totalRevenue)} />
        <Stat icon="👥" tone="purple" label="Customers" value={stats.customers} />
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Revenue · last 7 days</h3>
          <BarChart days={stats.last7Days} />
        </div>

        <div className="card">
          <h3>Orders by status</h3>
          <ul className="plain-list">
            {STATUS_ORDER.map((s) => (
              <li key={s}>
                <span className={`badge badge-${s.replace(/\s/g, "")}`}>{s}</span>
                <b>{stats.statusCounts[s] || 0}</b>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h3>Top selling dishes</h3>
        {stats.topItems.length === 0 ? (
          <p className="muted">No sales yet.</p>
        ) : (
          <ul className="plain-list">
            {stats.topItems.map((t, i) => (
              <li key={t.name}><span>{i + 1}. {t.name}</span><b>{t.qty} sold</b></li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default Dashboard;
