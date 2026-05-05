# ScholarMind — Quiz learning platform

End-to-end quiz platform inspired by the **ScholarMind** layouts in `ilovepdf_merged.pdf`: dashboard with weekly progress and “Next Up”, timed assessments with confidence levels, question navigator, review-and-submit, and scored results with per-question feedback.

## Architecture

| Layer    | Stack                                      | Location    |
|----------|--------------------------------------------|-------------|
| Frontend | React 19, Vite 6, Tailwind CSS 4, React Router | `frontend/` |
| Backend  | Node.js, Express 5, Prisma, JWT, Zod       | `backend/`  |
| Database | PostgreSQL 16 (Docker)                     | `docker-compose.yml` |

The API hides correct answers until an attempt is submitted.

## Prerequisites

- Node.js 20+
- Docker Desktop (for PostgreSQL), or any reachable PostgreSQL instance

## Quick start

1. **Database**

   From the project root:

   ```bash
   docker compose up -d
   ```

   The container maps Postgres to host port **5433** (not 5432) so it does not collide with a separate PostgreSQL install on Windows. Default `DATABASE_URL` matches `backend/.env.example`:

   `postgresql://scholarmind:scholarmind_secret@localhost:5433/scholarmind`

2. **Backend**

   ```bash
   cd backend
   copy .env.example .env
   npm install
   npx prisma migrate deploy
   npx prisma db seed
   npm run dev
   ```

   Seeded content includes **Courses** (catalog text aligned to each quiz track), **Library** items (study guides, readings, flashcards), and quizzes as before. After pulling updates, run **`migrate deploy`** again so new tables (`Course`, `LibraryResource`) exist.

   API: `http://localhost:4000` — health check: `GET /health`

3. **Frontend**

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   App: `http://localhost:5173` — requests to `/api` are proxied to the backend in development.

4. **Use the app**

   Register an account, open **Dashboard**, start a quiz (seed data includes Cognitive Psychology, Architecture, and Statistics assessments), answer questions, open **Review & Submit**, then view **Results**.

## Production notes

- Set strong `JWT_SECRET` and database credentials.
- Point `FRONTEND_ORIGIN` (backend) at your deployed web origin(s).
- Build: `npm run build` in `frontend` and `backend`; serve the API behind HTTPS and the SPA from static hosting or the same reverse proxy.
