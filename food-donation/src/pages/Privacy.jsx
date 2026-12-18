export default function Privacy() {
  return (
    <div className="container page narrow legal">
      <h2>Privacy Policy</h2>
      <p className="muted">Last updated: December 2026</p>
      <p>This is a sample privacy policy for demonstration purposes.</p>
      <h3>1. Information we store</h3>
      <p>We store the account details you provide (name, email, phone, city, bio, optional photo) and the donation listings you create or claim, in order to operate the platform.</p>
      <h3>2. How information is shared</h3>
      <p>A donor's name, pickup address and phone number are shown to a receiver only after they claim that donor's listing, and vice versa, so both sides can coordinate pickup.</p>
      <h3>3. Data storage</h3>
      <p>In this demo build, all data is stored locally in your browser and is never sent to an external server. A production deployment would use a secured backend database instead.</p>
      <h3>4. Your choices</h3>
      <p>You can edit or remove your profile information at any time from your Profile page, and request account deletion by contacting an administrator.</p>
      <h3>5. Cookies</h3>
      <p>Feedforward uses only essential local storage to keep you signed in and remember your theme preference — no third-party tracking cookies are used.</p>
    </div>
  );
}
