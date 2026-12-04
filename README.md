# COMP229 Assignment 3 – Full Stack Portfolio (Jihyun Kim)

React (Vite) frontend connected to an Express + MongoDB backend with JWT authentication and two user roles.

## Features

| Area | What it does |
|---|---|
| Authentication | `POST /auth/signin`, `GET /auth/signout`, JWT (1 hour), protected routes (`requireSignin`) |
| Roles | `user` (view only) and `admin` (create / update / delete). Sign-up always creates `user`. |
| Sign Up / Sign In | React forms with validation and state; the menu changes after signing in |
| Education | `/education` – list from `/api/qualifications`; admin can add, edit, delete |
| Projects | `/project` – list from `/api/projects`; admin can add, edit, delete |
| Contact | `/contact` – anyone can send; saved with `POST /api/contacts` |
| Messages (admin) | `/admin/messages` – admin can read, edit, delete contact messages |

### API permissions

| Route | GET | POST | PUT / DELETE |
|---|---|---|---|
| `/api/qualifications`, `/api/projects` | everyone | admin | admin |
| `/api/contacts` | admin | everyone | admin |
| `/api/users` | admin (list) / signed-in (one) | everyone (sign up) | the same user |

## Run locally

1. Install packages
   ```bash
   npm install
   npm --prefix client install
   ```
2. Create `.env` (`npm run setup`) and set `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (see `.env.example`).
3. Put the admin account into MongoDB (plus starter Education/Project records if the collections are empty):
   ```bash
   npm run seed
   ```
4. Start
   - Development (React on http://localhost:5173, API on :3000): `npm --prefix client run dev`
   - Built version on one port (http://localhost:3000): `npm run build` then `npm start`

## Unit tests

Vitest (Jest-compatible runner for Vite) + React Testing Library, 22 tests in `client/src/tests/`.
API modules are mocked, so the tests never call the real backend or change MongoDB.

```bash
npm test
```

| File | What it checks |
|---|---|
| `validateContact.test.js` | Contact form rules: required fields, email, phone digits, message length |
| `Contact.test.jsx` | Contact page: error messages, trimmed data sent to `POST /api/contacts`, server error |
| `Signin.test.jsx` | Sign In page: empty fields, wrong password message, session saved after sign-in |
| `Education.test.jsx` | Education page: records loaded from the API, status labels, guest / user / admin buttons |
| `Layout.test.jsx` | Navigation: page links, guest vs admin menu, Sign Out |

## Test accounts

- **Admin**: the `ADMIN_EMAIL` / `ADMIN_PASSWORD` values in your `.env` (created by `npm run seed:admin`).
- **User**: create one with **Sign Up**.
