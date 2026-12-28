# FlowBoard Pro

Modern, full-stack **Agile Project & Task Management Platform** built with **TypeScript, React 18, Vite, Tailwind CSS, Express, Recharts, and Node.js SQLite (`node:sqlite`)** — pre-configured for **WebStorm** with ready-to-use run configurations, automated tests, and GitHub Actions CI.

> **O‘zbekcha qisqacha:** FlowBoard Pro — Jira / Linear uslubidagi to‘liq full-stack loyiha va vazifalar boshqaruv tizimi. Kanban doska (drag-and-drop), sprintlar, analitika grafiklari, jamoa yuklamasi, `Ctrl+K` qidiruv, izohlar, dark/light rejim va autentifikatsiya mavjud.

## Key Features

- **Executive Dashboard** — KPI cards (total tasks, completion %, in-progress, overdue), Recharts Sprint Velocity bar chart, Status Distribution donut chart, project progress bars, priority breakdown, upcoming deadlines, and recent activity feed.
- **Drag-and-Drop Kanban Board** — 5 workflow columns (`Backlog`, `To Do`, `In Progress`, `In Review`, `Done`) with WIP limit indicators, optimistic UI updates, story points, overdue alerts, subtask counts, and comment badges.
- **List View & Multi-Facet Filters** — Switch between Kanban and sortable table view; filter simultaneously by keyword, sprint, priority, and assignee.
- **Sprint Planning & Backlog** — Create sprints, set goals and dates, start/complete sprints, and manage unassigned backlog items.
- **Rich Task Details Modal** — Subtask checklists with live progress bar, label chips, persistent comment thread, story points, due dates, and delete confirmation.
- **Instant Command Palette (`Ctrl+K` / `Cmd+K`)** — Jump to any project, task, or action instantly from the keyboard.
- **Team & Workload Directory** — Member profiles with role badges and live task/point completion rates.
- **Authentication & Security** — Salted `crypto.scrypt` password hashing, timing-safe HMAC-SHA256 JWT tokens, Helmet headers, Zod request validation, and parameterized SQLite queries.
- **Dark & Light Themes + JSON Export** — Persistent theme preference and full workspace JSON backup download from Settings.
- **Zero Native Compilation** — Uses Node.js 22 built-in `node:sqlite` (`DatabaseSync`) with WAL mode and foreign keys.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite 6, Tailwind CSS 3, Lucide Icons, Recharts |
| **Backend** | Node.js 22+, Express 4, TypeScript, Zod, Helmet, CORS |
| **Database** | Built-in `node:sqlite` (WAL persistence, foreign keys, indexes, auto-seed) |
| **Auth** | Salted `crypto.scrypt` + HMAC-SHA256 JWT |
| **Testing & CI** | Node built-in test runner (`node:test`), GitHub Actions CI |
| **IDE** | WebStorm (`.idea/runConfigurations`, `.editorconfig`, `.prettierrc`) |

## Project Structure

```text
flowboard-pro/
├── .github/workflows/ci.yml   # Automated CI: typecheck, test, build
├── .idea/runConfigurations/   # Ready-to-run WebStorm configurations
├── client/                    # React + TypeScript + Vite + Tailwind app
│   └── src/
│       ├── api/               # Typed REST API client
│       ├── components/        # Layout, board, tasks, analytics, UI primitives
│       ├── context/           # Auth, Theme, and Toast providers
│       ├── pages/             # Login, Dashboard, ProjectBoard, Sprints, Team, Settings
│       └── utils/             # Constants & formatters
├── server/                    # Express + TypeScript + SQLite REST API
│   └── src/
│       ├── db/                # SQLite migrations & rich demo seed
│       ├── middleware/        # JWT auth & Zod error handling
│       ├── routes/            # Auth, projects, sprints, tasks, comments, analytics, activity
│       ├── services/          # Crypto auth, Kanban ordering, analytics aggregations
│       └── __tests__/         # Automated API integration tests
└── package.json               # npm workspaces orchestration
```

## Quick Start

### Prerequisites
- **Node.js** `>= 22.5.0` (tested on `v22.13.0`)
- **npm** `>= 10`

### 1. Install Dependencies
```bash
npm install
```

### 2. Run in Development (Frontend + Backend)
```bash
npm run dev
```
- **Web App:** http://localhost:5173
- **REST API:** http://localhost:4000/api/health

> Or open the folder directly in **WebStorm** and run the **`Dev All (Server + Client)`** configuration!

### 3. Demo Account
On first startup, the SQLite database is automatically created and seeded with 4 users, 3 projects, 4 sprints, 26 tasks, comments, and activity logs.

- **Email:** `demo@flowboard.dev`
- **Password:** `Demo1234!`

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run backend (port 4000) and frontend (port 5173) together |
| `npm run build` | Typecheck and build production bundles for server & client |
| `npm run typecheck` | Run strict TypeScript typechecks across both workspaces |
| `npm test` | Run automated API integration tests on in-memory SQLite |
| `npm run seed` | Manually trigger database seeding |

## API Overview

| Endpoint | Methods | Description |
| --- | --- | --- |
| `/api/health` | `GET` | Server health & uptime check |
| `/api/auth/login` | `POST` | Authenticate and obtain JWT token |
| `/api/auth/register` | `POST` | Create new user account |
| `/api/auth/me` | `GET`, `PATCH` | Fetch or update current profile |
| `/api/auth/change-password` | `POST` | Change user password |
| `/api/projects` | `GET`, `POST`, `PATCH /:id`, `DELETE /:id` | Manage projects |
| `/api/sprints` | `GET`, `POST`, `PATCH /:id`, `DELETE /:id` | Manage sprints & lifecycle |
| `/api/tasks` | `GET`, `POST`, `PATCH /:id`, `PATCH /:id/move`, `DELETE /:id` | Full task CRUD + Kanban reordering |
| `/api/comments` | `GET /task/:taskId`, `POST`, `DELETE /:id` | Task comment threads |
| `/api/analytics/overview` | `GET` | Dashboard KPIs, velocity, workload |
| `/api/analytics/export` | `GET` | Export full workspace JSON backup |
| `/api/activity` | `GET` | Audit & activity feed |
| `/api/users` | `GET` | Team directory & workload metrics |

## License

MIT
