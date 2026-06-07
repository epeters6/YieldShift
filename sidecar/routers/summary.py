from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import List
from models.yield_models import YieldSummaryItem
import asyncio

router = APIRouter(prefix="/yield")

class UnifiedSummaryResponse(BaseModel):
    best_protocol: str
    protocols: List[YieldSummaryItem]

@router.get("/summary", response_model=UnifiedSummaryResponse)
async def get_summary(request: Request):
    ionet_service = request.app.state.ionet_service
    nosana_service = request.app.state.nosana_service
    
    results = await asyncio.gather(
        ionet_service.get_latest_yield(),
        nosana_service.get_latest_yield(),
        return_exceptions=True
    )
    
    protocols = []
    for res in results:
        if isinstance(res, YieldSummaryItem):
            protocols.append(res)
        elif isinstance(res, Exception):
            pass
            
    best_protocol = ""
    if protocols:
        best_protocol = max(protocols, key=lambda x: x.rate_usd_hr).protocol
        
    return UnifiedSummaryResponse(
        best_protocol=best_protocol,
        protocols=protocols
    )
