# Feedforward

A food donation platform that connects donors (restaurants, bakeries, home
cooks) with nearby receivers (NGOs, shelters, individuals) so surplus food
gets picked up before it goes to waste.

The project has two parts, each run separately:

| Folder | What it is |
|---|---|
| `food-donation/` | The React (Vite) frontend — the website people use |
| `server/` | The Express API + a built-in JSON-file database the frontend talks to |

## Running it locally

**1. Start the backend** (first terminal)
```bash
cd server
npm install
npm start
```
Runs at `http://localhost:5000`. Leave this running.

**2. Start the frontend** (second terminal)
```bash
cd food-donation
npm install
npm run dev
```
Opens at `http://localhost:5173`.

## Demo accounts

All demo accounts use the password `demo123`:

| Role | Email |
|---|---|
| Donor | `donor@demo.com` |
| Receiver (NGO) | `ngo@demo.com` |
| Receiver (Trust) | `trust@demo.com` |
| Donor (Bakery) | `bakery@demo.com` |
| Admin | `admin@demo.com` |

## Features

- Donor flow: post a donation with photo, location, quantity and expiry
- Receiver flow: browse/filter open donations, claim, mark picked up, rate
- Notifications, password reset, profile editing
- Admin dashboard: platform stats, manage users, moderate donations, contact messages
- Public impact page with city leaderboard
- Dark mode

See `food-donation/README.md` and `server/README.md` for more detail on each part.
