import { useState } from "react";

const FAQS = [
  { q: "Is Feedforward free to use?", a: "Yes. Feedforward is free for both donors and receivers. Our goal is to reduce food waste and help it reach people who need it." },
  { q: "Who can donate food?", a: "Restaurants, hotels, caterers, event organisers, grocery stores, bakeries and even households with surplus food can sign up as donors." },
  { q: "Who can claim donations?", a: "Registered NGOs, shelters, community kitchens and verified volunteers can sign up as receivers and claim available listings." },
  { q: "How is food safety ensured?", a: "Donors are asked to only list fresh, hygienically packed food and to set an honest best-before time. Expired listings are automatically hidden. Pickup should happen promptly." },
  { q: "What happens after I claim a donation?", a: "You'll see the donor's contact details and pickup address on your dashboard. Coordinate the pickup time directly with them, then mark it as picked up once collected." },
  { q: "Can I cancel a claim?", a: "Yes, receivers can release a claim at any time before pickup, which makes the donation available again for others." },
  { q: "Is there a cost or commission?", a: "No. Feedforward does not charge donors or receivers, and does not take a commission on any donation." },
  { q: "How do I report a problem?", a: "Use the Contact page to reach our team, or your platform administrator can review and moderate accounts and listings." },
];

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState(null);
  return (
    <div className="container page narrow">
      <h2>Frequently asked questions</h2>
      <p className="muted">Everything you need to know about donating and claiming food.</p>
      <div className="faq-list">
        {FAQS.map((f, i) => (
          <div className={`faq-item ${openIdx === i ? "open" : ""}`} key={i}>
            <button className="faq-q" onClick={() => setOpenIdx(openIdx === i ? null : i)}>
              {f.q} <span>{openIdx === i ? "−" : "+"}</span>
            </button>
            {openIdx === i && <p className="faq-a">{f.a}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
