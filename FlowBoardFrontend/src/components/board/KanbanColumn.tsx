import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Task, TaskStatus } from '../../types';
import { cn } from '../../utils/format';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  id: TaskStatus;
  label: string;
  color: string;
  gradient: string;
  wipLimit?: number;
  tasks: Task[];
  onCardClick: (task: Task) => void;
  onQuickAdd: (status: TaskStatus) => void;
  onDropTask: (taskId: string, status: TaskStatus) => void;
}

export function KanbanColumn({
  id,
  label,
  color,
  gradient,
  wipLimit,
  tasks,
  onCardClick,
  onQuickAdd,
  onDropTask,
}: KanbanColumnProps) {
  const [dragOver, setDragOver] = useState(false);
  const overWip = wipLimit !== undefined && tasks.length > wipLimit;

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) onDropTask(taskId, id);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={cn(
        'w-72 shrink-0 flex flex-col rounded-2xl bg-surface-elevated/65 backdrop-blur-md border overflow-hidden transition-all max-h-full',
        dragOver
          ? 'border-violet-500 ring-2 ring-violet-500/25 bg-violet-500/8 shadow-glow'
          : 'border-border-subtle',
      )}
    >
      {/* Top gradient accent line */}
      <div className={cn('h-1 w-full bg-gradient-to-r', gradient)} />

      <div className="px-3.5 py-3 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}88` }}
          />
          <h3 className="text-xs font-bold text-ink-primary uppercase tracking-wider truncate">
            {label}
          </h3>
          <span
            className={cn(
              'text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded-md border',
              overWip
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                : 'bg-surface text-ink-muted border-border-subtle',
            )}
            title={wipLimit ? `WIP limit: ${wipLimit}` : undefined}
          >
            {tasks.length}
            {wipLimit ? `/${wipLimit}` : ''}
          </span>
        </div>
        <button
          onClick={() => onQuickAdd(id)}
          className="p-1.5 rounded-lg text-ink-muted hover:text-violet-400 hover:bg-violet-500/12 transition-colors"
          title={`Add task to ${label}`}
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-2.5 min-h-[140px]">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onClick={onCardClick}
            onDragStart={handleDragStart}
          />
        ))}
        {tasks.length === 0 && (
          <div className="py-10 text-center text-[11px] text-ink-muted border border-dashed border-border-strong rounded-xl">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
}
