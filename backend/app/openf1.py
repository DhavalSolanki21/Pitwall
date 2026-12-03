import httpx


class OpenF1Client:
    """Thin, explicit OpenF1 adapter. Historical requests can be cached by callers."""
    base_url = "https://api.openf1.org/v1"

    async def sessions(self, year: int) -> list[dict]:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(f"{self.base_url}/sessions", params={"year": year})
            response.raise_for_status()
            return response.json()

