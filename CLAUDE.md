# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Roomly** is a roommate matching platform MVP built with FastAPI (backend) and Next.js 14 (frontend). The core philosophy is "Can I live with this person?" — focusing on practical roommate compatibility through a discovery system with Connect/Shortlist/Pass/Super Match actions.

## Architecture

### Backend (FastAPI + PostgreSQL)
- **Entry point**: `backend/app/main.py` — includes all API routers with `/api` prefix
- **Database**: SQLAlchemy 2.0 with async support (`asyncpg` driver). Uses Alembic for migrations
- **Models**: Located in `backend/app/models/` — inherit from `Base` in `db/base.py`
- **API routes**: Organized by domain in `backend/app/api/` (auth, users, preferences, matches, discovery, chat, search, safety, notifications)
- **Dependencies**: `backend/app/api/deps.py` contains `get_current_user` for protected routes
- **Config**: Pydantic settings in `backend/app/core/config.py` — loads from `.env`

### Frontend (Next.js 14)
- **Framework**: App Router (not Pages Router)
- **Styling**: Tailwind CSS + shadcn/ui components in `src/components/ui/`
- **State**: TanStack Query (`@tanstack/react-query`) for server state, Zustand for client state
- **Key Routes**: `/`, `/login`, `/register`, `/dashboard`, `/discover`, `/connections`, `/chats`, `/search`, `/profile`, `/preferences`, `/settings/blocks`, `/settings/reports`
- **API client**: Axios instance in `src/lib/api.ts` with interceptors for token refresh
- **Auth utilities**: `src/lib/auth.ts` manages JWT tokens in localStorage

## Common Development Commands

### Backend
```bash
# Navigate to backend
cd backend

# Create/activate virtual environment (Windows)
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run database migrations
alembic upgrade head

# Create a new migration
alembic revision --autogenerate -m "description"

# Run development server
uvicorn app.main:app --reload

# Run tests
pytest tests/
pytest tests/test_auth.py  # Single test file
pytest tests/test_auth.py::TestRegister::test_register_success  # Specific test

# Check formatting (black/ruff not configured but listed in docs)
```

### Frontend
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Lint
npm run lint
```

### Both Services
```bash
# Windows shortcut - starts both backend and frontend in separate windows
start.bat

# Backend: http://localhost:8000 (API docs at /docs)
# Frontend: http://localhost:3000
```

## Database

### Supported Databases
- **PostgreSQL** (production): `postgresql+asyncpg://...`
- **SQLite** (development/testing): `sqlite+aiosqlite:///...` — **Default on Windows** (asyncpg requires C++ build tools)

**Important**: On Windows local development, SQLite is used by default. Tables are created automatically on startup when using SQLite (see `main.py` lifespan handler).

### Schema Organization
- Tables: users, preferences, discovery_actions, matches, messages, notifications, reports, blocks
- All models use UUID primary keys
- Timestamps via `TimestampMixin` mixin
- Foreign keys with `ON DELETE CASCADE`

### Creating Migrations
```bash
cd backend
alembic revision --autogenerate -m "description of changes"
alembic upgrade head
```

## Key Design Patterns

### Authentication Flow
1. JWT access tokens (30 min) + refresh tokens (7 days)
2. Tokens stored in localStorage (`src/lib/auth.ts`)
3. Axios interceptor auto-refreshes on 401 errors
4. Protected routes use `get_current_user` dependency

### API Response Pattern
Endpoints return JSON with consistent structure:
```python
return {"message": "...", "data": {...}}  # or direct resource
```

### Frontend API Client
- `src/lib/api.ts` exports typed API functions: `authApi`, `usersApi`, `preferencesApi`, etc.
- All API calls go through the axios instance with automatic auth header injection

### Discovery System (Roommate Finding)
The app uses a non-dating-app discovery mechanic:
- **Connect**: "I'm interested" → mutual connect = match
- **Shortlist**: Save for later
- **Pass**: Hide from discovery
- **Super Match**: Strong interest signal

## Configuration

### Backend (.env)
Copy from `backend/.env.example`:
```
DATABASE_URL=sqlite+aiosqlite:///./roomly.db  # Windows default
# DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/roomly  # Production
SECRET_KEY=your-secret-key
REDIS_URL=redis://localhost:6379/0  # Optional - used for caching
FRONTEND_URL=http://localhost:3000
```

**Note**: Redis is optional for local development. The app will run without it but caching features will be disabled.

### Frontend (.env.local)
Copy from `frontend/.env.local.example`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

## Testing

- Backend tests use `pytest` with `pytest-asyncio`
- Test fixtures in `backend/tests/conftest.py`
- In-memory SQLite for tests
- Run: `pytest tests/` from backend directory

## Project Status

**Phase 1 Complete**: Auth, users, preferences (MVP weeks 1-3)
**Planned**: Discovery system, chat, search, safety features (weeks 4-12)

See `docs/MVP_ROADMAP.md` for detailed implementation plan and `docs/TECH_STACK.md` for architecture details.
