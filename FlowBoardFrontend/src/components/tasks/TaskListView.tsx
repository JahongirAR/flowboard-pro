import { Calendar, MessageSquare } from 'lucide-react';
import type { Task } from '../../types';
import { cn, formatShortDate, isDateOverdue } from '../../utils/format';
import { Avatar } from '../ui/Avatar';
import { LabelChip, PriorityBadge, StatusBadge } from '../ui/Badge';

interface TaskListViewProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
}

export function TaskListView({ tasks, onSelectTask }: TaskListViewProps) {
  return (
    <div className="glass-panel border border-border-subtle rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-elevated/80 border-b border-border-subtle text-[11px] uppercase tracking-wider text-ink-muted">
            <tr>
              <th className="py-3 px-4 font-semibold w-24">Key</th>
              <th className="py-3 px-4 font-semibold">Title</th>
              <th className="py-3 px-4 font-semibold w-28">Status</th>
              <th className="py-3 px-4 font-semibold w-24">Priority</th>
              <th className="py-3 px-4 font-semibold w-40">Assignee</th>
              <th className="py-3 px-4 font-semibold w-24">Due</th>
              <th className="py-3 px-4 font-semibold w-16 text-right">Pts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {tasks.map((task) => {
              const overdue = isDateOverdue(task.dueDate, task.status);
              return (
                <tr
                  key={task.id}
                  onClick={() => onSelectTask(task)}
                  className="hover:bg-surface-elevated/60 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 font-mono text-ink-muted font-medium">{task.key}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-ink-primary">{task.title}</span>
                      {task.labels.slice(0, 2).map((l) => (
                        <LabelChip key={l} label={l} />
                      ))}
                      {task.commentCount > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] text-ink-muted">
                          <MessageSquare className="w-3 h-3" />
                          {task.commentCount}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="py-3 px-4">
                    <PriorityBadge priority={task.priority} />
                  </td>
                  <td className="py-3 px-4">
                    {task.assignee ? (
                      <div className="flex items-center gap-2">
                        <Avatar
                          name={task.assignee.name}
                          color={task.assignee.avatarColor}
                          size="xs"
                        />
                        <span className="text-ink-secondary truncate">{task.assignee.name}</span>
                      </div>
                    ) : (
                      <span className="text-ink-muted">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1',
                        overdue ? 'text-rose-500 font-medium' : 'text-ink-muted',
                      )}
                    >
                      {task.dueDate && <Calendar className="w-3 h-3" />}
                      {formatShortDate(task.dueDate)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-ink-secondary">
                    {task.storyPoints}
                  </td>
                </tr>
              );
            })}
            {tasks.length === 0 && (
              <tr>
                <td colSpan={7} className="py-12 text-center text-ink-muted">
                  No tasks match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
