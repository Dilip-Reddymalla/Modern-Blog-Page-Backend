# 📝 Modern Blog Platform — Backend

REST API backend powering a full-stack blogging platform. It handles secure authentication, role-based access control, post/comment CRUD, image uploads, and hardened request handling.

> 🖥️ Frontend live demo → [modern-blogs.vercel.app](https://modern-blogs.vercel.app) · Frontend code → [`Modern-Blogs`](https://github.com/Dilip-Reddymalla/Modern-Blogs)

---

## ✨ Features

- 🔐 **JWT authentication with HTTP-only cookies** — tokens are inaccessible to browser JavaScript, mitigating XSS token theft
- 🛡️ **Role-based access control (RBAC)** — distinct permissions for admins vs. regular users
- 📝 **Full CRUD** for posts, comments, and user management
- 🖼️ **Image uploads** via Multer (local storage) with optional ImageKit CDN delivery
- ✅ **Server-side validation** with `express-validator`
- 🧱 **Security hardening** — Helmet security headers (CSP, `nosniff`, frame guards)
- ⏱️ **API rate limiting** to protect endpoints from abuse
- 🔒 **Protected routes** — only authenticated users can create/modify content

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | MongoDB with Mongoose |
| Auth | JWT (HTTP-only cookies) |
| Uploads | Multer + ImageKit |
| Validation | express-validator |
| Security | Helmet, express-rate-limit |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

```bash
git clone https://github.com/Dilip-Reddymalla/Modern-Blog-Page-Backend.git
cd Modern-Blog-Page-Backend
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/modern-blog
JWT_SECRET=your_jwt_secret_min_32_chars
CLIENT_URL=http://localhost:5173
# Optional: ImageKit credentials for CDN uploads
IMAGEKIT_PUBLIC_KEY=
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=
```

### Run the Development Server

```bash
npm run dev
```

Server starts at **http://localhost:5000**.

---

## 📡 API Overview

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/register` | Create an account | Public |
| `POST` | `/api/auth/login` | Log in, sets HTTP-only JWT cookie | Public |
| `POST` | `/api/auth/logout` | Clear session | Auth |
| `GET` | `/api/auth/me` | Get current user | Auth |
| `GET` | `/api/posts` | List posts | Public |
| `GET` | `/api/posts/:id` | Get a single post | Public |
| `POST` | `/api/posts` | Create a post | Auth |
| `PATCH` | `/api/posts/:id` | Update a post | Owner/Admin |
| `DELETE` | `/api/posts/:id` | Delete a post | Owner/Admin |
| `POST` | `/api/posts/:id/comments` | Add a comment | Auth |
| `POST` | `/api/upload` | Upload an image | Auth |

---

## 📁 Project Structure

```
Modern-Blog-Page-Backend/
├── src/
│   ├── config/        # DB connection, env config
│   ├── controllers/   # Route handlers
│   ├── middleware/    # Auth, RBAC, error handling
│   ├── models/        # Mongoose schemas (User, Post, Comment)
│   ├── routes/        # Express route definitions
│   └── utils/         # Helpers (JWT, upload)
├── .env.example
├── package.json
└── server.js          # Entry point
```

---

## 🔒 Security Notes

- Tokens are stored in **HTTP-only cookies**, never in `localStorage`.
- All mutating endpoints are validated and authenticated.
- Helmet + rate limiting are applied globally.
- Never commit a real `.env` file — keep secrets out of the repository.

---

## 💌 Contact

**Dilip Reddymalla**
📧 [reddymaladilip@gmail.com](mailto:reddymaladilip@gmail.com) · 🔗 [LinkedIn](https://www.linkedin.com/in/dilip-reddymalla/) · 📄 [Portfolio](https://dilip-reddymalla.github.io/Portfolio/)
