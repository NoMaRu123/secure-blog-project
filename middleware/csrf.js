// CSRF protection: every form carries a per-session token that must match on POST.
const crypto = require('crypto');
const { logEvent } = require('../security/logger');

function csrfToken(req, res, next) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  res.locals.csrfToken = req.session.csrfToken;
  next();
}

function verifyCsrf(req, res, next) {
  if (req.method !== 'POST') return next();
  const sent = Buffer.from(req.body?._csrf || '');
  const expected = Buffer.from(req.session.csrfToken || '');
  if (expected.length === 0 || sent.length !== expected.length ||
      !crypto.timingSafeEqual(sent, expected)) {
    logEvent(req, 'CSRF_FAILED', 'WARN', req.method + ' ' + req.originalUrl);
    return res.status(403).render('error', { message: 'Invalid form token. Reload the page and try again.' });
  }
  next();
}

module.exports = { csrfToken, verifyCsrf };
