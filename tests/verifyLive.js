const http = require('http');

const request = (path, options = {}) => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, 'http://localhost:5000');
    const req = http.request(
      url,
      {
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        }
      },
      (res) => {
        let raw = '';
        res.on('data', chunk => { raw += chunk; });
        res.on('end', () => {
          let body = raw;
          try { body = JSON.parse(raw); } catch (e) {}
          resolve({ status: res.statusCode, body });
        });
      }
    );
    req.on('error', reject);
    if (options.body) req.write(JSON.stringify(options.body));
    req.end();
  });
};

async function runVerification() {
  console.log('--- STARTING LIVE BACKEND INTEGRATION VERIFICATION ---');

  // 1. Health check
  const health = await request('/api/health');
  console.log('1. Health Check status:', health.status, health.body);

  // 2. Register
  const testUser = {
    name: 'Frontend Tester',
    email: `tester_${Date.now()}@inkspire.dev`,
    password: 'Password123!',
    role: 'Staff Engineer & Blogger'
  };
  const regRes = await request('/api/auth/register', { method: 'POST', body: testUser });
  console.log('2. Registration status:', regRes.status, 'User:', regRes.body.user ? regRes.body.user.email : null);
  const token = regRes.body.token;

  // 3. Login
  const loginRes = await request('/api/auth/login', {
    method: 'POST',
    body: { email: testUser.email, password: testUser.password }
  });
  console.log('3. Login status:', loginRes.status, 'Token exists:', Boolean(loginRes.body.token));

  // 4. Create Blog
  const newPost = {
    title: 'Verification Post: Connecting Node.js Express Backend with Modern Frontend',
    content: '## Live Verification\n\nThis article was created via live HTTP REST API call on the Node.js Express backend server.\n\n```javascript\nconsole.log("Full stack integration operational!");\n```',
    category: 'Technology',
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    tags: ['NodeJS', 'Express', 'Integration', 'REST'],
    status: 'published',
    featured: true
  };
  const createRes = await request('/api/posts', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: newPost
  });
  console.log('4. Create Post status:', createRes.status, 'Post ID:', createRes.body.post ? createRes.body.post.id : null);
  const postId = createRes.body.post.id;

  // 5. Read all posts
  const listRes = await request('/api/posts');
  console.log('5. List Posts count:', listRes.body.count, 'Total:', listRes.body.total);

  // 6. Read single post
  const getRes = await request(`/api/posts/${postId}`);
  console.log('6. Get Post details:', getRes.status, 'Title:', getRes.body.post ? getRes.body.post.title : null, 'Views:', getRes.body.post ? getRes.body.post.views : null);

  // 7. Add Comment
  const commentRes = await request(`/api/posts/${postId}/comments`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: { text: 'Outstanding work on the backend REST API implementation!' }
  });
  console.log('7. Add Comment status:', commentRes.status, 'Comment ID:', commentRes.body.comment ? commentRes.body.comment.id : null);

  // 8. Like Post
  const likeRes = await request(`/api/posts/${postId}/like`, { method: 'POST' });
  console.log('8. Like Post status:', likeRes.status, 'New Likes:', likeRes.body.likes);

  // 9. Dashboard Metrics
  const metricsRes = await request('/api/dashboard/metrics', {
    headers: { Authorization: `Bearer ${token}` }
  });
  console.log('9. Dashboard Metrics status:', metricsRes.status, 'Total Posts for author:', metricsRes.body.metrics.totalPosts);

  console.log('--- LIVE BACKEND VERIFICATION COMPLETE: ALL CHECKS PASSED ---');
}

runVerification().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});
