import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getNotifications, markNotificationsRead } from "../services/storage";

const ICONS = { claim: "🤝", cancel: "↩️", completed: "✅", rating: "⭐" };

function timeAgo(iso) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationBell() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  const load = () => user && getNotifications(user.id).then(setList);

  useEffect(() => {
    load();
    const id = setInterval(load, 4000);
    return () => clearInterval(id);
  }, [user?.id]);

  useEffect(() => {
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!user) return null;
  const unread = list.filter((n) => !n.read).length;

  const toggle = async () => {
    setOpen((o) => !o);
    if (!open && unread > 0) {
      await markNotificationsRead(user.id);
      load();
    }
  };

  return (
    <div className="notif-wrap" ref={ref}>
      <button className="notif-btn" onClick={toggle} aria-label="Notifications">
        🔔
        {unread > 0 && <span className="notif-dot">{unread}</span>}
      </button>
      {open && (
        <div className="notif-dropdown">
          <div className="notif-head">Notifications</div>
          {list.length === 0 ? (
            <p className="muted small" style={{ padding: 16 }}>No notifications yet.</p>
          ) : (
            list.slice(0, 10).map((n) => (
              <button
                key={n.id}
                className={`notif-item ${n.read ? "" : "unread"}`}
                onClick={() => { setOpen(false); if (n.link) navigate(n.link); }}
              >
                <span className="notif-icon">{ICONS[n.type] || "🔔"}</span>
                <span>
                  <span className="notif-msg">{n.message}</span>
                  <span className="notif-time">{timeAgo(n.createdAt)}</span>
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
