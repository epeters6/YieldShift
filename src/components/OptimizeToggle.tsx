import React, { useEffect, useState } from 'react';

export const OptimizeToggle: React.FC = () => {
  const [isOn, setIsOn] = useState(() => {
    const saved = localStorage.getItem('yieldshift_optimizer_enabled');
    return saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('yieldshift_optimizer_enabled', isOn.toString());
  }, [isOn]);

  return (
    <div 
      className={`toggle-switch ${isOn ? 'on' : ''}`}
      onClick={() => setIsOn(!isOn)}
      title="Auto-switching coming in Phase 2"
    >
      {isOn && <span className="toggle-text">Optimizing Hardware</span>}
      {!isOn && <span className="toggle-text off">Optimizer Off</span>}
      <div className={`toggle-knob ${!isOn ? 'off' : ''}`}></div>
    </div>
  );
};
