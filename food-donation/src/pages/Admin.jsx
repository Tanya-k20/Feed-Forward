import { useEffect, useState } from "react";
import Avatar from "../components/Avatar";
import DonationCard from "../components/DonationCard";
import {
  adminDeleteUser, adminListUsers, adminSetUserStatus, deleteDonation,
  getDonations, getMessages, getPlatformStats,
} from "../services/storage";

const TABS = ["Overview", "Users", "Donations", "Messages"];

export default function Admin() {
  const [tab, setTab] = useState("Overview");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [userSearch, setUserSearch] = useState("");

  const loadAll = () => {
    getPlatformStats().then(setStats);
    adminListUsers().then(setUsers);
    getDonations().then(setDonations);
    getMessages().then(setMessages);
  };
  useEffect(() => { loadAll(); }, []);

  const toggleStatus = async (u) => {
    await adminSetUserStatus(u.id, u.status === "active" ? "suspended" : "active");
    loadAll();
  };
  const removeUser = async (u) => {
    if (!window.confirm(`Delete ${u.name}'s account permanently?`)) return;
    await adminDeleteUser(u.id);
    loadAll();
  };
  const removeDonation = async (d) => {
    if (!window.confirm(`Delete donation "${d.title}"?`)) return;
    await deleteDonation(d.id);
    loadAll();
  };

  const filteredUsers = users.filter((u) =>
    !userSearch || [u.name, u.email, u.city].some((f) => f?.toLowerCase().includes(userSearch.toLowerCase()))
  );

  return (
    <div className="container page">
      <h2>Admin dashboard</h2>
      <p className="muted">Platform-wide overview and moderation tools.</p>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {tab === "Overview" && stats && (
        <>
          <div className="stats">
            <div className="stat"><strong>{stats.totalUsers}</strong><span>Users ({stats.donors} donors, {stats.receivers} receivers)</span></div>
            <div className="stat"><strong>{stats.totalDonations}</strong><span>Total donations</span></div>
            <div className="stat"><strong>{stats.available}</strong><span>Available now</span></div>
            <div className="stat"><strong>{stats.completed}</strong><span>Completed</span></div>
          </div>
          <div className="grid-2 section">
            <div className="card">
              <h3>Donations by city</h3>
              <div className="bar-chart">
                {stats.byCity.map(([city, n]) => (
                  <div className="bar-row" key={city}>
                    <span className="bar-label">{city}</span>
                    <div className="bar-track"><div className="bar-fill" style={{ width: `${(n / stats.totalDonations) * 100}%` }} /></div>
                    <span className="bar-value">{n}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3>Donations by category</h3>
              <div className="bar-chart">
                {stats.byCategory.map(([cat, n]) => (
                  <div className="bar-row" key={cat}>
                    <span className="bar-label">{cat}</span>
                    <div className="bar-track"><div className="bar-fill orange" style={{ width: `${(n / stats.totalDonations) * 100}%` }} /></div>
                    <span className="bar-value">{n}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {tab === "Users" && (
        <>
          <input className="search-box" placeholder="Search users by name, email, city…" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} />
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>User</th><th>Role</th><th>City</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="user-cell"><Avatar name={u.name} photo={u.avatar} size={32} /><div><strong>{u.name}</strong><div className="muted small">{u.email}</div></div></td>
                    <td><span className={`role-pill ${u.role}`}>{u.role}</span></td>
                    <td>{u.city}</td>
                    <td><span className={`badge badge-${u.status === "active" ? "available" : "expired"}`}>{u.status}</span></td>
                    <td className="small muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="table-actions">
                      {u.role !== "admin" && (
                        <>
                          <button className="btn btn-outline btn-sm" onClick={() => toggleStatus(u)}>{u.status === "active" ? "Suspend" : "Reactivate"}</button>
                          <button className="btn btn-danger btn-sm" onClick={() => removeUser(u)}>Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "Donations" && (
        <div className="grid-3">
          {donations.map((d) => (
            <DonationCard key={d.id} donation={d} showContact>
              <button className="btn btn-danger btn-sm" onClick={() => removeDonation(d)}>Delete</button>
            </DonationCard>
          ))}
        </div>
      )}

      {tab === "Messages" && (
        <div className="grid-2">
          {messages.length === 0 ? (
            <p className="muted">No contact messages yet.</p>
          ) : (
            messages.map((m) => (
              <div className="card" key={m.id}>
                <strong>{m.name}</strong> <span className="muted small">({m.email})</span>
                <p style={{ marginTop: 8 }}>{m.message}</p>
                <p className="muted small">{new Date(m.at).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
