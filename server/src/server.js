import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import { readDB, writeDB, resetDB } from "./db.js";
import { signToken, authRequired, requireRole } from "./auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const PORT = process.env.PORT || 5000;
const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" })); // photos arrive as base64 inside JSON
app.use("/uploads", express.static(UPLOADS_DIR));

// ---------- helpers ----------
const publicUser = ({ password, ...u }) => u;

function verifyPassword(stored, candidate) {
  if (stored.startsWith("$2")) return bcrypt.compareSync(candidate, stored);
  return stored === candidate; // seed demo accounts are stored in plain text
}

function savePhotoIfNeeded(photo) {
  if (!photo || !photo.startsWith("data:")) return photo || null;
  const match = photo.match(/^data:(image\/\w+);base64,(.+)$/);
  if (!match) return null;
  const ext = match[1].split("/")[1] || "jpg";
  const filename = `${randomUUID()}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), Buffer.from(match[2], "base64"));
  return `/uploads/${filename}`;
}

function toAbsolute(req, photoPath) {
  if (!photoPath || photoPath.startsWith("http") || photoPath.startsWith("data:")) return photoPath;
  return `${req.protocol}://${req.get("host")}${photoPath}`;
}
function withAbsolutePhotos(req, donation) {
  return { ...donation, photo: toAbsolute(req, donation.photo) };
}
function withAbsoluteAvatar(req, user) {
  return { ...user, avatar: toAbsolute(req, user.avatar) };
}

function notify(db, userId, type, message, link) {
  if (!userId) return;
  db.notifications.push({ id: randomUUID(), userId, type, message, link, read: false, createdAt: new Date().toISOString() });
}

function isExpired(d) {
  return new Date(d.expiresAt).getTime() < Date.now();
}

// ===================== AUTH =====================
app.post("/api/auth/register", (req, res) => {
  const db = readDB();
  const { name, email, phone, city, password, role } = req.body;
  if (!name || !email || !phone || !city || !password || !role) {
    return res.status(400).json({ error: "All fields are required." });
  }
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }
  const user = {
    id: randomUUID(), name, email, phone, city,
    password: bcrypt.hashSync(password, 10),
    role: role === "donor" || role === "receiver" ? role : "receiver",
    bio: "", status: "active", avatar: null, createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDB(db);
  res.json({ token: signToken(user), user: withAbsoluteAvatar(req, publicUser(user)) });
});

app.post("/api/auth/login", (req, res) => {
  const db = readDB();
  const { email, password } = req.body;
  const user = db.users.find((u) => u.email.toLowerCase() === (email || "").toLowerCase());
  if (!user || !verifyPassword(user.password, password)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
  if (user.status === "suspended") {
    return res.status(403).json({ error: "This account has been suspended. Contact support." });
  }
  res.json({ token: signToken(user), user: withAbsoluteAvatar(req, publicUser(user)) });
});

app.post("/api/auth/forgot-password", (req, res) => {
  const db = readDB();
  const { email } = req.body;
  const user = db.users.find((u) => u.email.toLowerCase() === (email || "").toLowerCase());
  if (!user) return res.status(404).json({ error: "No account found with that email." });
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  db.resets[email.toLowerCase()] = { code, expires: Date.now() + 10 * 60 * 1000 };
  writeDB(db);
  res.json({ code }); // no email server here, so the code is returned directly
});

app.post("/api/auth/reset-password", (req, res) => {
  const db = readDB();
  const { email, code, newPassword } = req.body;
  const entry = db.resets[(email || "").toLowerCase()];
  if (!entry || entry.code !== code || entry.expires < Date.now()) {
    return res.status(400).json({ error: "Invalid or expired reset code." });
  }
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return res.status(404).json({ error: "No account found with that email." });
  user.password = bcrypt.hashSync(newPassword, 10);
  delete db.resets[email.toLowerCase()];
  writeDB(db);
  res.json({ ok: true });
});

// ===================== PROFILE =====================
app.patch("/api/users/me", authRequired, (req, res) => {
  const db = readDB();
  const user = db.users.find((u) => u.id === req.auth.id);
  if (!user) return res.status(404).json({ error: "User not found." });
  const { name, phone, city, bio, avatar, email } = req.body;
  if (email && db.users.some((u) => u.id !== user.id && u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: "That email is already in use." });
  }
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (city !== undefined) user.city = city;
  if (bio !== undefined) user.bio = bio;
  if (email !== undefined) user.email = email;
  if (avatar !== undefined) user.avatar = savePhotoIfNeeded(avatar);
  writeDB(db);
  res.json(withAbsoluteAvatar(req, publicUser(user)));
});

app.post("/api/users/me/password", authRequired, (req, res) => {
  const db = readDB();
  const user = db.users.find((u) => u.id === req.auth.id);
  const { currentPassword, newPassword } = req.body;
  if (!user || !verifyPassword(user.password, currentPassword)) {
    return res.status(400).json({ error: "Current password is incorrect." });
  }
  user.password = bcrypt.hashSync(newPassword, 10);
  writeDB(db);
  res.json({ ok: true });
});

// ===================== NOTIFICATIONS =====================
app.get("/api/notifications", authRequired, (req, res) => {
  const db = readDB();
  const list = db.notifications
    .filter((n) => n.userId === req.auth.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(list);
});

app.post("/api/notifications/read", authRequired, (req, res) => {
  const db = readDB();
  db.notifications.forEach((n) => { if (n.userId === req.auth.id) n.read = true; });
  writeDB(db);
  res.json({ ok: true });
});

// ===================== DONATIONS =====================
app.get("/api/donations", (req, res) => {
  const db = readDB();
  const list = [...db.donations].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(list.map((d) => withAbsolutePhotos(req, d)));
});

app.get("/api/donations/:id", (req, res) => {
  const db = readDB();
  const d = db.donations.find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: "Donation not found." });
  res.json(withAbsolutePhotos(req, d));
});

app.post("/api/donations", authRequired, requireRole("donor"), (req, res) => {
  const db = readDB();
  const user = db.users.find((u) => u.id === req.auth.id);
  const { title, category, quantity, foodType, expiresAt, address, city, notes, photo } = req.body;
  if (!title || !quantity || !address || !city || !expiresAt) {
    return res.status(400).json({ error: "Please fill in all required fields." });
  }
  const donation = {
    id: randomUUID(), title, category, quantity, foodType, expiresAt, address, city, notes: notes || "",
    photo: savePhotoIfNeeded(photo),
    donorId: user.id, donorName: user.name, donorPhone: user.phone,
    status: "available", claimedBy: null, claimedByName: null, claimedByPhone: null,
    createdAt: new Date().toISOString(), claimedAt: null, completedAt: null, rating: {},
  };
  db.donations.unshift(donation);
  writeDB(db);
  res.json(withAbsolutePhotos(req, donation));
});

app.post("/api/donations/:id/claim", authRequired, requireRole("receiver"), (req, res) => {
  const db = readDB();
  const user = db.users.find((u) => u.id === req.auth.id);
  const d = db.donations.find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: "Donation not found." });
  if (d.status !== "available") return res.status(400).json({ error: "This donation is no longer available." });
  if (isExpired(d)) return res.status(400).json({ error: "This donation has expired." });
  Object.assign(d, { status: "claimed", claimedBy: user.id, claimedByName: user.name, claimedByPhone: user.phone, claimedAt: new Date().toISOString() });
  notify(db, d.donorId, "claim", `${user.name} claimed your donation "${d.title}".`, `/donations/${d.id}`);
  writeDB(db);
  res.json(withAbsolutePhotos(req, d));
});

app.post("/api/donations/:id/cancel", authRequired, (req, res) => {
  const db = readDB();
  const d = db.donations.find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: "Donation not found." });
  Object.assign(d, { status: "available", claimedBy: null, claimedByName: null, claimedByPhone: null, claimedAt: null });
  notify(db, d.donorId, "cancel", `The claim on "${d.title}" was released. It's available again.`, `/donations/${d.id}`);
  writeDB(db);
  res.json(withAbsolutePhotos(req, d));
});

app.post("/api/donations/:id/pickup", authRequired, (req, res) => {
  const db = readDB();
  const d = db.donations.find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: "Donation not found." });
  d.status = "completed";
  d.completedAt = new Date().toISOString();
  const otherId = req.auth.id === d.donorId ? d.claimedBy : d.donorId;
  notify(db, otherId, "completed", `"${d.title}" was marked as picked up. Leave a rating!`, `/donations/${d.id}`);
  writeDB(db);
  res.json(withAbsolutePhotos(req, d));
});

app.delete("/api/donations/:id", authRequired, (req, res) => {
  const db = readDB();
  const d = db.donations.find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: "Donation not found." });
  if (d.donorId !== req.auth.id && req.auth.role !== "admin") {
    return res.status(403).json({ error: "You don't have permission to delete this." });
  }
  db.donations = db.donations.filter((x) => x.id !== req.params.id);
  writeDB(db);
  res.json({ ok: true });
});

app.post("/api/donations/:id/rate", authRequired, (req, res) => {
  const db = readDB();
  const d = db.donations.find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: "Donation not found." });
  const raterRole = req.auth.id === d.donorId ? "donor" : req.auth.id === d.claimedBy ? "receiver" : null;
  if (!raterRole) return res.status(403).json({ error: "You weren't part of this donation." });
  const key = raterRole === "donor" ? "byDonor" : "byReceiver";
  d.rating = { ...d.rating, [key]: { stars: req.body.stars, comment: req.body.comment || "" } };
  const targetId = raterRole === "donor" ? d.claimedBy : d.donorId;
  notify(db, targetId, "rating", `You received a ${req.body.stars}★ rating for "${d.title}".`, `/donations/${d.id}`);
  writeDB(db);
  res.json(withAbsolutePhotos(req, d));
});

// ===================== STATS / LEADERBOARD =====================
app.get("/api/stats", (req, res) => {
  const db = readDB();
  const completed = db.donations.filter((d) => d.status === "completed");
  const estMeals = completed.reduce((sum, d) => sum + (parseInt(d.quantity) || 5), 0);
  res.json({
    totalUsers: db.users.filter((u) => u.role !== "admin").length,
    donors: db.users.filter((u) => u.role === "donor").length,
    receivers: db.users.filter((u) => u.role === "receiver").length,
    totalDonations: db.donations.length,
    available: db.donations.filter((d) => d.status === "available" && !isExpired(d)).length,
    claimed: db.donations.filter((d) => d.status === "claimed").length,
    completed: completed.length,
    estMeals,
    estCo2: Math.round(estMeals * 2.5),
    byCity: Object.entries(db.donations.reduce((acc, d) => { acc[d.city] = (acc[d.city] || 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1]),
    byCategory: Object.entries(db.donations.reduce((acc, d) => { acc[d.category] = (acc[d.category] || 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1]),
  });
});

app.get("/api/leaderboard", (req, res) => {
  const db = readDB();
  const donorCounts = {}, receiverCounts = {};
  db.donations.forEach((d) => {
    if (d.status === "completed") {
      donorCounts[d.donorId] = (donorCounts[d.donorId] || 0) + 1;
      if (d.claimedBy) receiverCounts[d.claimedBy] = (receiverCounts[d.claimedBy] || 0) + 1;
    }
  });
  const byId = Object.fromEntries(db.users.map((u) => [u.id, u]));
  const toBoard = (counts) =>
    Object.entries(counts)
      .map(([id, count]) => ({ user: byId[id] && withAbsoluteAvatar(req, publicUser(byId[id])), count }))
      .filter((r) => r.user).sort((a, b) => b.count - a.count).slice(0, 10);
  res.json({ topDonors: toBoard(donorCounts), topReceivers: toBoard(receiverCounts) });
});

// ===================== ADMIN =====================
app.get("/api/admin/users", authRequired, requireRole("admin"), (req, res) => {
  const db = readDB();
  res.json(db.users.map((u) => withAbsoluteAvatar(req, publicUser(u))).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
});

app.patch("/api/admin/users/:id/status", authRequired, requireRole("admin"), (req, res) => {
  const db = readDB();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: "User not found." });
  user.status = req.body.status;
  writeDB(db);
  res.json(withAbsoluteAvatar(req, publicUser(user)));
});

app.delete("/api/admin/users/:id", authRequired, requireRole("admin"), (req, res) => {
  const db = readDB();
  db.users = db.users.filter((u) => u.id !== req.params.id);
  writeDB(db);
  res.json({ ok: true });
});

app.get("/api/admin/messages", authRequired, requireRole("admin"), (req, res) => {
  const db = readDB();
  res.json([...db.messages].sort((a, b) => b.at.localeCompare(a.at)));
});

// ===================== CONTACT =====================
app.post("/api/contact", (req, res) => {
  const db = readDB();
  db.messages.push({ id: randomUUID(), ...req.body, at: new Date().toISOString() });
  writeDB(db);
  res.json({ ok: true });
});

// ===================== DEV UTILITY =====================
app.post("/api/dev/reset", (req, res) => {
  resetDB();
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Feedforward API running at http://localhost:${PORT}`);
});
