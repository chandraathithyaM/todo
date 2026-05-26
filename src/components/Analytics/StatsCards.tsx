// ============================================================
// StatsCards — Key Analytics Metrics Grid
// ============================================================

import { motion } from 'framer-motion';
import { Flame, Clock, CheckCircle2, TrendingUp } from 'lucide-react';
import type { AnalyticsData } from '../../types';

interface StatsCardsProps {
  data: AnalyticsData;
}

const cards = [
  {
    key: 'streak',
    icon: Flame,
    color: 'text-orange-500',
    bgColor: 'bg-orange-50 dark:bg-orange-950/30',
    label: 'Current Streak',
    getValue: (d: AnalyticsData) => `${d.currentStreak}`,
    suffix: 'days',
  },
  {
    key: 'hours',
    icon: Clock,
    color: 'text-indigo-500',
    bgColor: 'bg-indigo-50 dark:bg-indigo-950/30',
    label: 'Study Hours',
    getValue: (d: AnalyticsData) => `${d.totalHours}`,
    suffix: 'hrs',
  },
  {
    key: 'tasks',
    icon: CheckCircle2,
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
    label: 'Completed',
    getValue: (d: AnalyticsData) => `${d.completedTasks}`,
    suffix: 'tasks',
  },
  {
    key: 'rate',
    icon: TrendingUp,
    color: 'text-purple-500',
    bgColor: 'bg-purple-50 dark:bg-purple-950/30',
    label: 'Completion Rate',
    getValue: (d: AnalyticsData) => `${d.completionRate}`,
    suffix: '%',
  },
];

export default function StatsCards({ data }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {cards.map((card, index) => (
        <motion.div
          key={card.key}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="glass rounded-2xl p-4"
        >
          <div className={`w-9 h-9 rounded-xl ${card.bgColor} flex items-center justify-center mb-3`}>
            <card.icon className={`w-4.5 h-4.5 ${card.color}`} />
          </div>
          <div className="flex items-baseline gap-1">
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.1 + 0.3 }}
              className="text-2xl font-bold text-slate-900 dark:text-white"
            >
              {card.getValue(data)}
            </motion.span>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              {card.suffix}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {card.label}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
