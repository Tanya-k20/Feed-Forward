import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import Avatar from "./Avatar";
import NotificationBell from "./NotificationBell";

function Mark() {
  return (
    <svg className="logo-mark" width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="13" cy="13" r="12" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 14.5C9.5 10 13 7 18 7c-1.5 4-4 6-6.5 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M8 17.5c3-.3 6-1.3 8.5-3.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const close = () => setOpen(false);
  const isAdmin = user?.role === "admin";

  const handleLogout = () => {
    logout();
    close();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to={isAdmin ? "/admin" : "/"} className="logo" onClick={close}>
          <Mark /> Feedforward{isAdmin && <span className="logo-tag">Admin</span>}
        </Link>
        <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Menu">
          ☰
        </button>
        <nav className={`nav-links ${open ? "open" : ""}`}>
          {isAdmin ? (
            <NavLink to="/admin" onClick={close}>Dashboard</NavLink>
          ) : (
            <>
              <NavLink to="/" end onClick={close}>Home</NavLink>
              <NavLink to="/donations" onClick={close}>Find food</NavLink>
              {user?.role === "donor" && <NavLink to="/donate" onClick={close}>Donate</NavLink>}
              <NavLink to="/impact" onClick={close}>Impact</NavLink>
              <NavLink to="/about" onClick={close}>About</NavLink>
              <NavLink to="/contact" onClick={close}>Contact</NavLink>
            </>
          )}

          <button className="icon-btn" onClick={toggle} title="Toggle dark mode" aria-label="Toggle dark mode">
            {dark ? "☀" : "☾"}
          </button>

          {user ? (
            <>
              <NotificationBell />
              <NavLink to="/profile" onClick={close} className="nav-avatar-link">
                <Avatar name={user.name} photo={user.avatar} size={32} />
              </NavLink>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>Log in</NavLink>
              <Link to="/register" className="btn btn-sm" onClick={close}>Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
