import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api";
import { useToast } from "../components/Toast";

const CATEGORIES = ["Burger", "Rolls", "Pizza", "Pure Veg", "Salad", "Sandwich", "Pasta", "Noodles", "Cake", "Desserts"];

const AddFood = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState({ name: "", description: "", price: "", category: "Burger", isVeg: "true" });

  // preview the chosen photo and free memory afterwards
  const preview = useMemo(() => (image ? URL.createObjectURL(image) : ""), [image]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const onChange = (e) => setData({ ...data, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!image) return toast("Please select a dish photo", "error");

    const form = new FormData();
    Object.entries(data).forEach(([k, v]) => form.append(k, v));
    form.append("image", image);

    setBusy(true);
    try {
      await api.post("/api/food/add", form);
      toast("Dish added to menu 🎉");
      navigate("/foods");
    } catch (err) {
      toast(errorMessage(err, "Could not add dish"), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="page-title">Add new dish</h1>
      <form className="card form-card" onSubmit={submit}>
        <label>Dish photo (max 2 MB)</label>
        <label className="upload-box">
          {preview ? <img src={preview} alt="preview" /> : <span>📷 Click to upload</span>}
          <input type="file" accept="image/*" hidden onChange={(e) => setImage(e.target.files[0])} />
        </label>

        <label>Name</label>
        <input name="name" required value={data.name} onChange={onChange} placeholder="e.g. Paneer Butter Masala" />

        <label>Description</label>
        <textarea name="description" required rows={3} value={data.description} onChange={onChange} placeholder="Short, tasty description" />

        <div className="row">
          <div>
            <label>Category</label>
            <select name="category" value={data.category} onChange={onChange}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label>Price (₹)</label>
            <input name="price" type="number" min="1" required value={data.price} onChange={onChange} placeholder="199" />
          </div>
          <div>
            <label>Type</label>
            <select name="isVeg" value={data.isVeg} onChange={onChange}>
              <option value="true">Veg</option>
              <option value="false">Non-veg</option>
            </select>
          </div>
        </div>

        <button className="btn btn-primary" disabled={busy}>{busy ? "Adding…" : "Add dish"}</button>
      </form>
    </>
  );
};

export default AddFood;
