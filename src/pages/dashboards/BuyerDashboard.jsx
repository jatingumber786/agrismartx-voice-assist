import { Link } from "react-router-dom";

function BuyerDashboard() {
  return (
    <div className="stack">
      <h1 className="page-title">Buyer Dashboard</h1>
      <div className="grid grid-3">
        <Link className="card" to="/crop-sales">Crop Feed</Link>
        <Link className="card" to="/marketplace">Shop</Link>
        <Link className="card" to="/my-bookings">Alerts & Activity</Link>
      </div>
    </div>
  );
}

export default BuyerDashboard;
