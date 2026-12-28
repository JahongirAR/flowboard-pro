import { Calendar, CheckSquare, MessageSquare } from 'lucide-react';
import type { Task } from '../../types';
import { PRIORITY_META } from '../../utils/constants';
import { cn, formatShortDate, isDateOverdue } from '../../utils/format';
import { Avatar } from '../ui/Avatar';
import { LabelChip, PriorityBadge } from '../ui/Badge';

interface TaskCardProps {
  task: Task;
  onClick: (task: Task) => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
}

export function TaskCard({ task, onClick, onDragStart }: TaskCardProps) {
  const overdue = isDateOverdue(task.dueDate, task.status);
  const doneSubtasks = task.subtasks.filter((s) => s.completed).length;
  const subtaskPct =
    task.subtasks.length > 0 ? Math.round((doneSubtasks / task.subtasks.length) * 100) : 0;
  const pMeta = PRIORITY_META[task.priority];

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onClick={() => onClick(task)}
      className={cn(
        'glass-panel group relative overflow-hidden border border-border-subtle hover:border-violet-500/50 rounded-2xl p-3.5 cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:shadow-glow active:scale-[0.98]',
      )}
    >
      {/* Subtle left priority accent bar */}
      <span
        className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full opacity-75 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: pMeta.strip }}
      />

      <div className="pl-1.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[11px] font-semibold text-violet-600 dark:text-violet-300/90">
            {task.key}
          </span>
          <PriorityBadge priority={task.priority} />
        </div>

        <h4 className="text-[13px] font-semibold text-ink-primary leading-snug mb-2.5 group-hover:text-violet-600 dark:group-hover:text-cyan-200 transition-colors">
          {task.title}
        </h4>

        {task.labels.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2.5">
            {task.labels.slice(0, 3).map((label) => (
              <LabelChip key={label} label={label} />
            ))}
          </div>
        )}

        {task.subtasks.length > 0 && (
          <div className="mb-2.5">
            <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${subtaskPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-subtle text-[11px] text-ink-muted">
          <div className="flex items-center gap-2.5">
            {task.dueDate && (
              <span
                className={cn(
                  'inline-flex items-center gap-1',
                  overdue && 'text-rose-500 dark:text-rose-400 font-semibold',
                )}
              >
                <Calendar className="w-3 h-3" />
                {formatShortDate(task.dueDate)}
              </span>
            )}
            {task.subtasks.length > 0 && (
              <span className="inline-flex items-center gap-1">
                <CheckSquare className="w-3 h-3 text-emerald-500/80" />
                {doneSubtasks}/{task.subtasks.length}
              </span>
            )}
            {task.commentCount > 0 && (
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="w-3 h-3 text-sky-400/80" />
                {task.commentCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span
              title="Story points"
              className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md bg-surface-elevated border border-border-subtle text-ink-secondary"
            >
              {task.storyPoints}pt
            </span>
            {task.assignee && (
              <Avatar name={task.assignee.name} color={task.assignee.avatarColor} size="xs" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
