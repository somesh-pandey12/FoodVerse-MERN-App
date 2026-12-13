import { useEffect, useState } from "react";
import api, { errorMessage, imgSrc, rupees } from "../api";
import { useToast } from "../components/Toast";

const Foods = () => {
  const toast = useToast();
  const [foods, setFoods] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () =>
    api.get("/api/food/list").then((res) => setFoods(res.data.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const toggleStock = async (id) => {
    try {
      await api.post("/api/food/toggle-stock", { id });
      load();
    } catch (e) { toast(errorMessage(e), "error"); }
  };

  const remove = async (food) => {
    if (!window.confirm(`Delete "${food.name}" permanently?`)) return;
    try {
      await api.post("/api/food/remove", { id: food._id });
      toast("Dish deleted");
      load();
    } catch (e) { toast(errorMessage(e), "error"); }
  };

  const shown = foods.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <h1 className="page-title">Menu items <span className="muted small">({foods.length})</span></h1>
      <div className="toolbar">
        <input className="search" placeholder="Search dish…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="card table-wrap">
        {loading ? <p className="muted pad">Loading…</p> : (
          <table>
            <thead>
              <tr><th>Dish</th><th>Category</th><th>Price</th><th>Type</th><th>Availability</th><th></th></tr>
            </thead>
            <tbody>
              {shown.map((f) => (
                <tr key={f._id}>
                  <td>
                    <div className="dish-cell">
                      <img src={imgSrc(f.image)} alt="" />
                      <b>{f.name}</b>
                    </div>
                  </td>
                  <td>{f.category}</td>
                  <td>{rupees(f.price)}</td>
                  <td>{f.isVeg ? "🟢 Veg" : "🔴 Non-veg"}</td>
                  <td>
                    <button className={`switch ${f.inStock ? "on" : ""}`} onClick={() => toggleStock(f._id)} aria-label="Toggle availability">
                      <span />
                    </button>
                    <span className="small muted"> {f.inStock ? "In stock" : "Sold out"}</span>
                  </td>
                  <td><button className="btn btn-danger-outline" onClick={() => remove(f)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
};

export default Foods;
