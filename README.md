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
mvn spring-boot:run
```
- **API Health:** http://localhost:8080/api/health
- **H2 DB Console:** http://localhost:8080/h2-console (`jdbc:h2:file:./data/flowboard`, user: `sa`, password: empty)

### 2. Start the React Frontend (`FlowBoardFrontend/`)
Open a second terminal:
```powershell
cd FlowBoardFrontend
npm install
npm run dev
```
- **Web App:** http://localhost:5173
- **Demo Account:** `demo@flowboard.dev` / `Demo1234!`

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
- **Automatic Demo Seeding** — Seeds 4 users, 3 projects, 4 sprints, 26 tasks, comments, and activity logs on first launch.
