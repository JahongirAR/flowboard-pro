# FlowBoard Pro v2.0 — Aurora UI + Java Spring Boot

A full-stack **Agile Project & Task Management Platform** split into two independent project folders:

- **`FlowBoardFrontend/`** — React 18, TypeScript, Vite 6, Tailwind CSS, Recharts, Lucide Icons (**Aurora dark & Porcelain light design system**)
- **`FlowBoardBackend/`** — **Java 21 + Spring Boot 3.2.5 + Spring Data JPA + H2 Persistent Database** (Maven project with JUnit/MockMvc integration tests)

> **O‘zbekcha:** Loyihaning frontend qismi `FlowBoardFrontend/`, Java 21 + Spring Boot backend qismi esa `FlowBoardBackend/` ichida — ikkisi repository ildizida yonma-yon joylashgan.

## Architecture

```text
flowboard-pro/
├── .gitignore
├── README.md
├── FlowBoardFrontend/
│   ├── .idea/                  # Frontend run configurations
│   ├── package.json            # Frontend scripts and dependencies
│   ├── package-lock.json
│   ├── index.html
│   ├── src/                    # React pages, components, API and styles
│   └── vite.config.ts
├── FlowBoardBackend/
│   ├── .idea/                  # Backend run configurations
│   ├── pom.xml
│   └── src/                    # Spring Boot API and tests
└── .github/workflows/ci.yml    # Repository-level CI configuration
```

Frontend va backend o‘z manifesti hamda ishga tushirish sozlamalariga ega; root’da ular uchun umumiy npm workspace yoki build konfiguratsiyasi talab qilinmaydi.

## Quick Start

### 1. Start the Java Backend (`FlowBoardBackend/`)
```powershell
cd FlowBoardBackend
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$bytes = New-Object byte[] 32
$rng.GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
$rng.Dispose()
$env:FLOWBOARD_DEMO_DATA_ENABLED = "true"
mvn spring-boot:run
```
- **API Health:** http://localhost:8080/api/health
- Demo users and sample data are seeded only when `FLOWBOARD_DEMO_DATA_ENABLED=true` and the database is empty. The demo account is `demo@flowboard.dev` / `Demo1234!`; never enable demo data for a public deployment.
- `JWT_SECRET` is required and must contain at least 32 bytes. The command generates a key for this shell; reuse that same value in later shells if you need existing sessions to remain valid.
- The H2 console is disabled by default. Set `H2_CONSOLE_ENABLED=true` only for local debugging; do not expose it on a public or shared network.

### 2. Start the React Frontend (`FlowBoardFrontend/`)
Open a second terminal:
```powershell
cd FlowBoardFrontend
npm install
npm run dev
```
- **Web App:** http://localhost:5173
- **Local demo account (development only, when seeding is enabled):** `demo@flowboard.dev` / `Demo1234!`

## Testing & Production Builds

```powershell
# Backend (Java 21 + Spring Boot)
cd FlowBoardBackend
mvn test
mvn package -DskipTests

# Frontend (React + Vite)
cd ..\FlowBoardFrontend
npm ci
npm run typecheck
npm run build
```

## Key Features
- **Aurora Visual Design** — Obsidian dark theme & porcelain light theme, ambient radial glows, specular hairline borders, gradient CTA buttons, priority card strips, inline subtask progress bars, and gradient Recharts velocity bars.
- **Full Kanban & Sprint Workflow** — Drag-and-drop across 5 columns with WIP limits, optimistic UI updates, list view, multi-facet filters, and sprint lifecycle controls.
- **Command Palette (`Ctrl+K`)** — Instant keyboard search across projects, tasks, labels, and quick actions.
- **Secure Java Auth** — Salted `PBKDF2WithHmacSHA256` password hashing and stateless HMAC-SHA256 JWT tokens.
- **Ownership-aware destructive actions** — Only project owners/admins can update or delete projects and sprints; task reporters, project owners, and admins can delete tasks.
- **Opt-in Demo Seeding** — Can seed 4 users, 3 projects, 4 sprints, 26 tasks, comments, and activity logs into an empty development database.
