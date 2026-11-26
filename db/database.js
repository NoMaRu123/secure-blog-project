// Singleton: the whole app shares ONE database connection.
const path = require('path');
const BetterSqlite3 = require('better-sqlite3');

class Database {
  static #instance = null;

  static getInstance() {
    if (!Database.#instance) {
      const file = process.env.DB_FILE || 'db/blog.db';
      Database.#instance = new BetterSqlite3(path.resolve(file));
      Database.#instance.pragma('foreign_keys = ON');
    }
    return Database.#instance;
  }
}

module.exports = Database;
