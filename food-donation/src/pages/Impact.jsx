import { useEffect, useState } from "react";
import Avatar from "../components/Avatar";
import { getLeaderboard, getPlatformStats } from "../services/storage";

export default function Impact() {
  const [stats, setStats] = useState(null);
  const [board, setBoard] = useState(null);

  useEffect(() => {
    getPlatformStats().then(setStats);
    getLeaderboard().then(setBoard);
  }, []);

  if (!stats || !board) return <div className="container page center"><p className="muted">Loading…</p></div>;

  return (
    <div className="container page">
      <div className="center section">
        <h2>Our collective impact</h2>
        <p className="muted">Every donation on Feedforward adds up. Here's what the community has achieved so far.</p>
      </div>

      <div className="stats">
        <div className="stat"><strong>{stats.estMeals}+</strong><span>Meals rescued</span></div>
        <div className="stat"><strong>{stats.completed}</strong><span>Donations completed</span></div>
        <div className="stat"><strong>{stats.estCo2} kg</strong><span>Estimated CO₂e saved</span></div>
        <div className="stat"><strong>{stats.totalUsers}</strong><span>Community members</span></div>
      </div>
      <p className="muted small center" style={{ marginTop: 8 }}>
        CO₂e estimate is approximate (≈2.5 kg saved per meal of food rescued from waste), for illustration only.
      </p>

      <div className="grid-2 section">
        <div className="card">
          <h3>Top donors</h3>
          {board.topDonors.length === 0 ? <p className="muted small">No completed donations yet.</p> : (
            <ol className="leaderboard">
              {board.topDonors.map((r, i) => (
                <li key={r.user.id}>
                  <span className="rank">{i + 1}</span>
                  <Avatar name={r.user.name} photo={r.user.avatar} size={36} />
                  <span className="lb-name">{r.user.name} <span className="muted small">({r.user.city})</span></span>
                  <span className="lb-count">{r.count} donation{r.count > 1 ? "s" : ""}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="card">
          <h3>Top receivers</h3>
          {board.topReceivers.length === 0 ? <p className="muted small">No completed pickups yet.</p> : (
            <ol className="leaderboard">
              {board.topReceivers.map((r, i) => (
                <li key={r.user.id}>
                  <span className="rank">{i + 1}</span>
                  <Avatar name={r.user.name} photo={r.user.avatar} size={36} />
                  <span className="lb-name">{r.user.name} <span className="muted small">({r.user.city})</span></span>
                  <span className="lb-count">{r.count} pickup{r.count > 1 ? "s" : ""}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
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
    </div>
  );
}
