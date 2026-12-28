import { Mail, Shield } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import type { User } from '../types';

export function TeamPage({ users }: { users: User[] }) {
  return (
    <div className="p-4 lg:p-6 max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {users.map((u) => {
          const w = u.workload ?? { assigned: 0, completed: 0, active: 0, points: 0 };
          const rate = w.assigned > 0 ? Math.round((w.completed / w.assigned) * 100) : 0;
          return (
            <div
              key={u.id}
              className="glass-panel border border-border-subtle rounded-2xl p-5 space-y-4 hover:border-border-strong transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={u.name} color={u.avatarColor} size="lg" />
                  <div>
                    <h3 className="text-sm font-bold text-ink-primary">{u.name}</h3>
                    <p className="text-xs text-ink-muted">{u.title}</p>
                    <p className="text-[11px] text-ink-muted flex items-center gap-1 mt-1">
                      <Mail className="w-3 h-3" />
                      {u.email}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-indigo-500/12 text-indigo-400">
                  <Shield className="w-3 h-3" />
                  {u.role}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 pt-3 border-t border-border-subtle text-center">
                <div>
                  <div className="text-base font-bold text-ink-primary">{w.assigned}</div>
                  <div className="text-[10px] text-ink-muted">Assigned</div>
                </div>
                <div>
                  <div className="text-base font-bold text-sky-400">{w.active}</div>
                  <div className="text-[10px] text-ink-muted">Active</div>
                </div>
                <div>
                  <div className="text-base font-bold text-emerald-400">{w.completed}</div>
                  <div className="text-[10px] text-ink-muted">Done</div>
                </div>
                <div>
                  <div className="text-base font-bold text-indigo-400">{w.points}</div>
                  <div className="text-[10px] text-ink-muted">Points</div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-ink-muted mb-1">
                  <span>Completion Rate</span>
                  <span className="font-mono">{rate}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-elevated overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${rate}%`, backgroundColor: u.avatarColor }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
