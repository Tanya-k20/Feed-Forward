import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDonations } from "../services/storage";

const BOARD_ROWS = [
  { city: "Chennai", item: "Veg biryani, 40 plates", status: "live" },
  { city: "Bengaluru", item: "Bread & buns, 60 pc", status: "ready" },
  { city: "Chennai", item: "Rice & dal, 25 kg", status: "ready" },
  { city: "Bengaluru", item: "Fruit basket, 15 kg", status: "gone" },
];

const STEPS = [
  { title: "Post your food", text: "Donors list what they have, how much, where, and when it expires — with an optional photo." },
  { title: "Receivers claim it", text: "NGOs and volunteers browse nearby food and claim it in one click." },
  { title: "Pick up and rate", text: "They contact the donor, collect it, mark it picked up, and rate each other." },
];

const TESTIMONIALS = [
  { name: "Hotel Saravana", role: "Donor (Chennai)", text: "We used to throw away trays of food after events. Now it's picked up within hours by an NGO nearby." },
  { name: "Helping Hands NGO", role: "Receiver (Chennai)", text: "Feedforward lets us plan meals for the week just by checking what's listed each morning." },
  { name: "Green Leaf Bakery", role: "Donor (Bengaluru)", text: "Simple to post a listing before closing, and we can see exactly who picked it up." },
];

export default function Home() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, available: 0, delivered: 0 });

  useEffect(() => {
    getDonations().then((list) =>
      setStats({
        total: list.length,
        available: list.filter((d) => d.status === "available" && new Date(d.expiresAt) > new Date()).length,
        delivered: list.filter((d) => d.status !== "available").length,
      })
    );
  }, []);

  const ctaLink = !user ? "/register" : user.role === "donor" ? "/donate" : "/donations";

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <h1>Feed the city before the food goes cold.</h1>
            <p>
              Feedforward connects restaurants, events and households that have extra food with NGOs and
              volunteers who can get it to people in need — before it goes to waste.
            </p>
            <div className="hero-btns">
              <Link to={ctaLink} className="btn btn-lg">Donate food</Link>
              <Link to="/donations" className="btn btn-outline btn-lg">Find food</Link>
            </div>
          </div>
          <div className="board">
            <div className="board-head"><span>Dispatch board</span><span>Live</span></div>
            {BOARD_ROWS.map((r, i) => (
              <div className="board-row" key={i}>
                <span className="board-city">{r.city}</span>
                <span className="board-item">{r.item}</span>
                <span className={`board-status ${r.status}`}>
                  {r.status === "live" ? "Just posted" : r.status === "ready" ? "Awaiting pickup" : "Delivered"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container stats" style={{ marginTop: 40 }}>
        <div className="stat"><strong>{stats.total}</strong><span>Donations posted</span></div>
        <div className="stat"><strong>{stats.available}</strong><span>Available now</span></div>
        <div className="stat"><strong>{stats.delivered}</strong><span>Claimed or delivered</span></div>
      </section>

      <section className="container section">
        <h2 className="section-title">How it works</h2>
        <div className="step-list">
          {STEPS.map((s, i) => (
            <div className="step" key={s.title}>
              <div className="step-num">{String(i + 1).padStart(2, "0")}</div>
              <div><h3>{s.title}</h3><p className="muted">{s.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <h2 className="section-title">What our community says</h2>
        <div className="grid-3">
          {TESTIMONIALS.map((t) => (
            <div className="card testimonial" key={t.name}>
              <p>{t.text}</p>
              <div className="testimonial-author">
                <strong>{t.name}</strong>
                <span className="muted small">{t.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div className="container center">
          <h2>Every meal counts.</h2>
          <p>Join as a donor or receiver — it takes less than a minute.</p>
          <div className="hero-btns" style={{ justifyContent: "center" }}>
            <Link to="/register" className="btn btn-light btn-lg">Get started</Link>
            <Link to="/impact" className="btn btn-outline btn-lg" style={{ borderColor: "var(--paper)", color: "var(--paper)" }}>See our impact</Link>
          </div>
        </div>
      </section>
    </>
  );
}
