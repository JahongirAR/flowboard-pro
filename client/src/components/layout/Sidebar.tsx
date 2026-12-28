import {
  FolderKanban,
  LayoutDashboard,
  Layers,
  LogOut,
  Moon,
  Plus,
  Settings,
  Sun,
  Users,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import type { Project } from '../../types';
import { cn } from '../../utils/format';
import { Avatar } from '../ui/Avatar';

export type NavRoute = 'dashboard' | 'project' | 'sprints' | 'team' | 'settings';

interface SidebarProps {
  activeRoute: NavRoute;
  activeProjectId: string | null;
  projects: Project[];
  onNavigate: (route: NavRoute, projectId?: string) => void;
  onNewProject: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeRoute,
  activeProjectId,
  projects,
  onNavigate,
  onNewProject,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const navItems: Array<{ id: NavRoute; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'sprints', label: 'Sprints & Backlog', icon: <Layers className="w-4 h-4" /> },
    { id: 'team', label: 'Team & Workload', icon: <Users className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleNav = (route: NavRoute, projectId?: string) => {
    onNavigate(route, projectId);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-40 w-64 bg-surface border-r border-border-subtle flex flex-col shrink-0 transition-transform duration-200',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-border-subtle shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Zap className="w-4 h-4 text-white fill-white/20" />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-sm text-ink-primary tracking-tight">FlowBoard Pro</div>
            <div className="text-[10px] text-ink-muted font-medium">Agile Workspace</div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            <div className="px-2.5 mb-2 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Workspace
            </div>
            <nav className="space-y-0.5">
              {navItems.map((item) => {
                const active = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors',
                      active
                        ? 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400'
                        : 'text-ink-secondary hover:bg-surface-elevated hover:text-ink-primary',
                    )}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="px-2.5 mb-2 flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                Projects ({projects.length})
              </span>
              <button
                onClick={onNewProject}
                title="New Project"
                className="p-0.5 rounded hover:bg-surface-elevated text-ink-muted hover:text-ink-primary transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-0.5">
              {projects.map((p) => {
                const active = activeRoute === 'project' && activeProjectId === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleNav('project', p.id)}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors group',
                      active
                        ? 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400'
                        : 'text-ink-secondary hover:bg-surface-elevated hover:text-ink-primary',
                    )}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="truncate flex-1 text-left">{p.name}</span>
                    <span className="text-[10px] font-mono text-ink-muted bg-surface-elevated px-1.5 py-0.5 rounded">
                      {p.stats?.totalTasks ?? 0}
                    </span>
                  </button>
                );
              })}
              {projects.length === 0 && (
                <button
                  onClick={onNewProject}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-ink-muted border border-dashed border-border-strong hover:border-indigo-500/50 hover:text-indigo-400"
                >
                  <FolderKanban className="w-3.5 h-3.5" />
                  Create your first project
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border-subtle space-y-2 shrink-0">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-ink-secondary hover:bg-surface-elevated transition-colors"
          >
            <span className="flex items-center gap-2">
              {theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-ink-muted">Switch</span>
          </button>

          {user && (
            <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-surface-elevated border border-border-subtle">
              <Avatar name={user.name} color={user.avatarColor} size="md" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-ink-primary truncate">{user.name}</div>
                <div className="text-[10px] text-ink-muted truncate">{user.title}</div>
              </div>
              <button
                onClick={logout}
                title="Sign out"
                className="p-1.5 rounded-lg text-ink-muted hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
