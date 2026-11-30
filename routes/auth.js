// Register, log in, log out, and delete your own account.
const express = require('express');
const bcrypt = require('bcryptjs');
const UserRepository = require('../repositories/UserRepository');
const { requireLogin } = require('../middleware/auth');
const { logEvent } = require('../security/logger');
const { checkBruteForce } = require('../security/monitor');

const router = express.Router();
const users = new UserRepository();

router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

router.post('/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).render('register', { error: 'All fields are required.' });
  }
  if (users.findByEmail(email)) {
    return res.status(400).render('register', { error: 'That email is already registered.' });
  }
  if (users.findByUsername(username)) {
    return res.status(400).render('register', { error: 'That username is taken.' });
  }
  const id = users.create(username, email, bcrypt.hashSync(password, 10));
  logEvent(req, 'REGISTER', 'INFO', 'new user id=' + id);
  res.redirect('/login#msg=Account created, please log in');
});

router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.findByUsername(username || '');
  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    logEvent(req, 'LOGIN_FAILED', 'WARN', 'username=' + username);
    checkBruteForce(req);
    return res.status(401).render('login', { error: 'Invalid username or password.' });
  }
  req.session.user = { id: user.id, username: user.username, role: user.role };
  logEvent(req, 'LOGIN_SUCCESS', 'INFO');
  res.redirect('/#msg=Welcome back ' + user.username);
});

router.post('/logout', (req, res) => {
  logEvent(req, 'LOGOUT', 'INFO');
  req.session.destroy(() => res.redirect('/'));
});

router.get('/account', requireLogin, (req, res) => {
  res.render('account', { account: users.findById(req.session.user.id) });
});

// Right to be forgotten (GDPR): delete the account and everything it owns.
router.post('/account/delete', requireLogin, (req, res) => {
  logEvent(req, 'ACCOUNT_DELETED', 'INFO');
  users.delete(req.session.user.id);
  req.session.destroy(() => res.redirect('/#msg=Your account was deleted'));
});

module.exports = router;
