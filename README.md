# 🚀 InkSpire - Node.js & Express.js REST API Backend

A scalable, secure, and production-ready RESTful API backend built with **Node.js** and **Express.js** for the **InkSpire** blogging and publishing platform.

---

## ✨ Features

- **🔐 Authentication & Authorization**:
  - Stateless JSON Web Tokens (JWT) for session management.
  - Secure password hashing using `bcryptjs` (salt rounds = 10).
  - Protected routes with custom JWT verification middleware.
  - Pre-seeded demo accounts for instant 1-click testing.

- **✍️ Blog Post Management**:
  - Full CRUD operations (Create, Read, Update, Delete).
  - Automated SEO slug generation and estimated reading time calculation.
  - Category filtering, tag searching, and real-time keyword search.
  - Reader interactions (likes/claps and nested comments thread).

- **📊 Author Analytics & Dashboard**:
  - Aggregate metrics for total views, total likes, published articles count, and drafts.

- **🛡️ Architecture & Security**:
  - Layered Clean Architecture (`controllers/`, `routes/`, `middleware/`, `models/`, `config/`).
  - CORS middleware enabled for frontend cross-origin requests.
  - Centralized 404 handler and global exception handling.
  - File-backed local JSON persistence layer (`data/users.json` & `data/posts.json`) with safe concurrent writes.

---

## 📁 Project Structure

```
├── data/
│   ├── users.json             # Seeded users database
│   └── posts.json             # Seeded articles database
├── src/
│   ├── app.js                 # Express application configuration & middleware setup
│   ├── config/
│   │   └── constants.js       # App constants & configurations
│   ├── controllers/
│   │   ├── authController.js  # Registration, login, and profile controllers
│   │   ├── postController.js  # Blog CRUD, like, and comment controllers
│   │   └── dashboardController.js # Metrics controller
│   ├── middleware/
│   │   ├── authMiddleware.js  # JWT authentication middleware
│   │   └── errorHandler.js    # Global error & 404 handlers
│   ├── models/
│   │   └── dataStore.js       # File-based JSON data store model
│   └── routes/
│       ├── authRoutes.js      # /api/auth routes
│       ├── postRoutes.js      # /api/posts routes
│       └── dashboardRoutes.js # /api/dashboard routes
├── tests/
│   ├── api.test.js            # Automated Node.js integration tests
│   └── verifyLive.js          # Live HTTP REST verification script
├── .env.example               # Template environment configuration
├── .gitignore                 # Git ignore rules
├── package.json               # Dependencies and npm scripts
├── README.md                  # Project documentation
└── server.js                  # Application entrypoint
```

---

## 🛠️ Getting Started

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 2. Installation
```bash
# Clone the repository
git clone <your-repository-url>
cd backend-application

# Install dependencies
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory (or copy from `.env.example`):
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

### 4. Running the Server
```bash
# Start the production/development server
npm start

# Run with file watcher (Node.js 18+)
npm run dev
```
The server will start at `http://localhost:5000`.

---

## 📡 REST API Reference

### Base URL: `http://localhost:5000/api`

### 1. Authentication Endpoints (`/api/auth`)
| Method | Endpoint | Description | Protected | Body / Params |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new user | No | `{ name, email, password, role, bio, avatar }` |
| `POST` | `/api/auth/login` | Authenticate user & issue JWT | No | `{ email, password }` |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes (JWT) | Header: `Authorization: Bearer <token>` |
| `GET` | `/api/auth/demo-users`| List available demo accounts | No | None |

### 2. Blog Posts Endpoints (`/api/posts`)
| Method | Endpoint | Description | Protected | Body / Query |
|---|---|---|---|---|
| `GET` | `/api/posts` | List posts (filter & search) | No | `?category=&tag=&query=&status=` |
| `GET` | `/api/posts/:id` | Get post details (increments views) | No | `:id` or `:slug` |
| `POST` | `/api/posts` | Create a new blog post | Yes (JWT) | `{ title, content, category, coverImage, tags, status }` |
| `PUT` | `/api/posts/:id` | Update an existing post | Yes (JWT) | `{ title, content, category, coverImage, tags, status }` |
| `DELETE` | `/api/posts/:id` | Delete an article | Yes (JWT) | `:id` |
| `POST` | `/api/posts/:id/like` | Increment like counter | No / Yes | `:id` |
| `POST` | `/api/posts/:id/comments` | Add reader comment | No / Yes | `{ text, authorName, avatar }` |

### 3. Dashboard Endpoints (`/api/dashboard`)
| Method | Endpoint | Description | Protected |
|---|---|---|---|
| `GET` | `/api/dashboard/metrics` | Retrieve author statistics (views, likes, posts count) | Yes (JWT) |

### 4. Health Check
- `GET /api/health`: Check service status and uptime.

---

## 🧪 Testing

Run the automated test suite:
```bash
npm test
```
Run live HTTP endpoint verification:
```bash
node tests/verifyLive.js
```

---

## 📄 License
This project is licensed under the ISC License.
