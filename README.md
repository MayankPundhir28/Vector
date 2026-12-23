# Vector 🧭

**Vector** is an adaptive study planner for exam prep. It builds a schedule from your exam date, daily study time and weak topics, and replans it when you fall behind.

> **Status:** The backend API is built. The frontend is not built yet.

---

## The Problem

Most study planners generate a timetable once and never touch it again, but real prep rarely goes to plan. Vector redistributes unfinished work over the days you have left.

## Features (backend)

- **Daily schedule** from exam date, daily study time and topic ratings
- **Weighted priorities**, so weaker topics get more time
- **Replan on demand**, keeping completed work
- **Progress** overall, per subject and for the last 7 days
- **JWT authentication**, with each user limited to their own data

## Roadmap

- React frontend
- Spaced-repetition revision
- Confidence trends
- Study streaks and Pomodoro timer
- Resource recommendations and exam readiness score

---

## Tech Stack

| Layer | Tools |
|---|---|
| Backend | Node.js, Express (ES modules) |
| Database | PostgreSQL on Neon, Prisma |
| Auth | Custom JWT (bcrypt, jsonwebtoken) |
| Frontend (planned) | React, Vite, Tailwind CSS |

---

## Project Structure

```
client/               React + Vite starter, UI not built yet
server/
  prisma/             Schema and migrations
  src/
    routes/           Endpoints
    controllers/      Request and response handling
    services/         Business logic and database access
    middleware/       Auth and error handling
    utils/            Scheduler, dates, validation
  test/               Scheduler tests
```

---

## Data Model

`User → Plan → Subject → Topic → StudySession`. Each exam **Plan** is self-contained, so two plans never share subjects or progress.

## How scheduling works

- Study days run from today up to the day before the exam, in 30-minute blocks.
- Every topic gets at least one block if time allows, weakest first.
- The rest is split by `6 - weaknessRating` (1 = weakest, 5 = strongest) and interleaved across days.
- Replan keeps completed sessions, drops the rest and redistributes from today. Completed time counts towards a topic's share.

## API

All routes except register, login and health need `Authorization: Bearer <token>`.

| Method | Path (under `/api`) | Purpose |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Get a token |
| GET | `/auth/me` | Current user |
| GET, POST | `/plans` | List, create |
| GET, PUT, DELETE | `/plans/:id` | Read, update, delete |
| GET, POST | `/plans/:planId/subjects` | List, add subjects |
| PUT, DELETE | `/subjects/:id` | Edit, delete |
| GET, POST | `/subjects/:subjectId/topics` | List, add topics |
| GET, PUT, DELETE | `/topics/:id` | Read, edit, delete |
| POST | `/plans/:id/schedule` | Create the first schedule |
| POST | `/plans/:id/replan` | Redistribute unfinished work |
| GET | `/plans/:id/sessions?from=&to=` | Sessions, dates as `YYYY-MM-DD` |
| GET | `/plans/:id/sessions/today` | Today's sessions |
| PATCH | `/sessions/:id` | `{ "completed": true }` |
| GET | `/plans/:id/progress` | Overall, last 7 days, per subject |

---

## Running Locally

Needs Node.js 20.19+ and a PostgreSQL database.

```bash
cd server
cp .env.example .env   # then fill it in (Windows: copy .env.example .env)
npm install
npx prisma migrate deploy
npm run dev
npm test
```

---

## Why I Built This

I wanted a portfolio project that went beyond basic CRUD: something with real logic (an adaptive scheduling algorithm) and a real product shape (input → personalized output → feedback → adjusted output). Vector lets me practise full-stack architecture decisions end-to-end: schema design, REST API structure, auth integration, and building a system that responds to changing data over time rather than just displaying static records.

---

## License

MIT
