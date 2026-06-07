import os
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text
from dotenv import load_dotenv

load_dotenv()

DB_PATH = os.getenv("DB_PATH", "./sidecar/data/yieldshift.db")
db_dir = os.path.dirname(DB_PATH)
if db_dir and not os.path.exists(db_dir):
    os.makedirs(db_dir, exist_ok=True)

# Using aiosqlite connection string format
engine = create_async_engine(f"sqlite+aiosqlite:///{DB_PATH}", echo=False)

async def init_db():
    async with engine.begin() as conn:
        # WAL mode
        await conn.execute(text("PRAGMA journal_mode=WAL;"))
        
        # Earnings log table
        await conn.execute(text("""
            CREATE TABLE IF NOT EXISTS earnings_log (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                protocol    TEXT NOT NULL,
                device_id   TEXT,
                rate_usd_hr REAL NOT NULL,
                raw_payload TEXT NOT NULL,
                fetched_at  TEXT NOT NULL
            );
        """))
        
        # Index
        await conn.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_earnings_protocol_time
            ON earnings_log(protocol, fetched_at DESC);
        """))
