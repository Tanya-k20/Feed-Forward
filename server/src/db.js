// Tiny JSON-file database. No native modules, no external database server —
// everything lives in one human-readable file on disk: data.json.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, "..", "data.json");

function inHours(h) {
  return new Date(Date.now() + h * 3600 * 1000).toISOString();
}

function seedData() {
  return {
    users: [
      { id: "u1", name: "Hotel Saravana", email: "donor@demo.com", password: "demo123", role: "donor", phone: "9876543210", city: "Chennai", bio: "Family restaurant, 3 branches across Chennai.", status: "active", avatar: null, createdAt: inHours(-2000) },
      { id: "u2", name: "Helping Hands NGO", email: "ngo@demo.com", password: "demo123", role: "receiver", phone: "9123456780", city: "Chennai", bio: "Feeding 200+ families every week since 2019.", status: "active", avatar: null, createdAt: inHours(-1800) },
      { id: "u3", name: "Platform Admin", email: "admin@demo.com", password: "demo123", role: "admin", phone: "9000000000", city: "Chennai", bio: "", status: "active", avatar: null, createdAt: inHours(-3000) },
      { id: "u4", name: "Green Leaf Bakery", email: "bakery@demo.com", password: "demo123", role: "donor", phone: "9988776655", city: "Bengaluru", bio: "Fresh bakes daily, surplus donated by evening.", status: "active", avatar: null, createdAt: inHours(-1500) },
      { id: "u5", name: "Care & Share Trust", email: "trust@demo.com", password: "demo123", role: "receiver", phone: "9765432109", city: "Bengaluru", bio: "Shelter home for 60 children.", status: "active", avatar: null, createdAt: inHours(-1200) },
    ],
    donations: [
      { id: "d1", title: "Veg Biryani", category: "Cooked Food", quantity: "40 plates", foodType: "Veg", expiresAt: inHours(5), address: "12 Anna Salai", city: "Chennai", notes: "Packed in containers, still hot.", photo: null, donorId: "u1", donorName: "Hotel Saravana", donorPhone: "9876543210", status: "available", claimedBy: null, claimedByName: null, claimedByPhone: null, createdAt: inHours(-3), claimedAt: null, completedAt: null, rating: {} },
      { id: "d2", title: "Bread & Buns", category: "Bakery", quantity: "60 pieces", foodType: "Veg", expiresAt: inHours(20), address: "45 MG Road", city: "Bengaluru", notes: "Baked this morning.", photo: null, donorId: "u4", donorName: "Green Leaf Bakery", donorPhone: "9988776655", status: "available", claimedBy: null, claimedByName: null, claimedByPhone: null, createdAt: inHours(-1), claimedAt: null, completedAt: null, rating: {} },
      { id: "d3", title: "Rice & Dal (raw)", category: "Groceries", quantity: "25 kg", foodType: "Veg", expiresAt: inHours(24 * 30), address: "8 Park Street", city: "Chennai", notes: "Sealed bags, 1-year shelf life.", photo: null, donorId: "u1", donorName: "Hotel Saravana", donorPhone: "9876543210", status: "claimed", claimedBy: "u2", claimedByName: "Helping Hands NGO", claimedByPhone: "9123456780", createdAt: inHours(-30), claimedAt: inHours(-20), completedAt: null, rating: {} },
      { id: "d4", title: "Fruit Basket Surplus", category: "Fruits & Vegetables", quantity: "15 kg", foodType: "Veg", expiresAt: inHours(-2), address: "20 Residency Rd", city: "Bengaluru", notes: "Slightly overripe, still good for juicing.", photo: null, donorId: "u4", donorName: "Green Leaf Bakery", donorPhone: "9988776655", status: "completed", claimedBy: "u5", claimedByName: "Care & Share Trust", claimedByPhone: "9765432109", createdAt: inHours(-70), claimedAt: inHours(-60), completedAt: inHours(-40), rating: { byDonor: { stars: 5, comment: "Picked up right on time, great team." }, byReceiver: { stars: 5, comment: "Fresh produce, very well packed." } } },
      { id: "d5", title: "Sambar Rice Packets", category: "Cooked Food", quantity: "80 packets", foodType: "Veg", expiresAt: inHours(-20), address: "12 Anna Salai", city: "Chennai", notes: "From a wedding function.", photo: null, donorId: "u1", donorName: "Hotel Saravana", donorPhone: "9876543210", status: "completed", claimedBy: "u2", claimedByName: "Helping Hands NGO", claimedByPhone: "9123456780", createdAt: inHours(-100), claimedAt: inHours(-90), completedAt: inHours(-80), rating: { byDonor: { stars: 4, comment: "Good coordination." } } },
    ],
    notifications: [],
    messages: [],
    resets: {},
  };
}

let cache = null;

export function readDB() {
  if (cache) return cache;
  if (!fs.existsSync(DB_FILE)) {
    cache = seedData();
    writeDB(cache);
  } else {
    cache = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
  }
  return cache;
}

export function writeDB(data) {
  cache = data;
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

export function resetDB() {
  writeDB(seedData());
}
