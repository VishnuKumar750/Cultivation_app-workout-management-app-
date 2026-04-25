# ☯ Cultivate — Cultivation Workout App

> A cultivation-themed workout tracker. Forge your path through five realms of strength.

![Stack](https://img.shields.io/badge/stack-MERN-7ec8e3?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?style=flat-square)

---

## Overview

Cultivate gamifies fitness using the tropes of xianxia cultivation novels. Users choose a **Celestial** or **Demonic** path, complete daily workouts to gain XP, and attempt **breakthrough trials** to advance through five realms — each containing nine levels.

**Celestial Path** — standard reps, balanced progression  
**Demonic Path** — +50% reps, +30% XP gain, higher intensity

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vite + React 18 + TypeScript |
| Styling | Tailwind CSS v4 + Framer Motion |
| State | TanStack Query + React Context |
| Backend | Node.js + Express + TypeScript |
| Database | MongoDB + Mongoose |
| Auth | JWT (access + refresh) + HttpOnly cookies |
| Security | Helmet, rate limiting, bcrypt, input validation |

---

## Project Structure

```
cultivation-app/
├── backend/
│   ├── src/
│   │   ├── config/         # DB connection
│   │   ├── controllers/    # Auth, workout logic
│   │   ├── middleware/     # Auth guard, error handler
│   │   ├── models/         # User, WorkoutPlan, XPLog
│   │   ├── routes/         # Auth + workout routes
│   │   ├── scripts/        # Seed script
│   │   └── utils/          # JWT, XP calculations
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/            # Axios client + interceptors
│   │   ├── components/     # Layout, UI components
│   │   ├── pages/          # Auth, PathSelection, Dashboard, Realm Map, Profile
│   │   ├── store/          # Auth context
│   │   ├── types/          # Shared TypeScript types
│   │   └── lib/            # Utility functions
│   └── index.html
└── docker-compose.yml
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secrets

npm install
npm run seed      # Seeds all 45 workout plans (5 realms × 9 levels)
npm run dev       # Starts on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev       # Starts on http://localhost:5173
```

### 3. Docker (full stack)

```bash
docker-compose up -d
# Then seed: docker exec cultivation_backend node dist/scripts/seed.js
```

---

## API Reference

```
POST  /api/auth/register        Create account
POST  /api/auth/login           Login
POST  /api/auth/logout          Clear session
POST  /api/auth/refresh         Rotate access token
GET   /api/auth/me              Get current user
POST  /api/auth/select-path     Choose celestial | demonic (once only)

GET   /api/workouts/today       Today's workout for user's realm/level/path
POST  /api/workouts/complete    Log an exercise completion (awards XP)
POST  /api/workouts/breakthrough Attempt realm advancement
GET   /api/workouts/history     Last 30 sessions
GET   /api/workouts/realm/:n    All 9 levels for a realm
```

---

## Cultivation System

| Realm | Name | Levels |
|-------|------|--------|
| 1 | Mortal | 1–9 |
| 2 | Adept | 1–9 |
| 3 | Warrior | 1–9 |
| 4 | Sovereign | 1–9 |
| 5 | Immortal | 1–9 |

**XP System:**
- Each set of an exercise earns base XP
- Demonic path earns 1.3× XP per set
- Streak multiplier: 3d=1.2×, 7d=1.5×, 14d=2×, 30d=3×
- Full day completion bonus: +50 XP
- Breakthrough requires Level 9 + threshold XP

---

## Security Features

- Passwords hashed with bcrypt (12 rounds)
- JWT access tokens (15 min) + refresh tokens (7 days, HttpOnly cookie)
- Helmet security headers
- Rate limiting: 100 req/15min global, 10 req/15min on auth routes
- Input validation via express-validator
- CORS locked to client origin
- Request body size limit (10kb)
- TypeScript strict mode throughout

---

## License

MIT
