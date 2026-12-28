import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb, mapUserRow } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { logActivity } from '../services/task.service.js';

export const projectsRouter = Router();
projectsRouter.use(requireAuth);

const createProjectSchema = z.object({
  key: z.string().min(2).max(8).regex(/^[A-Za-z0-9]+$/, 'Key must be alphanumeric'),
  name: z.string().min(2).max(80),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

const updateProjectSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

function mapProject(row: Record<string, unknown>, db: ReturnType<typeof getDb>) {
  const id = String(row.id);
  const today = new Date().toISOString().slice(0, 10);
  const taskStats = db
    .prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status IN ('in_progress', 'review') THEN 1 ELSE 0 END) as inProgress,
        SUM(CASE WHEN due_date IS NOT NULL AND due_date < ? AND status != 'done' THEN 1 ELSE 0 END) as overdue
      FROM tasks WHERE project_id = ?
    `)
    .get(today, id) as Record<string, unknown>;

  const memberCountRow = db
    .prepare('SELECT COUNT(*) as count FROM project_members WHERE project_id = ?')
    .get(id) as Record<string, unknown>;

  return {
    id,
    key: String(row.key),
    name: String(row.name),
    description: String(row.description),
    color: String(row.color),
    ownerId: String(row.owner_id),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    stats: {
      totalTasks: Number(taskStats.total ?? 0),
      completedTasks: Number(taskStats.completed ?? 0),
      inProgressTasks: Number(taskStats.inProgress ?? 0),
      overdueTasks: Number(taskStats.overdue ?? 0),
      memberCount: Number(memberCountRow.count ?? 0),
    },
  };
}

projectsRouter.get('/', (_req, res, next) => {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM projects ORDER BY created_at ASC').all();
    res.json({ projects: rows.map((r) => mapProject(r, db)) });
  } catch (err) {
    next(err);
  }
});

projectsRouter.get('/:id', (req, res, next) => {
  try {
    const db = getDb();
    const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
    if (!row) throw new HttpError(404, 'Project not found');
    const members = db
      .prepare(`
        SELECT u.* FROM users u
        INNER JOIN project_members pm ON pm.user_id = u.id
        WHERE pm.project_id = ?
      `)
      .all(req.params.id)
      .map(mapUserRow);
    res.json({ project: mapProject(row, db), members });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/', (req, res, next) => {
  try {
    const data = createProjectSchema.parse(req.body);
    const db = getDb();
    const key = data.key.toUpperCase();
    const exists = db.prepare('SELECT id FROM projects WHERE key = ?').get(key);
    if (exists) throw new HttpError(409, `Project key "${key}" is already in use`);

    const id = `p-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO projects (id, key, name, description, color, owner_id, task_seq, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(id, key, data.name.trim(), data.description?.trim() ?? '', data.color ?? '#6366f1', req.user!.userId, now, now);

    // Add all workspace users to the new project for team collaboration
    const users = db.prepare('SELECT id FROM users').all();
    const addMember = db.prepare('INSERT INTO project_members (project_id, user_id, joined_at) VALUES (?, ?, ?)');
    for (const u of users) {
      addMember.run(id, String(u.id), now);
    }

    logActivity(db, {
      projectId: id,
      userId: req.user!.userId,
      action: 'created',
      entityType: 'project',
      entityTitle: data.name.trim(),
      details: `Created project ${key}`,
    });

    const created = db.prepare('SELECT * FROM projects WHERE id = ?').get(id)!;
    res.status(201).json({ project: mapProject(created, db) });
  } catch (err) {
    next(err);
  }
});

projectsRouter.patch('/:id', (req, res, next) => {
  try {
    const data = updateProjectSchema.parse(req.body);
    const db = getDb();
    const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
    if (!row) throw new HttpError(404, 'Project not found');

    const now = new Date().toISOString();
    db.prepare(`
      UPDATE projects SET name = ?, description = ?, color = ?, updated_at = ? WHERE id = ?
    `).run(
      data.name?.trim() ?? String(row.name),
      data.description?.trim() ?? String(row.description),
      data.color ?? String(row.color),
      now,
      req.params.id,
    );

    const updated = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id)!;
    res.json({ project: mapProject(updated, db) });
  } catch (err) {
    next(err);
  }
});

projectsRouter.delete('/:id', (req, res, next) => {
  try {
    const db = getDb();
    const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
    if (!row) throw new HttpError(404, 'Project not found');
    db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});
