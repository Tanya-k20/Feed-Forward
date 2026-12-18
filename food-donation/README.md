# Feedforward – Professional Food Donation Website (React)

A full-featured food donation platform frontend built with React + Vite + React Router.
All data lives in the browser's localStorage, so the entire app runs end to end with no backend —
every data call is isolated in `src/services/storage.js`, ready to be swapped for real API calls.

## Run it
```bash
npm install
npm run dev        # open the URL shown (usually http://localhost:5173)
npm run build       # production build in /dist
```

## Demo accounts (password: `demo123`)
| Role | Email |
|---|---|
| Donor | donor@demo.com |
| Donor | bakery@demo.com |
| Receiver / NGO | ngo@demo.com |
| Receiver / NGO | trust@demo.com |
| Admin | admin@demo.com |

The Login page also has one-click buttons that fill these in.

## Features
**Accounts & profile**
- Register/login as Donor or Receiver (NGO/volunteer); role-based page access
- Edit profile (name, phone, city, bio, profile photo) and change password
- Forgot-password flow with a reset code (shown on screen since there's no email server)
- Light/dark mode toggle (persisted)

**Donations**
- Donors post food with category, veg/non-veg, quantity, best-before time, address, notes and an optional photo
- Browse page with search, category/city filters, "expiring soon" sort, pagination, and urgent (⏳) badges for items expiring within 3 hours
- Dedicated donation detail page with share-link button and full donor/receiver contact info
- Claim / cancel claim / mark picked up flows
- Expired listings hidden automatically

**Engagement**
- In-app notification bell: donors are notified on claim, cancellation and rating; receivers on completion
- Post-pickup star ratings & comments, shown on the donation detail page
- Impact page: meals rescued, CO₂e estimate, completed donations, and leaderboards for top donors/receivers, plus city/category breakdown charts

**Admin**
- Admin dashboard (admin@demo.com) with platform-wide stats and charts
- User management: search, suspend/reactivate, delete accounts (suspended users can't log in)
- Donation moderation: view/delete any listing
- Contact-form message inbox

**Content pages**
- Home with live stats, how-it-works, testimonials, and calls to action
- About, FAQ (accordion), Terms of Service, Privacy Policy, Contact form, custom 404 page
- Fully responsive with a mobile nav menu

## Structure
```
src/
  services/storage.js     # mock API (localStorage) – swap for real fetch() calls later
  context/AuthContext.jsx, ThemeContext.jsx
  components/             # Navbar, Footer, DonationCard, ProtectedRoute, Avatar,
                           # StarRating, ImageInput, NotificationBell, ScrollToTop
  pages/                  # Home, Login, Register, ForgotPassword, Donate, Donations,
                           # DonationDetail, Dashboard, Profile, Admin, Impact,
                           # About, Contact, FAQ, Terms, Privacy, NotFound
```

## Connecting a real backend
Every data operation lives in `src/services/storage.js` and already returns a Promise.
Replace each function body with a `fetch()`/axios call to your API (e.g. Node/Express + MongoDB,
with image uploads going to S3/Cloudinary instead of data URLs) and every page keeps working unchanged.

To reset all demo data, run `localStorage.clear()` in the browser console and reload.
