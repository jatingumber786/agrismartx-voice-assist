import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ACTIVE_ROLES } from "../lib/roles";

function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "farmer",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      await signup(form);
      setMessage("Account created. In Supabase mode, email confirmation may still be required.");
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Unable to create account.");
    }
  }

  return (
    <div className="card stack">
      <span className="pill">Create account</span>
      <h1 className="page-title">Join AgriSmartX</h1>
      <form className="form-grid" onSubmit={handleSubmit}>
        <label className="field">
          <span>Name</span>
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        </label>
        <label className="field">
          <span>Email</span>
          <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        </label>
        <label className="field">
          <span>Phone</span>
          <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />
        </label>
        <label className="field">
          <span>Role</span>
          <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            {ACTIVE_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>
        <div className="field">
          <span>Flow note</span>
          <div className="banner">Role, name, and phone are stored in auth metadata and mirrored into the profile row.</div>
        </div>
        <div className="field" style={{ gridColumn: "1 / -1" }}>
          {error ? <div className="danger-text">{error}</div> : null}
          {message ? <div className="banner success-banner">{message}</div> : null}
          <button type="submit">Create account</button>
        </div>
      </form>
    </div>
  );
}

export default Signup;
