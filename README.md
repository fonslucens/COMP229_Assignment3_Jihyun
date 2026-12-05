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

Vitest (Jest-compatible runner for Vite) + React Testing Library, 23 tests in `client/src/tests/`.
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

## E2E tests (Cypress)

1. Recorded with Chrome DevTools **Recorder** on the deployed site → `cypress/recordings/portfolio-e2e.json`
2. Converted to Cypress code: `npx @cypress/chrome-recorder cypress/recordings/portfolio-e2e.json`
   (raw output: `cypress/recordings/portfolio-e2e.generated.js`)
3. Final test: `cypress/integration/portfolio-e2e.cy.js` – visits every page, checks the Contact form
   validation and message, and the Sign In validation. `POST /api/contacts` is intercepted, so the test
   never saves a message in MongoDB.

```bash
npm run cypress            # Cypress app (choose E2E Testing > portfolio-e2e.cy.js)
npm run cypress:headless   # run in the terminal, video saved to cypress/videos
```

Runs against https://jihyun-portfolio.onrender.com by default (`CYPRESS_BASE_URL=http://localhost:3000` for a local server).

## Performance optimization

Measured with Lighthouse (Chrome DevTools, Navigation, Desktop).

| Change | Where | Result |
|---|---|---|
| Portrait resized to 480 / 800 px and converted to WebP (`<picture>` + `srcset`), JPEG fallback | `client/src/about.jsx`, `client/src/assets/` | About page download 835 KB → 142 KB |
| Lazy loading (`React.lazy` + `Suspense`) for every page except Home and About | `client/MainRouter.jsx` | Page code is downloaded only when the page is opened |
| React libraries in a separate `vendor` file | `client/vite.config.js` | Stays cached when only the portfolio code changes |
| Long browser caching for fingerprinted files (`/assets`, 1 year), `index.html` always re-checked | `server/express.js` | Faster repeat visits |
| `min-height` on the page area | `client/src/index.css` | No layout shift while a page loads (CLS 0) |
| Valid `robots.txt` | `client/public/robots.txt` | SEO 92 → 100 |
| Brand link uses its visible text as its accessible name | `client/components/Layout.jsx` | Lighthouse accessibility check passes |

## Test accounts

- **Admin**: the `ADMIN_EMAIL` / `ADMIN_PASSWORD` values in your `.env` (created by `npm run seed:admin`).
- **User**: create one with **Sign Up**.
