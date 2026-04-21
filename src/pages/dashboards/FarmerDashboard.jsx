import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

function FarmerDashboard() {
  const { profile, notifications } = useAuth();

  return (
    <div className="stack">
      <h1 className="page-title">Farmer Dashboard</h1>
      <div className="stats">
        <div className="dashboard-card">
          <div className="muted">Listings</div>
          <h3>{profile?.total_listings || 0}</h3>
        </div>
        <div className="dashboard-card">
          <div className="muted">Bookings</div>
          <h3>{profile?.total_bookings || 0}</h3>
        </div>
        <div className="dashboard-card">
          <div className="muted">Role</div>
          <h3>Farmer</h3>
        </div>
        <div className="dashboard-card">
          <div className="muted">Alerts</div>
          <h3>{notifications.length}</h3>
        </div>
      </div>
      <div className="grid grid-3">
        <Link className="card" to="/create-listing">My Listings</Link>
        <Link className="card" to="/post-crop">Crop Sales</Link>
        <Link className="card" to="/my-bookings">Bookings & Requests</Link>
      </div>
    </div>
  );
}

export default FarmerDashboard;
