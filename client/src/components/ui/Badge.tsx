import type { TaskPriority, TaskStatus } from '../../types';
import { PRIORITY_META, STATUS_META } from '../../utils/constants';
import { cn } from '../../utils/format';

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const meta = PRIORITY_META[priority];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap',
        meta.bg,
        meta.color,
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: meta.dot }} />
      {meta.label}
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap',
        meta.bg,
        meta.color,
      )}
    >
      {meta.label}
    </span>
  );
}

const LABEL_COLORS = [
  'bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 border-indigo-500/20',
  'bg-sky-500/12 text-sky-600 dark:text-sky-300 border-sky-500/20',
  'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 border-emerald-500/20',
  'bg-amber-500/12 text-amber-600 dark:text-amber-300 border-amber-500/20',
  'bg-pink-500/12 text-pink-600 dark:text-pink-300 border-pink-500/20',
  'bg-violet-500/12 text-violet-600 dark:text-violet-300 border-violet-500/20',
];

export function LabelChip({ label }: { label: string }) {
  let hash = 0;
  for (let i = 0; i < label.length; i++) hash = (hash * 31 + label.charCodeAt(i)) | 0;
  const cls = LABEL_COLORS[Math.abs(hash) % LABEL_COLORS.length];
  return (
    <span className={cn('inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border', cls)}>
      {label}
    </span>
  );
}
