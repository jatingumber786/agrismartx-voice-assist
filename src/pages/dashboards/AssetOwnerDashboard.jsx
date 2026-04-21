import { Link } from "react-router-dom";

function AssetOwnerDashboard() {
  return (
    <div className="stack">
      <h1 className="page-title">Asset Owner Dashboard</h1>
      <div className="grid grid-3">
        <Link className="card" to="/create-listing">My Assets</Link>
        <Link className="card" to="/my-bookings">Requests</Link>
        <div className="card">Earnings tracking can be derived from completed bookings totals.</div>
      </div>
    </div>
  );
}

export default AssetOwnerDashboard;
