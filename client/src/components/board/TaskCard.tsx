import { Calendar, CheckSquare, MessageSquare } from 'lucide-react';
import type { Task } from '../../types';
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

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onClick={() => onClick(task)}
      className={cn(
        'group bg-surface border border-border-subtle hover:border-indigo-500/45 rounded-xl p-3.5 cursor-pointer transition-all hover:shadow-soft active:scale-[0.98]',
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-mono text-[11px] font-medium text-ink-muted">{task.key}</span>
        <PriorityBadge priority={task.priority} />
      </div>

      <h4 className="text-[13px] font-medium text-ink-primary leading-snug mb-2.5 group-hover:text-indigo-500 dark:group-hover:text-indigo-300 transition-colors">
        {task.title}
      </h4>

      {task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.labels.slice(0, 3).map((label) => (
            <LabelChip key={label} label={label} />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-subtle text-[11px] text-ink-muted">
        <div className="flex items-center gap-2.5">
          {task.dueDate && (
            <span
              className={cn(
                'inline-flex items-center gap-1',
                overdue && 'text-rose-500 font-medium',
              )}
            >
              <Calendar className="w-3 h-3" />
              {formatShortDate(task.dueDate)}
            </span>
          )}
          {task.subtasks.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <CheckSquare className="w-3 h-3" />
              {doneSubtasks}/{task.subtasks.length}
            </span>
          )}
          {task.commentCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="w-3 h-3" />
              {task.commentCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span
            title="Story points"
            className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-elevated text-ink-secondary"
          >
            {task.storyPoints}pt
          </span>
          {task.assignee && (
            <Avatar name={task.assignee.name} color={task.assignee.avatarColor} size="xs" />
          )}
        </div>
      </div>
    </div>
  );
}
