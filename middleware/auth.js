// Reusable access checks (DRY: written once, used by every route).

function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

// Owner or admin may change a post or comment (least privilege).
function canModify(user, ownerId) {
  return !!user && (user.id === ownerId || user.role === 'admin');
}

module.exports = { requireLogin, canModify };
