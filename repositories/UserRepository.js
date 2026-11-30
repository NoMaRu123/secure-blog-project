// All SQL for the users table lives here (Single Responsibility).
const Database = require('../db/database');

class UserRepository {
  constructor(db = Database.getInstance()) {
    this.db = db;
  }

  findByUsername(username) {
    return this.db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  }

  // INSECURE: user input is glued straight into the SQL string (SQL injection)
  findByCredentials(username, password) {
    const sql = "SELECT * FROM users WHERE username = '" + username + "' AND password = '" + password + "'";
    return this.db.prepare(sql).get();
  }

  // INSECURE: returns every column, including the plain-text password
  findById(id) {
    return this.db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  }

  create(username, email, password) {
    const result = this.db
      .prepare('INSERT INTO users (username, email, password) VALUES (?, ?, ?)')
      .run(username, email, password);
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
