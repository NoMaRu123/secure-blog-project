// Reusable access checks (DRY: written once, used by every route).

function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

// Only admins get past this (used for the monitoring page).
function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'admin') {
    require('../security/logger').logEvent(req, 'ACCESS_DENIED', 'WARN', 'admin page ' + req.originalUrl);
    return res.status(403).render('error', { message: 'You are not allowed to do that.' });
  }
  next();
}

// Owner or admin may change a post or comment (least privilege).
function canModify(user, ownerId) {
  return !!user && (user.id === ownerId || user.role === 'admin');
}

module.exports = { requireLogin, requireAdmin, canModify };
