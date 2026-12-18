import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container page center">
      <h1 style={{ fontSize: "4rem" }}>404</h1>
      <p className="muted">This page doesn't exist.</p>
      <Link to="/" className="btn">Go home</Link>
    </div>
  );
}
