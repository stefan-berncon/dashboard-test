import asyncio
import os
import httpx


class BexioClient:
    BASE_URL = "https://api.bexio.com"
    AUTH_URL = "https://auth.bexio.com/realms/bexio/protocol/openid-connect/auth"
    TOKEN_URL = "https://auth.bexio.com/realms/bexio/protocol/openid-connect/token"

    SCOPES = "openid offline_access contact_show kb_invoice_show"

    def __init__(self, access_token: str):
        self.client = httpx.AsyncClient(
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=30.0,
        )

    async def close(self):
        await self.client.aclose()

    async def get_all(self, endpoint: str) -> list:
        """Fetch all pages from a Bexio endpoint."""
        results = []
        offset = 0
        while True:
            resp = await self.client.get(
                f"{self.BASE_URL}{endpoint}",
                params={"limit": 500, "offset": offset},
            )
            resp.raise_for_status()
            page = resp.json()
            if not isinstance(page, list):
                return page
            results.extend(page)
            if len(page) < 500:
                break
            offset += 500
            await asyncio.sleep(0.2)  # Rate limit
        return results

    async def get_invoice_payments(self, invoice_id: int) -> list:
        resp = await self.client.get(
            f"{self.BASE_URL}/2.0/kb_invoice/{invoice_id}/payment"
        )
        resp.raise_for_status()
        return resp.json()

    @staticmethod
    def get_auth_url(redirect_uri: str, state: str) -> str:
        params = {
            "client_id": os.environ["BEXIO_CLIENT_ID"],
            "redirect_uri": redirect_uri,
            "response_type": "code",
            "scope": BexioClient.SCOPES,
            "state": state,
        }
        query = "&".join(f"{k}={v}" for k, v in params.items())
        return f"{BexioClient.AUTH_URL}?{query}"

    @staticmethod
    async def exchange_code(code: str, redirect_uri: str) -> dict:
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                BexioClient.TOKEN_URL,
                data={
                    "grant_type": "authorization_code",
                    "code": code,
                    "redirect_uri": redirect_uri,
                    "client_id": os.environ["BEXIO_CLIENT_ID"],
                    "client_secret": os.environ["BEXIO_CLIENT_SECRET"],
                },
            )
            resp.raise_for_status()
            return resp.json()
