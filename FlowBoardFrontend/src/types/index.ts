export type UserRole = 'admin' | 'member';
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type SprintStatus = 'planned' | 'active' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  avatarColor: string;
  createdAt: string;
  workload?: {
    assigned: number;
    completed: number;
    active: number;
    points: number;
  };
}

export interface Project {
  id: string;
  key: string;
  name: string;
  description: string;
  color: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  stats?: {
    totalTasks: number;
    completedTasks: number;
    inProgressTasks: number;
    overdueTasks: number;
    memberCount: number;
  };
}

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  goal: string;
  status: SprintStatus;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  taskCount: number;
  completedCount: number;
  storyPoints: number;
  completedPoints: number;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  projectId: string;
  projectKey: string;
  sprintId: string | null;
  key: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  position: number;
  assigneeId: string | null;
  reporterId: string;
  storyPoints: number;
  dueDate: string | null;
  labels: string[];
  subtasks: Subtask[];
  commentCount: number;
  createdAt: string;
  updatedAt: string;
  assignee?: User | null;
  reporter?: User | null;
}

export interface Comment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  user?: User;
}

export interface ActivityLog {
  id: string;
  projectId: string | null;
  taskId: string | null;
  userId: string;
  action: string;
  entityType: string;
  entityTitle: string;
  details: string;
  createdAt: string;
  user?: User;
}

export interface AnalyticsOverview {
  kpis: {
    totalTasks: number;
    completedTasks: number;
    inProgressTasks: number;
    overdueTasks: number;
    totalPoints: number;
    completedPoints: number;
    completionRate: number;
    projectCount: number;
    activeSprintCount: number;
  };
  statusDistribution: Array<{ key: string; name: string; value: number; color: string }>;
  priorityBreakdown: Array<{ key: string; name: string; count: number; color: string }>;
  sprintVelocity: Array<{
    id: string;
    name: string;
    fullName: string;
    status: string;
    planned: number;
    completed: number;
    taskCount: number;
  }>;
  workload: Array<{
    user: User;
    assigned: number;
    completed: number;
    inProgress: number;
    points: number;
  }>;
  byProject: Array<{
    id: string;
    key: string;
    name: string;
    color: string;
    total: number;
    completed: number;
    rate: number;
  }>;
  upcomingDeadlines: Array<{
    id: string;
    projectId: string;
    key: string;
    title: string;
    priority: TaskPriority;
    status: TaskStatus;
    dueDate: string;
    isOverdue: boolean;
  }>;
}
