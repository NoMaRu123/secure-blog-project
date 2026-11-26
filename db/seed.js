// Builds a fresh database with test accounts and sample posts.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const file = path.resolve(process.env.DB_FILE || 'db/blog.db');
if (fs.existsSync(file)) fs.unlinkSync(file);

const db = require('./database').getInstance();
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

const addUser = db.prepare(
  'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)'
);
const users = [
  ['admin', 'admin@example.com', 'Admin123!', 'admin'],
  ['alice', 'alice@example.com', 'Alice123!', 'user'],
  ['bob', 'bob@example.com', 'Bob123!', 'user'],
];
for (const [username, email, password, role] of users) {
  addUser.run(username, email, bcrypt.hashSync(password, 10), role);
}

const addPost = db.prepare('INSERT INTO posts (user_id, title, body) VALUES (?, ?, ?)');
addPost.run(2, 'Hello from Alice', 'This is my first post on the blog.');
addPost.run(3, 'Bob\'s study tips', 'Start early and test your code often.');

const addComment = db.prepare('INSERT INTO comments (post_id, user_id, body) VALUES (?, ?, ?)');
addComment.run(1, 3, 'Welcome Alice!');
addComment.run(2, 2, 'Good advice, thanks Bob.');

console.log('Database created at ' + file);
console.log('Test logins: admin / Admin123!   alice / Alice123!   bob / Bob123!');
