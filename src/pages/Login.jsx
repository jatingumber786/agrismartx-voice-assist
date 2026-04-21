import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginWithOtp } = useAuth();
  const [mode, setMode] = useState("email");
  const [form, setForm] = useState({ email: "", password: "", phone: "" });
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      if (mode === "email") {
        await login({ email: form.email, password: form.password });
      } else {
        await loginWithOtp({ phone: form.phone });
      }

      navigate(location.state?.from || "/dashboard");
    } catch (err) {
      setError(err.message || "Unable to login.");
    }
  }

  return (
    <div className="grid grid-2">
      <section className="card stack">
        <span className="pill">Sign in</span>
        <h1 className="page-title">Welcome Back</h1>
        <p className="page-subtitle">Use email and password or switch to phone OTP. Mock mode supports known demo users immediately.</p>
        <div className="inline">
          <button className={mode === "email" ? "" : "secondary"} type="button" onClick={() => setMode("email")}>
            Email Login
          </button>
          <button className={mode === "otp" ? "" : "secondary"} type="button" onClick={() => setMode("otp")}>
            Phone OTP
          </button>
        </div>
        <div className="banner">
          Demo accounts: <strong>farmer@agrismartx.demo</strong> / <strong>buyer@agrismartx.demo</strong> with password{" "}
          <strong>password123</strong>
        </div>
      </section>

      <section className="card">
        <form className="stack" onSubmit={handleSubmit}>
          {mode === "email" ? (
            <>
              <label className="field">
                <span>Email</span>
                <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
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
            </>
          ) : (
            <label className="field">
              <span>Phone Number</span>
              <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required />
            </label>
          )}

          {error ? <div className="danger-text">{error}</div> : null}
          <button type="submit">Login</button>
        </form>
      </section>
    </div>
  );
}

export default Login;
