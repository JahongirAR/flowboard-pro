import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AnalyticsOverview } from '../../types';

const TOOLTIP_STYLE = {
  backgroundColor: '#0f172a',
  border: '1px solid rgba(148,163,184,0.2)',
  borderRadius: '10px',
  fontSize: '12px',
  color: '#f1f5f9',
};

export function VelocityChart({ data }: { data: AnalyticsOverview['sprintVelocity'] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#7c8ca3', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis tick={{ fill: '#7c8ca3', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
          <Bar dataKey="planned" name="Planned Pts" fill="#334155" radius={[6, 6, 0, 0]} maxBarSize={32} />
          <Bar dataKey="completed" name="Completed Pts" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDonutChart({ data }: { data: AnalyticsOverview['statusDistribution'] }) {
  const nonZero = data.filter((d) => d.value > 0);
  return (
    <div className="h-56 w-full flex items-center">
      <div className="w-1/2 h-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={nonZero.length ? nonZero : [{ name: 'Empty', value: 1, color: '#334155' }]}
              dataKey="value"
              nameKey="name"
              innerRadius="58%"
              outerRadius="85%"
              paddingAngle={3}
              stroke="none"
            >
              {(nonZero.length ? nonZero : [{ color: '#334155' }]).map((entry, idx) => (
                <Cell key={idx} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={TOOLTIP_STYLE} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="w-1/2 space-y-2 pl-2">
        {data.map((d) => (
          <div key={d.key} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-ink-secondary">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
              {d.name}
            </span>
            <span className="font-mono font-semibold text-ink-primary">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
