<div align="center">

# 🌌 Nebula Blog

### A document-first blogging platform, built for speed and simplicity

*React + Vite on the front. Flask + MongoDB on the back. JWT holding it all together.*

<br/>

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-Python-000000?style=for-the-badge&logo=flask&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-NoSQL-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

<br/>

[Features](#-features) • [Quickstart](#-quickstart) • [API Reference](#-api-reference) • [Troubleshooting](#-troubleshooting) • [Contributing](#-contributing)

</div>

---

## ✨ Features

| | |
|---|---|
| 🔐 **JWT Authentication** | Signup / login flow, tokens signed with PyJWT |
| 👤 **Per-user Ownership** | Every blog belongs to its author — only owners can edit or delete |
| 📝 **Full CRUD** | Create, read, update, and delete posts with a clean REST API |
| 🔍 **Search & Filter** | Find posts by author or tag |
| 🎨 **Polished UI** | Responsive React frontend with consistent auth screens and animations |

---

## 🧱 Tech Stack

```
Frontend   → React (Vite) + Tailwind CSS
Backend    → Flask (Python)
Database   → MongoDB
Auth       → JWT (PyJWT)
CORS       → flask-cors
```

---

## 🚀 Quickstart

> **Prerequisites:** Node.js 16+, Python 3.8+, MongoDB Community Server running locally (or a reachable connection string), and optionally Git.

### 1️⃣ Clone the repo

```powershell
git clone <repo-url>
cd nosql-blog-app
```

### 2️⃣ Backend setup

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt

# Make sure MongoDB is running (service or `mongod`)
python app.py
# → runs on http://127.0.0.1:5000
```

### 3️⃣ Frontend setup

```powershell
cd src
npm install
npm run dev
# → Vite prints the local URL, usually http://localhost:5173 or 5175
```

### 4️⃣ Launch 🎉

Open the frontend URL in your browser and click **"Start Blogging"** to land on the auth page.

---

## ⚙️ Environment Variables

Create a `.env` file (or set env vars directly) for the backend:

```env
MONGO_URI=mongodb://localhost:27017/
JWT_SECRET=replace_with_a_strong_random_value
FLASK_DEBUG=1
```

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWT tokens — use a strong random value in production |
| `FLASK_DEBUG` | Set to `1` in development to enable debug logging |

---

## 📡 API Reference

**Base URL:** `http://127.0.0.1:5000/api`

<details>
<summary><b>🔑 Auth Endpoints</b></summary>

<br/>

**Register**
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "alice",
  "password": "securepassword"
}
```

```bash
curl -X POST http://127.0.0.1:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"secret"}'
```

**Login**
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "alice",
  "password": "secret"
}
```

Returns a JSON payload with a `token` (JWT) — store it client-side (e.g. `localStorage`) and attach it to future requests.

</details>

<details>
<summary><b>📚 Blog Endpoints</b></summary>

<br/>

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/blogs` | List blogs (returns only the authenticated user's posts) | ✅ |
| `POST` | `/api/blogs` | Create a new blog | ✅ |
| `GET` | `/api/blogs/:id` | Get a single blog | ✅ |
| `PUT` | `/api/blogs/:id` | Update a blog (owner only) | ✅ |
| `DELETE` | `/api/blogs/:id` | Delete a blog (owner only) | ✅ |

**Example — create a blog:**
```bash
curl -X POST http://127.0.0.1:5000/api/blogs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Hello","author":"alice","content":"...","tags":["tech"]}'
```

</details>

---

## 🖥️ Frontend Notes

- Unified auth UI lives at `/auth` — shared styles and animations for both login and signup.
- On success, the JWT is stored in `localStorage` and sent as `Authorization: Bearer <token>` on protected calls.
- Seeing a **"Network error"**? Check the following:
  - ✅ Backend is running
  - ✅ MongoDB is running and reachable via `MONGO_URI`
  - ✅ CORS is configured correctly (`flask-cors`) and the origin matches your frontend dev server

---

## 🧩 Troubleshooting

<details>
<summary><b>CORS preflight (OPTIONS) failing</b></summary>

<br/>

- Confirm the backend is running and `flask-cors` is installed and configured.
- Verify the backend returns `200` for `OPTIONS` requests and includes an `Access-Control-Allow-Origin` header.
- In development, allow the *exact* origin (e.g. `http://localhost:5175`) if `'*'` causes issues.

</details>

<details>
<summary><b>"Failed to save blog" / database errors</b></summary>

<br/>

- Confirm the MongoDB service is started.
- Verify `MONGO_URI` points to the correct host/port and that database access is permitted.

</details>

<details>
<summary><b>Port conflicts</b></summary>

<br/>

| Service | Default Port |
|---|---|
| Backend | `5000` |
| Frontend (Vite) | `5173` or `5175` (printed on startup) |

</details>

---

## 🛠️ Development Tips

- Keep an eye on backend logs — they include CORS preflight and auth debug output.
- Use Postman or `curl` to verify endpoints before chasing frontend bugs.
- Consider moving to secure, HTTP-only cookies for token storage in production, and enable HTTPS.

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch
3. Keep changes focused and add tests where it makes sense
4. Open a PR 🚀

**Ideas for contributions:** pagination, a rich-text editor for posts, or improved UI/UX polish.

---

## 📌 Roadmap Ideas

- [ ] `.env.example` file for faster onboarding
- [ ] Postman collection / integration tests
- [ ] `start-dev.ps1` script to launch backend + frontend together

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for details (or treat as permissive for personal/learning use).

<div align="center">

<br/>

Made with ☕ and a lot of `console.log()`

</div>
