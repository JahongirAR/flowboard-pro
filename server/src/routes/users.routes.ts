import { Router } from 'express';
import { getDb, mapUserRow } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

export const usersRouter = Router();
usersRouter.use(requireAuth);

usersRouter.get('/', (_req, res, next) => {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM users ORDER BY created_at ASC').all();
    const taskRows = db.prepare('SELECT assignee_id, status, story_points FROM tasks').all();

    const statsMap = new Map<string, { assigned: number; completed: number; active: number; points: number }>();
    for (const r of rows) {
      statsMap.set(String(r.id), { assigned: 0, completed: 0, active: 0, points: 0 });
    }

    for (const t of taskRows) {
      const aid = t.assignee_id ? String(t.assignee_id) : null;
      if (aid && statsMap.has(aid)) {
        const entry = statsMap.get(aid)!;
        entry.assigned += 1;
        entry.points += Number(t.story_points) || 0;
        if (String(t.status) === 'done') entry.completed += 1;
        if (String(t.status) === 'in_progress' || String(t.status) === 'review') entry.active += 1;
      }
    }

    const users = rows.map((r) => {
      const user = mapUserRow(r);
      return {
        ...user,
        workload: statsMap.get(user.id) ?? { assigned: 0, completed: 0, active: 0, points: 0 },
      };
    });

    res.json({ users });
  } catch (err) {
    next(err);
  }
});
