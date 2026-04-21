import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getListings } from "../lib/listings";
import { formatCurrency } from "../lib/utils";

function Listings() {
  const [type, setType] = useState("");
  const [items, setItems] = useState([]);

  useEffect(() => {
    getListings({ type }).then(setItems);
  }, [type]);

  return (
    <div className="stack">
      <div className="section-header">
        <div>
          <h1 className="page-title">Agri Listings</h1>
          <p className="page-subtitle">Browse equipment, land, labor, livestock, and mixed listing inventory.</p>
        </div>
        <div className="inline">
          <select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">All Types</option>
            <option value="equipment">Equipment</option>
            <option value="land">Land</option>
            <option value="labor">Labor</option>
            <option value="livestock">Livestock</option>
            <option value="product">Product</option>
          </select>
          <Link className="button" to="/create-listing">
            Create Listing
          </Link>
        </div>
      </div>

      <div className="grid grid-3">
        {items.map((listing) => (
          <article key={listing.id} className="card stack">
            <span className="pill">{listing.type}</span>
            <h3>{listing.title}</h3>
            <p className="muted">{listing.description}</p>
            <div className="split">
              <strong>{formatCurrency(listing.price)}</strong>
              <span className="muted">per {listing.price_unit}</span>
            </div>
            <div className="split">
              <span>{listing.location}</span>
              <span className="muted">{listing.views || 0} views</span>
            </div>
            <Link className="button secondary" to={`/listings/${listing.id}`}>
              View Details
            </Link>
          </article>
        ))}
      </div>

      {!items.length ? <div className="empty-state">No listings match this filter right now.</div> : null}
    </div>
  );
}

export default Listings;
