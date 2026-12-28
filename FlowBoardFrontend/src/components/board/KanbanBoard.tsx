import type { Task, TaskStatus } from '../../types';
import { COLUMNS } from '../../utils/constants';
import { KanbanColumn } from './KanbanColumn';

interface KanbanBoardProps {
  tasks: Task[];
  onCardClick: (task: Task) => void;
  onQuickAdd: (status: TaskStatus) => void;
  onMoveTask: (taskId: string, newStatus: TaskStatus) => void;
}

export function KanbanBoard({ tasks, onCardClick, onQuickAdd, onMoveTask }: KanbanBoardProps) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 h-full items-start">
      {COLUMNS.map((col) => {
        const colTasks = tasks
          .filter((t) => t.status === col.id)
          .sort((a, b) => a.position - b.position);
        return (
          <KanbanColumn
            key={col.id}
            id={col.id}
            label={col.label}
            color={col.color}
            gradient={col.gradient}
            wipLimit={col.wipLimit}
            tasks={colTasks}
            onCardClick={onCardClick}
            onQuickAdd={onQuickAdd}
            onDropTask={onMoveTask}
          />
        );
      })}
    </div>
  );
}
