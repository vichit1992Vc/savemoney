import React from 'react';
import { motion } from 'motion/react';

interface MetricCardProps {
  id: string;
  title: string;
  value: string;
  subValue?: string;
  icon: React.ReactNode;
  color: 'emerald' | 'amber' | 'blue' | 'purple' | 'slate';
}

export default function MetricCard({ id, title, value, subValue, icon, color }: MetricCardProps) {
  const colorMap = {
    emerald: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/20',
      iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
      border: 'border-emerald-100 dark:border-emerald-900/30',
      badge: 'text-emerald-700 bg-emerald-50'
    },
    amber: {
      bg: 'bg-amber-50 dark:bg-amber-950/20',
      iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      border: 'border-amber-100 dark:border-amber-900/30',
      badge: 'text-amber-700 bg-amber-50'
    },
    blue: {
      bg: 'bg-blue-50 dark:bg-blue-950/20',
      iconBg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      border: 'border-blue-100 dark:border-blue-900/30',
      badge: 'text-blue-700 bg-blue-50'
    },
    purple: {
      bg: 'bg-purple-50 dark:bg-purple-950/20',
      iconBg: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      border: 'border-purple-100 dark:border-purple-900/30',
      badge: 'text-purple-700 bg-purple-50'
    },
    slate: {
      bg: 'bg-slate-50 dark:bg-slate-950/20',
      iconBg: 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400',
      border: 'border-slate-100 dark:border-slate-900/30',
      badge: 'text-slate-700 bg-slate-50'
    }
  };

  const selectedColor = colorMap[color];

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800/80 p-6 shadow-xs backdrop-blur-sm transition-all duration-350 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700"
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1.5 flex-1 min-w-0 pr-3">
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 font-sans truncate">
            {title}
          </p>
          <h3 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 font-mono truncate">
            {value}
          </h3>
          {subValue && (
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-sans truncate">
              {subValue}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-2xl ${selectedColor.iconBg} transition-all duration-300 hover:scale-110 flex-shrink-0 shadow-xs`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
