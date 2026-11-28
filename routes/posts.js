// Home page, search, posts and comments.
const express = require('express');
const PostRepository = require('../repositories/PostRepository');
const CommentRepository = require('../repositories/CommentRepository');
const { requireLogin, canModify } = require('../middleware/auth');
const { logEvent } = require('../security/logger');

const router = express.Router();
const posts = new PostRepository();
const comments = new CommentRepository();

// Loads the post for any /posts/:id route, or sends a 404 (DRY).
function loadPost(req, res, next) {
  const post = posts.findById(req.params.id);
  if (!post) return res.status(404).render('error', { message: 'Post not found.' });
  req.post = post;
  next();
}

// Only the owner or an admin gets past this.
function ownerOrAdmin(req, res, next) {
  if (!canModify(req.session.user, req.post.user_id)) {
    logEvent(req, 'ACCESS_DENIED', 'WARN', 'post id=' + req.post.id);
    return res.status(403).render('error', { message: 'You are not allowed to do that.' });
  }
  next();
}

router.get('/', (req, res) => {
  const q = req.query.q || '';
  const list = q ? posts.search(q) : posts.findAll();
  res.render('index', { posts: list, q });
});

router.get('/posts/new', requireLogin, (req, res) => {
  res.render('post-form', { post: null, error: null });
});

router.post('/posts', requireLogin, (req, res) => {
  const { title, body } = req.body;
  if (!title || !body) {
    return res.status(400).render('post-form', { post: null, error: 'Title and text are required.' });
  }
  const id = posts.create(req.session.user.id, title, body);
  logEvent(req, 'POST_CREATED', 'INFO', 'post id=' + id);
  res.redirect('/posts/' + id);
});

router.get('/posts/:id', loadPost, (req, res) => {
  res.render('post', { post: req.post, comments: comments.findByPost(req.post.id), canModify });
});

router.get('/posts/:id/edit', requireLogin, loadPost, ownerOrAdmin, (req, res) => {
  res.render('post-form', { post: req.post, error: null });
});

router.post('/posts/:id/edit', requireLogin, loadPost, ownerOrAdmin, (req, res) => {
  const { title, body } = req.body;
  if (!title || !body) {
    return res.status(400).render('post-form', { post: req.post, error: 'Title and text are required.' });
  }
  posts.update(req.post.id, title, body);
  logEvent(req, 'POST_UPDATED', 'INFO', 'post id=' + req.post.id);
  res.redirect('/posts/' + req.post.id);
});

router.post('/posts/:id/delete', requireLogin, loadPost, ownerOrAdmin, (req, res) => {
  posts.delete(req.post.id);
  logEvent(req, 'POST_DELETED', 'INFO', 'post id=' + req.post.id);
  res.redirect('/#msg=Post deleted');
});

router.post('/posts/:id/comments', requireLogin, loadPost, (req, res) => {
  if (req.body.body) comments.create(req.post.id, req.session.user.id, req.body.body);
  res.redirect('/posts/' + req.post.id);
});

router.post('/comments/:id/delete', requireLogin, (req, res) => {
  const comment = comments.findById(req.params.id);
  if (!comment) return res.status(404).render('error', { message: 'Comment not found.' });
  if (!canModify(req.session.user, comment.user_id)) {
    logEvent(req, 'ACCESS_DENIED', 'WARN', 'comment id=' + comment.id);
    return res.status(403).render('error', { message: 'You are not allowed to do that.' });
  }
  comments.delete(comment.id);
  logEvent(req, 'COMMENT_DELETED', 'INFO', 'comment id=' + comment.id);
  res.redirect('/posts/' + comment.post_id);
});

module.exports = router;
