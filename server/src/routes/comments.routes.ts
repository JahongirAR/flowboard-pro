import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb, mapUserRow } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { logActivity } from '../services/task.service.js';

export const commentsRouter = Router();
commentsRouter.use(requireAuth);

const createCommentSchema = z.object({
  taskId: z.string().min(1),
  content: z.string().min(1).max(2000),
});

commentsRouter.get('/task/:taskId', (req, res, next) => {
  try {
    const db = getDb();
    const rows = db
      .prepare('SELECT * FROM comments WHERE task_id = ? ORDER BY created_at ASC')
      .all(req.params.taskId);
    const userRows = db.prepare('SELECT * FROM users').all();
    const userMap = new Map(userRows.map((u) => [String(u.id), mapUserRow(u)]));

    const comments = rows.map((r) => ({
      id: String(r.id),
      taskId: String(r.task_id),
      userId: String(r.user_id),
      content: String(r.content),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
      user: userMap.get(String(r.user_id)),
    }));
    res.json({ comments });
  } catch (err) {
    next(err);
  }
});

commentsRouter.post('/', (req, res, next) => {
  try {
    const data = createCommentSchema.parse(req.body);
    const db = getDb();
    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(data.taskId);
    if (!task) throw new HttpError(404, 'Task not found');

    const id = `c-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO comments (id, task_id, user_id, content, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, data.taskId, req.user!.userId, data.content.trim(), now, now);

    logActivity(db, {
      projectId: String(task.project_id),
      taskId: data.taskId,
      userId: req.user!.userId,
      action: 'commented',
      entityType: 'task',
      entityTitle: String(task.key),
      details: data.content.trim().slice(0, 80),
    });

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.userId)!;
    res.status(201).json({
      comment: {
        id,
        taskId: data.taskId,
        userId: req.user!.userId,
        content: data.content.trim(),
        createdAt: now,
        updatedAt: now,
        user: mapUserRow(userRow),
      },
    });
  } catch (err) {
    next(err);
  }
});

commentsRouter.delete('/:id', (req, res, next) => {
  try {
    const db = getDb();
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
    if (!comment) throw new HttpError(404, 'Comment not found');
    if (String(comment.user_id) !== req.user!.userId && req.user!.role !== 'admin') {
      throw new HttpError(403, 'You can only delete your own comments');
    }
    db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.id);
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});
