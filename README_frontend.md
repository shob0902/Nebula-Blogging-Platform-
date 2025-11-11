# Frontend — React (Vite)

This folder includes a minimal Vite + React frontend for the NoSQL Blog App.
It uses the Tailwind CDN for styling (so no Tailwind build step required) and `lucide-react` for icons.

## Quick start (Windows PowerShell)

1. Ensure Node.js and npm are installed:

```powershell
node -v
npm -v
```

2. Install dependencies:

```powershell
npm install
```

3. Run the dev server:

```powershell
npm run dev
```

Open the URL shown by Vite (usually http://localhost:5173) and the frontend will call the backend at `http://localhost:5000/api` by default.

If your backend runs on a different host/port, update `API_URL` in `src/App.jsx` accordingly.
