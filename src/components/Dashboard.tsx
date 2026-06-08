import React from 'react';
import { useYieldData } from '../hooks/useYieldData';
import { useEarningsHistory } from '../hooks/useEarningsHistory';
import { ProtocolCard } from './ProtocolCard';
import { EarningsChart } from './EarningsChart';
import { OptimizeToggle } from './OptimizeToggle';
import { StatusBar } from './StatusBar';

export const Dashboard: React.FC = () => {
  const { data, loading, error, lastUpdated } = useYieldData();
  const { history } = useEarningsHistory();

  let todayEarnings = 0;
  let activeCount = 0;

  if (data) {
    const now = new Date();
    const hoursElapsedToday = now.getHours() + now.getMinutes() / 60;
    
    data.protocols.forEach(p => {
      if (p.status === 'active') {
        todayEarnings += p.rate_usd_hr * hoursElapsedToday;
        activeCount++;
      }
    });
  }

  const renderContent = () => {
    if (loading && !data) {
      return (
        <main className="content-area">
          <section className="cards-grid">
            <div className="h-[120px] bg-[#1E293B] animate-pulse rounded border border-[#334155]"></div>
            <div className="h-[120px] bg-[#1E293B] animate-pulse rounded border border-[#334155]"></div>
          </section>
          <div className="flex-1 bg-[#1E293B] animate-pulse rounded border border-[#334155]"></div>
        </main>
      );
    }

    const ionetData = data?.protocols.find(p => p.protocol === 'ionet');
    const nosanaData = data?.protocols.find(p => p.protocol === 'nosana');

    return (
      <main className="content-area">
        <section className="cards-grid">
          {ionetData ? <ProtocolCard item={ionetData} /> : <div className="h-[120px] bg-[#1E293B] rounded border border-[#334155]"></div>}
          {nosanaData ? <ProtocolCard item={nosanaData} /> : <div className="h-[120px] bg-[#1E293B] rounded border border-[#334155]"></div>}
        </section>
        <EarningsChart history={history} />
      </main>
    );
  };

  return (
    <div className="dashboard-container">
      <header className="top-nav">
        <div className="brand-logo">
          <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>bolt</span>
          YieldShift
        </div>
        <div className="flex items-center gap-4">
          <div className="stat-pill">
            Today's Earnings: <span className="value">${todayEarnings.toFixed(2)}</span>
          </div>
          <div className="stat-pill">
            Active: <span className="value">{loading && !data ? '—' : activeCount}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <OptimizeToggle />
          <div className="flex gap-2 text-[#bbc9cd]">
            <span className="material-symbols-outlined hover:text-[#22d3ee] transition-colors cursor-pointer" title="notifications">notifications</span>
            <span className="material-symbols-outlined hover:text-[#22d3ee] transition-colors cursor-pointer" title="account_circle">account_circle</span>
          </div>
        </div>
      </header>

      {renderContent()}

      <StatusBar 
        sidecarConnected={!!data && !error} 
        lastUpdated={lastUpdated} 
        error={error} 
      />
    </div>
  );
};
