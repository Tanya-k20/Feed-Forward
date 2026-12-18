import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) return setError("Please fill in both fields.");
    setLoading(true);
    try {
      const loggedInUser = await login(form.email, form.password);
      const fallback = loggedInUser.role === "admin" ? "/admin" : "/dashboard";
      navigate(location.state?.from || fallback);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email) => setForm({ email, password: "demo123" });

  return (
    <div className="container page auth-page">
      <form className="card form-card" onSubmit={onSubmit}>
        <h2>Welcome back</h2>
        <p className="muted">Log in to donate or claim food.</p>
        {error && <div className="alert alert-error">{error}</div>}
        <label>Email<input type="email" name="email" value={form.email} onChange={onChange} /></label>
        <label>Password<input type="password" name="password" value={form.password} onChange={onChange} /></label>
        <div className="row-between small">
          <span />
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <button className="btn btn-block" disabled={loading}>{loading ? "Logging in…" : "Login"}</button>
        <p className="small center">No account? <Link to="/register">Sign up</Link></p>
        <div className="demo-box">
          <p className="small"><strong>Demo accounts</strong> (password: demo123)</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo("donor@demo.com")}>Donor</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo("ngo@demo.com")}>Receiver (NGO)</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo("admin@demo.com")}>Admin</button>
        </div>
      </form>
    </div>
  );
}
