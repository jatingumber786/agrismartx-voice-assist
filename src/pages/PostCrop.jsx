import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { createCropPost } from "../lib/cropSales";

function PostCrop() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    crop_name: "",
    quantity: "",
    unit: "quintals",
    price_per_unit: "",
    location: "",
    description: "",
  });

  async function handleSubmit(event) {
    event.preventDefault();
    await createCropPost({
      ...form,
      farmer_id: user.id,
      quantity: Number(form.quantity),
      price_per_unit: Number(form.price_per_unit),
    });
    navigate("/crop-sales");
  }

  return (
    <div className="card stack">
      <h1 className="page-title">Post Crop For Sale</h1>
      <form className="form-grid" onSubmit={handleSubmit}>
        <label className="field">
          <span>Crop Name</span>
          <input value={form.crop_name} onChange={(event) => setForm({ ...form, crop_name: event.target.value })} required />
        </label>
        <label className="field">
          <span>Quantity</span>
          <input type="number" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} required />
        </label>
        <label className="field">
          <span>Unit</span>
          <select value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })}>
            <option value="quintals">Quintals</option>
            <option value="kg">Kg</option>
            <option value="tons">Tons</option>
          </select>
        </label>
        <label className="field">
          <span>Price Per Unit</span>
          <input
            type="number"
            value={form.price_per_unit}
            onChange={(event) => setForm({ ...form, price_per_unit: event.target.value })}
            required
          />
        </label>
        <label className="field">
          <span>Location</span>
          <input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} required />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        </label>
        <div>
          <button type="submit">Post Crop</button>
        </div>
      </form>
    </div>
  );
}

export default PostCrop;
