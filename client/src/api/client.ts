import type {
  ActivityLog,
  AnalyticsOverview,
  Comment,
  Project,
  Sprint,
  SprintStatus,
  Task,
  TaskPriority,
  TaskStatus,
  User,
} from '../types';

const TOKEN_KEY = 'flowboard_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, { ...options, headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: { name: string; email: string; password: string; title?: string }) =>
    request<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => request<{ user: User }>('/auth/me'),
  updateProfile: (payload: { name?: string; title?: string; avatarColor?: string }) =>
    request<{ user: User }>('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  // Users
  getUsers: () => request<{ users: User[] }>('/users'),

  // Projects
  getProjects: () => request<{ projects: Project[] }>('/projects'),
  createProject: (payload: { key: string; name: string; description?: string; color?: string }) =>
    request<{ project: Project }>('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProject: (id: string, payload: { name?: string; description?: string; color?: string }) =>
    request<{ project: Project }>(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteProject: (id: string) =>
    request<{ deleted: boolean }>(`/projects/${id}`, { method: 'DELETE' }),

  // Sprints
  getSprints: (projectId?: string) =>
    request<{ sprints: Sprint[] }>(projectId ? `/sprints?projectId=${encodeURIComponent(projectId)}` : '/sprints'),
  createSprint: (payload: {
    projectId: string;
    name: string;
    goal?: string;
    startDate?: string | null;
    endDate?: string | null;
  }) =>
    request<{ sprint: Sprint }>('/sprints', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateSprint: (
    id: string,
    payload: {
      name?: string;
      goal?: string;
      status?: SprintStatus;
      startDate?: string | null;
      endDate?: string | null;
    },
  ) =>
    request<{ sprint: Sprint }>(`/sprints/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteSprint: (id: string) =>
    request<{ deleted: boolean }>(`/sprints/${id}`, { method: 'DELETE' }),

  // Tasks
  getTasks: (params: Record<string, string | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, v);
    });
    const qs = query.toString();
    return request<{ tasks: Task[] }>(qs ? `/tasks?${qs}` : '/tasks');
  },
  createTask: (payload: {
    projectId: string;
    sprintId?: string | null;
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assigneeId?: string | null;
    storyPoints?: number;
    dueDate?: string | null;
    labels?: string[];
    subtasks?: Array<{ id: string; title: string; completed: boolean }>;
  }) =>
    request<{ task: Task }>('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateTask: (id: string, payload: Partial<Task>) =>
    request<{ task: Task }>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  moveTask: (id: string, status: TaskStatus, position: number) =>
    request<{ task: Task }>(`/tasks/${id}/move`, {
      method: 'PATCH',
      body: JSON.stringify({ status, position }),
    }),
  deleteTask: (id: string) =>
    request<{ deleted: boolean }>(`/tasks/${id}`, { method: 'DELETE' }),

  // Comments
  getComments: (taskId: string) => request<{ comments: Comment[] }>(`/comments/task/${taskId}`),
  addComment: (taskId: string, content: string) =>
    request<{ comment: Comment }>('/comments', {
      method: 'POST',
      body: JSON.stringify({ taskId, content }),
    }),
  deleteComment: (id: string) =>
    request<{ deleted: boolean }>(`/comments/${id}`, { method: 'DELETE' }),

  // Analytics & Activity
  getAnalytics: (projectId?: string) =>
    request<AnalyticsOverview>(
      projectId ? `/analytics/overview?projectId=${encodeURIComponent(projectId)}` : '/analytics/overview',
    ),
  getActivity: (projectId?: string, limit = 20) => {
    const query = new URLSearchParams({ limit: String(limit) });
    if (projectId) query.set('projectId', projectId);
    return request<{ activities: ActivityLog[] }>(`/activity?${query.toString()}`);
  },
  downloadExport: async () => {
    const token = getStoredToken();
    const res = await fetch('/api/analytics/export', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Export failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flowboard-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
