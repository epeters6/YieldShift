from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import time
import logging
import asyncio
from contextlib import asynccontextmanager
from routers import health, ionet, nosana, summary
from db.database import init_db
from services.ionet_service import IoNetPollingService
from services.sol_price_service import SolPriceService
from services.nosana_service import NosanaPollingService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Initializing database...")
    await init_db()
    
    logger.info("Starting sol price service...")
    sol_price_service = SolPriceService()
    app.state.sol_price_service = sol_price_service

    logger.info("Starting io.net polling service...")
    ionet_service = IoNetPollingService()
    app.state.ionet_service = ionet_service
    
    logger.info("Starting Nosana polling service...")
    nosana_service = NosanaPollingService(sol_price_service)
    app.state.nosana_service = nosana_service
    
    # Start background polling tasks
    ionet_task = asyncio.create_task(ionet_service.start_polling())
    nosana_task = asyncio.create_task(nosana_service.start_polling())
    
    yield
    
    # Shutdown
    ionet_task.cancel()
    nosana_task.cancel()
    logger.info("Shutting down...")

app = FastAPI(title="YieldShift Sidecar", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["tauri://localhost", "http://localhost:1420"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    logger.info(f"Request: {request.method} {request.url.path} - Duration: {process_time:.4f}s")
    return response

app.include_router(health.router)
app.include_router(ionet.router, tags=["io.net"])
app.include_router(nosana.router, tags=["nosana"])
app.include_router(summary.router, tags=["summary"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8008, reload=False)
