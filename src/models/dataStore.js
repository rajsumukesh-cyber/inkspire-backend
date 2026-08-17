const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { BCRYPT_SALT_ROUNDS } = require('../config/constants');

const DATA_DIR = path.join(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial demo users
const INITIAL_USERS = [
  {
    id: 'user-1',
    name: 'Alex Rivera',
    username: 'alexrivera',
    email: 'alex@example.com',
    passwordHash: bcrypt.hashSync('Password123!', BCRYPT_SALT_ROUNDS),
    role: 'Principal Architect & Tech Writer',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    bio: 'Specializing in distributed systems, modern web architecture, and cloud infrastructure.',
    createdAt: '2026-01-15T09:00:00.000Z'
  },
  {
    id: 'user-2',
    name: 'Sophia Chen',
    username: 'sophiachen',
    email: 'sophia@example.com',
    passwordHash: bcrypt.hashSync('Password123!', BCRYPT_SALT_ROUNDS),
    role: 'Staff Product Designer',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
    bio: 'Passionate about crafting intuitive design systems, human-centered UI/UX, and accessibility.',
    createdAt: '2026-02-01T10:30:00.000Z'
  },
  {
    id: 'user-3',
    name: 'Jordan Thorne',
    username: 'jordanthorne',
    email: 'jordan@example.com',
    passwordHash: bcrypt.hashSync('Password123!', BCRYPT_SALT_ROUNDS),
    role: 'Full Stack Engineer',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    bio: 'Writing code for the web, diving into Node.js ecosystems, and sharing engineering lessons.',
    createdAt: '2026-02-10T14:15:00.000Z'
  }
];

// Initial demo posts
const INITIAL_POSTS = [
  {
    id: 'post-1',
    title: 'Architecting Scalable Micro-Frontends in 2026',
    slug: 'architecting-scalable-micro-frontends-in-2026',
    snippet: 'Discover how modern decoupled UI architectures, module federation, and resilient state boundaries enable large teams to ship at scale without friction.',
    content: `# Architecting Scalable Micro-Frontends in 2026\n\nMicro-frontends have evolved from an experimental pattern into an enterprise standard for high-velocity software engineering organizations.\n\n## Why Decoupled UI Architectures Win\n\nAs web applications grow into complex ecosystems, monolithic frontend repositories often experience increased deployment friction, complicated merge conflicts, and sluggish CI/CD pipelines. By dividing features along vertical business domains, individual teams gain complete end-to-end ownership.\n\n\`\`\`javascript\n// Dynamic Module Federation Loader\nconst loadRemoteModule = async (remoteUrl, scope, module) => {\n  await __webpack_init_sharing__('default');\n  const container = window[scope];\n  await container.init(__webpack_share_scopes__.default);\n  const factory = await container.get(module);\n  return factory();\n};\n\`\`\`\n\n### Key Architectural Principles\n1. **Independent Deployability**: Each micro-app can be released independently without coordinating releases.\n2. **Isolated State Trees**: Use custom events or lightweight pub/sub buses instead of shared monolithic stores.\n3. **Resilient Fallbacks**: If a sub-application fails to render, gracefully degrade without crashing the parent host container.`,
    category: 'Technology',
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    tags: ['Architecture', 'WebDev', 'JavaScript', 'Scale'],
    readTime: '5 min read',
    publishedAt: '2026-08-10T12:00:00.000Z',
    status: 'published',
    views: 4230,
    likes: 342,
    author: {
      id: 'user-1',
      name: 'Alex Rivera',
      username: 'alexrivera',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      role: 'Principal Architect & Tech Writer'
    },
    featured: true,
    comments: [
      {
        id: 'c-1',
        authorName: 'Sophia Chen',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
        createdAt: '2026-08-11T14:20:00.000Z',
        text: 'Super insightful article! We recently implemented module federation in our design system.'
      },
      {
        id: 'c-2',
        authorName: 'Jordan Thorne',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        createdAt: '2026-08-12T09:45:00.000Z',
        text: 'The isolated state management section is spot-on. Shared memory across micro-apps is always a trap.'
      }
    ]
  },
  {
    id: 'post-2',
    title: 'The Art of Glassmorphism and Modern Design Tokens',
    slug: 'the-art-of-glassmorphism-and-modern-design-tokens',
    snippet: 'Mastering depth, translucency, and contrast to design captivating user interfaces with vanilla CSS and responsive design tokens.',
    content: `# The Art of Glassmorphism and Modern Design Tokens\n\nGlassmorphism continues to create striking visual depth in digital products. When implemented correctly with CSS backdrop filters, it gives interfaces a tangible, frosted glass texture.\n\n## The Anatomy of a Glassmorphism Card\n\nTo achieve high-quality glassmorphism without compromising accessibility:\n\n\`\`\`css\n.glass-card {\n  background: rgba(255, 255, 255, 0.05);\n  backdrop-filter: blur(16px) saturate(180%);\n  -webkit-backdrop-filter: blur(16px) saturate(180%);\n  border: 1px solid rgba(255, 255, 255, 0.12);\n  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);\n  border-radius: 16px;\n}\n\`\`\`\n\n### Designing for High Contrast and Accessibility\n- Always maintain at least a **4.5:1** contrast ratio for readable typography.\n- Pair dark themes with soft ambient glow gradients in background elements.`,
    category: 'Design',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    tags: ['Design', 'CSS', 'UI/UX', 'Glassmorphism'],
    readTime: '4 min read',
    publishedAt: '2026-08-12T15:30:00.000Z',
    status: 'published',
    views: 3120,
    likes: 285,
    author: {
      id: 'user-2',
      name: 'Sophia Chen',
      username: 'sophiachen',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
      role: 'Staff Product Designer'
    },
    featured: true,
    comments: [
      {
        id: 'c-3',
        authorName: 'Alex Rivera',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        createdAt: '2026-08-13T10:15:00.000Z',
        text: 'The tips on contrast ratio are crucial. Translucent backgrounds look great but can easily fail a11y if not tuned carefully.'
      }
    ]
  },
  {
    id: 'post-3',
    title: 'Building High-Throughput REST APIs with Node.js & Express',
    slug: 'building-high-throughput-rest-apis-with-nodejs-express',
    snippet: 'Practical patterns for organizing controllers, middlewares, JWT authorization, and resilient data layers in Express applications.',
    content: `# Building High-Throughput REST APIs with Node.js & Express\n\nExpress remains the backbone of the Node.js backend ecosystem. Structuring your API cleanly ensures longevity and rapid iteration.\n\n## Clean Architecture for Express\n\n1. **Router Layer**: Map HTTP verbs and URIs to specific controller actions.\n2. **Middleware Layer**: Enforce authentication, request logging, and payload validation before reaching business handlers.\n3. **Controller Layer**: Process inputs, interact with models, and return structured JSON responses.\n4. **Centralized Error Handling**: Catch unexpected errors cleanly and respond with appropriate HTTP status codes.\n\n\`\`\`javascript\nconst authenticateJWT = (req, res, next) => {\n  const authHeader = req.headers.authorization;\n  if (!authHeader) return res.status(401).json({ error: 'Token missing' });\n  \n  const token = authHeader.split(' ')[1];\n  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {\n    if (err) return res.status(403).json({ error: 'Invalid token' });\n    req.user = user;\n    next();\n  });\n};\n\`\`\``,
    category: 'Web Development',
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
    tags: ['NodeJS', 'Express', 'Backend', 'REST'],
    readTime: '6 min read',
    publishedAt: '2026-08-14T08:45:00.000Z',
    status: 'published',
    views: 2890,
    likes: 198,
    author: {
      id: 'user-3',
      name: 'Jordan Thorne',
      username: 'jordanthorne',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      role: 'Full Stack Engineer'
    },
    featured: false,
    comments: []
  }
];

// Initialize files if they don't exist
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(INITIAL_USERS, null, 2), 'utf-8');
}

if (!fs.existsSync(POSTS_FILE)) {
  fs.writeFileSync(POSTS_FILE, JSON.stringify(INITIAL_POSTS, null, 2), 'utf-8');
}

class DataStore {
  // --- USERS ---
  static getUsers() {
    try {
      if (!fs.existsSync(USERS_FILE)) return [...INITIAL_USERS];
      const data = fs.readFileSync(USERS_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (err) {
      console.error('Error reading users file:', err);
      return [];
    }
  }

  static saveUsers(users) {
    try {
      fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
      return true;
    } catch (err) {
      console.error('Error writing users file:', err);
      return false;
    }
  }

  static findUserByEmail(email) {
    if (!email) return null;
    const users = this.getUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
  }

  static findUserById(id) {
    if (!id) return null;
    const users = this.getUsers();
    return users.find(u => u.id === id);
  }

  static findUserByUsername(username) {
    if (!username) return null;
    const users = this.getUsers();
    return users.find(u => u.username.toLowerCase() === username.toLowerCase().trim());
  }

  static createUser(userData) {
    const users = this.getUsers();
    const newUser = {
      id: userData.id || `user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: userData.name.trim(),
      username: userData.username ? userData.username.trim().toLowerCase() : userData.name.trim().toLowerCase().replace(/\s+/g, '_'),
      email: userData.email.trim().toLowerCase(),
      passwordHash: userData.passwordHash,
      role: userData.role || 'Content Creator',
      bio: userData.bio || 'New member of the InkSpire community.',
      avatar: userData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    this.saveUsers(users);
    return newUser;
  }

  // --- POSTS ---
  static getPosts() {
    try {
      if (!fs.existsSync(POSTS_FILE)) return [...INITIAL_POSTS];
      const data = fs.readFileSync(POSTS_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (err) {
      console.error('Error reading posts file:', err);
      return [];
    }
  }

  static savePosts(posts) {
    try {
      fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2), 'utf-8');
      return true;
    } catch (err) {
      console.error('Error writing posts file:', err);
      return false;
    }
  }

  static findPostByIdOrSlug(idOrSlug) {
    if (!idOrSlug) return null;
    const posts = this.getPosts();
    return posts.find(p => p.id === idOrSlug || p.slug === idOrSlug);
  }

  static createPost(postData, user) {
    const posts = this.getPosts();
    
    // Calculate reading time
    const wordsPerMinute = 200;
    const wordCount = (postData.content || '').trim().split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(wordCount / wordsPerMinute));
    const readTime = `${minutes} min read`;

    // Generate unique slug
    const baseSlug = (postData.title || 'untitled')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    let slug = baseSlug;
    let counter = 1;
    while (posts.some(p => p.slug === slug)) {
      slug = `${baseSlug}-${counter++}`;
    }

    const newPost = {
      id: `post-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: postData.title.trim(),
      slug: slug,
      snippet: postData.snippet || (postData.content ? postData.content.replace(/[#*`_]/g, '').slice(0, 160).trim() + '...' : ''),
      content: postData.content,
      category: postData.category || 'Technology',
      coverImage: postData.coverImage || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      tags: Array.isArray(postData.tags) ? postData.tags : (postData.tags ? postData.tags.split(',').map(t => t.trim()).filter(Boolean) : ['Technology']),
      readTime: readTime,
      publishedAt: new Date().toISOString(),
      status: postData.status || 'published',
      views: 1,
      likes: 0,
      author: {
        id: user.id,
        name: user.name,
        username: user.username,
        avatar: user.avatar,
        role: user.role || 'Writer & Contributor'
      },
      featured: Boolean(postData.featured),
      comments: []
    };

    posts.unshift(newPost);
    this.savePosts(posts);
    return newPost;
  }

  static updatePost(id, updateData, user) {
    const posts = this.getPosts();
    const index = posts.findIndex(p => p.id === id);
    if (index === -1) return null;

    const existingPost = posts[index];

    // Optional author check: allow owner or admin
    if (user && existingPost.author && existingPost.author.id !== user.id) {
      const error = new Error('Forbidden: You can only edit your own articles.');
      error.status = 403;
      throw error;
    }

    let readTime = existingPost.readTime;
    if (updateData.content) {
      const wordCount = updateData.content.trim().split(/\s+/).filter(Boolean).length;
      readTime = `${Math.max(1, Math.ceil(wordCount / 200))} min read`;
    }

    const updatedPost = {
      ...existingPost,
      ...updateData,
      id: existingPost.id, // Immutable ID
      author: existingPost.author, // Preserve original author
      readTime: readTime,
      updatedAt: new Date().toISOString()
    };

    posts[index] = updatedPost;
    this.savePosts(posts);
    return updatedPost;
  }

  static deletePost(id, user) {
    let posts = this.getPosts();
    const postToDelete = posts.find(p => p.id === id);
    if (!postToDelete) return false;

    if (user && postToDelete.author && postToDelete.author.id !== user.id) {
      const error = new Error('Forbidden: You can only delete your own articles.');
      error.status = 403;
      throw error;
    }

    posts = posts.filter(p => p.id !== id);
    this.savePosts(posts);
    return true;
  }

  static incrementPostViews(idOrSlug) {
    const posts = this.getPosts();
    const post = posts.find(p => p.id === idOrSlug || p.slug === idOrSlug);
    if (post) {
      post.views = (post.views || 0) + 1;
      this.savePosts(posts);
      return post.views;
    }
    return null;
  }

  static incrementPostLikes(id) {
    const posts = this.getPosts();
    const post = posts.find(p => p.id === id);
    if (post) {
      post.likes = (post.likes || 0) + 1;
      this.savePosts(posts);
      return post.likes;
    }
    return null;
  }

  static addComment(postId, commentData, user) {
    const posts = this.getPosts();
    const post = posts.find(p => p.id === postId);
    if (!post) return null;

    const newComment = {
      id: `c-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      authorName: user ? user.name : (commentData.authorName || 'Anonymous Reader'),
      avatar: user ? user.avatar : (commentData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'),
      createdAt: new Date().toISOString(),
      text: (commentData.text || '').trim()
    };

    if (!post.comments) post.comments = [];
    post.comments.unshift(newComment);
    this.savePosts(posts);
    return newComment;
  }
}

module.exports = DataStore;
