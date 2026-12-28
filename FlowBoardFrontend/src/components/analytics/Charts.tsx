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
  backgroundColor: 'rgba(14, 19, 32, 0.96)',
  border: '1px solid rgba(139, 92, 246, 0.35)',
  borderRadius: '12px',
  fontSize: '12px',
  color: '#f8fafc',
  boxShadow: '0 12px 28px rgba(0,0,0,0.4)',
};

export function VelocityChart({ data }: { data: AnalyticsOverview['sprintVelocity'] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }} barGap={6}>
          <defs>
            <linearGradient id="auroraCompleted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity={1} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.85} />
            </linearGradient>
            <linearGradient id="auroraPlanned" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#475569" stopOpacity={0.75} />
              <stop offset="100%" stopColor="#1e293b" stopOpacity={0.5} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#8494ad', fontSize: 11, fontWeight: 500 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis tick={{ fill: '#8494ad', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'rgba(139,92,246,0.08)' }} />
          <Bar
            dataKey="planned"
            name="Planned Pts"
            fill="url(#auroraPlanned)"
            radius={[8, 8, 2, 2]}
            maxBarSize={30}
          />
          <Bar
            dataKey="completed"
            name="Completed Pts"
            fill="url(#auroraCompleted)"
            radius={[8, 8, 2, 2]}
            maxBarSize={30}
          />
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
              innerRadius="62%"
              outerRadius="88%"
              paddingAngle={4}
              cornerRadius={6}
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
      <div className="w-1/2 space-y-2.5 pl-3">
        {data.map((d) => (
          <div key={d.key} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-ink-secondary font-medium">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: d.color, boxShadow: `0 0 8px ${d.color}80` }}
              />
              {d.name}
            </span>
            <span className="font-mono font-bold text-ink-primary">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
