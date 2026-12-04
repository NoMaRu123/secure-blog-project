// Security logging: every important event goes to a log file and the logs table.
const fs = require('fs');
const path = require('path');
const Database = require('../db/database');

const LOG_DIR = path.join(__dirname, '..', 'logs');
fs.mkdirSync(LOG_DIR, { recursive: true });
const LOG_FILE = path.join(LOG_DIR, 'security.log');

// Stops log injection: an attacker can't add fake lines by typing line breaks.
function clean(value) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').slice(0, 200);
}

function logEvent(req, event, level = 'INFO', detail = '') {
  const entry = {
    time: new Date().toISOString(),          // when
    level,                                    // INFO, WARN, ERROR or ALERT
    event,                                    // what happened, e.g. LOGIN_FAILED
    userId: req.session?.user?.id ?? null,    // who, if logged in
    ip: req.ip,                               // where from
    detail: clean(detail),                    // never passwords or tokens
  };

  fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + '\n');

  Database.getInstance()
    .prepare('INSERT INTO logs (level, event, user_id, ip, detail) VALUES (?, ?, ?, ?, ?)')
    .run(entry.level, entry.event, entry.userId, entry.ip, entry.detail);
}

module.exports = { logEvent };
