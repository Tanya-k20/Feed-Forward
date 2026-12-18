import { avatarColor, initials } from "../services/storage";

export default function Avatar({ name, size = 40, photo }) {
  if (photo) {
    return (
      <img
        src={photo}
        alt={name}
        className="avatar-img"
        style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover" }}
      />
    );
  }
  return (
    <div
      className="avatar"
      style={{ width: size, height: size, background: avatarColor(name), fontSize: size * 0.4 }}
    >
      {initials(name)}
    </div>
  );
}
