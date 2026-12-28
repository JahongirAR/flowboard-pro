import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { logActivity } from '../services/task.service.js';

export const sprintsRouter = Router();
sprintsRouter.use(requireAuth);

const createSprintSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().min(2).max(120),
  goal: z.string().max(400).optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
});

const updateSprintSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  goal: z.string().max(400).optional(),
  status: z.enum(['planned', 'active', 'completed']).optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
});

function mapSprint(row: Record<string, unknown>, db: ReturnType<typeof getDb>) {
  const id = String(row.id);
  const stats = db
    .prepare(`
      SELECT
        COUNT(*) as taskCount,
        SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) as completedCount,
        COALESCE(SUM(story_points), 0) as storyPoints,
        COALESCE(SUM(CASE WHEN status = 'done' THEN story_points ELSE 0 END), 0) as completedPoints
      FROM tasks WHERE sprint_id = ?
    `)
    .get(id) as Record<string, unknown>;

  return {
    id,
    projectId: String(row.project_id),
    name: String(row.name),
    goal: String(row.goal),
    status: String(row.status),
    startDate: row.start_date ? String(row.start_date) : null,
    endDate: row.end_date ? String(row.end_date) : null,
    createdAt: String(row.created_at),
    taskCount: Number(stats.taskCount ?? 0),
    completedCount: Number(stats.completedCount ?? 0),
    storyPoints: Number(stats.storyPoints ?? 0),
    completedPoints: Number(stats.completedPoints ?? 0),
  };
}

sprintsRouter.get('/', (req, res, next) => {
  try {
    const db = getDb();
    const { projectId } = req.query;
    const rows =
      projectId && typeof projectId === 'string'
        ? db.prepare('SELECT * FROM sprints WHERE project_id = ? ORDER BY created_at DESC').all(projectId)
        : db.prepare('SELECT * FROM sprints ORDER BY created_at DESC').all();
    res.json({ sprints: rows.map((r) => mapSprint(r, db)) });
  } catch (err) {
    next(err);
  }
});

sprintsRouter.post('/', (req, res, next) => {
  try {
    const data = createSprintSchema.parse(req.body);
    const db = getDb();
    const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(data.projectId);
    if (!project) throw new HttpError(404, 'Project not found');

    const id = `s-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO sprints (id, project_id, name, goal, status, start_date, end_date, created_at)
      VALUES (?, ?, ?, ?, 'planned', ?, ?, ?)
    `).run(id, data.projectId, data.name.trim(), data.goal?.trim() ?? '', data.startDate ?? null, data.endDate ?? null, now);

    logActivity(db, {
      projectId: data.projectId,
      userId: req.user!.userId,
      action: 'created',
      entityType: 'sprint',
      entityTitle: data.name.trim(),
      details: 'Planned new sprint',
    });

    const created = db.prepare('SELECT * FROM sprints WHERE id = ?').get(id)!;
    res.status(201).json({ sprint: mapSprint(created, db) });
  } catch (err) {
    next(err);
  }
});

sprintsRouter.patch('/:id', (req, res, next) => {
  try {
    const data = updateSprintSchema.parse(req.body);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM sprints WHERE id = ?').get(req.params.id);
    if (!existing) throw new HttpError(404, 'Sprint not found');

    const nextStatus = data.status ?? String(existing.status);
    if (nextStatus === 'active') {
      // Only keep one active sprint per project at a time
      db.prepare("UPDATE sprints SET status = 'planned' WHERE project_id = ? AND status = 'active' AND id != ?").run(
        String(existing.project_id),
        req.params.id,
      );
    }

    db.prepare(`
      UPDATE sprints SET name = ?, goal = ?, status = ?, start_date = ?, end_date = ? WHERE id = ?
    `).run(
      data.name?.trim() ?? String(existing.name),
      data.goal !== undefined ? data.goal.trim() : String(existing.goal),
      nextStatus,
      data.startDate !== undefined ? data.startDate : existing.start_date,
      data.endDate !== undefined ? data.endDate : existing.end_date,
      req.params.id,
    );

    if (data.status && data.status !== String(existing.status)) {
      logActivity(db, {
        projectId: String(existing.project_id),
        userId: req.user!.userId,
        action: 'updated',
        entityType: 'sprint',
        entityTitle: String(existing.name),
        details: `Marked sprint as ${data.status}`,
      });
    }

    const updated = db.prepare('SELECT * FROM sprints WHERE id = ?').get(req.params.id)!;
    res.json({ sprint: mapSprint(updated, db) });
  } catch (err) {
    next(err);
  }
});

sprintsRouter.delete('/:id', (req, res, next) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM sprints WHERE id = ?').get(req.params.id);
    if (!existing) throw new HttpError(404, 'Sprint not found');
    db.prepare('DELETE FROM sprints WHERE id = ?').run(req.params.id);
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});
