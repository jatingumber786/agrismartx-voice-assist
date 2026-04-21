import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { createListing } from "../lib/listings";
import { uploadMultipleImages } from "../lib/storage";

function CreateListing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "equipment",
    location: "",
    price: "",
    price_unit: "day",
  });
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      const images = await uploadMultipleImages(event.target.images.files);
      const listing = await createListing({
        ...form,
        owner_id: user.id,
        price: Number(form.price),
        image_urls: images,
      });
      navigate(`/listings/${listing.id}`);
    } catch (err) {
      setError(err.message || "Unable to create listing.");
    }
  }

  return (
    <div className="card stack">
      <h1 className="page-title">Create Listing</h1>
      <p className="page-subtitle">Use this for equipment, land, labor, livestock, or product-style listings.</p>

      <form className="form-grid" onSubmit={handleSubmit}>
        <label className="field">
          <span>Title</span>
          <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
        </label>
        <label className="field">
          <span>Type</span>
          <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
            <option value="equipment">Equipment</option>
            <option value="land">Land</option>
            <option value="labor">Labor</option>
            <option value="livestock">Livestock</option>
            <option value="product">Product</option>
          </select>
        </label>
        <label className="field">
          <span>Location</span>
          <input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} required />
        </label>
        <label className="field">
          <span>Price</span>
          <input
            type="number"
            min="0"
            value={form.price}
            onChange={(event) => setForm({ ...form, price: event.target.value })}
            required
          />
        </label>
        <label className="field">
          <span>Price Unit</span>
          <select value={form.price_unit} onChange={(event) => setForm({ ...form, price_unit: event.target.value })}>
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
            <option value="unit">Unit</option>
          </select>
        </label>
        <label className="field">
          <span>Images</span>
          <input name="images" type="file" multiple accept="image/*" />
        </label>
        <label className="field" style={{ gridColumn: "1 / -1" }}>
          <span>Description</span>
          <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        </label>
        {error ? <div className="danger-text">{error}</div> : null}
        <div>
          <button type="submit">Publish Listing</button>
        </div>
      </form>
    </div>
  );
}

export default CreateListing;
