import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getMarketplaceItems, incrementMarketplaceViews } from "../lib/marketplace";
import { formatCurrency } from "../lib/utils";

function MarketplaceDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);

  useEffect(() => {
    async function load() {
      const items = await getMarketplaceItems();
      const record = items.find((entry) => entry.id === id) || null;
      setItem(record);
      if (record) {
        await incrementMarketplaceViews(id);
      }
    }

    load();
  }, [id]);

  if (!item) {
    return <div className="card">Marketplace item not found.</div>;
  }

  return (
    <div className="card stack">
      <span className="pill">{item.category}</span>
      <h1 className="page-title">{item.title}</h1>
      <p className="page-subtitle">{item.description}</p>
      <div className="split">
        <strong>{formatCurrency(item.price)}</strong>
        <span className="muted">Stock: {item.stock}</span>
      </div>
      <div className="banner">Product detail pages are frontend-driven and depend on marketplace rows plus image storage availability.</div>
    </div>
  );
}

export default MarketplaceDetail;
