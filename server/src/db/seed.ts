import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { hashPassword } from '../services/auth.service.js';

function daysFromNow(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

function isoHoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

export function seedDatabase(db: DatabaseSync): void {
  const existing = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (existing && Number(existing.count) > 0) return;

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, title, avatar_color, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const demoPasswordHash = hashPassword('Demo1234!');

  const users = [
    {
      id: 'u-jahongir',
      name: 'Jahongir Abduvahobov',
      email: 'demo@flowboard.dev',
      role: 'admin',
      title: 'Lead Full-Stack Engineer',
      color: '#6366f1',
    },
    {
      id: 'u-malika',
      name: 'Malika Karimova',
      email: 'malika@flowboard.dev',
      role: 'member',
      title: 'Senior Product Designer',
      color: '#ec4899',
    },
    {
      id: 'u-sardor',
      name: 'Sardor Rahimov',
      email: 'sardor@flowboard.dev',
      role: 'member',
      title: 'Backend Architect',
      color: '#14b8a6',
    },
    {
      id: 'u-dilnoza',
      name: 'Dilnoza Toshmatova',
      email: 'dilnoza@flowboard.dev',
      role: 'member',
      title: 'QA & DevOps Engineer',
      color: '#f59e0b',
    },
  ];

  for (const u of users) {
    insertUser.run(u.id, u.name, u.email, demoPasswordHash, u.role, u.title, u.color, isoHoursAgo(720));
  }

  const insertProject = db.prepare(`
    INSERT INTO projects (id, key, name, description, color, owner_id, task_seq, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMember = db.prepare(`
    INSERT INTO project_members (project_id, user_id, joined_at) VALUES (?, ?, ?)
  `);

  const projects = [
    {
      id: 'p-flow',
      key: 'FLOW',
      name: 'FlowBoard Core Platform',
      description: 'Core web platform, design system, Kanban workflow engine, and real-time analytics.',
      color: '#6366f1',
      ownerId: 'u-jahongir',
      seq: 12,
    },
    {
      id: 'p-mob',
      key: 'MOB',
      name: 'Mobile App v2.0',
      description: 'Cross-platform companion app with offline sync, push notifications, and quick capture.',
      color: '#0ea5e9',
      ownerId: 'u-malika',
      seq: 8,
    },
    {
      id: 'p-api',
      key: 'API',
      name: 'Cloud API & Billing',
      description: 'Multi-tenant REST API, webhook delivery, rate limiting, and subscription metering.',
      color: '#10b981',
      ownerId: 'u-sardor',
      seq: 6,
    },
  ];

  for (const p of projects) {
    insertProject.run(p.id, p.key, p.name, p.description, p.color, p.ownerId, p.seq, isoHoursAgo(500), isoHoursAgo(2));
    for (const u of users) {
      insertMember.run(p.id, u.id, isoHoursAgo(480));
    }
  }

  const insertSprint = db.prepare(`
    INSERT INTO sprints (id, project_id, name, goal, status, start_date, end_date, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const sprints = [
    {
      id: 's-flow-1',
      projectId: 'p-flow',
      name: 'Sprint 13 — Foundation',
      goal: 'Stabilize SQLite schema, auth flow, and core layout shell.',
      status: 'completed',
      startDate: daysFromNow(-21),
      endDate: daysFromNow(-7),
    },
    {
      id: 's-flow-2',
      projectId: 'p-flow',
      name: 'Sprint 14 — Kanban & Analytics',
      goal: 'Ship drag-and-drop Kanban board, sprint planning, and executive dashboard charts.',
      status: 'active',
      startDate: daysFromNow(-6),
      endDate: daysFromNow(8),
    },
    {
      id: 's-mob-1',
      projectId: 'p-mob',
      name: 'Mobile Sprint 4 — Offline Engine',
      goal: 'Implement conflict-free local cache and background sync queue.',
      status: 'active',
      startDate: daysFromNow(-4),
      endDate: daysFromNow(10),
    },
    {
      id: 's-api-1',
      projectId: 'p-api',
      name: 'API Sprint 7 — Webhooks & Observability',
      goal: 'Deliver signed webhooks with retry backoff and Prometheus metrics.',
      status: 'planned',
      startDate: daysFromNow(5),
      endDate: daysFromNow(19),
    },
  ];

  for (const s of sprints) {
    insertSprint.run(s.id, s.projectId, s.name, s.goal, s.status, s.startDate, s.endDate, isoHoursAgo(300));
  }

  const insertTask = db.prepare(`
    INSERT INTO tasks (
      id, project_id, sprint_id, key, title, description, status, priority,
      position, assignee_id, reporter_id, story_points, due_date, labels_json, subtasks_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const tasks = [
    // FLOW Project (12 tasks)
    {
      id: 't-flow-1',
      projectId: 'p-flow',
      sprintId: 's-flow-1',
      key: 'FLOW-1',
      title: 'Design unified dark/light design token system',
      description: 'Define semantic CSS variables for surfaces, borders, text hierarchy, and interactive accents across dark and light modes.',
      status: 'done',
      priority: 'high',
      position: 0,
      assigneeId: 'u-malika',
      reporterId: 'u-jahongir',
      storyPoints: 5,
      dueDate: daysFromNow(-10),
      labels: ['design', 'ui'],
      subtasks: [
        { id: 'st-1', title: 'Audit contrast ratios (WCAG AA)', completed: true },
        { id: 'st-2', title: 'Create Tailwind CSS variable mapping', completed: true },
      ],
      createdAgo: 260,
    },
    {
      id: 't-flow-2',
      projectId: 'p-flow',
      sprintId: 's-flow-1',
      key: 'FLOW-2',
      title: 'Implement scrypt password hashing & HMAC JWT auth',
      description: 'Build zero-native-dependency authentication service with salted scrypt password hashing and timing-safe HMAC-SHA256 JWT verification.',
      status: 'done',
      priority: 'urgent',
      position: 1,
      assigneeId: 'u-sardor',
      reporterId: 'u-jahongir',
      storyPoints: 5,
      dueDate: daysFromNow(-9),
      labels: ['backend', 'security'],
      subtasks: [
        { id: 'st-3', title: 'Write unit tests for token expiry', completed: true },
        { id: 'st-4', title: 'Add role-aware auth middleware', completed: true },
      ],
      createdAgo: 250,
    },
    {
      id: 't-flow-3',
      projectId: 'p-flow',
      sprintId: 's-flow-1',
      key: 'FLOW-3',
      title: 'SQLite schema migrations & WAL persistence',
      description: 'Configure Node.js built-in SQLite engine with foreign keys, composite indexes, and automated initial seeding.',
      status: 'done',
      priority: 'high',
      position: 2,
      assigneeId: 'u-jahongir',
      reporterId: 'u-sardor',
      storyPoints: 3,
      dueDate: daysFromNow(-8),
      labels: ['database', 'backend'],
      subtasks: [],
      createdAgo: 240,
    },
    {
      id: 't-flow-4',
      projectId: 'p-flow',
      sprintId: 's-flow-2',
      key: 'FLOW-4',
      title: 'Build drag-and-drop Kanban board with WIP indicators',
      description: 'Support native HTML5 drag-and-drop across Backlog, To Do, In Progress, Review, and Done columns with instant optimistic updates and backend persistence.',
      status: 'in_progress',
      priority: 'urgent',
      position: 0,
      assigneeId: 'u-jahongir',
      reporterId: 'u-malika',
      storyPoints: 8,
      dueDate: daysFromNow(2),
      labels: ['frontend', 'feature'],
      subtasks: [
        { id: 'st-5', title: 'Column drop zones with visual highlight', completed: true },
        { id: 'st-6', title: 'Persist column ordering via PATCH /move', completed: true },
        { id: 'st-7', title: 'Keyboard shortcut accessibility audit', completed: false },
      ],
      createdAgo: 120,
    },
    {
      id: 't-flow-5',
      projectId: 'p-flow',
      sprintId: 's-flow-2',
      key: 'FLOW-5',
      title: 'Command Palette (Ctrl/Cmd + K) instant search',
      description: 'Allow users to jump to any project, task, or action instantly from anywhere in the workspace using keyboard navigation.',
      status: 'review',
      priority: 'medium',
      position: 0,
      assigneeId: 'u-malika',
      reporterId: 'u-jahongir',
      storyPoints: 5,
      dueDate: daysFromNow(1),
      labels: ['frontend', 'ux'],
      subtasks: [
        { id: 'st-8', title: 'Fuzzy match titles and keys', completed: true },
        { id: 'st-9', title: 'Arrow keys & Enter navigation', completed: true },
      ],
      createdAgo: 96,
    },
    {
      id: 't-flow-6',
      projectId: 'p-flow',
      sprintId: 's-flow-2',
      key: 'FLOW-6',
      title: 'Executive analytics charts with Recharts',
      description: 'Implement sprint velocity bar chart, task status distribution donut, priority breakdown, and team workload capacity bars.',
      status: 'done',
      priority: 'high',
      position: 3,
      assigneeId: 'u-jahongir',
      reporterId: 'u-malika',
      storyPoints: 5,
      dueDate: daysFromNow(0),
      labels: ['analytics', 'frontend'],
      subtasks: [
        { id: 'st-10', title: 'Responsive chart containers', completed: true },
        { id: 'st-11', title: 'Theme-aware tooltips and grids', completed: true },
      ],
      createdAgo: 88,
    },
    {
      id: 't-flow-7',
      projectId: 'p-flow',
      sprintId: 's-flow-2',
      key: 'FLOW-7',
      title: 'Subtask checklist and comment thread inside task modal',
      description: 'Enable inline subtask creation/completion, progress bar calculation, and persistent task comment threads.',
      status: 'review',
      priority: 'medium',
      position: 1,
      assigneeId: 'u-dilnoza',
      reporterId: 'u-malika',
      storyPoints: 3,
      dueDate: daysFromNow(3),
      labels: ['feature', 'ui'],
      subtasks: [
        { id: 'st-12', title: 'Delete own comment confirmation', completed: true },
        { id: 'st-13', title: 'Progress indicator on card badge', completed: false },
      ],
      createdAgo: 72,
    },
    {
      id: 't-flow-8',
      projectId: 'p-flow',
      sprintId: 's-flow-2',
      key: 'FLOW-8',
      title: 'Workspace JSON/CSV export from Settings',
      description: 'Let admins export full project data, sprints, and tasks as clean JSON backup or spreadsheet-ready CSV.',
      status: 'todo',
      priority: 'low',
      position: 0,
      assigneeId: 'u-sardor',
      reporterId: 'u-jahongir',
      storyPoints: 3,
      dueDate: daysFromNow(6),
      labels: ['backend', 'feature'],
      subtasks: [],
      createdAgo: 60,
    },
    {
      id: 't-flow-9',
      projectId: 'p-flow',
      sprintId: 's-flow-2',
      key: 'FLOW-9',
      title: 'Automated GitHub Actions CI pipeline',
      description: 'Verify TypeScript strict typecheck, automated API integration tests, and production builds on every pull request.',
      status: 'in_progress',
      priority: 'medium',
      position: 1,
      assigneeId: 'u-dilnoza',
      reporterId: 'u-sardor',
      storyPoints: 2,
      dueDate: daysFromNow(-1), // intentionally overdue for realistic dashboard
      labels: ['devops', 'ci'],
      subtasks: [
        { id: 'st-14', title: 'Configure Node 22 cache', completed: true },
        { id: 'st-15', title: 'Add status badge to README', completed: false },
      ],
      createdAgo: 54,
    },
    {
      id: 't-flow-10',
      projectId: 'p-flow',
      sprintId: null,
      key: 'FLOW-10',
      title: 'WebSocket live presence & collaborative cursors',
      description: 'Show active teammates currently viewing the same board and push real-time card movements without polling.',
      status: 'backlog',
      priority: 'low',
      position: 0,
      assigneeId: null,
      reporterId: 'u-jahongir',
      storyPoints: 13,
      dueDate: null,
      labels: ['realtime', 'architecture'],
      subtasks: [],
      createdAgo: 48,
    },
    {
      id: 't-flow-11',
      projectId: 'p-flow',
      sprintId: 's-flow-2',
      key: 'FLOW-11',
      title: 'Multi-facet filter bar on Kanban & List views',
      description: 'Filter tasks simultaneously by search query, priority level, assignee, sprint, and status tag with quick reset.',
      status: 'todo',
      priority: 'medium',
      position: 1,
      assigneeId: 'u-malika',
      reporterId: 'u-jahongir',
      storyPoints: 3,
      dueDate: daysFromNow(4),
      labels: ['frontend', 'ux'],
      subtasks: [],
      createdAgo: 36,
    },
    {
      id: 't-flow-12',
      projectId: 'p-flow',
      sprintId: null,
      key: 'FLOW-12',
      title: 'Markdown preview support in task descriptions',
      description: 'Render headings, bullet lists, checkboxes, and fenced code blocks cleanly inside task detail modal.',
      status: 'backlog',
      priority: 'low',
      position: 1,
      assigneeId: null,
      reporterId: 'u-malika',
      storyPoints: 3,
      dueDate: null,
      labels: ['ui', 'enhancement'],
      subtasks: [],
      createdAgo: 20,
    },

    // MOB Project (8 tasks)
    {
      id: 't-mob-1',
      projectId: 'p-mob',
      sprintId: 's-mob-1',
      key: 'MOB-1',
      title: 'Implement offline task cache & mutation queue',
      description: 'Queue task updates while offline and reconcile automatically once connectivity returns.',
      status: 'in_progress',
      priority: 'urgent',
      position: 0,
      assigneeId: 'u-sardor',
      reporterId: 'u-malika',
      storyPoints: 8,
      dueDate: daysFromNow(3),
      labels: ['mobile', 'offline'],
      subtasks: [
        { id: 'st-16', title: 'Local IndexedDB/SQLite schema', completed: true },
        { id: 'st-17', title: 'Exponential backoff retry worker', completed: false },
      ],
      createdAgo: 180,
    },
    {
      id: 't-mob-2',
      projectId: 'p-mob',
      sprintId: 's-mob-1',
      key: 'MOB-2',
      title: 'Biometric login screen (FaceID / Fingerprint)',
      description: 'Design and integrate native biometric prompt with secure PIN fallback.',
      status: 'done',
      priority: 'high',
      position: 0,
      assigneeId: 'u-malika',
      reporterId: 'u-jahongir',
      storyPoints: 5,
      dueDate: daysFromNow(-2),
      labels: ['design', 'security'],
      subtasks: [],
      createdAgo: 165,
    },
    {
      id: 't-mob-3',
      projectId: 'p-mob',
      sprintId: 's-mob-1',
      key: 'MOB-3',
      title: 'Push notification preferences sheet',
      description: 'Allow users to mute mentions, status transitions, or deadline reminders per project.',
      status: 'todo',
      priority: 'medium',
      position: 0,
      assigneeId: 'u-dilnoza',
      reporterId: 'u-malika',
      storyPoints: 3,
      dueDate: daysFromNow(5),
      labels: ['mobile', 'ux'],
      subtasks: [],
      createdAgo: 140,
    },
    {
      id: 't-mob-4',
      projectId: 'p-mob',
      sprintId: 's-mob-1',
      key: 'MOB-4',
      title: 'Quick voice-to-task capture prototype',
      description: 'Record a short voice memo and parse title, priority, and due date automatically.',
      status: 'backlog',
      priority: 'low',
      position: 0,
      assigneeId: 'u-jahongir',
      reporterId: 'u-malika',
      storyPoints: 8,
      dueDate: null,
      labels: ['ai', 'prototype'],
      subtasks: [],
      createdAgo: 110,
    },
    {
      id: 't-mob-5',
      projectId: 'p-mob',
      sprintId: 's-mob-1',
      key: 'MOB-5',
      title: 'Swipe gestures for quick status transition',
      description: 'Swipe right on a task card to mark Done or swipe left to move to In Progress.',
      status: 'review',
      priority: 'medium',
      position: 0,
      assigneeId: 'u-malika',
      reporterId: 'u-jahongir',
      storyPoints: 5,
      dueDate: daysFromNow(1),
      labels: ['ui', 'mobile'],
      subtasks: [],
      createdAgo: 80,
    },
    {
      id: 't-mob-6',
      projectId: 'p-mob',
      sprintId: 's-mob-1',
      key: 'MOB-6',
      title: 'Fix Android keyboard overlap on comment input',
      description: 'Ensure the sticky comment composer stays visible above the software keyboard on small screens.',
      status: 'todo',
      priority: 'high',
      position: 1,
      assigneeId: 'u-dilnoza',
      reporterId: 'u-sardor',
      storyPoints: 2,
      dueDate: daysFromNow(-1), // overdue
      labels: ['bug', 'android'],
      subtasks: [],
      createdAgo: 40,
    },
    {
      id: 't-mob-7',
      projectId: 'p-mob',
      sprintId: null,
      key: 'MOB-7',
      title: 'Home screen widget showing daily focus tasks',
      description: 'Provide compact iOS/Android widgets with top 3 urgent tasks assigned to the user.',
      status: 'backlog',
      priority: 'low',
      position: 1,
      assigneeId: null,
      reporterId: 'u-malika',
      storyPoints: 5,
      dueDate: null,
      labels: ['mobile', 'feature'],
      subtasks: [],
      createdAgo: 32,
    },
    {
      id: 't-mob-8',
      projectId: 'p-mob',
      sprintId: 's-mob-1',
      key: 'MOB-8',
      title: 'Reduce cold app startup below 900ms',
      description: 'Lazy load analytics module and optimize bundle splitting for low-end devices.',
      status: 'done',
      priority: 'high',
      position: 1,
      assigneeId: 'u-jahongir',
      reporterId: 'u-dilnoza',
      storyPoints: 5,
      dueDate: daysFromNow(-4),
      labels: ['performance'],
      subtasks: [],
      createdAgo: 150,
    },

    // API Project (6 tasks)
    {
      id: 't-api-1',
      projectId: 'p-api',
      sprintId: 's-api-1',
      key: 'API-1',
      title: 'Signed webhook dispatcher with retry backoff',
      description: 'Sign outbound webhook payloads using HMAC-SHA256 headers and retry failed deliveries up to 5 times.',
      status: 'todo',
      priority: 'urgent',
      position: 0,
      assigneeId: 'u-sardor',
      reporterId: 'u-jahongir',
      storyPoints: 8,
      dueDate: daysFromNow(7),
      labels: ['backend', 'webhooks'],
      subtasks: [],
      createdAgo: 100,
    },
    {
      id: 't-api-2',
      projectId: 'p-api',
      sprintId: 's-api-1',
      key: 'API-2',
      title: 'Sliding window API rate limiter middleware',
      description: 'Protect auth and mutation endpoints against abuse with configurable per-IP and per-user quotas.',
      status: 'in_progress',
      priority: 'high',
      position: 0,
      assigneeId: 'u-sardor',
      reporterId: 'u-dilnoza',
      storyPoints: 5,
      dueDate: daysFromNow(4),
      labels: ['security', 'backend'],
      subtasks: [],
      createdAgo: 85,
    },
    {
      id: 't-api-3',
      projectId: 'p-api',
      sprintId: 's-api-1',
      key: 'API-3',
      title: 'OpenAPI 3.1 spec & Swagger docs endpoint',
      description: 'Generate interactive documentation for every REST endpoint including auth examples and schemas.',
      status: 'todo',
      priority: 'medium',
      position: 1,
      assigneeId: 'u-jahongir',
      reporterId: 'u-sardor',
      storyPoints: 3,
      dueDate: daysFromNow(10),
      labels: ['docs', 'api'],
      subtasks: [],
      createdAgo: 62,
    },
    {
      id: 't-api-4',
      projectId: 'p-api',
      sprintId: null,
      key: 'API-4',
      title: 'Audit log retention & cold-storage archiver',
      description: 'Archive activity log records older than 180 days into compressed NDJSON snapshots.',
      status: 'backlog',
      priority: 'low',
      position: 0,
      assigneeId: 'u-dilnoza',
      reporterId: 'u-sardor',
      storyPoints: 5,
      dueDate: null,
      labels: ['devops', 'database'],
      subtasks: [],
      createdAgo: 44,
    },
    {
      id: 't-api-5',
      projectId: 'p-api',
      sprintId: 's-api-1',
      key: 'API-5',
      title: 'Health & readiness endpoints (/healthz, /readyz)',
      description: 'Expose SQLite connectivity check, uptime, and memory metrics for container orchestrators.',
      status: 'done',
      priority: 'high',
      position: 0,
      assigneeId: 'u-dilnoza',
      reporterId: 'u-sardor',
      storyPoints: 2,
      dueDate: daysFromNow(-3),
      labels: ['devops', 'backend'],
      subtasks: [],
      createdAgo: 120,
    },
    {
      id: 't-api-6',
      projectId: 'p-api',
      sprintId: 's-api-1',
      key: 'API-6',
      title: 'Usage-based billing metering prototype',
      description: 'Track API calls and active seats per workspace for monthly invoice generation.',
      status: 'review',
      priority: 'medium',
      position: 0,
      assigneeId: 'u-sardor',
      reporterId: 'u-jahongir',
      storyPoints: 8,
      dueDate: daysFromNow(5),
      labels: ['billing', 'backend'],
      subtasks: [],
      createdAgo: 28,
    },
  ];

  for (const t of tasks) {
    const createdAt = isoHoursAgo(t.createdAgo);
    insertTask.run(
      t.id,
      t.projectId,
      t.sprintId,
      t.key,
      t.title,
      t.description,
      t.status,
      t.priority,
      t.position,
      t.assigneeId,
      t.reporterId,
      t.storyPoints,
      t.dueDate,
      JSON.stringify(t.labels),
      JSON.stringify(t.subtasks),
      createdAt,
      isoHoursAgo(Math.max(1, Math.floor(t.createdAgo / 3))),
    );
  }

  const insertComment = db.prepare(`
    INSERT INTO comments (id, task_id, user_id, content, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const comments = [
    {
      id: 'c-1',
      taskId: 't-flow-4',
      userId: 'u-malika',
      content: 'Drop-zone ring glow looks awesome in dark mode! Make sure the card lifts slightly on drag.',
      hoursAgo: 18,
    },
    {
      id: 'c-2',
      taskId: 't-flow-4',
      userId: 'u-jahongir',
      content: 'Updated optimistic reordering and persisted position changes to SQLite via PATCH /api/tasks/:id/move.',
      hoursAgo: 12,
    },
    {
      id: 'c-3',
      taskId: 't-flow-5',
      userId: 'u-sardor',
      content: 'Tested Ctrl+K with 25+ tasks, filtering is instantaneous. Ready to merge!',
      hoursAgo: 8,
    },
    {
      id: 'c-4',
      taskId: 't-flow-9',
      userId: 'u-dilnoza',
      content: 'CI workflow passes typecheck and build locally; adding README status badge next.',
      hoursAgo: 5,
    },
    {
      id: 'c-5',
      taskId: 't-mob-1',
      userId: 'u-sardor',
      content: 'Conflict resolution favors latest server timestamp unless user explicitly forces local overwrite.',
      hoursAgo: 24,
    },
  ];

  for (const c of comments) {
    const ts = isoHoursAgo(c.hoursAgo);
    insertComment.run(c.id, c.taskId, c.userId, c.content, ts, ts);
  }

  const insertActivity = db.prepare(`
    INSERT INTO activity_logs (id, project_id, task_id, user_id, action, entity_type, entity_title, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const activities = [
    { projectId: 'p-flow', taskId: 't-flow-6', userId: 'u-jahongir', action: 'moved', type: 'task', title: 'FLOW-6', details: 'Moved to Done', hoursAgo: 2 },
    { projectId: 'p-flow', taskId: 't-flow-5', userId: 'u-malika', action: 'moved', type: 'task', title: 'FLOW-5', details: 'Moved to Review', hoursAgo: 4 },
    { projectId: 'p-flow', taskId: 't-flow-9', userId: 'u-dilnoza', action: 'commented', type: 'task', title: 'FLOW-9', details: 'Posted CI progress update', hoursAgo: 5 },
    { projectId: 'p-api', taskId: 't-api-6', userId: 'u-sardor', action: 'moved', type: 'task', title: 'API-6', details: 'Submitted billing metering for review', hoursAgo: 7 },
    { projectId: 'p-flow', taskId: 't-flow-4', userId: 'u-jahongir', action: 'commented', type: 'task', title: 'FLOW-4', details: 'Added Kanban drag persistence note', hoursAgo: 12 },
    { projectId: 'p-mob', taskId: 't-mob-2', userId: 'u-malika', action: 'moved', type: 'task', title: 'MOB-2', details: 'Completed biometric login design', hoursAgo: 19 },
    { projectId: 'p-api', taskId: 't-api-5', userId: 'u-dilnoza', action: 'moved', type: 'task', title: 'API-5', details: 'Health check endpoints verified', hoursAgo: 28 },
    { projectId: 'p-flow', taskId: 't-flow-1', userId: 'u-malika', action: 'created', type: 'sprint', title: 'Sprint 14 — Kanban & Analytics', details: 'Started active sprint', hoursAgo: 46 },
  ];

  for (const a of activities) {
    insertActivity.run(
      crypto.randomUUID(),
      a.projectId,
      a.taskId,
      a.userId,
      a.action,
      a.type,
      a.title,
      a.details,
      isoHoursAgo(a.hoursAgo),
    );
  }
}
