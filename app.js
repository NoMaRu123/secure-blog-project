// Entry point: sets up Express and starts the server.
require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const adminRoutes = require('./routes/admin');
const { logEvent } = require('./security/logger');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet({
  contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
}));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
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
