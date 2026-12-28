import type { SprintStatus, TaskPriority, TaskStatus } from '../types';

export const COLUMNS: Array<{
  id: TaskStatus;
  label: string;
  color: string;
  wipLimit?: number;
}> = [
  { id: 'backlog', label: 'Backlog', color: '#64748b' },
  { id: 'todo', label: 'To Do', color: '#3b82f6' },
  { id: 'in_progress', label: 'In Progress', color: '#6366f1', wipLimit: 5 },
  { id: 'review', label: 'In Review', color: '#f59e0b', wipLimit: 4 },
  { id: 'done', label: 'Done', color: '#10b981' },
];

export const STATUS_META: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  backlog: { label: 'Backlog', color: 'text-slate-500 dark:text-slate-400', bg: 'bg-slate-500/15' },
  todo: { label: 'To Do', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/15' },
  in_progress: { label: 'In Progress', color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-500/15' },
  review: { label: 'In Review', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/15' },
  done: { label: 'Done', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/15' },
};

export const PRIORITY_META: Record<TaskPriority, { label: string; color: string; bg: string; dot: string }> = {
  low: { label: 'Low', color: 'text-slate-500 dark:text-slate-400', bg: 'bg-slate-500/15', dot: '#64748b' },
  medium: { label: 'Medium', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/15', dot: '#3b82f6' },
  high: { label: 'High', color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-500/15', dot: '#f97316' },
  urgent: { label: 'Urgent', color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-500/15', dot: '#ef4444' },
};

export const SPRINT_STATUS_META: Record<SprintStatus, { label: string; classes: string }> = {
  planned: { label: 'Planned', classes: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/20' },
  active: { label: 'Active', classes: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25' },
  completed: { label: 'Completed', classes: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/25' },
};

export const PROJECT_COLORS = [
  '#6366f1',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
  '#14b8a6',
  '#f97316',
];

export const PRESET_LABELS = [
  'frontend',
  'backend',
  'design',
  'ui',
  'ux',
  'bug',
  'feature',
  'security',
  'database',
  'devops',
  'mobile',
  'analytics',
  'performance',
  'docs',
];
