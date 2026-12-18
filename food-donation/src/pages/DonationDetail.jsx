import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import StarRating from "../components/StarRating";
import Avatar from "../components/Avatar";
import {
  cancelClaim, claimDonation, deleteDonation, getDonation, hoursLeft,
  isExpired, markPickedUp, rateDonation,
} from "../services/storage";

const icons = { "Cooked Food": "🍛", Bakery: "🥖", "Fruits & Vegetables": "🥕", Groceries: "🛒", Dairy: "🥛", Other: "📦" };

export default function DonationDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState("");
  const [myStars, setMyStars] = useState(0);
  const [myComment, setMyComment] = useState("");

  const load = () => getDonation(id).then(setD).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [id]);

  if (err) return <div className="container page center"><p className="muted">{err}</p><Link to="/donations" className="btn">Back to listings</Link></div>;
  if (!d) return <div className="container page center"><p className="muted">Loading…</p></div>;

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2500); };
  const expired = d.status === "available" && isExpired(d);
  const status = expired ? "expired" : d.status;
  const isDonor = user?.id === d.donorId;
  const isReceiver = user?.id === d.claimedBy;
  const canClaim = user?.role === "receiver" && d.status === "available" && !expired;

  const act = async (fn, ...args) => {
    try {
      await fn(id, ...args);
      load();
    } catch (e) {
      flash(e.message);
    }
  };

  const raterRole = isDonor ? "donor" : isReceiver ? "receiver" : null;
  const ratingKey = raterRole === "donor" ? "byDonor" : "byReceiver";
  const alreadyRated = raterRole && d.rating?.[ratingKey];
  const canRate = d.status === "completed" && raterRole && !alreadyRated;

  const submitRating = async (e) => {
    e.preventDefault();
    if (!myStars) return flash("Please select a star rating.");
    await rateDonation(id, raterRole, myStars, myComment);
    setMyStars(0); setMyComment("");
    load();
  };

  const copyLink = () => {
    const url = window.location.href;
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => flash("Link copied!"));
    else flash(url);
  };

  return (
    <div className="container page narrow">
      {toast && <div className="toast">{toast}</div>}
      <Link to="/donations" className="back-link">← Back to listings</Link>

      <div className="detail-card">
        {d.photo ? (
          <div className="detail-photo"><img src={d.photo} alt={d.title} /></div>
        ) : (
          <div className="detail-photo placeholder"><span>{icons[d.category] || "📦"}</span></div>
        )}

        <div className="detail-body">
          <div className="card-top">
            <span className={`badge badge-${status}`}>{status}</span>
            {d.status === "available" && !expired && hoursLeft(d) <= 3 && <span className="badge badge-urgent">Expiring soon</span>}
          </div>
          <h1>{d.title}</h1>
          <div className="tag-row"><span className="tag">{d.category}</span><span className={`tag ${d.foodType === "Veg" ? "veg" : "nonveg"}`}>{d.foodType}</span></div>

          <div className="detail-grid">
            <div><strong>Quantity</strong><span>{d.quantity}</span></div>
            <div><strong>Pickup location</strong><span>{d.address}, {d.city}</span></div>
            <div><strong>Best before</strong><span>{new Date(d.expiresAt).toLocaleString()}</span></div>
            <div><strong>Posted</strong><span>{new Date(d.createdAt).toLocaleString()}</span></div>
          </div>

          {d.notes && <p className="notes">“{d.notes}”</p>}

          <div className="detail-people">
            <div className="person">
              <Avatar name={d.donorName} size={40} />
              <div className="person-info"><strong>{d.donorName}</strong><span className="muted small">Donor</span></div>
              {(isDonor || isReceiver) && <a href={`tel:${d.donorPhone}`} className="btn btn-outline btn-sm">📞 {d.donorPhone}</a>}
            </div>
            {d.claimedByName && (
              <div className="person">
                <Avatar name={d.claimedByName} size={40} />
                <div className="person-info"><strong>{d.claimedByName}</strong><span className="muted small">Receiver</span></div>
                {(isDonor || isReceiver) && d.claimedByPhone && <a href={`tel:${d.claimedByPhone}`} className="btn btn-outline btn-sm">📞 {d.claimedByPhone}</a>}
              </div>
            )}
          </div>

          <div className="card-actions" style={{ marginTop: 16 }}>
            {canClaim && <button className="btn" onClick={() => act(claimDonation, user)}>Claim this donation</button>}
            {!user && d.status === "available" && !expired && <Link to="/login" className="btn">Login to claim</Link>}
            {isDonor && d.status === "claimed" && <button className="btn" onClick={() => act(markPickedUp, user)}>Mark picked up</button>}
            {isReceiver && d.status === "claimed" && <button className="btn" onClick={() => act(markPickedUp, user)}>Mark picked up</button>}
            {isReceiver && d.status === "claimed" && <button className="btn btn-outline" onClick={() => act(cancelClaim)}>Cancel claim</button>}
            {isDonor && d.status === "available" && (
              <button className="btn btn-danger" onClick={async () => { if (window.confirm("Delete this donation?")) { await deleteDonation(id); navigate("/dashboard"); } }}>Delete</button>
            )}
            <button className="btn btn-outline" onClick={copyLink}>🔗 Share</button>
          </div>
        </div>
      </div>

      {d.status === "completed" && (d.rating?.byDonor || d.rating?.byReceiver) && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3>Ratings</h3>
          {d.rating.byDonor && (
            <div className="review"><strong>Donor rated receiver</strong><StarRating value={d.rating.byDonor.stars} readOnly /><p className="muted small">{d.rating.byDonor.comment}</p></div>
          )}
          {d.rating.byReceiver && (
            <div className="review"><strong>Receiver rated donor</strong><StarRating value={d.rating.byReceiver.stars} readOnly /><p className="muted small">{d.rating.byReceiver.comment}</p></div>
          )}
        </div>
      )}

      {canRate && (
        <form className="card form-card wide" style={{ marginTop: 20 }} onSubmit={submitRating}>
          <h3>Rate your experience</h3>
          <StarRating value={myStars} onChange={setMyStars} size={28} />
          <label>Comment (optional)<textarea rows="2" value={myComment} onChange={(e) => setMyComment(e.target.value)} /></label>
          <button className="btn btn-block">Submit rating</button>
        </form>
      )}
    </div>
  );
}
