import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../app.js';
import { closeDb, resetDbForTesting } from '../db/database.js';
import { seedDatabase } from '../db/seed.js';

let server: Server;
let baseUrl: string;
let token: string;

before(async () => {
  const db = resetDbForTesting(':memory:');
  seedDatabase(db);
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  closeDb();
});

async function api(path: string, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, { ...options, headers });
  const body = (await res.json()) as Record<string, unknown>;
  return { status: res.status, body };
}

describe('FlowBoard Pro API', () => {
  it('returns healthy status from /api/health', async () => {
    const { status, body } = await api('/api/health');
    assert.equal(status, 200);
    assert.equal(body.status, 'ok');
  });

  it('blocks unauthenticated access to protected routes', async () => {
    const { status } = await api('/api/projects');
    assert.equal(status, 401);
  });

  it('logs in with seeded demo credentials', async () => {
    const { status, body } = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'demo@flowboard.dev', password: 'Demo1234!' }),
    });
    assert.equal(status, 200);
    assert.equal(typeof body.token, 'string');
    token = body.token as string;
  });

  it('registers a new user and rejects duplicate email', async () => {
    const first = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test User',
        email: 'newuser@flowboard.dev',
        password: 'Password123!',
      }),
    });
    assert.equal(first.status, 201);

    const dup = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test User 2',
        email: 'newuser@flowboard.dev',
        password: 'Password123!',
      }),
    });
    assert.equal(dup.status, 409);
  });

  it('lists seeded projects and creates a new project', async () => {
    const list = await api('/api/projects');
    assert.equal(list.status, 200);
    const projects = list.body.projects as Array<{ key: string }>;
    assert.ok(projects.length >= 3);

    const created = await api('/api/projects', {
      method: 'POST',
      body: JSON.stringify({
        key: 'CRM',
        name: 'CRM Suite',
        description: 'Customer pipeline workspace',
        color: '#8b5cf6',
      }),
    });
    assert.equal(created.status, 201);
    const proj = created.body.project as { key: string };
    assert.equal(proj.key, 'CRM');
  });

  it('performs task CRUD, Kanban move, and comments', async () => {
    const created = await api('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({
        projectId: 'p-flow',
        title: 'Write integration tests',
        priority: 'high',
        status: 'todo',
        storyPoints: 5,
        labels: ['qa', 'backend'],
      }),
    });
    assert.equal(created.status, 201);
    const task = created.body.task as { id: string; key: string; status: string };
    assert.equal(task.status, 'todo');
    assert.match(task.key, /^FLOW-\d+$/);

    const moved = await api(`/api/tasks/${task.id}/move`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'in_progress', position: 0 }),
    });
    assert.equal(moved.status, 200);
    assert.equal((moved.body.task as { status: string }).status, 'in_progress');

    const commentRes = await api('/api/comments', {
      method: 'POST',
      body: JSON.stringify({ taskId: task.id, content: 'Covering happy and error paths.' }),
    });
    assert.equal(commentRes.status, 201);

    const comments = await api(`/api/comments/task/${task.id}`);
    assert.equal((comments.body.comments as unknown[]).length, 1);

    const deleted = await api(`/api/tasks/${task.id}`, { method: 'DELETE' });
    assert.equal(deleted.status, 200);
  });

  it('returns analytics overview with KPIs and velocity', async () => {
    const { status, body } = await api('/api/analytics/overview');
    assert.equal(status, 200);
    const kpis = body.kpis as { totalTasks: number; projectCount: number };
    assert.ok(kpis.totalTasks >= 20);
    assert.ok(kpis.projectCount >= 3);
  });
});
