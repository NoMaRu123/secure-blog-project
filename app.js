// Entry point: sets up Express and starts the server.
require('dotenv').config();
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const adminRoutes = require('./routes/admin');
const { logEvent } = require('./security/logger');

const app = express();

// The secret that signs session cookies comes from .env, never from the code.
// If it is missing, use a random one for this run (everyone is logged out on restart)
// instead of a guessable default.
const sessionSecret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.SESSION_SECRET) {
  console.warn('[WARN] SESSION_SECRET is not set in .env, using a random secret for this run');
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      styleSrc: ["'self'"],            // only our own CSS file, no inline styles
      fontSrc: ["'self'"],             // no fonts from other sites
      upgradeInsecureRequests: null,   // we run on http://localhost, so don't force https
    },
  },
}));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,     // JavaScript can't read the cookie, so XSS can't steal it
    sameSite: 'lax',    // the browser won't send it with forms posted from other sites
  },
}));

// Makes the logged-in user available in every view.
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

const { csrfToken, verifyCsrf } = require('./middleware/csrf');
app.use(csrfToken);
app.use(verifyCsrf);

app.use(authRoutes);
app.use(postRoutes);
app.use(adminRoutes);

app.use((req, res) => {
  res.status(404).render('error', { message: 'Page not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  logEvent(req, 'SERVER_ERROR', 'ERROR', err.message);
  res.status(500).render('error', { message: 'Something went wrong.' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Blog running at http://localhost:${port}`));
