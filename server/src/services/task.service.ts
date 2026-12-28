import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { mapUserRow } from '../db/database.js';
import type { Subtask, Task, TaskPriority, TaskStatus, User } from '../types/index.js';

export function logActivity(
  db: DatabaseSync,
  input: {
    projectId: string | null;
    taskId?: string | null;
    userId: string;
    action: string;
    entityType: string;
    entityTitle: string;
    details?: string;
  },
): void {
  db.prepare(`
    INSERT INTO activity_logs (id, project_id, task_id, user_id, action, entity_type, entity_title, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    crypto.randomUUID(),
    input.projectId,
    input.taskId ?? null,
    input.userId,
    input.action,
    input.entityType,
    input.entityTitle,
    input.details ?? '',
    new Date().toISOString(),
  );
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  try {
    return JSON.parse(String(raw)) as T;
  } catch {
    return fallback;
  }
}

export function hydrateTasks(db: DatabaseSync, rows: Record<string, unknown>[]): Task[] {
  if (rows.length === 0) return [];

  const usersRows = db.prepare('SELECT * FROM users').all();
  const userMap = new Map<string, User>();
  for (const u of usersRows) {
    const mapped = mapUserRow(u);
    userMap.set(mapped.id, mapped);
  }

  const projectRows = db.prepare('SELECT id, key FROM projects').all();
  const projectKeyMap = new Map<string, string>();
  for (const p of projectRows) {
    projectKeyMap.set(String(p.id), String(p.key));
  }

  const commentCounts = db
    .prepare('SELECT task_id, COUNT(*) as count FROM comments GROUP BY task_id')
    .all();
  const commentMap = new Map<string, number>();
  for (const c of commentCounts) {
    commentMap.set(String(c.task_id), Number(c.count));
  }

  return rows.map((row) => {
    const id = String(row.id);
    const projectId = String(row.project_id);
    const assigneeId = row.assignee_id ? String(row.assignee_id) : null;
    const reporterId = String(row.reporter_id);
    return {
      id,
      projectId,
      projectKey: projectKeyMap.get(projectId) ?? '',
      sprintId: row.sprint_id ? String(row.sprint_id) : null,
      key: String(row.key),
      title: String(row.title),
      description: String(row.description),
      status: String(row.status) as TaskStatus,
      priority: String(row.priority) as TaskPriority,
      position: Number(row.position),
      assigneeId,
      reporterId,
      storyPoints: Number(row.story_points),
      dueDate: row.due_date ? String(row.due_date) : null,
      labels: safeJsonParse<string[]>(row.labels_json, []),
      subtasks: safeJsonParse<Subtask[]>(row.subtasks_json, []),
      commentCount: commentMap.get(id) ?? 0,
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
      assignee: assigneeId ? (userMap.get(assigneeId) ?? null) : null,
      reporter: userMap.get(reporterId) ?? null,
    };
  });
}

export function reorderColumn(
  db: DatabaseSync,
  projectId: string,
  status: TaskStatus,
  movedTaskId: string,
  targetPosition: number,
): void {
  const rows = db
    .prepare(
      'SELECT id FROM tasks WHERE project_id = ? AND status = ? AND id != ? ORDER BY position ASC, updated_at DESC',
    )
    .all(projectId, status, movedTaskId);

  const ids = rows.map((r) => String(r.id));
  const clamped = Math.max(0, Math.min(targetPosition, ids.length));
  ids.splice(clamped, 0, movedTaskId);

  const update = db.prepare('UPDATE tasks SET position = ? WHERE id = ?');
  ids.forEach((id, idx) => {
    update.run(idx, id);
  });
}
