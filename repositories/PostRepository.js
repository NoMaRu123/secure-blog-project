// All SQL for the posts table lives here (Single Responsibility).
const Database = require('../db/database');

const SELECT_WITH_AUTHOR = `
  SELECT posts.*, users.username AS author
  FROM posts JOIN users ON users.id = posts.user_id`;

class PostRepository {
  constructor(db = Database.getInstance()) {
    this.db = db;
  }

  findAll() {
    return this.db.prepare(`${SELECT_WITH_AUTHOR} ORDER BY posts.created_at DESC`).all();
  }

  // INSECURE: search term concatenated into the SQL (UNION-based SQL injection)
  search(term) {
    const sql = `${SELECT_WITH_AUTHOR} WHERE posts.title LIKE '%${term}%' OR posts.body LIKE '%${term}%'`;
    return this.db.prepare(sql).all();
  }

  findById(id) {
    return this.db.prepare(`${SELECT_WITH_AUTHOR} WHERE posts.id = ?`).get(id);
  }

  create(userId, title, body) {
    return this.db
      .prepare('INSERT INTO posts (user_id, title, body) VALUES (?, ?, ?)')
      .run(userId, title, body).lastInsertRowid;
  }

  update(id, title, body) {
    this.db
      .prepare("UPDATE posts SET title = ?, body = ?, updated_at = datetime('now') WHERE id = ?")
      .run(title, body, id);
  }

  delete(id) {
    this.db.prepare('DELETE FROM posts WHERE id = ?').run(id);
  }
}

module.exports = PostRepository;
