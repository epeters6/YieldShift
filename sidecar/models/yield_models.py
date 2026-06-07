from pydantic import BaseModel
from datetime import datetime

class IoNetNetworkStats(BaseModel):
    protocol: str = 'ionet'
    avg_gpu_price_per_hour_usd: float
    total_active_devices: int
    network_utilization_pct: float
    fetched_at: datetime

class IoNetDeviceEarnings(BaseModel):
    protocol: str = 'ionet'
    device_id: str
    hourly_earnings_usd: float
    total_earnings_usd: float
    uptime_percentage: float
    fetched_at: datetime

class YieldSummaryItem(BaseModel):
    protocol: str
    rate_usd_hr: float
    status: str   # 'active' | 'polling' | 'error' | 'offline'
    last_updated: datetime
