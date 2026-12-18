import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DonationCard from "../components/DonationCard";
import { cancelClaim, deleteDonation, getDonations, isExpired, markPickedUp } from "../services/storage";

export default function Dashboard() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const isDonor = user.role === "donor";

  const load = () =>
    getDonations().then((all) =>
      setList(all.filter((d) => (isDonor ? d.donorId === user.id : d.claimedBy === user.id)))
    );
  useEffect(() => { load(); }, []);

  const act = async (fn, id, confirmMsg) => {
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    await fn(id, user);
    load();
  };

  const count = (s) => list.filter((d) => d.status === s && !(s === "available" && isExpired(d))).length;
  const pendingRatings = list.filter((d) => {
    if (d.status !== "completed") return false;
    const key = isDonor ? "byDonor" : "byReceiver";
    return !d.rating?.[key];
  });

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h2>Hello, {user.name}</h2>
          <p className="muted">{isDonor ? "Your donations" : "Food you've claimed"} in {user.city}</p>
        </div>
        <Link to={isDonor ? "/donate" : "/donations"} className="btn">
          {isDonor ? "+ New donation" : "Find more food"}
        </Link>
      </div>

      <div className="stats small-stats">
        <div className="stat"><strong>{list.length}</strong><span>Total</span></div>
        {isDonor && <div className="stat"><strong>{count("available")}</strong><span>Available</span></div>}
        <div className="stat"><strong>{count("claimed")}</strong><span>Awaiting pickup</span></div>
        <div className="stat"><strong>{count("completed")}</strong><span>Completed</span></div>
      </div>

      {pendingRatings.length > 0 && (
        <div className="alert alert-success" style={{ marginBottom: 20 }}>
          You have {pendingRatings.length} completed donation{pendingRatings.length > 1 ? "s" : ""} waiting for your rating —{" "}
          <Link to={`/donations/${pendingRatings[0].id}`}>rate now</Link>.
        </div>
      )}

      {list.length === 0 ? (
        <div className="empty">
          📭<p>{isDonor ? "You haven't posted any donations yet." : "You haven't claimed any food yet."}</p>
        </div>
      ) : (
        <div className="grid-3">
          {list.map((d) => (
            <DonationCard key={d.id} donation={d} showContact>
              {isDonor && d.status === "claimed" && (
                <button className="btn btn-sm" onClick={() => act(markPickedUp, d.id)}>Mark picked up</button>
              )}
              {isDonor && d.status !== "claimed" && d.status !== "completed" && (
                <button className="btn btn-danger btn-sm" onClick={() => act(deleteDonation, d.id, "Delete this donation?")}>Delete</button>
              )}
              {!isDonor && d.status === "claimed" && (
                <>
                  <button className="btn btn-sm" onClick={() => act(markPickedUp, d.id)}>Picked up</button>
                  <button className="btn btn-outline btn-sm" onClick={() => act(cancelClaim, d.id, "Release this claim?")}>Cancel claim</button>
                </>
              )}
              <Link to={`/donations/${d.id}`} className="btn btn-outline btn-sm">Details</Link>
            </DonationCard>
          ))}
        </div>
      )}
    </div>
  );
}
