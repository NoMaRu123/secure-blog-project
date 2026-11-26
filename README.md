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
| `SESSION_SECRET` | Secret used to sign the session cookie | none, set your own |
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
middleware/auth.js      Log-in and ownership checks
views/                  EJS pages
public/                 CSS and browser JavaScript
```

## Features

- Register, log in and log out
- Create, edit and delete your own posts
- Comment on posts
- Search posts by title or text
- Admin can delete any post or comment
- Delete your own account and all your data (right to be forgotten)

## Troubleshooting

- **`npm install` fails on `better-sqlite3`**: use a Node LTS version (20, 22 or 24). Prebuilt files exist for these, so nothing needs compiling.
- **Port 3000 already in use**: change `PORT` in `.env`.
- **Login does not work after switching branch**: run `npm run seed` again.

## Licence

MIT, see `LICENSE`.
