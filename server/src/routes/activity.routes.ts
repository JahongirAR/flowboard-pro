import { Router } from 'express';
import { getDb, mapUserRow } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

export const activityRouter = Router();
activityRouter.use(requireAuth);

activityRouter.get('/', (req, res, next) => {
  try {
    const db = getDb();
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)));
    const projectId = typeof req.query.projectId === 'string' ? req.query.projectId : undefined;
    const rows = projectId
      ? db
          .prepare('SELECT * FROM activity_logs WHERE project_id = ? ORDER BY created_at DESC LIMIT ?')
          .all(projectId, limit)
      : db.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT ?').all(limit);

    const userRows = db.prepare('SELECT * FROM users').all();
    const userMap = new Map(userRows.map((u) => [String(u.id), mapUserRow(u)]));

    const activities = rows.map((r) => ({
      id: String(r.id),
      projectId: r.project_id ? String(r.project_id) : null,
      taskId: r.task_id ? String(r.task_id) : null,
      userId: String(r.user_id),
      action: String(r.action),
      entityType: String(r.entity_type),
      entityTitle: String(r.entity_title),
      details: String(r.details),
      createdAt: String(r.created_at),
      user: userMap.get(String(r.user_id)),
    }));
    res.json({ activities });
  } catch (err) {
    next(err);
  }
});
