import React, { useState } from 'react';
import { Transaction } from '../types';

interface GroupedData {
  key: string;
  label: string;
  savings: number;
  loans: number;
  interest: number;
}

interface MonthlyChartsProps {
  transactions: Transaction[];
}

export default function MonthlyCharts({ transactions }: MonthlyChartsProps) {
  const [chartType, setChartType] = useState<'savingsAndLoans' | 'interestPaid'>('savingsAndLoans');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Group transaction details by Month/Year and sort chronologically
  const groupData = (): GroupedData[] => {
    const mapObj: { [key: string]: { savings: number; loans: number; interest: number; label: string } } = {};

    transactions.forEach(tx => {
      const year = tx.year;
      const month = tx.month;
      const key = `${year}-${month.toString().padStart(2, '0')}`;
      const label = `ខែ ${month}/${year}`;

      if (!mapObj[key]) {
        mapObj[key] = { savings: 0, loans: 0, interest: 0, label };
      }
      mapObj[key].savings += tx.savings;
      mapObj[key].loans += tx.loanIssued;
      mapObj[key].interest += tx.interestPaid;
    });

    // Sort chronologically
    return Object.keys(mapObj)
      .sort((a,b) => a.localeCompare(b))
      .map(key => ({
        key,
        label: mapObj[key].label,
        savings: mapObj[key].savings,
        loans: mapObj[key].loans,
        interest: mapObj[key].interest,
      }))
      .slice(-12); // Show last 12 active months
  };

  const chartData = groupData();

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-200">
        <p className="text-slate-400 font-sans text-sm">មិនមានទិន្នន័យដ្យាក្រាមទេ</p>
      </div>
    );
  }

  // Find max values for adaptive scale
  const maxSavingsAndLoans = Math.max(...chartData.map(d => Math.max(d.savings, d.loans)), 100000);
  const maxInterest = Math.max(...chartData.map(d => d.interest), 10000);

  // SVG parameters
  const width = 800;
  const height = 280;
  const paddingX = 60;
  const paddingY = 30;
  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  // Format currency
  const formatValue = (val: number) => {
    if (val >= 1000000) {
      return `${(val / 1000000).toFixed(1)}M ៛`;
    }
    if (val >= 1000) {
      return `${(val / 1000).toFixed(0)}K ៛`;
    }
    return `${val} ៛`;
  };

  return (
    <div id="chart-section" className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 tracking-tight font-sans">
            ដ្យាក្រាមនិន្នាការហិរញ្ញវត្ថុ
          </h3>
          <p className="text-xs text-slate-400 font-sans">បង្ហាញស្ថិតិនៃ ១២ ខែចុងក្រោយ</p>
        </div>
        <div className="flex rounded-xl bg-slate-100 dark:bg-slate-900/60 p-0.5">
          <button
            onClick={() => setChartType('savingsAndLoans')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all font-sans cursor-pointer ${
              chartType === 'savingsAndLoans'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            ប្រាក់សន្សំ និង កម្ចី
          </button>
          <button
            onClick={() => setChartType('interestPaid')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all font-sans cursor-pointer ${
              chartType === 'interestPaid'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            ការប្រាក់ប្រមូលបាន
          </button>
        </div>
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[650px] font-mono text-[10px]"
          id="svg-metric-trend"
        >
          {/* Gradients definitions */}
          <defs>
            <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="loansGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="interestGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid Lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
            const y = paddingY + chartHeight * (1 - ratio);
            const currentMax = chartType === 'savingsAndLoans' ? maxSavingsAndLoans : maxInterest;
            return (
              <g key={index}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={width - paddingX}
                  y2={y}
                  stroke="#f1f5f9"
                  strokeWidth="1"
                  className="dark:stroke-slate-900"
                />
                <text
                  x={paddingX - 10}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-600 font-mono text-[9px]"
                >
                  {formatValue(currentMax * ratio)}
                </text>
              </g>
            );
          })}

          {/* X Axis Labels */}
          {chartData.map((d, index) => {
            const step = chartWidth / (chartData.length - 1 || 1);
            const x = paddingX + index * step;
            return (
              <g key={index}>
                <line
                  x1={x}
                  y1={paddingY}
                  x2={x}
                  y2={height - paddingY}
                  stroke={hoverIndex === index ? '#10b981' : '#f1f5f9'}
                  strokeOpacity={hoverIndex === index ? 0.25 : 0.05}
                  strokeWidth={hoverIndex === index ? 2 : 1}
                  className="dark:stroke-slate-800"
                />
                <text
                  x={x}
                  y={height - paddingY + 15}
                  textAnchor="middle"
                  className="fill-slate-400 dark:fill-slate-500 font-sans text-[9px] cursor-pointer"
                  onClick={() => setHoverIndex(index)}
                >
                  {d.label.replace('ខែ ', '')}
                </text>
                {/* Invisible hover trigger column */}
                <rect
                  x={x - step / 2}
                  y={paddingY}
                  width={step}
                  height={chartHeight}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIndex(index)}
                  onMouseLeave={() => setHoverIndex(null)}
                />
              </g>
            );
          })}

          {/* Area / Lines Drawing */}
          {chartType === 'savingsAndLoans' ? (
            <>
              {/* Savings Area */}
              <polygon
                points={`${paddingX},${height - paddingY} ${chartData
                  .map((d, i) => {
                    const step = chartWidth / (chartData.length - 1 || 1);
                    const x = paddingX + i * step;
                    const y = paddingY + chartHeight * (1 - d.savings / maxSavingsAndLoans);
                    return `${x},${y}`;
                  })
                  .join(' ')} ${width - paddingX},${height - paddingY}`}
                fill="url(#savingsGrad)"
              />
              {/* Savings Path */}
              <path
                d={chartData
                  .map((d, i) => {
                    const step = chartWidth / (chartData.length - 1 || 1);
                    const x = paddingX + i * step;
                    const y = paddingY + chartHeight * (1 - d.savings / maxSavingsAndLoans);
                    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#10b981"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Loans Area */}
              <polygon
                points={`${paddingX},${height - paddingY} ${chartData
                  .map((d, i) => {
                    const step = chartWidth / (chartData.length - 1 || 1);
                    const x = paddingX + i * step;
                    const y = paddingY + chartHeight * (1 - d.loans / maxSavingsAndLoans);
                    return `${x},${y}`;
                  })
                  .join(' ')} ${width - paddingX},${height - paddingY}`}
                fill="url(#loansGrad)"
              />
              {/* Loans Path */}
              <path
                d={chartData
                  .map((d, i) => {
                    const step = chartWidth / (chartData.length - 1 || 1);
                    const x = paddingX + i * step;
                    const y = paddingY + chartHeight * (1 - d.loans / maxSavingsAndLoans);
                    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <>
              {/* Interest Area */}
              <polygon
                points={`${paddingX},${height - paddingY} ${chartData
                  .map((d, i) => {
                    const step = chartWidth / (chartData.length - 1 || 1);
                    const x = paddingX + i * step;
                    const y = paddingY + chartHeight * (1 - d.interest / maxInterest);
                    return `${x},${y}`;
                  })
                  .join(' ')} ${width - paddingX},${height - paddingY}`}
                fill="url(#interestGrad)"
              />
              {/* Interest Path */}
              <path
                d={chartData
                  .map((d, i) => {
                    const step = chartWidth / (chartData.length - 1 || 1);
                    const x = paddingX + i * step;
                    const y = paddingY + chartHeight * (1 - d.interest / maxInterest);
                    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Interactive Highlight Nodes */}
          {chartData.map((d, i) => {
            const step = chartWidth / (chartData.length - 1 || 1);
            const x = paddingX + i * step;

            if (chartType === 'savingsAndLoans') {
              const ySavings = paddingY + chartHeight * (1 - d.savings / maxSavingsAndLoans);
              const yLoans = paddingY + chartHeight * (1 - d.loans / maxSavingsAndLoans);
              const isSelected = hoverIndex === i;

              return (
                <g key={i}>
                  <circle
                    cx={x}
                    cy={ySavings}
                    r={isSelected ? 6 : 4}
                    fill="#10b981"
                    className="stroke-white dark:stroke-slate-950 stroke-2 cursor-pointer transition-all duration-150"
                  />
                  <circle
                    cx={x}
                    cy={yLoans}
                    r={isSelected ? 6 : 4}
                    fill="#f59e0b"
                    className="stroke-white dark:stroke-slate-950 stroke-2 cursor-pointer transition-all duration-150"
                  />
                </g>
              );
            } else {
              const yInt = paddingY + chartHeight * (1 - d.interest / maxInterest);
              const isSelected = hoverIndex === i;

              return (
                <circle
                  key={i}
                  cx={x}
                  cy={yInt}
                  r={isSelected ? 6 : 4}
                  fill="#3b82f6"
                  className="stroke-white dark:stroke-slate-950 stroke-2 cursor-pointer transition-all duration-150"
                />
              );
            }
          })}
        </svg>
      </div>

      {/* Floating dynamic rich details container */}
      <div className="mt-4 flex flex-wrap items-center justify-between text-xs gap-4 border-t border-slate-50 dark:border-slate-900 pt-4" id="chart-legend">
        <div className="flex gap-4">
          {chartType === 'savingsAndLoans' ? (
            <>
              <div className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-full bg-emerald-500"></span>
                <span className="text-slate-600 dark:text-slate-400 font-sans">ប្រាក់សន្សំប្រចាំខែ (Savings)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-full bg-amber-500"></span>
                <span className="text-slate-600 dark:text-slate-400 font-sans">កម្ចីសរុបប្រចាំខែ (Loans)</span>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-full bg-blue-500"></span>
              <span className="text-slate-600 dark:text-slate-400 font-sans">ការប្រាក់ប្រមូលបាន (Interest Collected)</span>
            </div>
          )}
        </div>

        {hoverIndex !== null && (
          <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 px-3 py-1.5 rounded-lg animate-fade-in font-sans">
            <span className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
              {chartData[hoverIndex].label}
            </span>
            <div className="space-y-0.5 text-[11px] font-mono">
              {chartType === 'savingsAndLoans' ? (
                <>
                  <div className="text-emerald-600 dark:text-emerald-400">
                    សន្សំ: {chartData[hoverIndex].savings.toLocaleString()} ៛
                  </div>
                  <div className="text-amber-600 dark:text-amber-500">
                    កម្ចី: {chartData[hoverIndex].loans.toLocaleString()} ៛
                  </div>
                </>
              ) : (
                <div className="text-blue-600 dark:text-blue-400">
                  ការប្រាក់: {chartData[hoverIndex].interest.toLocaleString()} ៛
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
