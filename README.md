# Expense Intelligence

A fullstack expense tracker with analytics. Built with **FastAPI + React** as a clean, beginner-readable project to learn real software engineering patterns.

---

## Project Structure

```
expense-intelligence/
├── backend/                  # FastAPI Python backend
│   ├── app/
│   │   ├── main.py           # App entry point, CORS, router registration
│   │   ├── database.py       # Async SQLAlchemy engine + session
│   │   ├── core/
│   │   │   ├── config.py     # Settings from .env
│   │   │   ├── security.py   # Password hashing + JWT
│   │   │   └── dependencies.py # get_db, get_current_user
│   │   ├── models/           # SQLAlchemy table definitions
│   │   ├── schemas/          # Pydantic input/output validators
│   │   ├── routers/          # Route handlers (auth, transactions, analytics)
│   │   └── services/         # Business logic + DB queries
│   ├── alembic/              # Database migrations
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/                 # React + Vite frontend
    ├── src/
    │   ├── context/          # Global auth state (AuthContext)
    │   ├── services/         # Axios API calls
    │   ├── hooks/            # useAuth hook
    │   ├── components/       # Reusable UI components
    │   └── pages/            # Page-level route components
    ├── tailwind.config.js
    └── .env.example
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS 3, React Router 6, Recharts |
| Backend | Python, FastAPI, SQLAlchemy (async), Pydantic v2 |
| Auth | JWT (python-jose), bcrypt (passlib) |
| Database | PostgreSQL (asyncpg driver) |
| Migrations | Alembic |

---

## Setup Instructions

### 1. PostgreSQL — Create the database

```sql
CREATE DATABASE expense_intelligence;
```

### 2. Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Copy and fill in environment variables
cp .env.example .env
# Edit .env with your DATABASE_URL and SECRET_KEY

# Run database migrations
alembic revision --autogenerate -m "initial schema"
alembic upgrade head

# Start the server
uvicorn app.main:app --reload
```

Backend runs at: **http://localhost:8000**
API docs at: **http://localhost:8000/docs**

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy env file (optional for default setup)
cp .env.example .env

# Start the dev server
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## API Routes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Login, receive JWT |
| GET | `/auth/me` | Yes | Current user info |
| POST | `/transactions/` | Yes | Create transaction |
| GET | `/transactions/` | Yes | List (filter + paginate) |
| GET | `/transactions/{id}` | Yes | Single transaction |
| PUT | `/transactions/{id}` | Yes | Update transaction |
| DELETE | `/transactions/{id}` | Yes | Delete transaction |
| GET | `/transactions/export/csv` | Yes | Download as CSV |
| GET | `/analytics/summary` | Yes | Income/expense totals |
| GET | `/analytics/by-category` | Yes | Spending by category |
| GET | `/analytics/monthly` | Yes | Monthly income vs expenses |

---

## Data Flow

```
User action (React form)
  → Axios call with JWT in Authorization header
  → FastAPI router validates request
  → Dependency injection: validates JWT → gets DB session → fetches user
  → Router calls service function
  → Service runs SQLAlchemy query against PostgreSQL
  → Data serialized through Pydantic schema → JSON response
  → Axios receives JSON → React state updated
  → Recharts reads state → renders charts
```

---

## Features

- ✅ JWT authentication (register, login, protected routes)
- ✅ Full transaction CRUD
- ✅ Filters: type, category, date range, search, sort
- ✅ Pagination
- ✅ CSV export
- ✅ Analytics: summary, category breakdown, monthly trends
- ✅ Recharts: bar chart, line chart, pie/donut chart
- ✅ Dark mode UI
- ✅ Responsive mobile layout

---

## Key Learning Points

- **Backend structure**: Routers → Services → Models pattern keeps code clean and testable
- **Dependency injection**: FastAPI's `Depends()` system for DB sessions and auth
- **Async SQLAlchemy**: Correct ORM usage with async/await throughout
- **JWT auth**: How tokens are created, signed, decoded, and validated
- **Pydantic schemas**: Separate input/output schemas = API contract clarity
- **SQL analytics**: `GROUP BY`, `SUM`, `COUNT` done in the database, not in Python
- **Alembic migrations**: Version-controlled schema changes
