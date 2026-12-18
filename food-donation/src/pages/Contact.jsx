import { useState } from "react";
import { sendMessage } from "../services/storage";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return setError("Please fill in all fields.");
    setError("");
    setStatus("sending");
    await sendMessage(form);
    setStatus("sent");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="container page auth-page">
      <form className="card form-card" onSubmit={onSubmit}>
        <h2>Contact us</h2>
        <p className="muted">Questions, partnerships or feedback — we'd love to hear from you.</p>
        {error && <div className="alert alert-error">{error}</div>}
        {status === "sent" && <div className="alert alert-success">Thanks! We'll get back to you soon.</div>}
        <label>Name<input name="name" value={form.name} onChange={onChange} /></label>
        <label>Email<input type="email" name="email" value={form.email} onChange={onChange} /></label>
        <label>Message<textarea name="message" rows="4" value={form.message} onChange={onChange} /></label>
        <button className="btn btn-block" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</button>
      </form>
    </div>
  );
}
