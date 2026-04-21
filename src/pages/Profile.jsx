import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

function Profile() {
  const { profile, updateProfile, notifications } = useAuth();
  const [form, setForm] = useState({
    name: profile?.name || "",
    phone: profile?.phone || "",
    location: profile?.location || "",
    state: profile?.state || "",
    pincode: profile?.pincode || "",
    skills: profile?.skills || "",
    availability: profile?.availability ?? true,
    profile_image: profile?.profile_image || "",
  });
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    await updateProfile(form);
    setMessage("Profile updated.");
  }

  return (
    <div className="grid grid-2">
      <section className="card stack">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Update contact details, location, avatar link, and labor work profile settings.</p>
        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>Name</span>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <label className="field">
            <span>Phone</span>
            <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
          </label>
          <label className="field">
            <span>Location</span>
            <input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
          </label>
          <label className="field">
            <span>State</span>
            <input value={form.state} onChange={(event) => setForm({ ...form, state: event.target.value })} />
          </label>
          <label className="field">
            <span>Pincode</span>
            <input value={form.pincode} onChange={(event) => setForm({ ...form, pincode: event.target.value })} />
          </label>
          <label className="field">
            <span>Profile Image URL</span>
            <input value={form.profile_image} onChange={(event) => setForm({ ...form, profile_image: event.target.value })} />
          </label>
          <label className="field">
            <span>Skills</span>
            <textarea value={form.skills} onChange={(event) => setForm({ ...form, skills: event.target.value })} />
          </label>
          <label className="field">
            <span>Availability</span>
            <select
              value={String(form.availability)}
              onChange={(event) => setForm({ ...form, availability: event.target.value === "true" })}
            >
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </label>
          {message ? <div className="banner success-banner">{message}</div> : null}
          <button type="submit">Save Profile</button>
        </form>
      </section>

      <section className="card stack">
        <h2>Account Snapshot</h2>
        <div className="info-panel">
          <strong>Role</strong>
          <p className="muted">{profile?.role}</p>
        </div>
        <div className="info-panel">
          <strong>Verification</strong>
          <p className="muted">{profile?.is_verified ? "Verified" : "Pending verification"}</p>
        </div>
        <div className="info-panel">
          <strong>Notifications</strong>
          <p className="muted">{notifications.length} total alerts</p>
        </div>
      </section>
    </div>
  );
}

export default Profile;
