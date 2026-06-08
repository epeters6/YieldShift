import React, { useEffect, useState } from 'react';

interface StatusBarProps {
  sidecarConnected: boolean;
  lastUpdated: Date | null;
  error: string | null;
}

export const StatusBar: React.FC<StatusBarProps> = ({ sidecarConnected, lastUpdated, error }) => {
  const [secondsAgo, setSecondsAgo] = useState<number>(0);

  useEffect(() => {
    if (!lastUpdated) return;
    
    const tick = () => {
      setSecondsAgo(Math.floor((new Date().getTime() - lastUpdated.getTime()) / 1000));
    };
    
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [lastUpdated]);

  return (
    <footer className="footer">
      <div className={`status-indicator ${error || !sidecarConnected ? 'error' : ''}`}>
        <div className={`pulse-dot ${error || !sidecarConnected ? 'error' : ''}`}></div>
        Sidecar: {sidecarConnected && !error ? 'CONNECTED' : 'DISCONNECTED'}
      </div>
      <div className={`footer-center ${error ? 'error' : ''}`}>
        {error 
          ? "Data error — showing last known values"
          : lastUpdated ? `Last refresh: ${secondsAgo} seconds ago` : "Waiting for data..."}
      </div>
      <div className="footer-right">
        YieldShift v0.1.0
      </div>
    </footer>
  );
};
