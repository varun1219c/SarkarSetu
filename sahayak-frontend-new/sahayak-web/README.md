# Sahayak AI — Frontend (rebuilt to match your actual backend)

React + Vite + Tailwind, same visual language (green/ink palette, Inter font)
as your original, plus a serif display face (Fraunces) for headings. This
version only calls endpoints that actually exist on your two backends.

## Why your old frontend "wasn't responding"

Your old `src/services/api.js` called a single base URL (`:5000/api`) for
everything, including `/schemes`, `/eligibility/check`, `/applications`,
`/documents`, `/notifications`, `/profile` (PUT). None of those routes exist
on your Express backend — `/schemes` and `/eligibility/check` only exist on
FastAPI (`:8000`), and the other four don't exist anywhere (no routes, no
models). It also called `/auth/me`, but your route is `/auth/profile`.

This rebuild:
- Talks to **Express (`:5000`)** for auth, chat (+ history), and saved schemes
  — the routes that actually exist in `backend/backend`.
- Talks to **FastAPI (`:8000`)** directly for the scheme catalog and the
  eligibility engine — the routes that actually exist in `scheme_backend`.
  Its CORS already allow-lists `http://localhost:5173`, so this works with
  zero backend changes.
- Drops Applications, Documents, Nearby Offices, Notifications, and Settings
  — there was no backend for any of them, so they were dead ends. Add them
  back once you build the corresponding Express routes/models.
- Profile page is read-only, because there's no `PUT /api/auth/profile` yet.

## One backend bug worth fixing

`backend/backend/.env` has `jWT_SECRET=...` (lowercase j), but
`generateToken.js` and `authMiddleware.js` both read `process.env.JWT_SECRET`.
As written, every signed token is signed with `undefined` as the secret —
login/register will still "work" but auth is not actually using your secret.
Rename the env var to `JWT_SECRET`.

## Running it

```bash
npm install
cp .env.example .env   # adjust ports if yours differ
npm run dev
```

Requires, running alongside:
- Express backend on `:5000` (`backend/backend`)
- FastAPI service on `:8000` (`scheme_backend`), e.g. `uvicorn app.main:app --reload`
- MongoDB reachable via `MONGO_URI`
