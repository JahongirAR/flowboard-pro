import { useState } from 'react';
import { Calendar, CheckCircle2, Layers, Play, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import type { Project, Sprint, SprintStatus, Task } from '../types';
import { SPRINT_STATUS_META } from '../utils/constants';
import { cn, formatShortDate } from '../utils/format';
import { PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';

interface SprintsPageProps {
  projects: Project[];
  sprints: Sprint[];
  tasks: Task[];
  onRefresh: () => void;
  onSelectTask: (task: Task) => void;
}

export function SprintsPage({ projects, sprints, tasks, onRefresh, onSelectTask }: SprintsPageProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [projectId, setProjectId] = useState(projects[0]?.id ?? '');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredSprints = sprints.filter(
    (s) => selectedProjectId === 'all' || s.projectId === selectedProjectId,
  );
  const backlogTasks = tasks.filter(
    (t) => !t.sprintId && (selectedProjectId === 'all' || t.projectId === selectedProjectId),
  );

  const handleCreateSprint = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createSprint({
        projectId: projectId || projects[0]?.id,
        name,
        goal,
        startDate: startDate || null,
        endDate: endDate || null,
      });
      toast('Sprint created');
      setModalOpen(false);
      setName('');
      setGoal('');
      onRefresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to create sprint', 'error');
    }
  };

  const updateStatus = async (sprint: Sprint, status: SprintStatus) => {
    try {
      await api.updateSprint(sprint.id, { status });
      toast(`Sprint marked as ${status}`);
      onRefresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update sprint', 'error');
    }
  };

  const handleDelete = async (sprint: Sprint) => {
    if (!window.confirm(`Delete "${sprint.name}"? Its tasks will move back to backlog.`)) return;
    try {
      await api.deleteSprint(sprint.id);
      toast('Sprint deleted', 'info');
      onRefresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to delete sprint', 'error');
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="px-3 py-2 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.key} — {p.name}
              </option>
            ))}
          </select>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="w-3.5 h-3.5" />
          New Sprint
        </Button>
      </div>

      {/* Sprint Cards */}
      <div className="space-y-4">
        {filteredSprints.map((s) => {
          const sprintTasks = tasks.filter((t) => t.sprintId === s.id);
          const proj = projects.find((p) => p.id === s.projectId);
          const canManageSprint = user?.role === 'admin' || proj?.ownerId === user?.id;
          const pct = s.taskCount > 0 ? Math.round((s.completedCount / s.taskCount) * 100) : 0;
          const badge = SPRINT_STATUS_META[s.status];

          return (
            <div key={s.id} className="glass-panel border border-border-subtle rounded-2xl overflow-hidden">
              <div className="p-5 flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: proj?.color ?? '#6366f1' }}
                    >
                      {proj?.key ?? 'PROJ'}
                    </span>
                    <h3 className="text-sm font-bold text-ink-primary">{s.name}</h3>
                    <span className={cn('text-[11px] px-2 py-0.5 rounded-full border font-medium', badge.classes)}>
                      {badge.label}
                    </span>
                  </div>
                  {s.goal && <p className="text-xs text-ink-muted">{s.goal}</p>}
                  <div className="flex items-center gap-4 text-[11px] text-ink-muted pt-1">
                    {(s.startDate || s.endDate) && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatShortDate(s.startDate)} → {formatShortDate(s.endDate)}
                      </span>
                    )}
                    <span>
                      {s.completedCount}/{s.taskCount} tasks done
                    </span>
                    <span className="font-mono">
                      {s.completedPoints}/{s.storyPoints} pts
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {canManageSprint && s.status === 'planned' && (
                    <Button variant="secondary" size="sm" onClick={() => updateStatus(s, 'active')}>
                      <Play className="w-3.5 h-3.5 text-emerald-400" />
                      Start Sprint
                    </Button>
                  )}
                  {canManageSprint && s.status === 'active' && (
                    <Button variant="secondary" size="sm" onClick={() => updateStatus(s, 'completed')}>
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                      Complete
                    </Button>
                  )}
                  {canManageSprint && (
                    <button
                      onClick={() => handleDelete(s)}
                      className="p-2 rounded-lg text-ink-muted hover:text-rose-400 hover:bg-rose-500/10"
                      title="Delete sprint"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="h-1.5 bg-surface-elevated">
                <div className="h-full bg-indigo-500 transition-all" style={{ width: `${pct}%` }} />
              </div>

              <div className="divide-y divide-border-subtle">
                {sprintTasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => onSelectTask(t)}
                    className="px-5 py-2.5 flex items-center justify-between gap-3 hover:bg-surface-elevated/60 cursor-pointer text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-ink-muted w-16 shrink-0">{t.key}</span>
                      <span className="text-ink-primary font-medium truncate">{t.title}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <PriorityBadge priority={t.priority} />
                      <StatusBadge status={t.status} />
                      <span className="font-mono text-ink-muted w-10 text-right">{t.storyPoints}pt</span>
                    </div>
                  </div>
                ))}
                {sprintTasks.length === 0 && (
                  <div className="px-5 py-4 text-xs text-ink-muted italic">
                    No tasks assigned to this sprint yet.
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Unassigned Backlog */}
      <div className="glass-panel border border-border-subtle rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border-subtle flex items-center gap-2">
          <Layers className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-ink-primary">
            Product Backlog ({backlogTasks.length})
          </h3>
        </div>
        <div className="divide-y divide-border-subtle">
          {backlogTasks.map((t) => (
            <div
              key={t.id}
              onClick={() => onSelectTask(t)}
              className="px-5 py-2.5 flex items-center justify-between gap-3 hover:bg-surface-elevated/60 cursor-pointer text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-ink-muted w-16 shrink-0">{t.key}</span>
                <span className="text-ink-primary font-medium truncate">{t.title}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <PriorityBadge priority={t.priority} />
                <span className="font-mono text-ink-muted w-10 text-right">{t.storyPoints}pt</span>
              </div>
            </div>
          ))}
          {backlogTasks.length === 0 && (
            <div className="px-5 py-6 text-center text-xs text-ink-muted">
              Every task is scheduled into a sprint!
            </div>
          )}
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Sprint">
        <form onSubmit={handleCreateSprint} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Project</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-sm text-ink-primary"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.key} — {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Sprint Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sprint 15 — Performance & Polish"
              className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-sm text-ink-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Goal</label>
            <textarea
              rows={2}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="What should be shipped by the end of this sprint?"
              className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-sm text-ink-primary resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-xs text-ink-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-xs text-ink-primary"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-border-subtle">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Sprint</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
