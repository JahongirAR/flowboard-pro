import { Router } from 'express';
import { getDb, mapUserRow } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { getAnalyticsOverview } from '../services/analytics.service.js';
import { hydrateTasks } from '../services/task.service.js';

export const analyticsRouter = Router();
analyticsRouter.use(requireAuth);

analyticsRouter.get('/overview', (req, res, next) => {
  try {
    const db = getDb();
    const projectId = typeof req.query.projectId === 'string' ? req.query.projectId : undefined;
    const data = getAnalyticsOverview(db, projectId);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

analyticsRouter.get('/export', (_req, res, next) => {
  try {
    const db = getDb();
    const projects = db.prepare('SELECT * FROM projects').all();
    const sprints = db.prepare('SELECT * FROM sprints').all();
    const taskRows = db.prepare('SELECT * FROM tasks').all();
    const users = db.prepare('SELECT * FROM users').all().map(mapUserRow);
    const payload = {
      exportedAt: new Date().toISOString(),
      workspace: 'FlowBoard Pro',
      users,
      projects,
      sprints,
      tasks: hydrateTasks(db, taskRows),
    };
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="flowboard-export.json"');
    res.send(JSON.stringify(payload, null, 2));
  } catch (err) {
    next(err);
  }
});
