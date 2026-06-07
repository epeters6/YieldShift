from fastapi import APIRouter, Request, HTTPException
from typing import List
from models.yield_models import IoNetNetworkStats, IoNetDeviceEarnings, YieldSummaryItem
from db.database import engine
from sqlalchemy import text
from datetime import datetime, timedelta, timezone
import json
import httpx

router = APIRouter(prefix="/yield/ionet")

@router.get("/network", response_model=IoNetNetworkStats)
async def get_network_stats(request: Request):
    service = request.app.state.ionet_service
    try:
        return await service.fetch_network_stats()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/device/{device_id}", response_model=IoNetDeviceEarnings)
async def get_device_earnings(device_id: str, request: Request):
    service = request.app.state.ionet_service
    try:
        return await service.fetch_device_earnings(device_id)
    except httpx.HTTPStatusError as e:
        if e.response.status_code == 404:
            raise HTTPException(status_code=404, detail={"error": "device_not_found", "device_id": device_id})
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history", response_model=List[YieldSummaryItem])
async def get_history(request: Request, hours: int = 24):
    service = request.app.state.ionet_service
    cutoff = (datetime.now(timezone.utc) - timedelta(hours=hours)).isoformat()
    
    async with engine.connect() as conn:
        result = await conn.execute(
            text("""
                SELECT rate_usd_hr, fetched_at 
                FROM earnings_log 
                WHERE protocol = 'ionet' AND fetched_at >= :cutoff
                ORDER BY fetched_at DESC
            """),
            {"cutoff": cutoff}
        )
        rows = result.fetchall()
        
    items = []
    for row in rows:
        items.append(
            YieldSummaryItem(
                protocol="ionet",
                rate_usd_hr=row[0],
                status=service.current_status,
                last_updated=datetime.fromisoformat(row[1])
            )
        )
    return items
