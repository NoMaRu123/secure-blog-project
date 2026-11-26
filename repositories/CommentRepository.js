// All SQL for the comments table lives here (Single Responsibility).
const Database = require('../db/database');

class CommentRepository {
  constructor(db = Database.getInstance()) {
    this.db = db;
  }

  findByPost(postId) {
    return this.db
      .prepare(`SELECT comments.*, users.username AS author
                FROM comments JOIN users ON users.id = comments.user_id
                WHERE comments.post_id = ? ORDER BY comments.created_at`)
      .all(postId);
  }

  findById(id) {
    return this.db.prepare('SELECT * FROM comments WHERE id = ?').get(id);
  }

  create(postId, userId, body) {
    this.db.prepare('INSERT INTO comments (post_id, user_id, body) VALUES (?, ?, ?)').run(postId, userId, body);
  }

  delete(id) {
    this.db.prepare('DELETE FROM comments WHERE id = ?').run(id);
  }
}

module.exports = CommentRepository;
