import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, FolderKanban, LayoutDashboard, Plus, Search } from 'lucide-react';
import type { Project, Task } from '../../types';
import { StatusBadge } from '../ui/Badge';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: Project[];
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onSelectProject: (projectId: string) => void;
  onGoDashboard: () => void;
  onNewTask: () => void;
}

export function CommandPalette({
  open,
  onClose,
  projects,
  tasks,
  onSelectTask,
  onSelectProject,
  onGoDashboard,
  onNewTask,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const q = query.trim().toLowerCase();

  const matchedProjects = useMemo(
    () =>
      projects
        .filter((p) => !q || p.name.toLowerCase().includes(q) || p.key.toLowerCase().includes(q))
        .slice(0, 5),
    [projects, q],
  );

  const matchedTasks = useMemo(
    () =>
      tasks
        .filter(
          (t) =>
            !q ||
            t.title.toLowerCase().includes(q) ||
            t.key.toLowerCase().includes(q) ||
            t.labels.some((l) => l.toLowerCase().includes(q)),
        )
        .slice(0, 8),
    [tasks, q],
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] p-4">
      <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-panel relative w-full max-w-xl border border-border-strong rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border-subtle">
          <Search className="w-4 h-4 text-ink-muted shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, keys, labels, projects..."
            className="flex-1 bg-transparent text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
          />
          <button
            onClick={onClose}
            className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-border-subtle text-ink-muted"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          <div>
            <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Quick Actions
            </div>
            <button
              onClick={() => {
                onClose();
                onNewTask();
              }}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm text-ink-primary hover:bg-surface-elevated transition-colors"
            >
              <Plus className="w-4 h-4 text-indigo-400" />
              <span className="flex-1 text-left">Create new task</span>
              <ArrowRight className="w-3.5 h-3.5 text-ink-muted" />
            </button>
            <button
              onClick={() => {
                onClose();
                onGoDashboard();
              }}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm text-ink-primary hover:bg-surface-elevated transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 text-cyan-400" />
              <span className="flex-1 text-left">Go to Dashboard Analytics</span>
              <ArrowRight className="w-3.5 h-3.5 text-ink-muted" />
            </button>
          </div>

          {matchedProjects.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                Projects
              </div>
              {matchedProjects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    onSelectProject(p.id);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm hover:bg-surface-elevated transition-colors"
                >
                  <FolderKanban className="w-4 h-4 shrink-0" style={{ color: p.color }} />
                  <span className="font-mono text-xs text-ink-muted">{p.key}</span>
                  <span className="text-ink-primary truncate flex-1 text-left">{p.name}</span>
                </button>
              ))}
            </div>
          )}

          {matchedTasks.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                Tasks
              </div>
              {matchedTasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    onSelectTask(t);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm hover:bg-surface-elevated transition-colors"
                >
                  <span className="font-mono text-[11px] text-indigo-400 shrink-0 w-16 text-left">
                    {t.key}
                  </span>
                  <span className="text-ink-primary truncate flex-1 text-left">{t.title}</span>
                  <StatusBadge status={t.status} />
                </button>
              ))}
            </div>
          )}

          {matchedProjects.length === 0 && matchedTasks.length === 0 && (
            <div className="text-center py-8 text-xs text-ink-muted">
              No matches found for &ldquo;{query}&rdquo;
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
