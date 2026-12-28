import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { hydrateTasks, logActivity, reorderColumn } from '../services/task.service.js';
import type { TaskStatus } from '../types/index.js';

export const tasksRouter = Router();
tasksRouter.use(requireAuth);

const statusEnum = z.enum(['backlog', 'todo', 'in_progress', 'review', 'done']);
const priorityEnum = z.enum(['low', 'medium', 'high', 'urgent']);
const subtaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200),
  completed: z.boolean(),
});

const createTaskSchema = z.object({
  projectId: z.string().min(1),
  sprintId: z.string().nullable().optional(),
  title: z.string().min(2).max(200),
  description: z.string().max(4000).optional(),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  assigneeId: z.string().nullable().optional(),
  storyPoints: z.number().int().min(0).max(100).optional(),
  dueDate: z.string().nullable().optional(),
  labels: z.array(z.string().min(1).max(24)).max(8).optional(),
  subtasks: z.array(subtaskSchema).max(30).optional(),
});

const updateTaskSchema = z.object({
  sprintId: z.string().nullable().optional(),
  title: z.string().min(2).max(200).optional(),
  description: z.string().max(4000).optional(),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  assigneeId: z.string().nullable().optional(),
  storyPoints: z.number().int().min(0).max(100).optional(),
  dueDate: z.string().nullable().optional(),
  labels: z.array(z.string().min(1).max(24)).max(8).optional(),
  subtasks: z.array(subtaskSchema).max(30).optional(),
});

const moveTaskSchema = z.object({
  status: statusEnum,
  position: z.number().int().min(0),
});

const STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'In Review',
  done: 'Done',
};

tasksRouter.get('/', (req, res, next) => {
  try {
    const db = getDb();
    const { projectId, sprintId, status, priority, assigneeId, q } = req.query;
    const conditions: string[] = [];
    const params: Array<string | number | null> = [];

    if (projectId && typeof projectId === 'string') {
      conditions.push('project_id = ?');
      params.push(projectId);
    }
    if (sprintId && typeof sprintId === 'string') {
      if (sprintId === 'none') {
        conditions.push('sprint_id IS NULL');
      } else {
        conditions.push('sprint_id = ?');
        params.push(sprintId);
      }
    }
    if (status && typeof status === 'string') {
      conditions.push('status = ?');
      params.push(status);
    }
    if (priority && typeof priority === 'string') {
      conditions.push('priority = ?');
      params.push(priority);
    }
    if (assigneeId && typeof assigneeId === 'string') {
      if (assigneeId === 'unassigned') {
        conditions.push('assignee_id IS NULL');
      } else {
        conditions.push('assignee_id = ?');
        params.push(assigneeId);
      }
    }
    if (q && typeof q === 'string' && q.trim()) {
      const pattern = `%${q.trim().toLowerCase()}%`;
      conditions.push('(LOWER(title) LIKE ? OR LOWER(key) LIKE ? OR LOWER(description) LIKE ?)');
      params.push(pattern, pattern, pattern);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(`SELECT * FROM tasks ${whereClause} ORDER BY position ASC, updated_at DESC`)
      .all(...params);

    res.json({ tasks: hydrateTasks(db, rows) });
  } catch (err) {
    next(err);
  }
});

tasksRouter.get('/:id', (req, res, next) => {
  try {
    const db = getDb();
    const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
    if (!row) throw new HttpError(404, 'Task not found');
    const [task] = hydrateTasks(db, [row]);
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

tasksRouter.post('/', (req, res, next) => {
  try {
    const data = createTaskSchema.parse(req.body);
    const db = getDb();
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(data.projectId);
    if (!project) throw new HttpError(404, 'Project not found');

    const nextSeq = Number(project.task_seq) + 1;
    const key = `${String(project.key)}-${nextSeq}`;
    const status = data.status ?? 'todo';
    const maxPosRow = db
      .prepare('SELECT COALESCE(MAX(position), -1) as maxPos FROM tasks WHERE project_id = ? AND status = ?')
      .get(data.projectId, status) as { maxPos: number };

    const id = `t-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();

    db.prepare('UPDATE projects SET task_seq = ?, updated_at = ? WHERE id = ?').run(nextSeq, now, data.projectId);
    db.prepare(`
      INSERT INTO tasks (
        id, project_id, sprint_id, key, title, description, status, priority,
        position, assignee_id, reporter_id, story_points, due_date, labels_json, subtasks_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      data.projectId,
      data.sprintId ?? null,
      key,
      data.title.trim(),
      data.description?.trim() ?? '',
      status,
      data.priority ?? 'medium',
      Number(maxPosRow.maxPos) + 1,
      data.assigneeId ?? null,
      req.user!.userId,
      data.storyPoints ?? 2,
      data.dueDate || null,
      JSON.stringify(data.labels ?? []),
      JSON.stringify(data.subtasks ?? []),
      now,
      now,
    );

    logActivity(db, {
      projectId: data.projectId,
      taskId: id,
      userId: req.user!.userId,
      action: 'created',
      entityType: 'task',
      entityTitle: key,
      details: `Created "${data.title.trim()}" in ${STATUS_LABELS[status]}`,
    });

    const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id)!;
    const [task] = hydrateTasks(db, [row]);
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

tasksRouter.patch('/:id', (req, res, next) => {
  try {
    const data = updateTaskSchema.parse(req.body);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
    if (!existing) throw new HttpError(404, 'Task not found');

    const now = new Date().toISOString();
    const nextStatus = data.status ?? (String(existing.status) as TaskStatus);
    const prevStatus = String(existing.status) as TaskStatus;

    db.prepare(`
      UPDATE tasks SET
        sprint_id = ?,
        title = ?,
        description = ?,
        status = ?,
        priority = ?,
        assignee_id = ?,
        story_points = ?,
        due_date = ?,
        labels_json = ?,
        subtasks_json = ?,
        updated_at = ?
      WHERE id = ?
    `).run(
      data.sprintId !== undefined ? data.sprintId : existing.sprint_id,
      data.title?.trim() ?? String(existing.title),
      data.description !== undefined ? data.description : String(existing.description),
      nextStatus,
      data.priority ?? String(existing.priority),
      data.assigneeId !== undefined ? data.assigneeId : existing.assignee_id,
      data.storyPoints ?? Number(existing.story_points),
      data.dueDate !== undefined ? data.dueDate : existing.due_date,
      data.labels !== undefined ? JSON.stringify(data.labels) : String(existing.labels_json),
      data.subtasks !== undefined ? JSON.stringify(data.subtasks) : String(existing.subtasks_json),
      now,
      req.params.id,
    );

    if (prevStatus !== nextStatus) {
      reorderColumn(db, String(existing.project_id), nextStatus, req.params.id, 0);
      logActivity(db, {
        projectId: String(existing.project_id),
        taskId: req.params.id,
        userId: req.user!.userId,
        action: 'moved',
        entityType: 'task',
        entityTitle: String(existing.key),
        details: `Moved from ${STATUS_LABELS[prevStatus]} to ${STATUS_LABELS[nextStatus]}`,
      });
    } else if (data.title || data.priority || data.assigneeId !== undefined) {
      logActivity(db, {
        projectId: String(existing.project_id),
        taskId: req.params.id,
        userId: req.user!.userId,
        action: 'updated',
        entityType: 'task',
        entityTitle: String(existing.key),
        details: 'Updated task details',
      });
    }

    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id)!;
    const [task] = hydrateTasks(db, [updated]);
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

tasksRouter.patch('/:id/move', (req, res, next) => {
  try {
    const data = moveTaskSchema.parse(req.body);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
    if (!existing) throw new HttpError(404, 'Task not found');

    const prevStatus = String(existing.status) as TaskStatus;
    const projectId = String(existing.project_id);
    const now = new Date().toISOString();

    db.prepare('UPDATE tasks SET status = ?, updated_at = ? WHERE id = ?').run(
      data.status,
      now,
      req.params.id,
    );
    reorderColumn(db, projectId, data.status, req.params.id, data.position);

    if (prevStatus !== data.status) {
      logActivity(db, {
        projectId,
        taskId: req.params.id,
        userId: req.user!.userId,
        action: 'moved',
        entityType: 'task',
        entityTitle: String(existing.key),
        details: `Moved to ${STATUS_LABELS[data.status]}`,
      });
    }

    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id)!;
    const [task] = hydrateTasks(db, [updated]);
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

tasksRouter.delete('/:id', (req, res, next) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
    if (!existing) throw new HttpError(404, 'Task not found');

    db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
    logActivity(db, {
      projectId: String(existing.project_id),
      userId: req.user!.userId,
      action: 'deleted',
      entityType: 'task',
      entityTitle: String(existing.key),
      details: `Deleted "${String(existing.title)}"`,
    });

    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});
