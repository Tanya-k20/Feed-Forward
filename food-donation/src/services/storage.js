// Real backend client. Talks to the Feedforward API server (see /server),
// which must be running at API_BASE for any of this to work.
//
// Every function here returns a Promise with the exact same shape the old
// localStorage mock used, so no other file in the app had to change.

const API_BASE = "http://localhost:5000/api";
const AUTH_KEY = "ff_auth"; // { token, user }

function readAuth() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY)) || null;
  } catch {
    return null;
  }
}
function writeAuth(auth) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
}
function clearAuth() {
  localStorage.removeItem(AUTH_KEY);
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  const stored = readAuth();
  if (auth && stored?.token) headers.Authorization = `Bearer ${stored.token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Is the backend running (npm start in the server folder)?");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

export const AVATAR_COLORS = ["#1f8a4c", "#f08a24", "#2b5cb8", "#b5560a", "#7a3fb0", "#c0392b", "#0d8a8a"];
export function avatarColor(seed) {
  let h = 0;
  for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}
export function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
}

// ---------- auth ----------
export async function register(data) {
  const { token, user } = await request("/auth/register", { method: "POST", body: data, auth: false });
  writeAuth({ token, user });
  return user;
}

export async function login(email, password) {
  const { token, user } = await request("/auth/login", { method: "POST", body: { email, password }, auth: false });
  writeAuth({ token, user });
  return user;
}

export function logout() {
  clearAuth();
}

export function getSession() {
  return readAuth()?.user || null;
}

export async function updateProfile(id, patch) {
  const user = await request("/users/me", { method: "PATCH", body: patch });
  const stored = readAuth();
  if (stored) writeAuth({ ...stored, user });
  return user;
}

export async function changePassword(id, currentPassword, newPassword) {
  await request("/users/me/password", { method: "POST", body: { currentPassword, newPassword } });
  return true;
}

export async function requestPasswordReset(email) {
  const { code } = await request("/auth/forgot-password", { method: "POST", body: { email }, auth: false });
  return code; // no email server here, so the code is returned directly, as before
}

export async function resetPassword(email, code, newPassword) {
  await request("/auth/reset-password", { method: "POST", body: { email, code, newPassword }, auth: false });
  return true;
}

// ---------- notifications ----------
export async function getNotifications(userId) {
  return request("/notifications");
}
export async function markNotificationsRead(userId) {
  await request("/notifications/read", { method: "POST" });
}

// ---------- donations ----------
export function isExpired(d) {
  return new Date(d.expiresAt).getTime() < Date.now();
}
export function hoursLeft(d) {
  return (new Date(d.expiresAt).getTime() - Date.now()) / 3600000;
}

export async function getDonations() {
  return request("/donations", { auth: false });
}
export async function getDonation(id) {
  return request(`/donations/${id}`, { auth: false });
}
export async function createDonation(data, user) {
  return request("/donations", { method: "POST", body: data });
}
export async function claimDonation(id, user) {
  return request(`/donations/${id}/claim`, { method: "POST" });
}
export async function cancelClaim(id) {
  return request(`/donations/${id}/cancel`, { method: "POST" });
}
export async function markPickedUp(id, byUser) {
  return request(`/donations/${id}/pickup`, { method: "POST" });
}
export async function deleteDonation(id) {
  await request(`/donations/${id}`, { method: "DELETE" });
}
export async function rateDonation(id, raterRole, stars, comment) {
  return request(`/donations/${id}/rate`, { method: "POST", body: { stars, comment } });
}

// ---------- stats / leaderboard ----------
export async function getPlatformStats() {
  return request("/stats", { auth: false });
}
export async function getLeaderboard() {
  return request("/leaderboard", { auth: false });
}

// ---------- admin ----------
export async function adminListUsers() {
  return request("/admin/users");
}
export async function adminSetUserStatus(id, status) {
  return request(`/admin/users/${id}/status`, { method: "PATCH", body: { status } });
}
export async function adminDeleteUser(id) {
  await request(`/admin/users/${id}`, { method: "DELETE" });
}

// ---------- contact ----------
export async function sendMessage(msg) {
  await request("/contact", { method: "POST", body: msg, auth: false });
}
export async function getMessages() {
  return request("/admin/messages");
}

// Resets the server's demo data back to the original seed (dev convenience only).
export async function resetDemoData() {
  await request("/dev/reset", { method: "POST", auth: false });
  clearAuth();
}
