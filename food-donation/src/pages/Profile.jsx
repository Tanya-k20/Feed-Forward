import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { changePassword } from "../services/storage";
import Avatar from "../components/Avatar";
import ImageInput from "../components/ImageInput";

export default function Profile() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone, city: user.city, bio: user.bio || "" });
  const [avatar, setAvatar] = useState(user.avatar || null);
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    setError(""); setSavedMsg("");
    if (!form.name.trim() || !/^\d{10}$/.test(form.phone) || !form.city.trim()) {
      return setError("Please check your name, 10-digit phone and city.");
    }
    setSaving(true);
    try {
      await refresh({ ...form, avatar });
      setSavedMsg("Profile updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwError(""); setPwMsg("");
    if (pwForm.next.length < 6) return setPwError("New password must be at least 6 characters.");
    if (pwForm.next !== pwForm.confirm) return setPwError("New passwords do not match.");
    setPwSaving(true);
    try {
      await changePassword(user.id, pwForm.current, pwForm.next);
      setPwMsg("Password changed successfully.");
      setPwForm({ current: "", next: "", confirm: "" });
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="container page narrow">
      <div className="profile-head">
        <Avatar name={user.name} photo={avatar} size={72} />
        <div>
          <h2>{user.name}</h2>
          <p className="muted">
            {user.role === "donor" ? "Donor" : user.role === "receiver" ? "Receiver / NGO" : "Admin"}
          </p>
          <p className="muted small">{user.email}</p>
        </div>
      </div>

      <form className="card form-card wide" onSubmit={saveProfile} style={{ marginTop: 24 }}>
        <h3>Edit profile</h3>
        {error && <div className="alert alert-error">{error}</div>}
        {savedMsg && <div className="alert alert-success">{savedMsg}</div>}
        <ImageInput value={avatar} onChange={setAvatar} label="Profile photo" />
        <label>{user.role === "donor" ? "Name / Restaurant" : "Name / Organisation"}<input name="name" value={form.name} onChange={onChange} /></label>
        <div className="row-2">
          <label>Phone<input name="phone" value={form.phone} onChange={onChange} maxLength={10} /></label>
          <label>City<input name="city" value={form.city} onChange={onChange} /></label>
        </div>
        <label>Bio<textarea name="bio" rows="3" value={form.bio} onChange={onChange} placeholder="Tell others a bit about you or your organisation" /></label>
        <button className="btn btn-block" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
      </form>

      <form className="card form-card wide" onSubmit={savePassword} style={{ marginTop: 20 }}>
        <h3>Change password</h3>
        {pwError && <div className="alert alert-error">{pwError}</div>}
        {pwMsg && <div className="alert alert-success">{pwMsg}</div>}
        <label>Current password<input type="password" value={pwForm.current} onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })} /></label>
        <div className="row-2">
          <label>New password<input type="password" value={pwForm.next} onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })} /></label>
          <label>Confirm new password<input type="password" value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} /></label>
        </div>
        <button className="btn btn-outline btn-block" disabled={pwSaving}>{pwSaving ? "Updating…" : "Update password"}</button>
      </form>
    </div>
  );
}
