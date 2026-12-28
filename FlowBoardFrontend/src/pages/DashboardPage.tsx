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
          <div key={i} className="h-32 rounded-2xl aurora-card animate-pulse" />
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
      iconClass: 'from-violet-600 to-indigo-500 shadow-violet-600/35',
      orb: 'bg-violet-500/20',
    },
    {
      label: 'Completed',
      value: `${kpis.completionRate}%`,
      sub: `${kpis.completedTasks} of ${kpis.totalTasks} tasks shipped`,
      icon: CheckCircle2,
      iconClass: 'from-emerald-500 to-teal-400 shadow-emerald-500/35',
      orb: 'bg-emerald-500/20',
    },
    {
      label: 'In Progress',
      value: kpis.inProgressTasks,
      sub: `${kpis.activeSprintCount} active sprints running`,
      icon: Clock,
      iconClass: 'from-sky-500 to-cyan-400 shadow-sky-500/35',
      orb: 'bg-cyan-500/20',
    },
    {
      label: 'Overdue',
      value: kpis.overdueTasks,
      sub: kpis.overdueTasks > 0 ? 'Needs immediate attention' : 'All deadlines on track',
      icon: AlertTriangle,
      iconClass:
        kpis.overdueTasks > 0
          ? 'from-rose-500 to-orange-500 shadow-rose-500/35'
          : 'from-emerald-500 to-teal-400 shadow-emerald-500/35',
      orb: kpis.overdueTasks > 0 ? 'bg-rose-500/20' : 'bg-emerald-500/20',
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="relative overflow-hidden aurora-card rounded-2xl p-5 hover:border-border-strong transition-all duration-200 hover:-translate-y-0.5"
          >
            <div
              className={cn(
                'pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl',
                card.orb,
              )}
            />
            <div className="relative flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                {card.label}
              </span>
              <span
                className={cn(
                  'p-2.5 rounded-xl bg-gradient-to-br text-white shadow-lg',
                  card.iconClass,
                )}
              >
                <card.icon className="w-4 h-4" />
              </span>
            </div>
            <div className="relative text-3xl font-extrabold text-ink-primary tracking-tight">
              {card.value}
            </div>
            <div className="relative text-[11px] text-ink-muted mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 aurora-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-violet-400" />
                Sprint Velocity
              </h3>
              <p className="text-xs text-ink-muted">Planned vs completed story points per sprint</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-ink-muted">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-500/70" />
                Planned
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-r from-violet-500 to-cyan-400" />
                Completed
              </span>
            </div>
          </div>
          <VelocityChart data={analytics.sprintVelocity} />
        </div>

        <div className="aurora-card rounded-2xl p-5">
          <h3 className="text-sm font-bold text-ink-primary mb-1">Status Distribution</h3>
          <p className="text-xs text-ink-muted mb-3">Live workflow balance across boards</p>
          <StatusDonutChart data={analytics.statusDistribution} />
        </div>
      </div>

      {/* Project Progress + Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="aurora-card rounded-2xl p-5">
          <h3 className="text-sm font-bold text-ink-primary flex items-center gap-2 mb-4">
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
                  <span className="flex items-center gap-2 font-semibold text-ink-primary group-hover:text-violet-400 transition-colors">
                    <span
                      className="w-2.5 h-2.5 rounded-md"
                      style={{ backgroundColor: p.color, boxShadow: `0 0 8px ${p.color}88` }}
                    />
                    {p.name}
                    <span className="font-mono text-[10px] text-ink-muted">{p.key}</span>
                  </span>
                  <span className="text-ink-muted font-mono">
                    {p.completed}/{p.total} ({p.rate}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${p.rate}%`,
                      background: `linear-gradient(90deg, ${p.color}, ${p.color}cc)`,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="aurora-card rounded-2xl p-5">
          <h3 className="text-sm font-bold text-ink-primary mb-4">Priority Breakdown</h3>
          <div className="space-y-3.5">
            {analytics.priorityBreakdown.map((item) => {
              const pct = kpis.totalTasks > 0 ? Math.round((item.count / kpis.totalTasks) * 100) : 0;
              return (
                <div key={item.key}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-ink-secondary">{item.name}</span>
                    <span className="font-mono text-ink-muted">
                      {item.count} tasks ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-surface-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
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
        <div className="aurora-card rounded-2xl p-5">
          <h3 className="text-sm font-bold text-ink-primary flex items-center gap-2 mb-4">
            <CalendarClock className="w-4 h-4 text-amber-400" />
            Upcoming Deadlines
          </h3>
          <div className="space-y-2.5">
            {analytics.upcomingDeadlines.map((d) => (
              <div
                key={d.id}
                onClick={() => onOpenProject(d.projectId)}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-elevated/70 hover:bg-surface-elevated border border-border-subtle hover:border-violet-500/35 cursor-pointer transition-all"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-violet-400">
                      {d.key}
                    </span>
                    <PriorityBadge priority={d.priority} />
                  </div>
                  <div className="text-xs font-medium text-ink-primary truncate mt-1">{d.title}</div>
                </div>
                <span
                  className={cn(
                    'text-[11px] font-mono px-2.5 py-1 rounded-lg shrink-0 border',
                    d.isOverdue
                      ? 'bg-rose-500/15 text-rose-400 border-rose-500/30 font-semibold'
                      : 'bg-surface text-ink-muted border-border-subtle',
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

        <div className="aurora-card rounded-2xl p-5">
          <h3 className="text-sm font-bold text-ink-primary flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-emerald-400" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {activities.slice(0, 6).map((a) => (
              <div key={a.id} className="flex items-start gap-3">
                <Avatar name={a.user?.name ?? 'User'} color={a.user?.avatarColor} size="sm" />
                <div className="flex-1 min-w-0 text-xs">
                  <p className="text-ink-secondary">
                    <span className="font-semibold text-ink-primary">
                      {a.user?.name ?? 'Someone'}
                    </span>{' '}
                    {a.action}{' '}
                    <span className="font-mono font-semibold text-violet-400">{a.entityTitle}</span>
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
