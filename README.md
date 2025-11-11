# Nebula Blog (NoSQL Blog App)

A simple document-first blogging platform built with a React + Vite frontend and a Flask + MongoDB backend. Users can sign up, log in, and manage their own blog posts (create, read, update, delete). Authentication uses JWT so every user sees only their own blogs.

## Features
- User authentication (signup / login) with JWT
- Per-user blog ownership (only owners can edit/delete their posts)
- Create / Read / Update / Delete blog posts
- Search by author and filter by tags
- Responsive UI with consistent auth UI and animations

## Tech stack
- Frontend: React (Vite), Tailwind CSS (UI)
- Backend: Flask (Python)
- Database: MongoDB
- Auth: JWT (PyJWT)
- CORS: flask-cors

## Prerequisites
- Node.js (16+)
- Python 3.8+
- MongoDB Community Server (running on your machine or reachable via connection string)
- Git (optional)

## Quickstart (Windows / PowerShell)
1. Clone the repo
```powershell
git clone <repo-url>
cd nosql-blog-app
```

2. Backend: create virtual environment, install dependencies, and run
```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt

# Ensure MongoDB is running (service or `mongod`).
python app.py
# By default the backend runs on http://127.0.0.1:5000
```

3. Frontend: install and run Vite dev server
```powershell
cd src
npm install
npm run dev
# Vite will print the URL (usually http://localhost:5173 or 5175)
```

4. Open the frontend URL in your browser, click "Start Blogging" to go to the auth page.

## Environment variables
Create a `.env` (or set environment variables) for the backend:
```
MONGO_URI=mongodb://localhost:27017/
JWT_SECRET=replace_with_a_strong_random_value
FLASK_DEBUG=1
```

- MONGO_URI — MongoDB connection string (example above).
- JWT_SECRET — secret used to sign JWT tokens. Use a strong random value for production.
- FLASK_DEBUG — set to 1 for development to enable debug logs.

## API (examples)
Base URL: http://127.0.0.1:5000/api

- Register
  POST /api/auth/register
  Body (JSON):
  {
    "username": "alice",
    "password": "securepassword"
  }

  Example curl:
  ```bash
  curl -X POST http://127.0.0.1:5000/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{"username":"alice","password":"secret"}'
  ```

- Login
  POST /api/auth/login
  Body (JSON):
  {
    "username": "alice",
    "password": "secret"
  }

  Returns JSON with a `token` (JWT) you should store on the client (localStorage).

- Blogs
  - GET /api/blogs — gets blogs (authenticated: returns only user's blogs)
  - POST /api/blogs — create blog (requires Authorization: Bearer <token>)
  - GET /api/blogs/:id — get a blog
  - PUT /api/blogs/:id — update (owner only)
  - DELETE /api/blogs/:id — delete (owner only)

Example: create a blog with token
```bash
curl -X POST http://127.0.0.1:5000/api/blogs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Hello","author":"alice","content":"...","tags":["tech"]}'
```

## Frontend notes
- Auth page at `/auth` — unified UI for login and signup with matching animations/styles.
- After login/signup the JWT token is stored (frontend stores token in localStorage) and used in `Authorization: Bearer <token>` header for protected API calls.
- If you see "Network error" on signup/login, check:
  - Backend is running
  - MongoDB is running and reachable (MONGO_URI)
  - CORS is configured correctly on backend (flask-cors) and the origin matches the frontend dev server

## Troubleshooting
- CORS preflight (OPTIONS) failing:
  - Ensure backend runs and flask-cors is installed/configured.
  - Confirm the backend returns 200 for OPTIONS and includes Access-Control-Allow-Origin header.
  - In dev, allow the exact origin (e.g., `http://localhost:5175`) if `'*'` causes issues.

- "Failed to save blog" or DB errors:
  - Confirm MongoDB service is started.
  - Verify `MONGO_URI` points to the correct host/port and database access is allowed.

- Ports:
  - Backend: default 5000
  - Frontend: Vite dev server (5173 or 5175). The exact port is printed by Vite on startup.

## Development tips
- Watch backend logs for exceptions (they include CORS preflight and auth logging).
- Use Postman or curl to verify endpoints before debugging frontend integration.
- Consider switching to secure cookies for tokens in production and enable HTTPS.

## Contributing
- Fork, create a branch, and open a PR.
- Keep changes focused and add tests where applicable.
- Improve UI/UX, add pagination, or add rich-text editor support for posts.

## License
MIT License — see LICENSE file (if present) or treat as permissive for personal/learning projects.

If you want, I can:
- Add a ready-to-use `.env.example` file
- Add Postman collection or simple integration tests
- Add scripted `start-dev.ps1` to run backend + frontend together
