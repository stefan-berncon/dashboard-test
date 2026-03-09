import json
import os
import secrets
from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import RedirectResponse
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from .bexio import BexioClient
from .database import (
    BexioConnection,
    RawContact,
    RawInvoice,
    RawInvoicePayment,
    get_db,
)

router = APIRouter()

# ── Auth ──────────────────────────────────────────────────────────────────────

_oauth_state: str = ""


@router.get("/auth/bexio/connect")
async def bexio_connect():
    global _oauth_state
    _oauth_state = secrets.token_urlsafe(16)
    redirect_uri = os.environ.get(
        "BEXIO_REDIRECT_URI", "http://localhost:8000/auth/bexio/callback"
    )
    url = BexioClient.get_auth_url(redirect_uri, _oauth_state)
    return RedirectResponse(url)


@router.get("/auth/bexio/callback")
async def bexio_callback(
    code: str,
    state: str,
    db: AsyncSession = Depends(get_db),
):
    if state != _oauth_state:
        raise HTTPException(status_code=400, detail="Invalid OAuth state")

    redirect_uri = os.environ.get(
        "BEXIO_REDIRECT_URI", "http://localhost:8000/auth/bexio/callback"
    )
    tokens = await BexioClient.exchange_code(code, redirect_uri)

    conn = BexioConnection(
        id=1,
        access_token=tokens["access_token"],
        refresh_token=tokens.get("refresh_token", ""),
        token_expires_at=datetime.utcnow(),
        scopes=tokens.get("scope"),
    )
    await db.merge(conn)
    await db.commit()
    return RedirectResponse("http://localhost:5173")


@router.get("/auth/status")
async def auth_status(db: AsyncSession = Depends(get_db)):
    result = await db.get(BexioConnection, 1)
    if not result:
        return {"connected": False}
    return {
        "connected": True,
        "last_sync_at": result.last_sync_at,
        "scopes": result.scopes,
    }


# ── Sync ──────────────────────────────────────────────────────────────────────

_sync_running = False
_sync_last_result: dict | None = None


@router.post("/sync")
async def trigger_sync(db: AsyncSession = Depends(get_db)):
    global _sync_running, _sync_last_result

    if _sync_running:
        raise HTTPException(status_code=409, detail="Sync already running")

    conn = await db.get(BexioConnection, 1)
    if not conn:
        raise HTTPException(status_code=401, detail="Not connected to Bexio")

    _sync_running = True
    try:
        client = BexioClient(conn.access_token)

        # Contacts
        contacts = await client.get_all("/2.0/contact")
        for c in contacts:
            await db.merge(
                RawContact(
                    id=c["id"],
                    name_1=c.get("name_1"),
                    name_2=c.get("name_2"),
                    nr=c.get("nr"),
                    mail=c.get("mail"),
                    city=c.get("city"),
                    postcode=c.get("postcode"),
                    country_id=c.get("country_id"),
                    is_customer=bool(c.get("is_customer_account")),
                    updated_at=c.get("updated_at"),
                    raw_json=json.dumps(c),
                )
            )

        # Invoices
        invoices = await client.get_all("/2.0/kb_invoice")
        for inv in invoices:
            await db.merge(
                RawInvoice(
                    id=inv["id"],
                    document_nr=inv.get("document_nr"),
                    contact_id=inv.get("contact_id"),
                    title=inv.get("title"),
                    total_gross=inv.get("total_gross"),
                    total_net=inv.get("total_net"),
                    total=inv.get("total"),
                    currency_id=inv.get("currency_id"),
                    is_valid_from=inv.get("is_valid_from"),
                    is_valid_to=inv.get("is_valid_to"),
                    kb_item_status_id=inv.get("kb_item_status_id"),
                    updated_at=inv.get("updated_at"),
                    raw_json=json.dumps(inv),
                )
            )

            # Payments per invoice
            try:
                payments = await client.get_invoice_payments(inv["id"])
                for p in payments:
                    await db.execute(
                        text(
                            "INSERT OR REPLACE INTO raw_invoice_payments "
                            "(invoice_id, date, value, raw_json) VALUES "
                            "(:invoice_id, :date, :value, :raw_json)"
                        ),
                        {
                            "invoice_id": inv["id"],
                            "date": p.get("date"),
                            "value": p.get("value"),
                            "raw_json": json.dumps(p),
                        },
                    )
            except Exception:
                pass

        conn.last_sync_at = datetime.utcnow()
        await db.commit()
        await client.close()

        _sync_last_result = {
            "ok": True,
            "contacts": len(contacts),
            "invoices": len(invoices),
            "synced_at": conn.last_sync_at.isoformat(),
        }
    except Exception as exc:
        _sync_last_result = {"ok": False, "error": str(exc)}
        raise HTTPException(status_code=500, detail=str(exc))
    finally:
        _sync_running = False

    return _sync_last_result


@router.get("/sync/status")
async def sync_status():
    return {"running": _sync_running, "last_result": _sync_last_result}


# ── Dashboard Data ────────────────────────────────────────────────────────────


def date_params(
    from_: Annotated[str | None, Query(alias="from")] = None,
    to: Annotated[str | None, Query(alias="to")] = None,
):
    return from_, to


@router.get("/api/kpis")
async def get_kpis(
    dates=Depends(date_params),
    db: AsyncSession = Depends(get_db),
):
    from_, to = dates
    where = _date_where(from_, to)

    net_sales_row = await db.execute(
        text(f"SELECT COALESCE(SUM(total_net), 0) FROM raw_invoices {where}")
    )
    net_sales = net_sales_row.scalar()

    open_debtors_row = await db.execute(
        text(
            f"SELECT COALESCE(SUM(total), 0) FROM raw_invoices "
            f"WHERE kb_item_status_id = 7 {('AND ' + where[6:]) if where else ''}"
        )
    )
    open_debtors = open_debtors_row.scalar()

    customer_count_row = await db.execute(
        text("SELECT COUNT(*) FROM raw_contacts WHERE is_customer = 1")
    )
    customer_count = customer_count_row.scalar()

    invoice_count_row = await db.execute(
        text(f"SELECT COUNT(*) FROM raw_invoices {where}")
    )
    invoice_count = invoice_count_row.scalar()

    return {
        "net_sales": {"value": net_sales, "trend": None, "period": _period_label(from_, to)},
        "open_debtors": {"value": open_debtors, "trend": None, "period": _period_label(from_, to)},
        "customer_count": {"value": customer_count, "trend": None, "period": "all time"},
        "invoice_count": {"value": invoice_count, "trend": None, "period": _period_label(from_, to)},
    }


@router.get("/api/revenue/monthly")
async def revenue_monthly(
    dates=Depends(date_params),
    db: AsyncSession = Depends(get_db),
):
    from_, to = dates
    where = _date_where(from_, to)
    rows = await db.execute(
        text(
            f"SELECT strftime('%Y-%m', is_valid_from) AS label, "
            f"SUM(total_net) AS value "
            f"FROM raw_invoices {where} "
            f"GROUP BY label ORDER BY label"
        )
    )
    data = [{"label": r[0], "value": r[1]} for r in rows]
    total = sum(r["value"] for r in data if r["value"])
    return {"data": data, "total": total}


@router.get("/api/revenue/by-customer")
async def revenue_by_customer(
    dates=Depends(date_params),
    db: AsyncSession = Depends(get_db),
):
    from_, to = dates
    where = _date_where(from_, to, table="i")
    rows = await db.execute(
        text(
            f"SELECT COALESCE(c.name_1, 'Unknown') AS label, "
            f"SUM(i.total_net) AS value "
            f"FROM raw_invoices i "
            f"LEFT JOIN raw_contacts c ON c.id = i.contact_id "
            f"{where} "
            f"GROUP BY i.contact_id ORDER BY value DESC LIMIT 20"
        )
    )
    data = [{"label": r[0], "value": r[1]} for r in rows]
    total = sum(r["value"] for r in data if r["value"])
    return {"data": data, "total": total}


# ── Helpers ───────────────────────────────────────────────────────────────────


def _date_where(from_: str | None, to: str | None, table: str = "") -> str:
    prefix = f"{table}." if table else ""
    clauses = []
    if from_:
        clauses.append(f"{prefix}is_valid_from >= '{from_}'")
    if to:
        clauses.append(f"{prefix}is_valid_from <= '{to}'")
    return ("WHERE " + " AND ".join(clauses)) if clauses else ""


def _period_label(from_: str | None, to: str | None) -> str:
    if from_ and to:
        return f"{from_} – {to}"
    return "all time"
