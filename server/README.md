# Feedforward API server

A small Express server with a built-in JSON-file database (no MongoDB/Postgres
to install) that the Feedforward frontend now talks to over HTTP, instead of
using the browser's localStorage.

## Run it

```bash
npm install
npm start
```

It starts at **http://localhost:5000**. Leave this terminal running while you
use the site — open a *second* terminal for `npm run dev` in the
`food-donation` folder, as before.

All data lives in `data.json` (created on first run, seeded with the same
demo accounts/donations as before) and uploaded photos are saved under
`uploads/`. Delete `data.json` and restart the server to reset to the demo
data, or POST to `/api/dev/reset`.

## Notes
- Passwords are hashed with bcrypt for any account created after this change;
  the original demo accounts still work with `demo123`.
- Logins use a JSON Web Token stored in the browser; it's attached to every
  request that needs to know who you are.
- `src/auth.js` has a hardcoded JWT secret — fine for local use; change it if
  you ever put this on the public internet.
