// Entry point: sets up Express and starts the server.
require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: 'secret123',             // INSECURE: hard-coded, guessable secret
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: false },     // INSECURE: JavaScript (and XSS) can read the session cookie
}));

// Makes the logged-in user available in every view.
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

app.use(authRoutes);
app.use(postRoutes);

app.use((req, res) => {
  res.status(404).render('error', { message: 'Page not found.' });
});

// INSECURE: sends the full error and stack trace to the browser
app.use((err, req, res, next) => {
  res.status(500).send('<h1>Error</h1><pre>' + err.stack + '</pre>');
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Blog running at http://localhost:${port}`));
