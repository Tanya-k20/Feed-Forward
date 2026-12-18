import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-col">
          <Link to="/" className="logo">Feedforward</Link>
          <p className="muted small">Surplus food, dispatched onward before it goes to waste.</p>
        </div>
        <div className="footer-col">
          <h4>Explore</h4>
          <Link to="/donations">Find food</Link>
          <Link to="/impact">Our impact</Link>
          <Link to="/about">About us</Link>
        </div>
        <div className="footer-col">
          <h4>Support</h4>
          <Link to="/faq">FAQ</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <div className="footer-col">
          <h4>Legal</h4>
          <Link to="/terms">Terms of service</Link>
          <Link to="/privacy">Privacy policy</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <p className="small muted">© {new Date().getFullYear()} Feedforward. Built to move food faster than waste does.</p>
      </div>
    </footer>
  );
}
