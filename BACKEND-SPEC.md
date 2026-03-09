# Dashboard — Backend & Bexio Integration

## Overview

Minimal FastAPI backend that syncs data from the Bexio API into SQLite and serves it to the Dashboard frontend via REST.

**Stack:** FastAPI + SQLite + SQLAlchemy + Bexio OAuth 2.0

---

## Architecture

```
Dashboard FE  ◄─── REST ───►  FastAPI  ◄───►  SQLite (data.db)
(Vite + React)                    │
                                  │
                            Bexio API
                         api.bexio.com
```

---

## Project Structure

```
dashboard-api/
├── app/
│   ├── main.py              # FastAPI app, CORS, startup
│   ├── database.py          # SQLAlchemy engine + models + create_all
│   ├── bexio.py             # Bexio API client (OAuth + data fetching)
│   └── routes.py            # All API endpoints
├── data/
│   └── .gitkeep             # SQLite DB lives here
├── .env.example
├── requirements.txt
├── SPEC.md
└── README.md
```

---

## Tech Stack

| Category | Choice |
|---|---|
| **Framework** | FastAPI |
| **Database** | SQLite |
| **ORM** | SQLAlchemy 2.0 (async + aiosqlite) |
| **HTTP Client** | httpx |
| **Auth** | authlib |

### requirements.txt

```
fastapi>=0.115
uvicorn[standard]>=0.34
sqlalchemy[asyncio]>=2.0
aiosqlite>=0.20
httpx>=0.28
authlib>=1.4
python-dotenv>=1.0
```

---

## Database Schema

Tables created via `create_all()` on startup. No migrations.

```sql
-- Bexio tokens
CREATE TABLE bexio_connection (
    id INTEGER PRIMARY KEY DEFAULT 1,
    access_token TEXT NOT NULL,
    refresh_token TEXT NOT NULL,
    token_expires_at DATETIME,
    scopes TEXT,
    last_sync_at DATETIME
);

-- Contacts
CREATE TABLE raw_contacts (
    id INTEGER PRIMARY KEY,
    name_1 TEXT,
    name_2 TEXT,
    nr TEXT,
    mail TEXT,
    city TEXT,
    postcode TEXT,
    country_id INTEGER,
    is_customer BOOLEAN DEFAULT 0,
    updated_at DATETIME,
    raw_json TEXT NOT NULL,
    synced_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Invoices
CREATE TABLE raw_invoices (
    id INTEGER PRIMARY KEY,
    document_nr TEXT,
    contact_id INTEGER,
    title TEXT,
    total_gross REAL,
    total_net REAL,
    total REAL,
    currency_id INTEGER,
    is_valid_from DATE,
    is_valid_to DATE,
    kb_item_status_id INTEGER,
    updated_at DATETIME,
    raw_json TEXT NOT NULL,
    synced_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Invoice Payments
CREATE TABLE raw_invoice_payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER NOT NULL,
    date DATE,
    value REAL,
    raw_json TEXT NOT NULL,
    synced_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

Weitere Tabellen (articles, projects, timesheets, bills, offers, orders) kommen erst wenn die ersten drei stehen.

---

## Bexio OAuth 2.0

**Auth URLs (neuer IdP seit März 2025):**
- Authorization: `https://auth.bexio.com/realms/bexio/protocol/openid-connect/auth`
- Token: `https://auth.bexio.com/realms/bexio/protocol/openid-connect/token`
- API Base: `https://api.bexio.com`

**Flow:**

```
GET /auth/bexio/connect
  → Redirect zu Bexio Login
  → User approves
  → GET /auth/bexio/callback?code=...
  → Exchange code for tokens
  → Store in bexio_connection
  → Redirect to Dashboard
```

**Scopes (nur was wir brauchen):**
```
openid offline_access contact_show kb_invoice_show
```

---

## Bexio Client

```python
class BexioClient:
    BASE_URL = "https://api.bexio.com"

    async def get_all(self, endpoint: str) -> list:
        """Fetch all pages from a Bexio endpoint."""
        results = []
        offset = 0
        while True:
            resp = await self.client.get(
                f"{self.BASE_URL}{endpoint}",
                params={"limit": 500, "offset": offset},
            )
            page = resp.json()
            results.extend(page)
            if len(page) < 500:
                break
            offset += 500
            await asyncio.sleep(0.2)  # Rate limit
        return results
```

---

## Sync

Kein automatischer Sync. Nur manuell per API-Call oder Button im Dashboard.

```
POST /sync
  1. Fetch /2.0/contact → upsert raw_contacts
  2. Fetch /2.0/kb_invoice → upsert raw_invoices
  3. For each invoice: fetch payments → upsert raw_invoice_payments
  4. Update bexio_connection.last_sync_at
```

---

## REST API Endpoints

### Auth

| Method | Path | Description |
|---|---|---|
| GET | `/auth/bexio/connect` | Start OAuth → redirect to Bexio |
| GET | `/auth/bexio/callback` | OAuth callback → store tokens |
| GET | `/auth/status` | Connected? Last sync? |

### Sync

| Method | Path | Description |
|---|---|---|
| POST | `/sync` | Trigger full sync now |
| GET | `/sync/status` | Running? Last result? |

### Dashboard Data

Alle Queries direkt auf raw-Tabellen, live aggregiert. Keine vorberechneten Tabellen.

| Method | Path | SQL-Logik |
|---|---|---|
| GET | `/api/kpis` | SUM/COUNT auf raw_invoices + raw_contacts |
| GET | `/api/revenue/monthly` | GROUP BY strftime('%Y-%m', is_valid_from) |
| GET | `/api/revenue/by-customer` | JOIN contacts, GROUP BY contact_id, ORDER BY total DESC |

**Query Parameter:**
```
?from=2024-01-01&to=2024-12-31
```

**Response Format:**

```json
// KPIs
{
  "net_sales": { "value": 1247380, "trend": 12.3, "period": "Jan – Dez 2024" },
  "open_debtors": { "value": 217000, "trend": -8.2, "period": "Jan – Dez 2024" }
}

// Charts
{
  "data": [
    { "label": "2024-01", "value": 82000 },
    { "label": "2024-02", "value": 91000 }
  ],
  "total": 1247380
}
```

---

## Config

### .env

```bash
BEXIO_CLIENT_ID=your-client-id
BEXIO_CLIENT_SECRET=your-client-secret
BEXIO_REDIRECT_URI=http://localhost:8000/auth/bexio/callback
DATABASE_PATH=./data/data.db
```

Config lesen via `os.environ.get()` in `main.py`.

---

## CORS

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Implementation Order

### Step 1: Scaffold
```
FastAPI project, SQLAlchemy + SQLite, create_all on startup,
health check endpoint, uvicorn on port 8000.
```

### Step 2: Seed Data
```
Script that fills raw_contacts, raw_invoices, raw_invoice_payments
with realistic Swiss KMU mock data. CHF, Swiss company names.
```

### Step 3: Dashboard Endpoints
```
Implement /api/kpis, /api/revenue/monthly, /api/revenue/by-customer.
Direct SQL queries on raw tables. Test with seed data.
```

### Step 4: Frontend Integration
```
Create ApiDataProvider in dashboard frontend.
Swap mock data for API calls. Test end-to-end.
```

### Step 5: Bexio OAuth
```
Register app on developer.bexio.com.
Implement /auth/bexio/connect + /auth/bexio/callback.
Store tokens in SQLite.
```

### Step 6: Bexio Sync
```
Implement POST /sync. Fetch contacts + invoices + payments.
Upsert into SQLite. Test with real Bexio account.
```

---

## Spätere Erweiterungen

- Weitere Bexio-Endpoints (articles, projects, timesheets, bills)
- Weitere Dashboard-Endpoints (by-product, by-country, hours, cashflow)
- Automatischer Sync (APScheduler, alle 15 Min)
- Token-Verschlüsselung
- Migration auf PostgreSQL (nur Connection String ändern)
