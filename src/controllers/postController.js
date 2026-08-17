const DataStore = require('../models/dataStore');

/**
 * POST /api/posts
 * Create a new Blog Post (Protected)
 */
const createPost = async (req, res, next) => {
  try {
    const { title, content, category, coverImage, tags, status, featured, snippet } = req.body;

    // 1. Validation
    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Post title is required.'
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Post content is required.'
      });
    }

    // 2. Create Post via DataStore with req.user context
    const newPost = DataStore.createPost(
      {
        title,
        content,
        category,
        coverImage,
        tags,
        status: status || 'published',
        featured: Boolean(featured),
        snippet
      },
      req.user
    );

    return res.status(201).json({
      success: true,
      message: 'Blog post created successfully!',
      post: newPost
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/posts
 * Get all posts with optional filtering, search, and pagination
 */
const getPosts = async (req, res, next) => {
  try {
    let posts = DataStore.getPosts();
    const { category, tag, query, status, authorId, featured, limit, page } = req.query;

    // Filter by Status (Default to all if not explicitly specified)
    if (status) {
      posts = posts.filter(p => p.status === status);
    }

    // Filter by Category
    if (category && category !== 'All' && category !== 'all') {
      posts = posts.filter(p => p.category && p.category.toLowerCase() === category.toLowerCase());
    }

    // Filter by Tag
    if (tag) {
      posts = posts.filter(p => p.tags && p.tags.some(t => t.toLowerCase() === tag.toLowerCase()));
    }

    // Filter by Author ID
    if (authorId) {
      posts = posts.filter(p => p.author && p.author.id === authorId);
    }

    // Filter by Featured flag
    if (featured !== undefined) {
      const isFeatured = featured === 'true' || featured === true;
      posts = posts.filter(p => p.featured === isFeatured);
    }

    // Search Query across title, snippet, content, tags, author name
    if (query && query.trim()) {
      const q = query.toLowerCase().trim();
      posts = posts.filter(p =>
        (p.title && p.title.toLowerCase().includes(q)) ||
        (p.snippet && p.snippet.toLowerCase().includes(q)) ||
        (p.content && p.content.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.tags && p.tags.some(t => t.toLowerCase().includes(q))) ||
        (p.author && p.author.name && p.author.name.toLowerCase().includes(q))
      );
    }

    const total = posts.length;

    // Pagination
    if (limit) {
      const pageSize = parseInt(limit, 10) || 10;
      const currentPage = parseInt(page, 10) || 1;
      const startIndex = (currentPage - 1) * pageSize;
      posts = posts.slice(startIndex, startIndex + pageSize);
    }

    return res.status(200).json({
      success: true,
      total,
      count: posts.length,
      posts
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/posts/:id
 * Get single blog post by ID or Slug & increment views
 */
const getPostById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = DataStore.findPostByIdOrSlug(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: `Post with ID or slug '${id}' not found.`
      });
    }

    // Increment views
    DataStore.incrementPostViews(post.id);
    post.views = (post.views || 0) + 1;

    return res.status(200).json({
      success: true,
      post
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/posts/:id
 * Update blog post (Protected)
 */
const updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const updatedPost = DataStore.updatePost(id, updateData, req.user);
    if (!updatedPost) {
      return res.status(404).json({
        success: false,
        message: `Post with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Blog post updated successfully!',
      post: updatedPost
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/posts/:id
 * Delete blog post (Protected)
 */
const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = DataStore.deletePost(id, req.user);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Post with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Blog post deleted successfully!'
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/posts/:id/like
 * Increment likes for a post
 */
const likePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const newLikes = DataStore.incrementPostLikes(id);

    if (newLikes === null) {
      return res.status(404).json({
        success: false,
        message: `Post with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Post liked!',
      likes: newLikes
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/posts/:id/comments
 * Add a comment to a blog post
 */
const addComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text, authorName, avatar } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Comment text cannot be empty.'
      });
    }

    const comment = DataStore.addComment(id, { text, authorName, avatar }, req.user);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: `Post with ID '${id}' not found.`
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully!',
      comment
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
  addComment
};
