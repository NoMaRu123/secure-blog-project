# Secure Blog Project

A small blog web application built for the Secure Application Programming module. Users can register, log in, write posts, comment and search. An admin can remove any post or comment.

The same app exists in three branches:

| Branch | What it contains |
|---|---|
| `main` | The base application |
| `insecure` | The app with deliberate vulnerabilities: SQL injection, reflected, DOM-based and stored XSS, sensitive data exposure |
| `secure` | The app with those vulnerabilities fixed, plus CSRF tokens, session management, security headers, logging and monitoring |

> The `insecure` branch is vulnerable on purpose. Only run it on your own machine.

## Technology

- Node.js 20 or newer (tested on Node 22)
- Express 5 with EJS templates
- SQLite3 through `better-sqlite3` (no database server to install)
- `express-session` for log-in sessions, `bcryptjs` for password hashing
- `helmet` for security headers (secure branch)

## Prerequisites

1. Install **Node.js 20 or newer** from https://nodejs.org (the LTS version). This also installs `npm`.
2. Install **Git** from https://git-scm.com.
3. Check both in a terminal:
   ```bash
   node -v
   npm -v
   git --version
   ```

## Install and run

```bash
# 1. Get the code
git clone https://github.com/NoMaRu123/secure-blog-project.git
cd secure-blog-project

# 2. Pick a branch (main, insecure or secure)
git checkout main

# 3. Install the packages
npm install

# 4. Create your settings file
cp .env.example .env        # on Windows Command Prompt: copy .env.example .env

# 5. Create and fill the database
npm run seed

# 6. Start the app
npm start
```

Then open http://localhost:3000 in a browser.

When you switch branch, run `npm install` and `npm run seed` again, because each branch can use different packages and a different database setup.

## Test accounts

`npm run seed` deletes any old database and creates these accounts:

| Username | Password | Role |
|---|---|---|
| admin | Admin123! | admin |
| alice | Alice123! | user |
| bob | Bob123! | user |

## Settings (`.env`)

| Name | What it does | Default |
|---|---|---|
| `PORT` | Port the app listens on | `3000` |
| `SESSION_SECRET` | Secret used to sign the session cookie | none, set your own (secure branch falls back to a random one per run) |
| `DB_FILE` | Path to the SQLite database file | `db/blog.db` |

`.env` is listed in `.gitignore` so real secrets never reach GitHub. Only `.env.example` is committed.

## Project structure

```
app.js                  Express setup and server start
db/
  schema.sql            Tables: users, posts, comments, logs
  database.js           Shared database connection (Singleton)
  seed.js               Builds a fresh database with test data
repositories/           One class per table, holds all the SQL
routes/
  auth.js               Register, log in, log out, account, delete account
  posts.js              Home, search, posts, comments
  admin.js              Admin monitoring page (secure branch)
middleware/
  auth.js               Log-in and ownership checks
  csrf.js               CSRF tokens (secure branch)
security/
  logger.js             Security event logging (secure branch)
  monitor.js            Brute-force alerts and dashboard data (secure branch)
views/                  EJS pages
public/                 CSS and browser JavaScript
tests/                  Playwright functional and security tests
```

## Features

- Register, log in and log out
- Create, edit and delete your own posts
- Comment on posts
- Search posts by title or text
- Admin can delete any post or comment
- Delete your own account and all your data (right to be forgotten)

## Running the tests

The automated tests use Playwright (`tests/functional.spec.js` and `tests/security.spec.js`). They start their own copy of the app on port 3100 with a fresh database, so stop `npm start` first, otherwise the database file is locked.

```bash
npm install --no-save @playwright/test
npx playwright install chromium
npx playwright test
npx playwright show-report      # opens the results in the browser
```

Run them on each branch. What to expect:

| Branch | Result |
|---|---|
| `secure` | Every test passes |
| `insecure` | The functional tests pass and the 10 security tests fail. Each failure is an attack that worked. The admin monitoring tests are skipped. |
| `main` | Only the CSRF and Content-Security-Policy tests fail, because those are added on `secure` |

`--no-save` keeps `package.json` the same on every branch. Run the first two lines again after any `npm install`, because npm removes packages that are not listed in `package.json`.

The branches were also scanned with OWASP ZAP (Automated Scan against `http://localhost:3000`) and Lighthouse (Chrome DevTools, desktop).

## Troubleshooting

- **`npm install` fails on `better-sqlite3`**: use a Node LTS version (20, 22 or 24). Prebuilt files exist for these, so nothing needs compiling.
- **Port 3000 already in use**: change `PORT` in `.env`.
- **Login does not work after switching branch**: run `npm run seed` again.
- **`EBUSY` when seeding or testing**: the app is still running and has the database open. Stop it with Ctrl+C (or `Stop-Process -Name node` in PowerShell).

## Licence

MIT, see `LICENSE`.
