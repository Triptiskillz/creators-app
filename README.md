# Creators.app — Next.js build of the Figma "Assignment" file

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. If port 3000 is taken, run `npx next dev -p 3100`.

Sample logins: `aanya@example.com` / `password123` (full sample data), or sign up with any email. The SMS code is always `123456`.

## Deploy to Vercel

The site is a normal Next.js app, so Vercel builds it with no extra settings.

**Live site:** https://creators-app-three.vercel.app (Vercel project `creators-app`)

**Code:** https://github.com/Triptiskillz/creators-app

### First deploy

```bash
npx vercel login                      # once per computer
npx vercel link --project creators-app   # already done for this folder
openssl rand -hex 32 | npx vercel env add SESSION_SECRET production
npx vercel deploy --prod
```

Or in the browser: push this folder to GitHub, then **vercel.com → Add New → Project → Import** the repo, add the `SESSION_SECRET` environment variable (any long random text), and click **Deploy**.

### Updating the live site

```bash
npx vercel deploy --prod
```

With a GitHub repo connected, every push to `main` deploys by itself.

### Environment variables

| Name | Needed | What it does |
|---|---|---|
| `SESSION_SECRET` | yes, on Vercel | Signs the login cookie. Without it the app stops with an error on Vercel instead of using the public dev secret. |
| `APP_TIMEZONE` | no | Time zone for booking times (default `Asia/Kolkata`). |

### What's different on Vercel

- **Saved data is temporary.** Vercel's project folder is read-only, so on Vercel `lib/jsonFile.js` copies `data/users.json` and `data/bookings.json` to `/tmp` the first time they're used and saves changes there. Sign-ups, profile edits, accepted requests and bookings work, but they're lost when Vercel starts a fresh server (after a quiet spell or a new deploy), and two servers running at once each have their own copy. Every fresh start goes back to the `data/` files that were deployed. For data that lasts, move `lib/jsonFile.js` to a database (for example Vercel Postgres, Neon or Upstash Redis); nothing else needs to change.
- **Demo call times go out of date.** The "Live / Starts in 8 min" calls are fixed times in `data/bookings.json`. Before a demo, run `npm run seed:demo -- you@email.com` locally, then deploy again.
- **Time zone.** Vercel servers run on UTC, so `instrumentation.js` sets the server to IST (`Asia/Kolkata`) when it starts. Booking slots, "Today" and saved times then match local runs. Set `APP_TIMEZONE` to use another zone.
- Files that are only for design reference (`Bookings.png`, `out/`, Word files) are left out of the upload by `.vercelignore`.

## Screens and routes

### 01 — Creator Registration & Login

| Figma frame | Route | File to edit |
|---|---|---|
| Landing Page — Lo-Fi (Dummy) | `/` | `app/page.js` |
| 3a — Sign In or Sign Up (email + phone) | `/sign-in` | `app/sign-in/page.js` |
| 3b — Continue with Email (Existing Account) | `/sign-in/password` | `app/sign-in/password/PasswordForm.js` |
| Log in (email + password, not in Figma) | `/log-in` | `app/log-in/LogInForm.js` |
| 3c — Continue with Email (New Account) | `/sign-up/password` | `app/sign-up/password/CreatePasswordForm.js` |
| 3e — OTP Verification | `/verify` | `app/verify/OtpForm.js` |
| 3b-recovery-1 — Reset Password | `/forgot-password` | `app/forgot-password/ResetRequestForm.js` |
| 3b-recovery-2 — Check Your Inbox | `/forgot-password/sent` | `app/forgot-password/sent/CheckInbox.js` |
| 3f — Profile Completion PRO-001 / PRO-002 | `/onboarding/profile` | `app/onboarding/profile/page.js` |
| 3f — Crop Photo (After Upload / Upload Failed) | opens from the profile photo | `components/CropModal.js` |
| 3g — Your Website (Preview + Customize) | `/onboarding/website` | `app/onboarding/website/page.js` |

### Bookings

| Figma frame | Route / how to see it | File to edit |
|---|---|---|
| C0 — Landing page for first-time users | `/home` (sidebar **Home**, the logo, or `/` when logged in) | `app/home/page.js` |
| C5 — Availability & pricing | `/bookings/availability` | `app/bookings/availability/page.js` |
| C25 — + Add hours (inline edit) | the **+** on any day | `app/bookings/availability/DayRow.js`, `TimeSelect.js` |
| C26 / C26b — Copy hours | **Copy** on any day | `app/bookings/availability/DayRow.js` |
| C27 — Add unavailable days | **Add unavailable days** | `app/bookings/availability/UnavailableModal.js` |
| C40 / C40b — Saving… / Saved toast | change something, then **Save availability** | `app/bookings/availability/page.js` |
| C41 — Unsaved changes | change something, then click **← Bookings** or a sidebar link | `app/bookings/availability/page.js` |
| C42 — Switching tab with unsaved changes | change something, then click **Pricing** | `app/bookings/availability/page.js` |
| C1 — Calls landing (fans) | `/bookings/calls` | `app/bookings/calls/page.js` |
| C23 — View details (side panel) | **View details** or **Details** | `app/bookings/calls/DetailsPanel.js` |
| C36 — Decline (modal) | **Decline** on a request | `app/bookings/calls/DeclineModal.js` |
| C32 — After decline (refund nudge) | confirm a decline | `app/bookings/calls/page.js` |
| C49 — Upcoming call · More menu | **⋯** on an upcoming call | `app/bookings/calls/page.js` |
| C48 + C51 — Join window open + notification | `/bookings/calls?call=soon` | `app/bookings/calls/page.js`, `components/AppShell.js` |
| C50 + C51b — Call has started + notification | `/bookings/calls?call=live` | same as above |

Call states come from each call's real start time: more than 10 min away shows "Starts in …" and "Opens at …", within 10 min shows **Join** and the corner notification, and after it starts shows **Live** / **Join now**. They change on their own while the page is open. To fill an account with every case from Bookings.png (live call, call in 8 min, call later today, later days, clashing requests, a brand, a request about to expire, the AI agent card), run:

```bash
npm run seed:demo -- you@email.com
```

Times are counted from when you run it, so run it again when the demo gets old. It keeps the account's hours and prices and replaces its requests and calls.

`?call=soon` and `?call=live` still preview those states on today's next call. The notifications work on any dashboard page (for example `/bookings/availability?call=live`). Each one shows once per browser tab.

### How the flow connects

- A **new creator** goes sign up → OTP or password → profile → website → `/home` (landing page) → availability. **Home** always shows the landing page (steps tick off once availability is saved); **Bookings** always opens the calls dashboard (`/bookings` redirects to `/bookings/calls`). Logging in (email, password or phone) always lands on `/home`.
- An **existing creator** (`aanya@example.com` / `password123`, or any account you created) goes straight to the calls dashboard.

## Screens still to check against Figma

All Bookings screens now match the exported `Bookings.png`. The Fallback States error screens (3a, 3b, 3c, 3e, 3f) were built from the UX notes and still need checking against Figma.

The **Pricing** tab has no frame in the file, so it is a simple placeholder in the same style.

## Design tokens

Colors, radius, and fonts are CSS variables at the top of `app/globals.css`. The 3g color swatches set `--accent` on that page only.

## Accounts (JSON file)

Log in, sign up and profiles are stored in **`data/users.json`**, read and written by the API routes in `app/api/`:

| Route | What it does |
|---|---|
| `POST /api/auth/check` | `{ email }` → `{ exists }`: chooses between the password screen (3b) and Create password (3c) |
| `POST /api/auth/signup` | `{ email, password }`: adds a user to `users.json` and logs them in |
| `POST /api/auth/login` | `{ email, password }`: checks the password and logs in |
| `POST /api/auth/phone` | `{ phone, code }`: checks the code, then logs in or creates a phone user |
| `POST /api/auth/logout` | ends the session (sidebar → user card → **Log out**) |
| `GET /api/me` | the logged-in user: the sidebar, website preview and Edit profile use it |
| `PUT /api/me/site` | `{ color, font }`: saves the website look (3g) on the user |
| `GET /api/profile?username=x` | `{ available }`: the "Username taken" check |
| `POST /api/profile` | `{ first, last, username, avatar }`: saves the profile on the logged-in user |

- Bookings and onboarding pages need a logged-in user; without one they redirect to `/log-in`.
- Passwords are stored hashed with scrypt, never as plain text, and the API never sends the hash to the browser.
- The session is an httpOnly cookie (`creators_session`) signed with `SESSION_SECRET`. Set that in `.env.local` before running this anywhere real.
- The same rules are checked in the browser and on the server (`lib/validate.js`, `lib/phone.js`).
- `data/users.json` and `data/bookings.json` are **not in git**, because they hold real accounts. A fresh clone has neither, so the app starts from the sample data in `data/seed/` (Aanya only) and creates them on the first save. To reset, delete both files.

## Test data

- `aanya@example.com` / `password123` is the starting account. It already has a profile and bookings set up, so logging in goes straight to the calls dashboard.
- Any new email opens Create password (3c) and is saved to `data/users.json`. A new password needs 8+ characters with letters, numbers and symbols.
- There's no SMS service yet, so the phone code is always `123456` (`lib/mock.js`). Any other code shows the "Incorrect code" error.
- Usernames already used in `users.json`, plus `admin`, `creators`, `support` and `help`, show the "Username taken" error.
- Uploading a photo that isn't a JPG, PNG or WebP, or is bigger than 5 MB, shows the "Invalid file" error.
- A photo whose file name contains `fail` (for example `fail.png`) shows "Upload failed" once. **Try Again** then succeeds.

Bookings live in **`data/bookings.json`**, one entry per user id:

| Route | What it does |
|---|---|
| `GET /api/bookings` | the logged-in creator's availability, requests, upcoming calls, stats |
| `PUT /api/bookings/availability` | saves hours, days off, rules, time zone and prices; the first save sets `setUp: true` |
| `POST /api/bookings/requests/:id` | `{ action: "accept" \| "decline" \| "undo" }` |
| `DELETE /api/bookings/upcoming/:id` | cancels one call; `all` cancels every upcoming call |

- **Public booking page** `/c/username` (the "Your booking page" bar on Availability → Copy / Open). Fans pick a call type, day and time, then send a request without logging in (`POST /api/public/:username/request`). Open times come from the saved weekly hours, days off, notice, "book up to" and break rules, minus calls already accepted. The request appears in the creator's **Needs your response** list.
- Until a creator saves their availability once, `/bookings` shows the **Landing Page for first time users** (the "Get paid for your time" intro). After that, `/bookings` and logging in both open the calls dashboard.
- `aanya@example.com` is seeded with the Figma sample requests and calls. New accounts start with suggested hours and nothing booked.
- The calendar treats Oct 12, 2026 as "today" to match the Figma frame. For Aanya, adding unavailable days over Oct 21–22 shows the booked-calls warning.
