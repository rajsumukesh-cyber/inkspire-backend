const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const app = require('../src/app');

let server;
let baseUrl;
let authToken = '';
let createdPostId = '';
const testEmail = `testuser_${Date.now()}@example.com`;

// Helper for making JSON HTTP requests
const request = (path, options = {}) => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    const req = http.request(
      url,
      {
        method: options.method || 'GET',
        headers
      },
      (res) => {
        let rawData = '';
        res.on('data', chunk => { rawData += chunk; });
        res.on('end', () => {
          let body = null;
          try {
            body = rawData ? JSON.parse(rawData) : null;
          } catch (e) {
            body = rawData;
          }
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body
          });
        });
      }
    );

    req.on('error', reject);

    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
};

describe('InkSpire Backend REST API Test Suite', () => {
  before(async () => {
    await new Promise((resolve) => {
      // Listen on random free port for tests
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://localhost:${port}`;
        console.log(`Test server running at ${baseUrl}`);
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => {
      server.close(() => resolve());
    });
  });

  // --- HEALTH & DOCS ---
  test('GET /api/health returns 200 and healthy status', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'healthy');
  });

  test('GET /api returns 200 and documentation endpoints', async () => {
    const res = await request('/api');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.endpoints.auth);
    assert.ok(res.body.endpoints.posts);
  });

  // --- USER REGISTRATION ---
  describe('Authentication - User Registration', () => {
    test('POST /api/auth/register fails when name is missing', async () => {
      const res = await request('/api/auth/register', {
        method: 'POST',
        body: { email: 'noname@example.com', password: 'Password123!' }
      });
      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.match(res.body.message, /Full Name is required/i);
    });

    test('POST /api/auth/register fails when email is invalid', async () => {
      const res = await request('/api/auth/register', {
        method: 'POST',
        body: { name: 'Invalid Email', email: 'invalid-email', password: 'Password123!' }
      });
      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.match(res.body.message, /valid email address/i);
    });

    test('POST /api/auth/register successfully registers a new user and returns JWT token', async () => {
      const res = await request('/api/auth/register', {
        method: 'POST',
        body: {
          name: 'Jane Developer',
          email: testEmail,
          password: 'SecurePassword123!',
          bio: 'Building full stack web apps with Node.js',
          role: 'Senior Engineer'
        }
      });

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.ok(res.body.token, 'Should return a valid JWT token');
      assert.ok(res.body.user, 'Should return user object');
      assert.equal(res.body.user.name, 'Jane Developer');
      assert.equal(res.body.user.email, testEmail);
      assert.equal(res.body.user.passwordHash, undefined, 'Must not leak password hash');

      // Save token for subsequent tests
      authToken = res.body.token;
    });

    test('POST /api/auth/register rejects duplicate email registration', async () => {
      const res = await request('/api/auth/register', {
        method: 'POST',
        body: {
          name: 'Duplicate Jane',
          email: testEmail,
          password: 'AnotherPassword123!'
        }
      });

      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.match(res.body.message, /already exists/i);
    });
  });

  // --- USER LOGIN ---
  describe('Authentication - User Login', () => {
    test('POST /api/auth/login succeeds with valid credentials', async () => {
      const res = await request('/api/auth/login', {
        method: 'POST',
        body: {
          email: testEmail,
          password: 'SecurePassword123!'
        }
      });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(res.body.token);
      assert.equal(res.body.user.email, testEmail);
    });

    test('POST /api/auth/login succeeds with pre-seeded demo user (Alex Rivera)', async () => {
      const res = await request('/api/auth/login', {
        method: 'POST',
        body: {
          email: 'alex@example.com',
          password: 'Password123!'
        }
      });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.user.name, 'Alex Rivera');
    });

    test('POST /api/auth/login rejects incorrect password', async () => {
      const res = await request('/api/auth/login', {
        method: 'POST',
        body: {
          email: testEmail,
          password: 'WrongPassword999!'
        }
      });

      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
      assert.match(res.body.message, /Incorrect password/i);
    });

    test('POST /api/auth/login rejects non-existent email', async () => {
      const res = await request('/api/auth/login', {
        method: 'POST',
        body: {
          email: 'nonexistent_user@example.com',
          password: 'SomePassword123!'
        }
      });

      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
      assert.match(res.body.message, /No account found/i);
    });

    test('GET /api/auth/me returns profile when token provided', async () => {
      const res = await request('/api/auth/me', {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.user.email, testEmail);
    });

    test('GET /api/auth/me rejects request without token', async () => {
      const res = await request('/api/auth/me');
      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
    });
  });

  // --- CREATE BLOG & POSTS API ---
  describe('Blog Posts API', () => {
    test('POST /api/posts requires authentication', async () => {
      const res = await request('/api/posts', {
        method: 'POST',
        body: {
          title: 'Unauthenticated Article',
          content: 'This should fail.'
        }
      });
      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
    });

    test('POST /api/posts validates required fields (title, content)', async () => {
      const res = await request('/api/posts', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          title: '',
          content: 'Some content without title'
        }
      });
      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.match(res.body.message, /title is required/i);
    });

    test('POST /api/posts successfully creates a new blog article', async () => {
      const res = await request('/api/posts', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          title: 'Building Scalable APIs with Node.js and Express',
          content: `# Building Scalable APIs\n\nExpress is a fast, unopinionated, minimalist web framework for Node.js.\n\n## Best Practices\n- Structure routes cleanly\n- Use robust middleware\n- Hash passwords securely with bcrypt\n- Return predictable JSON responses.`,
          category: 'Web Development',
          coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
          tags: ['NodeJS', 'Express', 'Backend', 'JavaScript'],
          status: 'published',
          featured: true
        }
      });

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.ok(res.body.post);
      assert.equal(res.body.post.title, 'Building Scalable APIs with Node.js and Express');
      assert.ok(res.body.post.slug);
      assert.ok(res.body.post.readTime);
      assert.equal(res.body.post.author.name, 'Jane Developer');
      assert.equal(res.body.post.category, 'Web Development');

      createdPostId = res.body.post.id;
    });

    test('GET /api/posts lists all posts', async () => {
      const res = await request('/api/posts');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(Array.isArray(res.body.posts));
      assert.ok(res.body.posts.length >= 4);
    });

    test('GET /api/posts?category=Design filters by category', async () => {
      const res = await request('/api/posts?category=Design');
      assert.equal(res.status, 200);
      assert.ok(res.body.posts.every(p => p.category.toLowerCase() === 'design'));
    });

    test('GET /api/posts?query=Micro-Frontends searches by query text', async () => {
      const res = await request('/api/posts?query=Micro-Frontends');
      assert.equal(res.status, 200);
      assert.ok(res.body.posts.length >= 1);
      assert.match(res.body.posts[0].title, /Micro-Frontends/i);
    });

    test('GET /api/posts/:id fetches single post and increments views', async () => {
      const res = await request(`/api/posts/${createdPostId}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.post.id, createdPostId);
      assert.ok(res.body.post.views >= 1);
    });

    test('POST /api/posts/:id/like increments like counter', async () => {
      const res = await request(`/api/posts/${createdPostId}/like`, { method: 'POST' });
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.likes, 1);
    });

    test('POST /api/posts/:id/comments adds reader comment', async () => {
      const res = await request(`/api/posts/${createdPostId}/comments`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          text: 'Brilliant breakdown of Express.js backend architecture!'
        }
      });

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.ok(res.body.comment);
      assert.equal(res.body.comment.text, 'Brilliant breakdown of Express.js backend architecture!');
      assert.equal(res.body.comment.authorName, 'Jane Developer');
    });

    test('PUT /api/posts/:id updates blog post content', async () => {
      const res = await request(`/api/posts/${createdPostId}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          title: 'Building Ultra Scalable APIs with Node.js & Express (Updated)'
        }
      });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.post.title, 'Building Ultra Scalable APIs with Node.js & Express (Updated)');
    });

    test('GET /api/dashboard/metrics returns metrics for authenticated author', async () => {
      const res = await request('/api/dashboard/metrics', {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(res.body.metrics);
      assert.ok(res.body.metrics.totalPosts >= 1);
      assert.ok(res.body.metrics.publishedCount >= 1);
    });

    test('DELETE /api/posts/:id deletes post', async () => {
      const res = await request(`/api/posts/${createdPostId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` }
      });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);

      // Verify deletion
      const checkRes = await request(`/api/posts/${createdPostId}`);
      assert.equal(checkRes.status, 404);
    });
  });
});
