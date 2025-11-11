# NoSQL Blog App — Backend (Flask + MongoDB)

This is a minimal backend for a blogging application using Flask, MongoDB and PyMongo.

## Features
- CRUD endpoints for blog posts
- Basic validation
- Pagination support for listing posts
- Health check endpoint

## Files
- `app.py` — Flask application and routes
- `requirements.txt` — Python package dependencies
- `.env.example` — example environment variables

## Quick start (Windows PowerShell)

1. Create and activate a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies:

```powershell
pip install -r requirements.txt
```

3. Copy `.env.example` to `.env` and update `MONGO_URI` if needed.

```powershell
copy .env.example .env
```

4. Run the app:

```powershell
python app.py
```

The API will be available at `http://localhost:5000/api` by default.

## Endpoints
- POST /api/blogs — create a new blog
- GET /api/blogs — list blogs (query params: author, tag, page, per_page)
- GET /api/blogs/<id> — get a single blog
- PUT /api/blogs/<id> — update a blog
- DELETE /api/blogs/<id> — delete a blog
- GET /api/health — health check

## Notes & Next Steps
- Consider adding authentication/authorization
- Add unit/integration tests (pytest)
- Add Dockerfile and docker-compose for local MongoDB + app
- Build the React frontend and connect to these endpoints
