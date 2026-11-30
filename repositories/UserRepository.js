// All SQL for the users table lives here (Single Responsibility).
const Database = require('../db/database');

class UserRepository {
  constructor(db = Database.getInstance()) {
    this.db = db;
  }

  findByUsername(username) {
    return this.db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  }

  findById(id) {
    return this.db.prepare('SELECT id, username, email, role, created_at FROM users WHERE id = ?').get(id);
  }

  create(username, email, passwordHash) {
    const result = this.db
      .prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)')
      .run(username, email, passwordHash);
    return result.lastInsertRowid;
  }

  delete(id) {
    this.db.prepare('DELETE FROM users WHERE id = ?').run(id);
  }

  findByEmail(email) {
    return this.db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  }
}

module.exports = UserRepository;
