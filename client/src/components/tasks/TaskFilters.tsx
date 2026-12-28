import { RotateCcw, Search } from 'lucide-react';
import type { Sprint, User } from '../../types';

export interface FilterState {
  q: string;
  priority: string;
  assigneeId: string;
  sprintId: string;
}

interface TaskFiltersProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  users: User[];
  sprints: Sprint[];
}

export function TaskFilters({ filters, onChange, users, sprints }: TaskFiltersProps) {
  const hasFilters = Boolean(filters.q || filters.priority || filters.assigneeId || filters.sprintId);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="relative flex-1 min-w-[200px] max-w-xs">
        <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={filters.q}
          onChange={(e) => onChange({ ...filters, q: e.target.value })}
          placeholder="Filter by title or key..."
          className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-indigo-500"
        />
      </div>

      <select
        value={filters.sprintId}
        onChange={(e) => onChange({ ...filters, sprintId: e.target.value })}
        className="px-2.5 py-1.5 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary focus:outline-none focus:border-indigo-500"
      >
        <option value="">All Sprints</option>
        <option value="none">Backlog (No Sprint)</option>
        {sprints.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>

      <select
        value={filters.priority}
        onChange={(e) => onChange({ ...filters, priority: e.target.value })}
        className="px-2.5 py-1.5 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary focus:outline-none focus:border-indigo-500"
      >
        <option value="">All Priorities</option>
        <option value="urgent">Urgent</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      <select
        value={filters.assigneeId}
        onChange={(e) => onChange({ ...filters, assigneeId: e.target.value })}
        className="px-2.5 py-1.5 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary focus:outline-none focus:border-indigo-500"
      >
        <option value="">All Assignees</option>
        <option value="unassigned">Unassigned</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button
          onClick={() => onChange({ q: '', priority: '', assigneeId: '', sprintId: '' })}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-ink-muted hover:text-ink-primary hover:bg-surface-elevated transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      )}
    </div>
  );
}
