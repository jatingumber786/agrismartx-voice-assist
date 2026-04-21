import { Link } from "react-router-dom";

function DealerDashboard() {
  return (
    <div className="stack">
      <h1 className="page-title">Dealer Dashboard</h1>
      <div className="grid grid-3">
        <Link className="card" to="/marketplace">Inventory</Link>
        <Link className="card" to="/my-bookings">Sales</Link>
        <Link className="card" to="/marketplace">Purchases</Link>
      </div>
    </div>
  );
}

export default DealerDashboard;
