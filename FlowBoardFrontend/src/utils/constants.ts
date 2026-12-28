import type { SprintStatus, TaskPriority, TaskStatus } from '../types';

export const COLUMNS: Array<{
  id: TaskStatus;
  label: string;
  color: string;
  gradient: string;
  wipLimit?: number;
}> = [
  { id: 'backlog', label: 'Backlog', color: '#64748b', gradient: 'from-slate-500/80 to-slate-400/30' },
  { id: 'todo', label: 'To Do', color: '#0ea5e9', gradient: 'from-sky-500 to-cyan-400' },
  { id: 'in_progress', label: 'In Progress', color: '#8b5cf6', gradient: 'from-violet-500 to-indigo-500', wipLimit: 5 },
  { id: 'review', label: 'In Review', color: '#f59e0b', gradient: 'from-amber-400 to-orange-500', wipLimit: 4 },
  { id: 'done', label: 'Done', color: '#10b981', gradient: 'from-emerald-400 to-teal-500' },
];

export const STATUS_META: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  backlog: { label: 'Backlog', color: 'text-slate-600 dark:text-slate-300', bg: 'bg-slate-500/15 border border-slate-500/20' },
  todo: { label: 'To Do', color: 'text-sky-700 dark:text-sky-300', bg: 'bg-sky-500/15 border border-sky-500/25' },
  in_progress: { label: 'In Progress', color: 'text-violet-700 dark:text-violet-300', bg: 'bg-violet-500/15 border border-violet-500/25' },
  review: { label: 'In Review', color: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-500/15 border border-amber-500/25' },
  done: { label: 'Done', color: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-500/15 border border-emerald-500/25' },
};

export const PRIORITY_META: Record<TaskPriority, { label: string; color: string; bg: string; dot: string; strip: string }> = {
  low: { label: 'Low', color: 'text-slate-600 dark:text-slate-300', bg: 'bg-slate-500/12', dot: '#64748b', strip: '#64748b' },
  medium: { label: 'Medium', color: 'text-sky-700 dark:text-sky-300', bg: 'bg-sky-500/15', dot: '#0ea5e9', strip: '#0ea5e9' },
  high: { label: 'High', color: 'text-orange-700 dark:text-orange-300', bg: 'bg-orange-500/15', dot: '#f97316', strip: '#f97316' },
  urgent: { label: 'Urgent', color: 'text-rose-700 dark:text-rose-300', bg: 'bg-rose-500/18', dot: '#f43f5e', strip: '#f43f5e' },
};

export const SPRINT_STATUS_META: Record<SprintStatus, { label: string; classes: string }> = {
  planned: { label: 'Planned', classes: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/25' },
  active: { label: 'Active', classes: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' },
  completed: { label: 'Completed', classes: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30' },
};

export const PROJECT_COLORS = [
  '#7c3aed',
  '#06b6d4',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#0ea5e9',
  '#f43f5e',
  '#8b5cf6',
];

export const PRESET_LABELS = [
  'java',
  'spring-boot',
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
