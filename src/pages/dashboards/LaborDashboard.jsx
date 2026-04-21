import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

function LaborDashboard() {
  const { profile } = useAuth();

  return (
    <div className="stack">
      <h1 className="page-title">Labor Dashboard</h1>
      <div className="stats">
        <div className="dashboard-card">
          <div className="muted">Availability</div>
          <h3>{profile?.availability ? "Open" : "Closed"}</h3>
        </div>
        <div className="dashboard-card">
          <div className="muted">Skills</div>
          <h3>{profile?.skills ? "Updated" : "Add profile"}</h3>
        </div>
      </div>
      <div className="grid grid-3">
        <Link className="card" to="/profile">Work Profile</Link>
        <Link className="card" to="/listings">Find Work</Link>
        <Link className="card" to="/my-bookings">Job Requests</Link>
      </div>
    </div>
  );
}

export default LaborDashboard;
