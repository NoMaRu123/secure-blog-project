// Monitoring: watches the logs table and raises an ALERT when something looks like an attack.
const Database = require('../db/database');
const { logEvent } = require('./logger');

const MAX_FAILED_LOGINS = 5;      // this many failures...
const WINDOW_MINUTES = 15;        // ...from one IP within this many minutes = alert

function checkBruteForce(req) {
  const { count } = Database.getInstance()
    .prepare(`SELECT COUNT(*) AS count FROM logs
              WHERE event = 'LOGIN_FAILED' AND ip = ?
              AND created_at >= datetime('now', ?)`)
    .get(req.ip, `-${WINDOW_MINUTES} minutes`);

  if (count === MAX_FAILED_LOGINS) {
    logEvent(req, 'BRUTE_FORCE_SUSPECTED', 'ALERT', `${count} failed logins in ${WINDOW_MINUTES} min`);
    console.warn(`[ALERT] Possible brute force from ${req.ip}`);
  }
}

// Numbers for the admin monitoring page.
function getDashboard() {
  const db = Database.getInstance();
  return {
    alerts: db.prepare("SELECT * FROM logs WHERE level = 'ALERT' ORDER BY id DESC LIMIT 10").all(),
    counts: db.prepare(`SELECT event, level, COUNT(*) AS count FROM logs
                        WHERE created_at >= datetime('now', '-1 day')
                        GROUP BY event, level ORDER BY count DESC`).all(),
    recent: db.prepare('SELECT * FROM logs ORDER BY id DESC LIMIT 50').all(),
  };
}

module.exports = { checkBruteForce, getDashboard };
