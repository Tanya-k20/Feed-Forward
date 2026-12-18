import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createDonation } from "../services/storage";
import ImageInput from "../components/ImageInput";

const categories = ["Cooked Food", "Bakery", "Fruits & Vegetables", "Groceries", "Dairy", "Other"];

const toLocalInput = (date) => {
  const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
};

export default function Donate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    category: "Cooked Food",
    foodType: "Veg",
    quantity: "",
    expiresAt: toLocalInput(new Date(Date.now() + 4 * 3600000)),
    address: "",
    city: user.city || "",
    notes: "",
  });
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.quantity.trim() || !form.address.trim() || !form.city.trim()) {
      return setError("Please fill in all required fields.");
    }
    if (new Date(form.expiresAt) <= new Date()) return setError("Best-before time must be in the future.");
    setError("");
    setLoading(true);
    try {
      await createDonation({ ...form, expiresAt: new Date(form.expiresAt).toISOString(), photo }, user);
      setSuccess(true);
      setTimeout(() => navigate("/dashboard"), 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page">
      <form className="card form-card wide" onSubmit={onSubmit}>
        <h2>Donate food</h2>
        <p className="muted">Fill in the details so receivers know what's available.</p>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">Thank you! Your donation is live. Redirecting…</div>}

        <ImageInput value={photo} onChange={setPhoto} />

        <label>Food item *<input name="title" placeholder="e.g. Veg pulao" value={form.title} onChange={onChange} /></label>
        <div className="row-3">
          <label>Category
            <select name="category" value={form.category} onChange={onChange}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Type
            <select name="foodType" value={form.foodType} onChange={onChange}>
              <option>Veg</option>
              <option>Non-Veg</option>
            </select>
          </label>
          <label>Quantity *<input name="quantity" placeholder="e.g. 30 plates / 10 kg" value={form.quantity} onChange={onChange} /></label>
        </div>
        <label>Best before *<input type="datetime-local" name="expiresAt" value={form.expiresAt} onChange={onChange} /></label>
        <div className="row-2">
          <label>Pickup address *<input name="address" value={form.address} onChange={onChange} /></label>
          <label>City *<input name="city" value={form.city} onChange={onChange} /></label>
        </div>
        <label>Notes<textarea name="notes" rows="3" placeholder="Packaging, pickup timings, etc." value={form.notes} onChange={onChange} /></label>
        <button className="btn btn-block" disabled={loading || success}>{loading ? "Posting…" : "Post donation"}</button>
      </form>
    </div>
  );
}
