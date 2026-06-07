from fastapi import APIRouter
import json
from fastapi.responses import Response

router = APIRouter()

@router.get("/health")
async def health_check():
    data = {"status": "ok", "version": "0.1.0", "protocols_loaded": ["ionet", "nosana"]}
    return Response(content=json.dumps(data), media_type="application/json")
