const DataStore = require('../models/dataStore');

/**
 * GET /api/dashboard/metrics
 * Calculate user author dashboard statistics (Protected)
 */
const getMetrics = async (req, res, next) => {
  try {
    const authorId = req.user ? req.user.id : req.query.authorId;
    const allPosts = DataStore.getPosts();

    const userPosts = authorId ? allPosts.filter(p => p.author && p.author.id === authorId) : allPosts;
    const published = userPosts.filter(p => p.status === 'published');
    const drafts = userPosts.filter(p => p.status === 'draft');

    const totalViews = published.reduce((acc, p) => acc + (p.views || 0), 0);
    const totalLikes = published.reduce((acc, p) => acc + (p.likes || 0), 0);
    const totalComments = published.reduce((acc, p) => acc + (p.comments ? p.comments.length : 0), 0);

    return res.status(200).json({
      success: true,
      metrics: {
        totalPosts: userPosts.length,
        publishedCount: published.length,
        draftsCount: drafts.length,
        totalViews,
        totalLikes,
        totalComments,
        author: req.user || null
      },
      posts: userPosts
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMetrics
};
