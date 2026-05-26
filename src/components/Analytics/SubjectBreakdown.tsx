// ============================================================
// SubjectBreakdown — Donut/Pie Chart by Subject
// ============================================================

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { SubjectData } from '../../types';

interface SubjectBreakdownProps {
  data: SubjectData[];
}

interface TooltipPayloadItem {
  payload: SubjectData;
  value: number;
}

export default function SubjectBreakdown({ data }: SubjectBreakdownProps) {
  const totalHours = data.reduce((sum, d) => sum + d.hours, 0);

  const CustomTooltip = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: TooltipPayloadItem[];
  }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="glass-strong rounded-lg px-3 py-2 shadow-lg">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {item.subject}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {item.hours}h • {item.tasks} tasks
          </p>
        </div>
      );
    }
    return null;
  };

  if (data.length === 0) {
    return (
      <div className="glass rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
          Subject Breakdown
        </h3>
        <p className="text-center text-sm text-slate-400 dark:text-slate-500 py-8">
          No subject data yet
        </p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
        Subject Breakdown
      </h3>

      <div className="relative h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              dataKey="hours"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            {totalHours.toFixed(1)}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Total Hours
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-4 justify-center">
        {data.map((item) => (
          <div key={item.subject} className="flex items-center gap-1.5">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs text-slate-600 dark:text-slate-400">
              {item.subject}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
