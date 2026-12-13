import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useToast } from "../components/Toast";

const DeliveryPartners = () => {
  const toast = useToast();
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    api.get("/api/delivery/all").then((res) => setPartners(res.data.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const approve = async (id) => {
    try {
      await api.post("/api/delivery/approve", { id });
      toast("Partner approved");
      load();
    } catch (e) { toast(errorMessage(e), "error"); }
  };

  return (
    <>
      <h1 className="page-title">Delivery partners</h1>
      <div className="card table-wrap">
        {loading ? <p className="muted pad">Loading…</p> : partners.length === 0 ? (
          <p className="muted pad">No delivery partners have registered yet.</p>
        ) : (
          <table>
            <thead><tr><th>Name</th><th>Phone</th><th>Vehicle</th><th>Deliveries</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {partners.map((p) => (
                <tr key={p._id}>
                  <td><b>{p.name}</b><div className="muted small">{p.email}</div></td>
                  <td>{p.phone}</td>
                  <td>{p.vehicleNumber || "—"}</td>
                  <td>{p.totalDeliveries}</td>
                  <td><span className={`badge ${p.isApproved ? "badge-Delivered" : "badge-Preparing"}`}>{p.isApproved ? p.status : "Pending approval"}</span></td>
                  <td>{!p.isApproved && <button className="btn btn-primary" onClick={() => approve(p._id)}>Approve</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
};

export default DeliveryPartners;
