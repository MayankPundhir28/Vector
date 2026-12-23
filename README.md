# Vector 🧭

**Vector** is an adaptive study planner that builds a personalized exam-prep schedule for students — and keeps adjusting it as they actually study, not just once at the start.

Instead of a static timetable, Vector reacts to real progress: if you fall behind on a topic or rate your confidence low, it re-prioritizes your upcoming schedule automatically.

> 🚧 **Status:** Backend (auth, planning, scheduling, replanning, progress) is built. Frontend is next.

---

## The Problem

Most study planning apps generate a timetable once and never touch it again — real prep never actually follows the plan exactly. Vector treats the schedule as a living thing: exam date, goals, weak subjects, and daily available time feed into an initial plan, and ongoing self-reported progress feeds back into recalculating what's next.

## Core Features

- **Personalized daily schedule** — generated from exam date, subject goals, weak areas, and daily available study time
- **Topic priority list** — weighted by weakness/confidence rating and time remaining before the exam
- **Adaptive revision timetable** — spaced-repetition style reminders for topics already covered
- **Weekly progress reports** — planned vs. actual study time, topics cleared, confidence trends
- **Plan recalculation** — schedule adjusts automatically as topics are marked done, skipped, or rated

## Planned Features

- ⏱️ Pomodoro timer integrated into study sessions
- 🔥 Study streaks and consistency rewards
- 👥 Group study mode
- 🎯 Confidence-based topic tracking
- 📺 YouTube / resource recommendations for weak topics
- 📊 Exam readiness prediction score

---

## Tech Stack

**Frontend**
- React (Vite)
- Tailwind CSS

**Backend**
- Express.js (ES Modules)
- REST API architecture (routes → controllers → services)

**Database**
- PostgreSQL (hosted on Neon)
- Prisma ORM

**Auth**
- Custom JWT (bcrypt + jsonwebtoken)

**Deployment**
- Frontend: Vercel
- Backend: Render

---

## Project Structure

```
vector/
├── client/              # React (Vite) frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── hooks/
│       ├── services/    # API call wrappers
│       └── utils/
│
├── server/               # Express backend
│   └── src/
│       ├── routes/       # Route definitions per resource
│       ├── controllers/  # Request/response handling
│       ├── services/     # Scheduling algorithm, revision logic, readiness scoring
│       ├── middleware/    # Auth, error handling
│       └── prisma/        # Database schema + migrations
```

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

I wanted a portfolio project that went beyond basic CRUD — something with genuine logic (an adaptive scheduling algorithm) and a real product shape (input → personalized output → feedback loop → adjusted output). Vector let me practice full-stack architecture decisions end-to-end: schema design, REST API structure, auth integration, and building a system that responds to changing data over time rather than just displaying static records.

---

## License

MIT
