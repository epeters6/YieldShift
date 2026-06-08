import React from 'react';
import type { YieldSummaryItem } from '../types/yield';

interface ProtocolCardProps {
  item: YieldSummaryItem;
}

export const ProtocolCard: React.FC<ProtocolCardProps> = ({ item }) => {
  const isActive = item.status === 'active';
  const isStandby = item.status === 'polling';
  const isError = item.status === 'error';
  const isOffline = item.status === 'offline';

  let badgeClass = '';
  if (isActive) badgeClass = 'active';
  if (isStandby) badgeClass = 'standby';
  if (isError) badgeClass = 'error';
  if (isOffline) badgeClass = 'offline';

  const rate = item.rate_usd_hr.toFixed(2);
  const estimate = (item.rate_usd_hr * 24).toFixed(2);

  return (
    <div className={`protocol-card ${isActive ? 'active' : ''}`}>
      <div className="card-header">
        <span className="card-title">{item.protocol === 'ionet' ? 'io.net' : item.protocol}</span>
        <span className={`status-badge ${badgeClass}`}>
          {item.status.toUpperCase()}
        </span>
      </div>
      <div className={`rate-display ${!isActive ? 'dimmed' : ''}`}>
        ${rate} / hr
      </div>
      <div className="estimate-text">
        24h estimate: ${estimate}
      </div>
    </div>
  );
};
