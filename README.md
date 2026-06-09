# Task Management App

A lightweight full-stack task management application built with FastAPI (Python) and React (TypeScript), packaged with Docker Compose.

## Quick Start

```bash
docker compose up --build
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001
- **API docs:** http://localhost:3001/docs

### Demo credentials

| Field    | Value              |
|----------|--------------------|
| Email    | `user@example.com` |
| Password | `password123`      |

## Project Structure

```
task_management/
├── backend/
│   ├── src/
│   │   ├── main.py          # FastAPI app, CORS, exception handlers
│   │   ├── config.py        # Pydantic Settings
│   │   ├── exceptions.py    # Custom API exceptions
│   │   ├── auth.py          # JWT auth
│   │   ├── store.py         # In-memory task + activity store
│   │   ├── models.py        # Pydantic schemas
│   │   └── routes/          # auth + tasks routers
│   ├── tests/
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/           # Login, TaskList, TaskDetail
│   │   ├── components/      # Stats, Pagination, ActivityLog, Skeletons
│   │   ├── api/client.ts    # API wrapper + error parsing
│   │   └── context/         # Auth context
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Features

### Backend
- JWT authentication on all task routes
- In-memory task storage with activity logging
- Custom exception classes with global handlers (`{ "error": "...", "message": "..." }`)
- Pydantic Settings for validated configuration (env vars / `.env`)
- Duplicate task titles rejected (case-insensitive, HTTP 409)
- Title validation (empty/whitespace rejected, HTTP 422)
- Activity log tracks task creation, status changes, and title edits

### Frontend
- React Router navigation (`/login`, `/tasks`, `/tasks/:id`)
- Protected routes with JWT stored in `localStorage`
- Task list with stats banner (clickable filters: Total / Completed / Pending)
- Search tasks by title (client-side)
- Client-side pagination (5 tasks per page, `<` / `>` controls)
- Loading skeletons for stats, task list, and detail views
- Task row UI: completion bullet, status badge, pen/trash icon actions
- Task detail with title edit, status toggle, delete, and activity log

## API Endpoints

| Method | Endpoint               | Description                         |
|--------|------------------------|-------------------------------------|
| POST   | `/auth/login`          | Login, returns JWT token            |
| GET    | `/tasks`               | List all tasks                      |
| POST   | `/tasks`               | Create a task                       |
| GET    | `/tasks/stats`         | Task statistics                     |
| GET    | `/tasks/{id}`          | Get task detail                     |
| PUT    | `/tasks/{id}`          | Update task title                   |
| PUT    | `/tasks/{id}/complete` | Mark task as completed              |
| PATCH  | `/tasks/{id}/toggle`   | Toggle completed status             |
| DELETE | `/tasks/{id}`          | Delete a task                       |
| GET    | `/tasks/{id}/activity` | Activity log for a task             |

All task endpoints require `Authorization: Bearer <token>`.

### Error responses

```json
{
  "error": "NOT_FOUND",
  "message": "Task 5 not found"
}
```

| Code | `error` value        | When                          |
|------|----------------------|-------------------------------|
| 401  | `UNAUTHORIZED`       | Invalid/missing auth          |
| 404  | `NOT_FOUND`          | Task not found                |
| 409  | `DUPLICATE_TITLE`    | Title already exists          |
| 422  | `VALIDATION_ERROR`   | Invalid request body          |

### Activity log entry

```json
{
  "timestamp": "2026-06-09T14:00:00Z",
  "action": "title_changed",
  "old_status": null,
  "new_status": null,
  "old_title": "Original",
  "new_title": "Updated"
}
```

`action` is one of: `created`, `status_changed`, `title_changed`.

### Example curl commands

```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")

# Add a task
curl -X POST http://localhost:3001/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title": "Write report"}'

# List tasks
curl http://localhost:3001/tasks -H "Authorization: Bearer $TOKEN"

# Mark complete
curl -X PUT http://localhost:3001/tasks/1/complete \
  -H "Authorization: Bearer $TOKEN"

# Get stats
curl http://localhost:3001/tasks/stats -H "Authorization: Bearer $TOKEN"

# Get activity
curl http://localhost:3001/tasks/1/activity -H "Authorization: Bearer $TOKEN"
```

> **Note:** The exam brief sample curls use port 5000. This project exposes the backend on **port 3001** per the Docker requirements.

## Configuration

Backend settings are loaded via Pydantic Settings in `backend/src/config.py`. Override with environment variables or a `backend/.env` file:

| Variable         | Default                 | Description              |
|------------------|-------------------------|--------------------------|
| `JWT_SECRET`     | `dev-secret-change-me`  | JWT signing secret       |
| `JWT_EXPIRE_HOURS` | `24`                  | Token lifetime (hours)   |
| `DEMO_EMAIL`     | `user@example.com`      | Demo login email         |
| `DEMO_PASSWORD`  | `password123`           | Demo login password      |
| `CORS_ORIGINS`   | `["http://localhost:3000"]` | Allowed CORS origins |

`docker-compose.yml` sets `JWT_SECRET`, `DEMO_EMAIL`, and `DEMO_PASSWORD` for the backend service.

## Local Development (without Docker)

### Backend (Python 3.12 recommended)

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn src.main:app --reload --port 3001
```

### Frontend

```bash
cd frontend
npm install
VITE_API_URL=http://localhost:3001 npm run dev
```

### Run tests

With Docker (recommended):

```bash
cd backend
docker compose run --rm \
  -v "$(pwd)/tests:/app/tests" \
  -v "$(pwd)/pytest.ini:/app/pytest.ini" \
  -v "$(pwd)/src:/app/src" \
  backend pytest tests/ -v
```

Locally (Python 3.12 venv):

```bash
cd backend
source .venv/bin/activate
pytest tests/ -v
```

15 tests cover auth, CRUD, stats, activity logging, validation, duplicate titles, and edge cases.

## Assumptions & Simplifications

- **In-memory storage:** Tasks reset when the backend restarts. No database is used.
- **Single demo user:** Credentials are configured via environment variables, not a user database.
- **JWT auth:** Tokens expire after 24 hours (configurable). No refresh tokens.
- **`created_at` field:** Added to support the task detail page; returned by the API but not in the minimal exam task schema.
- **`PATCH /tasks/{id}/toggle`:** Added so the UI can mark completed tasks back to pending. `PUT /complete` only sets `completed=true`.
- **Duplicate titles:** Rejected case-insensitively on create and update (HTTP 409).
- **Client-side pagination, search, and filtering:** The frontend loads all tasks and paginates/filters in the browser.
- **Frontend Docker image:** Built with Vite, served via nginx on port 3000.

## Brief Questions

### How did you handle API errors?

- **Backend:** Custom exception classes (`TaskNotFound`, `DuplicateTaskTitle`, `InvalidCredentials`, etc.) with global FastAPI exception handlers returning a consistent `{ "error", "message" }` JSON shape. Pydantic validation errors return HTTP 422 as `VALIDATION_ERROR`.
- **Frontend:** A centralized `api/client.ts` wrapper parses `message` from error responses and throws a typed `ApiError`. Pages display errors inline and redirect to login on 401.

### What tests would you write if given more time?

- Auth edge cases: expired tokens, malformed JWTs, missing `Authorization` header format
- Concurrent operations on the same task ID
- Activity log ordering and completeness across create → edit → complete → delete flows
- Duplicate title on update with same title (should succeed, no false positive)
- Frontend component tests (React Testing Library) and API integration tests with MSW
- End-to-end tests with Playwright for login, CRUD, search, pagination, and filtering

### What would you improve with 1 extra hour?

- Persistent database (SQLite or PostgreSQL) so data survives restarts
- Server-side pagination, search, and filtering on `GET /tasks`
- Refresh tokens and proper user management
- Prevent redundant `complete` calls from logging duplicate activity entries
- Playwright end-to-end tests and improved responsive/mobile UI polish
