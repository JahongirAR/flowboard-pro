import { useMemo, useState } from 'react';
import { Columns3, List } from 'lucide-react';
import { KanbanBoard } from '../components/board/KanbanBoard';
import { TaskFilters, type FilterState } from '../components/tasks/TaskFilters';
import { TaskListView } from '../components/tasks/TaskListView';
import type { Project, Sprint, Task, TaskStatus, User } from '../types';
import { cn } from '../utils/format';

interface ProjectBoardPageProps {
  project: Project;
  tasks: Task[];
  sprints: Sprint[];
  users: User[];
  onSelectTask: (task: Task) => void;
  onQuickAdd: (status: TaskStatus) => void;
  onMoveTask: (taskId: string, newStatus: TaskStatus) => void;
}

export function ProjectBoardPage({
  project,
  tasks,
  sprints,
  users,
  onSelectTask,
  onQuickAdd,
  onMoveTask,
}: ProjectBoardPageProps) {
  const [view, setView] = useState<'board' | 'list'>('board');
  const [filters, setFilters] = useState<FilterState>({
    q: '',
    priority: '',
    assigneeId: '',
    sprintId: '',
  });

  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === project.id),
    [sprints, project.id],
  );

  const filteredTasks = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return tasks.filter((t) => {
      if (t.projectId !== project.id) return false;
      if (filters.priority && t.priority !== filters.priority) return false;
      if (filters.assigneeId === 'unassigned' && t.assigneeId !== null) return false;
      if (filters.assigneeId && filters.assigneeId !== 'unassigned' && t.assigneeId !== filters.assigneeId)
        return false;
      if (filters.sprintId === 'none' && t.sprintId !== null) return false;
      if (filters.sprintId && filters.sprintId !== 'none' && t.sprintId !== filters.sprintId)
        return false;
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.key.toLowerCase().includes(q) &&
        !t.labels.some((l) => l.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, project.id, filters]);

  return (
    <div className="p-4 lg:p-6 flex flex-col h-full gap-4 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <TaskFilters
          filters={filters}
          onChange={setFilters}
          users={users}
          sprints={projectSprints}
        />

        <div className="glass-panel flex items-center gap-1 p-1 rounded-xl border border-border-subtle">
          <button
            onClick={() => setView('board')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              view === 'board'
                ? 'bg-indigo-600 text-white'
                : 'text-ink-muted hover:text-ink-primary',
            )}
          >
            <Columns3 className="w-3.5 h-3.5" />
            Board
          </button>
          <button
            onClick={() => setView('list')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              view === 'list'
                ? 'bg-indigo-600 text-white'
                : 'text-ink-muted hover:text-ink-primary',
            )}
          >
            <List className="w-3.5 h-3.5" />
            List
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        {view === 'board' ? (
          <KanbanBoard
            tasks={filteredTasks}
            onCardClick={onSelectTask}
            onQuickAdd={onQuickAdd}
            onMoveTask={onMoveTask}
          />
        ) : (
          <TaskListView tasks={filteredTasks} onSelectTask={onSelectTask} />
        )}
      </div>
    </div>
  );
}
