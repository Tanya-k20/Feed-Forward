import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const empty = { name: "", email: "", phone: "", city: "", password: "", confirm: "", role: "donor" };

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.city.trim()) return "All fields are required.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return "Enter a valid email.";
    if (!/^\d{10}$/.test(form.phone)) return "Phone must be 10 digits.";
    if (form.password.length < 6) return "Password must be at least 6 characters.";
    if (form.password !== form.confirm) return "Passwords do not match.";
    return "";
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const msg = validate();
    if (msg) return setError(msg);
    setError("");
    setLoading(true);
    try {
      const { confirm, ...data } = form;
      const user = await register(data);
      navigate(user.role === "donor" ? "/donate" : "/donations");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page auth-page">
      <form className="card form-card" onSubmit={onSubmit}>
        <h2>Create an account</h2>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="role-toggle">
          <button type="button" className={form.role === "donor" ? "active" : ""} onClick={() => setForm({ ...form, role: "donor" })}>
            🍽️ I want to donate
          </button>
          <button type="button" className={form.role === "receiver" ? "active" : ""} onClick={() => setForm({ ...form, role: "receiver" })}>
            🤝 I'm an NGO / volunteer
          </button>
        </div>

        <label>{form.role === "donor" ? "Name / Restaurant" : "Organisation name"}<input name="name" value={form.name} onChange={onChange} /></label>
        <label>Email<input type="email" name="email" value={form.email} onChange={onChange} /></label>
        <div className="row-2">
          <label>Phone<input name="phone" value={form.phone} onChange={onChange} maxLength={10} /></label>
          <label>City<input name="city" value={form.city} onChange={onChange} /></label>
        </div>
        <div className="row-2">
          <label>Password<input type="password" name="password" value={form.password} onChange={onChange} /></label>
          <label>Confirm<input type="password" name="confirm" value={form.confirm} onChange={onChange} /></label>
        </div>
        <button className="btn btn-block" disabled={loading}>{loading ? "Creating…" : "Sign up"}</button>
        <p className="small center">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}
