import httpx
import logging
import time

logger = logging.getLogger(__name__)

class SolPriceService:
    def __init__(self):
        self.client = httpx.AsyncClient(timeout=5.0)
        self.cached_price = None
        self.last_fetched = 0
        self.cache_ttl = 120

    async def get_price_usd(self) -> float:
        now = time.time()
        if self.cached_price is not None and (now - self.last_fetched) < self.cache_ttl:
            return self.cached_price
            
        try:
            resp = await self.client.get("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd")
            resp.raise_for_status()
            data = resp.json()
            price = float(data.get("solana", {}).get("usd", 150.0))
            self.cached_price = price
            self.last_fetched = now
            return price
        except Exception as e:
            if self.cached_price is not None:
                logger.warning(f"[SolPriceService] Failed to fetch price, using cached ${self.cached_price:.2f}. Error: {e}")
                return self.cached_price
            else:
                logger.error(f"[SolPriceService] Failed to fetch price and no cache exists. Using fallback $150.00. Error: {e}")
                self.cached_price = 150.0
                self.last_fetched = now
                return 150.0
