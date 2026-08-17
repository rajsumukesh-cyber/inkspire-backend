const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { authenticateToken, optionalAuth } = require('../middleware/authMiddleware');

// Public query routes
router.get('/', postController.getPosts);
router.get('/:id', postController.getPostById);

// Public/Optional interactions
router.post('/:id/like', postController.likePost);
router.post('/:id/comments', optionalAuth, postController.addComment);

// Protected author routes (Create, Update, Delete)
router.post('/', authenticateToken, postController.createPost);
router.put('/:id', authenticateToken, postController.updatePost);
router.delete('/:id', authenticateToken, postController.deletePost);

module.exports = router;
