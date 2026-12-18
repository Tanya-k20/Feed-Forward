import { Link } from "react-router-dom";
import { hoursLeft, isExpired } from "../services/storage";

const icons = { "Cooked Food": "🍛", Bakery: "🥖", "Fruits & Vegetables": "🥕", Groceries: "🛒", Dairy: "🥛", Other: "📦" };

function timeLeft(iso) {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return "Expired";
  const h = Math.floor(ms / 3600000);
  if (h >= 48) return `${Math.floor(h / 24)} days left`;
  if (h >= 1) return `${h} hr left`;
  return `${Math.max(1, Math.floor(ms / 60000))} min left`;
}

export default function DonationCard({ donation: d, children, showContact, linkTitle = true }) {
  const expired = d.status === "available" && isExpired(d);
  const status = expired ? "expired" : d.status;
  const urgent = d.status === "available" && !expired && hoursLeft(d) <= 3;

  return (
    <div className={`card donation-card ${status} ${urgent ? "urgent" : ""}`}>
      {d.photo ? (
        <div className="card-photo"><img src={d.photo} alt={d.title} /></div>
      ) : (
        <div className="card-photo placeholder"><span>{icons[d.category] || "📦"}</span></div>
      )}
      <div className="card-top">
        <span className={`badge badge-${status}`}>{status}</span>
        {urgent && <span className="badge badge-urgent">Expiring soon</span>}
      </div>
      <h3>{linkTitle ? <Link to={`/donations/${d.id}`}>{d.title}</Link> : d.title}</h3>
      <div className="tag-row"><span className="tag">{d.category}</span><span className={`tag ${d.foodType === "Veg" ? "veg" : "nonveg"}`}>{d.foodType}</span></div>
      <ul className="meta">
        <li>📦 {d.quantity}</li>
        <li>📍 {d.address}, {d.city}</li>
        <li>⏰ {timeLeft(d.expiresAt)}</li>
        <li>🏠 {d.donorName}</li>
        {d.claimedByName && <li>🤝 Claimed by {d.claimedByName}</li>}
        {showContact && d.donorPhone && <li>📞 Donor: {d.donorPhone}</li>}
        {showContact && d.claimedByPhone && <li>📞 Receiver: {d.claimedByPhone}</li>}
      </ul>
      {d.notes && <p className="notes">“{d.notes}”</p>}
      {children && <div className="card-actions">{children}</div>}
    </div>
  );
}
