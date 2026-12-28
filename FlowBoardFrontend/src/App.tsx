import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { api } from './api/client';
import { CommandPalette } from './components/layout/CommandPalette';
import { Sidebar, type NavRoute } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { ProjectModal } from './components/projects/ProjectModal';
import { TaskModal } from './components/tasks/TaskModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { LoginPage } from './pages/LoginPage';
import { ProjectBoardPage } from './pages/ProjectBoardPage';
import { SettingsPage } from './pages/SettingsPage';
import { SprintsPage } from './pages/SprintsPage';
import { TeamPage } from './pages/TeamPage';
import type {
  ActivityLog,
  AnalyticsOverview,
  Project,
  Sprint,
  Task,
  TaskStatus,
  User,
} from './types';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then(({ DashboardPage }) => ({ default: DashboardPage })),
);

function WorkspaceApp() {
  const { user, loading } = useAuth();
  const { toast } = useToast();

  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [quickAddStatus, setQuickAddStatus] = useState<TaskStatus>('todo');

  const refreshAll = useCallback(async () => {
    if (!user) return;
    try {
      const [pRes, tRes, sRes, uRes, aRes, actRes] = await Promise.all([
        api.getProjects(),
        api.getTasks(),
        api.getSprints(),
        api.getUsers(),
        api.getAnalytics(),
        api.getActivity(undefined, 20),
      ]);
      setProjects(pRes.projects);
      setTasks(tRes.tasks);
      setSprints(sRes.sprints);
      setUsers(uRes.users);
      setAnalytics(aRes);
      setActivities(actRes.activities);
      if (!activeProjectId && pRes.projects.length > 0) {
        setActiveProjectId(pRes.projects[0].id);
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to load workspace', 'error');
    }
  }, [user, activeProjectId, toast]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-app)] text-ink-muted text-sm">
        Loading FlowBoard Pro...
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null;

  const handleNavigate = (nextRoute: NavRoute, projectId?: string) => {
    setRoute(nextRoute);
    if (projectId) setActiveProjectId(projectId);
  };

  const handleMoveTask = async (taskId: string, newStatus: TaskStatus) => {
    const prev = tasks;
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    // Optimistic update
    setTasks((curr) =>
      curr.map((t) => (t.id === taskId ? { ...t, status: newStatus, position: 0 } : t)),
    );
    try {
      await api.moveTask(taskId, newStatus, 0);
      await refreshAll();
    } catch (err) {
      setTasks(prev);
      toast(err instanceof Error ? err.message : 'Failed to move task', 'error');
    }
  };

  const openNewTaskModal = (status: TaskStatus = 'todo') => {
    setEditingTask(null);
    setQuickAddStatus(status);
    setTaskModalOpen(true);
  };

  const openEditTaskModal = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const topbarMeta = (() => {
    switch (route) {
      case 'dashboard':
        return {
          title: 'Workspace Dashboard',
          subtitle: 'Live velocity, workflow distribution, deadlines, and team activity',
        };
      case 'project':
        return {
          title: activeProject ? `${activeProject.key} — ${activeProject.name}` : 'Project Board',
          subtitle: activeProject?.description || 'Drag and drop tasks across columns',
        };
      case 'sprints':
        return {
          title: 'Sprints & Backlog',
          subtitle: 'Plan iterations, track story points, and manage product backlog',
        };
      case 'team':
        return {
          title: 'Team & Workload',
          subtitle: `${users.length} active members collaborating across ${projects.length} projects`,
        };
      case 'settings':
        return {
          title: 'Settings',
          subtitle: 'Manage profile, appearance, security, and workspace backups',
        };
    }
  })();

  return (
    <div className="h-screen flex overflow-hidden bg-[var(--bg-app)]">
      <Sidebar
        activeRoute={route}
        activeProjectId={activeProject?.id ?? null}
        projects={projects}
        onNavigate={handleNavigate}
        onNewProject={() => setProjectModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar
          title={topbarMeta.title}
          subtitle={topbarMeta.subtitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onNewTask={() => openNewTaskModal('todo')}
        />

        <main className="flex-1 min-h-0 overflow-y-auto">
          {route === 'dashboard' && (
            <Suspense fallback={<div className="p-6 text-sm text-ink-muted">Loading dashboard...</div>}>
              <DashboardPage
                analytics={analytics}
                activities={activities}
                onOpenProject={(id) => handleNavigate('project', id)}
              />
            </Suspense>
          )}
          {route === 'project' && activeProject && (
            <ProjectBoardPage
              project={activeProject}
              tasks={tasks}
              sprints={sprints}
              users={users}
              onSelectTask={openEditTaskModal}
              onQuickAdd={openNewTaskModal}
              onMoveTask={handleMoveTask}
            />
          )}
          {route === 'sprints' && (
            <SprintsPage
              projects={projects}
              sprints={sprints}
              tasks={tasks}
              onRefresh={refreshAll}
              onSelectTask={openEditTaskModal}
            />
          )}
          {route === 'team' && <TeamPage users={users} />}
          {route === 'settings' && <SettingsPage />}
        </main>
      </div>

      <CommandPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        projects={projects}
        tasks={tasks}
        onSelectTask={(t) => {
          setActiveProjectId(t.projectId);
          setRoute('project');
          openEditTaskModal(t);
        }}
        onSelectProject={(id) => handleNavigate('project', id)}
        onGoDashboard={() => handleNavigate('dashboard')}
        onNewTask={() => openNewTaskModal('todo')}
      />

      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        task={editingTask}
        defaultProjectId={activeProject?.id ?? projects[0]?.id ?? ''}
        defaultStatus={quickAddStatus}
        projects={projects}
        sprints={sprints}
        users={users}
        onSaved={refreshAll}
      />

      <ProjectModal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onCreated={async (id) => {
          await refreshAll();
          handleNavigate('project', id);
        }}
      />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <WorkspaceApp />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
