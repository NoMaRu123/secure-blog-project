// Admin-only monitoring page: alerts, event counts and the latest log entries.
const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const { getDashboard } = require('../security/monitor');

const router = express.Router();

router.get('/admin/logs', requireAdmin, (req, res) => {
  res.render('admin-logs', getDashboard());
});

module.exports = router;
