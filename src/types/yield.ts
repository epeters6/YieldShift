export interface YieldSummaryItem {
  protocol: string;
  rate_usd_hr: number;
  status: 'active' | 'polling' | 'error' | 'offline';
  last_updated: string;
}

export interface YieldSummaryResponse {
  best_protocol: string;
  protocols: YieldSummaryItem[];
}

export interface EarningsHistoryItem {
  protocol: string;
  rate_usd_hr: number;
  fetched_at: string;
}
