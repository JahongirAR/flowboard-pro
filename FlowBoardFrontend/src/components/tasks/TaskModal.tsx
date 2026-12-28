import { useEffect, useState } from 'react';
import { CheckSquare, Plus, Send, Square, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { Comment, Project, Sprint, Subtask, Task, TaskPriority, TaskStatus, User } from '../../types';
import { PRESET_LABELS } from '../../utils/constants';
import { cn, formatRelativeTime } from '../../utils/format';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  defaultProjectId: string;
  defaultStatus?: TaskStatus;
  projects: Project[];
  sprints: Sprint[];
  users: User[];
  onSaved: () => void;
}

export function TaskModal({
  open,
  onClose,
  task,
  defaultProjectId,
  defaultStatus = 'todo',
  projects,
  sprints,
  users,
  onSaved,
}: TaskModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  const [projectId, setProjectId] = useState(defaultProjectId);
  const [sprintId, setSprintId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [assigneeId, setAssigneeId] = useState('');
  const [storyPoints, setStoryPoints] = useState(3);
  const [dueDate, setDueDate] = useState('');
  const [labels, setLabels] = useState<string[]>([]);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (task) {
      setProjectId(task.projectId);
      setSprintId(task.sprintId ?? '');
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
      setPriority(task.priority);
      setAssigneeId(task.assigneeId ?? '');
      setStoryPoints(task.storyPoints);
      setDueDate(task.dueDate ?? '');
      setLabels(task.labels);
      setSubtasks(task.subtasks);
      api
        .getComments(task.id)
        .then((res) => setComments(res.comments))
        .catch(() => setComments([]));
    } else {
      setProjectId(defaultProjectId || projects[0]?.id || '');
      setSprintId('');
      setTitle('');
      setDescription('');
      setStatus(defaultStatus);
      setPriority('medium');
      setAssigneeId(user?.id ?? '');
      setStoryPoints(3);
      setDueDate('');
      setLabels([]);
      setSubtasks([]);
      setComments([]);
    }
    setNewSubtask('');
    setCommentText('');
  }, [open, task, defaultProjectId, defaultStatus, projects, user]);

  const projectSprints = sprints.filter((s) => s.projectId === projectId);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        projectId,
        sprintId: sprintId || null,
        title: title.trim(),
        description,
        status,
        priority,
        assigneeId: assigneeId || null,
        storyPoints: Number(storyPoints) || 0,
        dueDate: dueDate || null,
        labels,
        subtasks,
      };
      if (task) {
        await api.updateTask(task.id, payload);
        toast(`Updated ${task.key}`);
      } else {
        const res = await api.createTask(payload);
        toast(`Created ${res.task.key}`);
      }
      onSaved();
      onClose();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save task', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    if (!window.confirm(`Delete task ${task.key}?`)) return;
    try {
      await api.deleteTask(task.id);
      toast(`Deleted ${task.key}`, 'info');
      onSaved();
      onClose();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to delete task', 'error');
    }
  };

  const toggleLabel = (label: string) => {
    setLabels((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label].slice(0, 6),
    );
  };

  const addSubtask = () => {
    if (!newSubtask.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `st-${Date.now()}`, title: newSubtask.trim(), completed: false },
    ]);
    setNewSubtask('');
  };

  const toggleSubtask = (id: string) => {
    setSubtasks((prev) => prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)));
  };

  const handleAddComment = async () => {
    if (!task || !commentText.trim()) return;
    try {
      const res = await api.addComment(task.id, commentText.trim());
      setComments((prev) => [...prev, res.comment]);
      setCommentText('');
      onSaved();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to post comment', 'error');
    }
  };

  const handleDeleteComment = async (id: string) => {
    try {
      await api.deleteComment(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
      onSaved();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not delete comment', 'error');
    }
  };

  const completedSubtasks = subtasks.filter((s) => s.completed).length;
  const taskProject = task ? projects.find((project) => project.id === task.projectId) : undefined;
  const canDeleteTask =
    task &&
    (user?.role === 'admin' || task.reporterId === user?.id || taskProject?.ownerId === user?.id);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={task ? `${task.key} — Task Details` : 'Create New Task'}
      subtitle={task ? `Created ${formatRelativeTime(task.createdAt)}` : 'Add a task to your project backlog or board'}
    >
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-border-subtle">
        {/* Left: Main Content */}
        <div className="lg:col-span-2 p-6 space-y-5">
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1.5">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Build WebSocket live notification feed"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle text-sm font-medium text-ink-primary focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1.5">Description</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add acceptance criteria, technical notes, or links..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle text-sm text-ink-primary focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          {/* Subtasks */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-ink-secondary">
                Subtasks {subtasks.length > 0 && `(${completedSubtasks}/${subtasks.length})`}
              </label>
              {subtasks.length > 0 && (
                <div className="w-28 h-1.5 rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${(completedSubtasks / subtasks.length) * 100}%` }}
                  />
                </div>
              )}
            </div>
            <div className="space-y-1.5 mb-2">
              {subtasks.map((st) => (
                <div
                  key={st.id}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle"
                >
                  <button type="button" onClick={() => toggleSubtask(st.id)} className="text-indigo-400">
                    {st.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Square className="w-4 h-4 text-ink-muted" />
                    )}
                  </button>
                  <span
                    className={cn(
                      'flex-1 text-xs',
                      st.completed ? 'line-through text-ink-muted' : 'text-ink-primary',
                    )}
                  >
                    {st.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubtasks((prev) => prev.filter((x) => x.id !== st.id))}
                    className="text-ink-muted hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSubtask();
                  }
                }}
                placeholder="Add a checklist item..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-surface-elevated border border-border-subtle text-xs text-ink-primary focus:outline-none focus:border-indigo-500"
              />
              <Button type="button" variant="secondary" size="sm" onClick={addSubtask}>
                <Plus className="w-3.5 h-3.5" />
                Add
              </Button>
            </div>
          </div>

          {/* Comments (only for existing task) */}
          {task && (
            <div className="pt-2 border-t border-border-subtle">
              <label className="block text-xs font-medium text-ink-secondary mb-3">
                Comments ({comments.length})
              </label>
              <div className="space-y-2.5 mb-3 max-h-48 overflow-y-auto pr-1">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="flex gap-2.5 p-3 rounded-xl bg-surface-elevated border border-border-subtle"
                  >
                    <Avatar
                      name={c.user?.name ?? 'User'}
                      color={c.user?.avatarColor}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-ink-primary">
                          {c.user?.name ?? 'Teammate'}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-ink-muted">
                            {formatRelativeTime(c.createdAt)}
                          </span>
                          {(c.userId === user?.id || user?.role === 'admin') && (
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(c.id)}
                              className="text-ink-muted hover:text-rose-400"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-ink-secondary mt-1 whitespace-pre-wrap">
                        {c.content}
                      </p>
                    </div>
                  </div>
                ))}
                {comments.length === 0 && (
                  <p className="text-xs text-ink-muted italic">No comments yet. Start the discussion!</p>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddComment();
                    }
                  }}
                  placeholder="Write a comment..."
                  className="flex-1 px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-xs text-ink-primary focus:outline-none focus:border-indigo-500"
                />
                <Button type="button" variant="secondary" size="sm" onClick={handleAddComment}>
                  <Send className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Metadata sidebar */}
        <div className="p-6 space-y-4 bg-surface-elevated/30 flex flex-col">
          <div className="space-y-3.5 flex-1">
            {!task && (
              <div>
                <label className="block text-[11px] font-medium text-ink-muted mb-1">Project</label>
                <select
                  value={projectId}
                  onChange={(e) => {
                    setProjectId(e.target.value);
                    setSprintId('');
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.key} — {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary"
              >
                <option value="backlog">Backlog</option>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="review">In Review</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1">Assignee</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary"
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1">Sprint</label>
              <select
                value={sprintId}
                onChange={(e) => setSprintId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary"
              >
                <option value="">Backlog (No Sprint)</option>
                {projectSprints.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-ink-muted mb-1">Points</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={storyPoints}
                  onChange={(e) => setStoryPoints(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-ink-muted mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-surface border border-border-subtle text-xs text-ink-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1.5">Labels</label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_LABELS.map((l) => {
                  const active = labels.includes(l);
                  return (
                    <button
                      type="button"
                      key={l}
                      onClick={() => toggleLabel(l)}
                      className={cn(
                        'px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors',
                        active
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-surface border-border-subtle text-ink-muted hover:text-ink-primary',
                      )}
                    >
                      {l}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border-subtle flex items-center justify-between gap-2">
            {canDeleteTask ? (
              <Button type="button" variant="danger" size="sm" onClick={handleDelete}>
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </Button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? 'Saving...' : task ? 'Save' : 'Create'}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
