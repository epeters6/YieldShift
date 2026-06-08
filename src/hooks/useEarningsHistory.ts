import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { EarningsHistoryItem } from '../types/yield';

export function useEarningsHistory() {
  const [history, setHistory] = useState<EarningsHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchHistory = async () => {
      try {
        const data = await invoke<EarningsHistoryItem[]>('get_earnings_history', { hours: 24 });
        if (mounted) {
          setHistory(data);
        }
      } catch (error) {
        console.error("Failed to fetch earnings history:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchHistory();
    const interval = setInterval(fetchHistory, 300000); // 5 minutes

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return { history, loading };
}
