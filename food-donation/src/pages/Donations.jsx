import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DonationCard from "../components/DonationCard";
import { claimDonation, getDonations, hoursLeft, isExpired } from "../services/storage";

const PAGE_SIZE = 9;

export default function Donations() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [city, setCity] = useState("All");
  const [sort, setSort] = useState("newest");
  const [showAll, setShowAll] = useState(false);
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState("");

  const load = () => getDonations().then((d) => { setList(d); setLoading(false); });
  useEffect(() => { load(); }, []);

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2500); };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let out = list.filter((d) => {
      if (!showAll && (d.status !== "available" || isExpired(d))) return false;
      if (category !== "All" && d.category !== category) return false;
      if (city !== "All" && d.city !== city) return false;
      return !q || [d.title, d.city, d.address, d.donorName].some((f) => f?.toLowerCase().includes(q));
    });
    if (sort === "newest") out = out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (sort === "expiring") out = out.sort((a, b) => hoursLeft(a) - hoursLeft(b));
    return out;
  }, [list, search, category, city, showAll, sort]);

  useEffect(() => { setPage(1); }, [search, category, city, showAll, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleClaim = async (id) => {
    try {
      await claimDonation(id, user);
      flash("Claimed! See the donor's contact in your dashboard.");
      load();
    } catch (err) {
      flash(err.message);
    }
  };

  const categories = ["All", ...new Set(list.map((d) => d.category))];
  const cities = ["All", ...new Set(list.map((d) => d.city))];

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h2>Available food</h2>
          <p className="muted">Browse donations near you and claim what you can pick up.</p>
        </div>
        {user?.role === "donor" && <Link to="/donate" className="btn">+ Donate food</Link>}
      </div>

      <div className="filters">
        <input placeholder="Search by food, city, donor…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          {cities.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="expiring">Expiring soon</option>
        </select>
        <label className="check"><input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Show claimed & expired</label>
      </div>

      {toast && <div className="toast">{toast}</div>}

      {loading ? (
        <p className="muted center">Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="empty">🍽️<p>No donations match. Check back soon!</p></div>
      ) : (
        <>
          <div className="grid-3">
            {pageItems.map((d) => {
              const canClaim = d.status === "available" && !isExpired(d);
              return (
                <DonationCard key={d.id} donation={d}>
                  {canClaim && (
                    !user ? (
                      <Link to="/login" className="btn btn-sm">Login to claim</Link>
                    ) : user.role === "receiver" ? (
                      <button className="btn btn-sm" onClick={() => handleClaim(d.id)}>Claim</button>
                    ) : null
                  )}
                  <Link to={`/donations/${d.id}`} className="btn btn-outline btn-sm">Details</Link>
                </DonationCard>
              );
            })}
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>← Prev</button>
              <span className="muted small">Page {page} of {totalPages}</span>
              <button className="btn btn-outline btn-sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
