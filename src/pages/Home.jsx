import { Link } from "react-router-dom";
import { ACTIVE_ROLES } from "../lib/roles";

function Home() {
  return (
    <div className="stack">
      <section className="hero">
        <div className="hero-card stack">
          <span className="pill">Frontend-only Agri Marketplace</span>
          <h1>Trade, Rent, Hire, And Sell Across The Farm Economy.</h1>
          <p className="page-subtitle">
            AgriSmartX brings farmers, labor, asset owners, dealers, and buyers into one role-aware platform with direct
            Supabase-backed data flows.
          </p>
          <div className="inline">
            <Link className="button" to="/signup">
              Create account
            </Link>
            <Link className="button secondary" to="/listings">
              Browse listings
            </Link>
          </div>
        </div>

        <div className="hero-card stack">
          <h2>Supported Roles</h2>
          {ACTIVE_ROLES.map((role) => (
            <div key={role} className="split">
              <strong>{role.replace("_", " ")}</strong>
              <span className="pill">Active</span>
            </div>
          ))}
          <div className="banner">Legacy role aliases are normalized to keep older records compatible.</div>
        </div>
      </section>

      <section className="stats">
        <div className="dashboard-card">
          <div className="muted">Services</div>
          <h3>9 Core Modules</h3>
          <p className="muted">Auth, listings, bookings, notifications, marketplace, crop sales, reviews, storage, profiles.</p>
        </div>
        <div className="dashboard-card">
          <div className="muted">Apps In Repo</div>
          <h3>1 Frontend</h3>
          <p className="muted">No custom backend server is required inside this project.</p>
        </div>
        <div className="dashboard-card">
          <div className="muted">Backend Dependency</div>
          <h3>Supabase</h3>
          <p className="muted">Auth, Postgres tables, and storage are prepared through direct client calls.</p>
        </div>
        <div className="dashboard-card">
          <div className="muted">Mock Readiness</div>
          <h3>Runnable Locally</h3>
          <p className="muted">The app includes local mock persistence when environment keys are not configured.</p>
        </div>
      </section>
    </div>
  );
}

export default Home;
