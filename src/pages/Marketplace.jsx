import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createMarketplaceItem, getMarketplaceItems, MARKETPLACE_CATEGORIES } from "../lib/marketplace";
import { formatCurrency } from "../lib/utils";
import { useAuth } from "../contexts/AuthContext";

function Marketplace() {
  const { user, profile } = useAuth();
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ category: "", maxPrice: "" });
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "seed",
    price: "",
    stock: "",
  });

  async function load() {
    const next = await getMarketplaceItems(filters);
    setItems(next);
  }

  useEffect(() => {
    load();
  }, [filters.category, filters.maxPrice]);

  async function handleCreate(event) {
    event.preventDefault();
    await createMarketplaceItem({
      seller_id: user.id,
      seller_name: profile?.name,
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      image_urls: [],
    });
    setForm({ title: "", description: "", category: "seed", price: "", stock: "" });
    await load();
  }

  return (
    <div className="grid grid-2">
      <section className="card stack">
        <h1 className="page-title">Marketplace</h1>
        <p className="page-subtitle">Browse agricultural products by category and price, or add inventory as a dealer or seller.</p>
        <div className="inline">
          <select value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })}>
            <option value="">All Categories</option>
            {MARKETPLACE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <input
            placeholder="Max price"
            type="number"
            value={filters.maxPrice}
            onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })}
          />
        </div>
        <div className="list">
          {items.map((item) => (
            <article key={item.id} className="info-panel stack">
              <div className="split">
                <strong>{item.title}</strong>
                <span className="pill">{item.category}</span>
              </div>
              <p className="muted">{item.description}</p>
              <div className="split">
                <span>{formatCurrency(item.price)}</span>
                <span className="muted">Stock: {item.stock}</span>
              </div>
              <Link className="button secondary" to={`/marketplace/${item.id}`}>
                View Product
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="card stack">
        <h2>Add Marketplace Item</h2>
        <form className="stack" onSubmit={handleCreate}>
          <label className="field">
            <span>Title</span>
            <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          </label>
          <label className="field">
            <span>Category</span>
            <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              {MARKETPLACE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Price</span>
            <input type="number" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required />
          </label>
          <label className="field">
            <span>Stock</span>
            <input type="number" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} required />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </label>
          <button type="submit">Save Item</button>
        </form>
      </section>
    </div>
  );
}

export default Marketplace;
