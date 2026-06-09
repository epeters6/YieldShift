import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import type { EarningsHistoryItem } from '../types/yield';

interface EarningsChartProps {
  history: EarningsHistoryItem[];
}

export const EarningsChart: React.FC<EarningsChartProps> = ({ history }) => {
  if (!history || history.length === 0) {
    return (
      <section className="chart-container flex flex-col">
        <div className="chart-header">Earnings Rate ($/hr)</div>
        <div className="flex gap-4 mb-4 text-xs font-data-sm">
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#22D3EE] rounded-sm"></div> <span className="text-text-secondary">io.net</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#818CF8] rounded-sm"></div> <span className="text-text-secondary">Nosana</span></div>
        </div>
        <div className="flex-1 flex items-center justify-center text-text-secondary font-body-sm">
          Collecting data — chart available after first poll cycle
        </div>
      </section>
    );
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return "00:00";
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  // Format data for Recharts
  const chartDataMap = new Map<string, any>();
  
  [...history].reverse().forEach(item => {
    const timeKey = item.fetched_at; 
    const groupKey = formatTime(item.fetched_at);
    
    if (!chartDataMap.has(groupKey)) {
      chartDataMap.set(groupKey, { time: timeKey });
    }
    
    const entry = chartDataMap.get(groupKey);
    if (item.protocol === 'ionet') {
      entry.ionet = item.rate_usd_hr;
    } else if (item.protocol === 'nosana') {
      entry.nosana = item.rate_usd_hr;
    }
  });

  const chartData = Array.from(chartDataMap.values());

  return (
    <section className="chart-container flex flex-col">
      <div className="chart-header">Earnings Rate ($/hr)</div>
      <div className="flex gap-4 mb-4 text-xs font-data-sm">
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#22D3EE] rounded-sm"></div> <span className="text-text-secondary">io.net</span></div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#818CF8] rounded-sm"></div> <span className="text-text-secondary">Nosana</span></div>
      </div>
      <div className="flex-1 min-h-0 relative">
        <div className="absolute inset-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30, 58, 95, 0.5)" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#94A3B8" 
                fontSize={10} 
                tickLine={false}
                axisLine={false}
                tickFormatter={formatTime}
                fontFamily="'JetBrains Mono', monospace"
              />
              <YAxis 
                stroke="#94A3B8" 
                fontSize={10} 
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => val.toFixed(2)}
                fontFamily="'JetBrains Mono', monospace"
              />
              <Line type="monotone" dataKey="ionet" stroke="#22D3EE" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="nosana" stroke="#818CF8" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        {history.length > 0 && history.length < 3 && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#1E293B]/80 text-text-secondary font-body-sm z-10 backdrop-blur-[1px]">
            Collecting data — check back after a few poll cycles
          </div>
        )}
      </div>
    </section>
  );
};
