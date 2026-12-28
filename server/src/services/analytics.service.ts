import type { DatabaseSync } from 'node:sqlite';
import { mapUserRow } from '../db/database.js';

export function getAnalyticsOverview(db: DatabaseSync, projectId?: string) {
  const where = projectId ? 'WHERE project_id = ?' : '';
  const params: Array<string> = projectId ? [projectId] : [];
  const today = new Date().toISOString().slice(0, 10);

  const tasks = db.prepare(`SELECT * FROM tasks ${where}`).all(...params);
  const projects = db.prepare('SELECT id, key, name, color FROM projects').all();
  const sprints = db.prepare(`SELECT * FROM sprints ${where} ORDER BY start_date ASC`).all(...params);
  const users = db.prepare('SELECT * FROM users').all().map(mapUserRow);

  const statusCounts: Record<string, number> = {
    backlog: 0,
    todo: 0,
    in_progress: 0,
    review: 0,
    done: 0,
  };
  const priorityCounts: Record<string, number> = {
    low: 0,
    medium: 0,
    high: 0,
    urgent: 0,
  };

  let totalPoints = 0;
  let completedPoints = 0;
  let overdueCount = 0;

  const workloadMap = new Map<string, { assigned: number; completed: number; inProgress: number; points: number }>();
  for (const u of users) {
    workloadMap.set(u.id, { assigned: 0, completed: 0, inProgress: 0, points: 0 });
  }

  for (const t of tasks) {
    const status = String(t.status);
    const priority = String(t.priority);
    const pts = Number(t.story_points) || 0;
    const due = t.due_date ? String(t.due_date) : null;
    const assigneeId = t.assignee_id ? String(t.assignee_id) : null;

    statusCounts[status] = (statusCounts[status] ?? 0) + 1;
    priorityCounts[priority] = (priorityCounts[priority] ?? 0) + 1;
    totalPoints += pts;
    if (status === 'done') completedPoints += pts;
    if (due && due < today && status !== 'done') overdueCount += 1;

    if (assigneeId && workloadMap.has(assigneeId)) {
      const entry = workloadMap.get(assigneeId)!;
      entry.assigned += 1;
      entry.points += pts;
      if (status === 'done') entry.completed += 1;
      if (status === 'in_progress' || status === 'review') entry.inProgress += 1;
    }
  }

  const totalTasks = tasks.length;
  const completedTasks = statusCounts.done ?? 0;
  const inProgressTasks = (statusCounts.in_progress ?? 0) + (statusCounts.review ?? 0);
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const sprintVelocity = sprints.map((s) => {
    const sTasks = tasks.filter((t) => String(t.sprint_id ?? '') === String(s.id));
    const planned = sTasks.reduce((acc, t) => acc + (Number(t.story_points) || 0), 0);
    const completed = sTasks
      .filter((t) => String(t.status) === 'done')
      .reduce((acc, t) => acc + (Number(t.story_points) || 0), 0);
    return {
      id: String(s.id),
      name: String(s.name).split('—')[0].trim(),
      fullName: String(s.name),
      status: String(s.status),
      planned,
      completed,
      taskCount: sTasks.length,
    };
  });

  const byProject = projects.map((p) => {
    const pTasks = tasks.filter((t) => String(t.project_id) === String(p.id));
    const pDone = pTasks.filter((t) => String(t.status) === 'done').length;
    return {
      id: String(p.id),
      key: String(p.key),
      name: String(p.name),
      color: String(p.color),
      total: pTasks.length,
      completed: pDone,
      rate: pTasks.length > 0 ? Math.round((pDone / pTasks.length) * 100) : 0,
    };
  });

  const workload = users.map((u) => {
    const stats = workloadMap.get(u.id)!;
    return {
      user: u,
      ...stats,
    };
  });

  const upcomingDeadlines = tasks
    .filter((t) => t.due_date && String(t.status) !== 'done')
    .sort((a, b) => String(a.due_date).localeCompare(String(b.due_date)))
    .slice(0, 6)
    .map((t) => ({
      id: String(t.id),
      projectId: String(t.project_id),
      key: String(t.key),
      title: String(t.title),
      priority: String(t.priority),
      status: String(t.status),
      dueDate: String(t.due_date),
      isOverdue: String(t.due_date) < today,
    }));

  return {
    kpis: {
      totalTasks,
      completedTasks,
      inProgressTasks,
      overdueTasks: overdueCount,
      totalPoints,
      completedPoints,
      completionRate,
      projectCount: projects.length,
      activeSprintCount: sprints.filter((s) => String(s.status) === 'active').length,
    },
    statusDistribution: [
      { key: 'backlog', name: 'Backlog', value: statusCounts.backlog, color: '#64748b' },
      { key: 'todo', name: 'To Do', value: statusCounts.todo, color: '#3b82f6' },
      { key: 'in_progress', name: 'In Progress', value: statusCounts.in_progress, color: '#6366f1' },
      { key: 'review', name: 'In Review', value: statusCounts.review, color: '#f59e0b' },
      { key: 'done', name: 'Done', value: statusCounts.done, color: '#10b981' },
    ],
    priorityBreakdown: [
      { key: 'low', name: 'Low', count: priorityCounts.low, color: '#64748b' },
      { key: 'medium', name: 'Medium', count: priorityCounts.medium, color: '#3b82f6' },
      { key: 'high', name: 'High', count: priorityCounts.high, color: '#f97316' },
      { key: 'urgent', name: 'Urgent', count: priorityCounts.urgent, color: '#ef4444' },
    ],
    sprintVelocity,
    workload,
    byProject,
    upcomingDeadlines,
  };
}
