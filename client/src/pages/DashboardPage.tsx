import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderKanban,
  Layers,
  TrendingUp,
} from 'lucide-react';
import { StatusDonutChart, VelocityChart } from '../components/analytics/Charts';
import { Avatar } from '../components/ui/Avatar';
import { PriorityBadge } from '../components/ui/Badge';
import type { ActivityLog, AnalyticsOverview } from '../types';
import { cn, formatRelativeTime, formatShortDate } from '../utils/format';

interface DashboardPageProps {
  analytics: AnalyticsOverview | null;
  activities: ActivityLog[];
  onOpenProject: (projectId: string) => void;
}

export function DashboardPage({ analytics, activities, onOpenProject }: DashboardPageProps) {
  if (!analytics) {
    return (
      <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-surface border border-border-subtle animate-pulse" />
        ))}
      </div>
    );
  }

  const { kpis } = analytics;

  const kpiCards = [
    {
      label: 'Total Tasks',
      value: kpis.totalTasks,
      sub: `${kpis.totalPoints} story points across ${kpis.projectCount} projects`,
      icon: Layers,
      accent: 'text-indigo-400 bg-indigo-500/12',
    },
    {
      label: 'Completed',
      value: `${kpis.completionRate}%`,
      sub: `${kpis.completedTasks} of ${kpis.totalTasks} tasks shipped`,
      icon: CheckCircle2,
      accent: 'text-emerald-400 bg-emerald-500/12',
    },
    {
      label: 'In Progress',
      value: kpis.inProgressTasks,
      sub: `${kpis.activeSprintCount} active sprints running`,
      icon: Clock,
      accent: 'text-sky-400 bg-sky-500/12',
    },
    {
      label: 'Overdue',
      value: kpis.overdueTasks,
      sub: kpis.overdueTasks > 0 ? 'Needs immediate attention' : 'All deadlines on track',
      icon: AlertTriangle,
      accent: kpis.overdueTasks > 0 ? 'text-rose-400 bg-rose-500/12' : 'text-emerald-400 bg-emerald-500/12',
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="bg-surface border border-border-subtle rounded-2xl p-5 hover:border-border-strong transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-ink-muted">{card.label}</span>
              <span className={cn('p-2 rounded-xl', card.accent)}>
                <card.icon className="w-4 h-4" />
              </span>
            </div>
            <div className="text-3xl font-bold text-ink-primary tracking-tight">{card.value}</div>
            <div className="text-[11px] text-ink-muted mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-surface border border-border-subtle rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-ink-primary flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                Sprint Velocity
              </h3>
              <p className="text-xs text-ink-muted">Planned vs completed story points per sprint</p>
            </div>
          </div>
          <VelocityChart data={analytics.sprintVelocity} />
        </div>

        <div className="bg-surface border border-border-subtle rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-ink-primary mb-1">Status Distribution</h3>
          <p className="text-xs text-ink-muted mb-3">Current workflow balance</p>
          <StatusDonutChart data={analytics.statusDistribution} />
        </div>
      </div>

      {/* Project Progress + Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-surface border border-border-subtle rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-ink-primary flex items-center gap-2 mb-4">
            <FolderKanban className="w-4 h-4 text-cyan-400" />
            Project Progress
          </h3>
          <div className="space-y-4">
            {analytics.byProject.map((p) => (
              <button
                key={p.id}
                onClick={() => onOpenProject(p.id)}
                className="w-full text-left group"
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="flex items-center gap-2 font-medium text-ink-primary group-hover:text-indigo-400 transition-colors">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: p.color }} />
                    {p.name}
                    <span className="font-mono text-[10px] text-ink-muted">{p.key}</span>
                  </span>
                  <span className="text-ink-muted font-mono">
                    {p.completed}/{p.total} ({p.rate}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-surface-elevated overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${p.rate}%`, backgroundColor: p.color }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-surface border border-border-subtle rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-ink-primary mb-4">Priority Breakdown</h3>
          <div className="space-y-3.5">
            {analytics.priorityBreakdown.map((item) => {
              const pct = kpis.totalTasks > 0 ? Math.round((item.count / kpis.totalTasks) * 100) : 0;
              return (
                <div key={item.key}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-ink-secondary">{item.name}</span>
                    <span className="font-mono text-ink-muted">
                      {item.count} tasks ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-elevated overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Deadlines & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-surface border border-border-subtle rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-ink-primary flex items-center gap-2 mb-4">
            <CalendarClock className="w-4 h-4 text-amber-400" />
            Upcoming Deadlines
          </h3>
          <div className="space-y-2.5">
            {analytics.upcomingDeadlines.map((d) => (
              <div
                key={d.id}
                onClick={() => onOpenProject(d.projectId)}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-elevated/60 hover:bg-surface-elevated border border-border-subtle cursor-pointer transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-indigo-400">{d.key}</span>
                    <PriorityBadge priority={d.priority} />
                  </div>
                  <div className="text-xs font-medium text-ink-primary truncate mt-1">{d.title}</div>
                </div>
                <span
                  className={cn(
                    'text-[11px] font-mono px-2 py-1 rounded-lg shrink-0',
                    d.isOverdue
                      ? 'bg-rose-500/15 text-rose-400 font-semibold'
                      : 'bg-surface text-ink-muted',
                  )}
                >
                  {formatShortDate(d.dueDate)}
                </span>
              </div>
            ))}
            {analytics.upcomingDeadlines.length === 0 && (
              <p className="text-xs text-ink-muted py-4 text-center">No upcoming deadlines.</p>
            )}
          </div>
        </div>

        <div className="bg-surface border border-border-subtle rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-ink-primary flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-emerald-400" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {activities.slice(0, 6).map((a) => (
              <div key={a.id} className="flex items-start gap-3">
                <Avatar name={a.user?.name ?? 'User'} color={a.user?.avatarColor} size="sm" />
                <div className="flex-1 min-w-0 text-xs">
                  <p className="text-ink-secondary">
                    <span className="font-semibold text-ink-primary">{a.user?.name ?? 'Someone'}</span>{' '}
                    {a.action}{' '}
                    <span className="font-mono text-indigo-400">{a.entityTitle}</span>
                  </p>
                  {a.details && <p className="text-ink-muted truncate mt-0.5">{a.details}</p>}
                </div>
                <span className="text-[10px] text-ink-muted shrink-0">
                  {formatRelativeTime(a.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
