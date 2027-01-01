# ColorCraft AI
Turn any idea into a coloring book.

## Features
AI line-art pages, black-and-white cleanup, gallery, bulk generation, PDF book builder.

## Screenshots
Add yours here.

## Stack and architecture
React, Vite, TypeScript, Tailwind -> FastAPI -> Cloudflare Workers AI or OpenAI. Pillow, ReportLab, SQLite, local file storage.

## Run locally
Backend (in `backend`):

    python -m venv .venv
    .venv\Scripts\python -m pip install -r requirements.txt
    cp .env.example .env    # add your keys
    .venv\Scripts\python -m uvicorn app.main:app --reload

Frontend (in `frontend`):

    npm install
    cp .env.example .env
    npm run dev

## Tests
`python -m pytest` in `backend`; `npm run build` in `frontend`.

## Upload to GitHub
Create an empty repository, then:

    git init
    git add .
    git status    # .env must NOT be listed
    git commit -m "ColorCraft AI"
    git branch -M main
    git remote add origin YOUR_REPO_URL
    git push -u origin main

## Deploy
1. Render: New > Blueprint, pick the repo, fill in the values. Set a long APP_ACCESS_KEY.
2. Vercel: import the repo, root directory `frontend`, set VITE_API_URL to the Render URL.
3. Set CORS_ORIGINS on Render to the Vercel URL (no trailing slash) and redeploy.
4. Open Settings on the site and enter the access key.

## Troubleshooting
- No response: check VITE_API_URL; a free Render server may be waking up.
- CORS error: CORS_ORIGINS must match the site address exactly.
- 401: wrong access key.

## Limitations
Gallery images and SQLite are lost when a free Render service restarts. No PostgreSQL or cloud storage yet.
