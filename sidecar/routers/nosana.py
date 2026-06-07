from fastapi import APIRouter, Request, HTTPException
from typing import List
from models.yield_models import NosanaNetworkStats, YieldSummaryItem
from db.database import engine
from sqlalchemy import text
from datetime import datetime, timedelta, timezone

router = APIRouter(prefix="/yield/nosana")

@router.get("/network", response_model=NosanaNetworkStats)
async def get_network_stats(request: Request):
    service = request.app.state.nosana_service
    try:
        job_price_lamports, active_job_count, queue_depth = await service.fetch_market_state()
        sol_price = await service.sol_price_service.get_price_usd()
        rate = (float(job_price_lamports) / 1e9) * sol_price * 3600.0
        return NosanaNetworkStats(
            job_price_usd_per_hour=rate,
            active_job_count=active_job_count,
            market_queue_depth=queue_depth,
            sol_price_usd=sol_price,
            fetched_at=datetime.now(timezone.utc)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history", response_model=List[YieldSummaryItem])
async def get_history(request: Request, hours: int = 24):
    service = request.app.state.nosana_service
    cutoff = (datetime.now(timezone.utc) - timedelta(hours=hours)).isoformat()
    
    async with engine.connect() as conn:
        result = await conn.execute(
            text("""
                SELECT rate_usd_hr, fetched_at 
                FROM earnings_log 
                WHERE protocol = 'nosana' AND fetched_at >= :cutoff
                ORDER BY fetched_at DESC
            """),
            {"cutoff": cutoff}
        )
        rows = result.fetchall()
        
    items = []
    for row in rows:
        items.append(
            YieldSummaryItem(
                protocol="nosana",
                rate_usd_hr=row[0],
                status=service.current_status,
                last_updated=datetime.fromisoformat(row[1])
            )
        )
    return items
