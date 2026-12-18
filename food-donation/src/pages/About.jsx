export default function About() {
  return (
    <div className="container page narrow">
      <h2>About Feedforward</h2>
      <p>
        A large share of the food produced every day is thrown away while many people go to bed hungry.
        Feedforward is a simple platform that bridges that gap.
      </p>
      <div className="grid-2 section">
        <div className="card">
          <h3>🍽️ For donors</h3>
          <p className="muted">Restaurants, hotels, caterers, events and households can post surplus food in seconds and see when it's been picked up.</p>
        </div>
        <div className="card">
          <h3>🤝 For receivers</h3>
          <p className="muted">NGOs, shelters and volunteers can find fresh food nearby, claim it, and coordinate pickup directly with the donor.</p>
        </div>
      </div>
      <h3>Food safety tips</h3>
      <ul className="list">
        <li>Only donate food that is fresh, hygienic and safe to eat.</li>
        <li>Pack food in clean, sealed containers and label it veg / non-veg.</li>
        <li>Set an honest best-before time — expired listings are hidden automatically.</li>
        <li>Receivers should pick up promptly and keep cooked food hot or refrigerated.</li>
      </ul>
    </div>
  );
}
