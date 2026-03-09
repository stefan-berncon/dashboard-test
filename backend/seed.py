"""
Seed script: fills raw_contacts, raw_invoices, raw_invoice_payments
with realistic Swiss KMU mock data for 2024.

Run from backend/:  python seed.py
"""

import asyncio
import json
import os
import random
import sys
from datetime import date, datetime, timedelta

# ── Run from backend/ dir so relative imports and DATABASE_PATH work ──────────
os.chdir(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import (
    Base,
    RawContact,
    RawInvoice,
    RawInvoicePayment,
    SessionLocal,
    engine,
)

random.seed(42)

# ── Master data ───────────────────────────────────────────────────────────────

CONTACTS = [
    # (name_1, name_2, city, postcode, email_domain)
    ("Müller Haustechnik AG",       None,               "Zürich",       "8001", "mueller-ht.ch"),
    ("Alpina Consulting GmbH",      None,               "Bern",         "3001", "alpina-consulting.ch"),
    ("Berner Holzwerke AG",         None,               "Bern",         "3008", "berner-holz.ch"),
    ("Zürcher Informatik GmbH",     None,               "Zürich",       "8005", "zh-informatik.ch"),
    ("Helvetia Treuhand AG",        None,               "Basel",        "4051", "helvetia-treuhand.ch"),
    ("Vogt & Partner Architekten",  "GmbH",             "Winterthur",   "8400", "vogt-partner.ch"),
    ("Luzerner Bauservice AG",      None,               "Luzern",       "6003", "luzerner-bau.ch"),
    ("Schindler & Söhne Elektro",   "GmbH",             "Aarau",        "5000", "schindler-elektro.ch"),
    ("Alpin Transport AG",          None,               "Chur",         "7000", "alpin-transport.ch"),
    ("Muster Metallbau GmbH",       None,               "Zug",          "6300", "muster-metallbau.ch"),
    ("Rothaus Immobilien AG",       None,               "Schaffhausen", "8200", "rothaus-immo.ch"),
    ("Steinmann & Co. Handel",      "GmbH",             "St. Gallen",   "9000", "steinmann-handel.ch"),
    ("Thurgauer Druck AG",          None,               "Frauenfeld",   "8500", "thurgauer-druck.ch"),
    ("Bieler Textil GmbH",          None,               "Biel",         "2502", "bieler-textil.ch"),
    ("Jurassic Software AG",        None,               "Delémont",     "2800", "jurassic-sw.ch"),
    ("Rössli Gastronomie GmbH",     None,               "Luzern",       "6004", "roessli-gastro.ch"),
    ("Wenger Maschinen AG",         None,               "Thun",         "3600", "wenger-maschinen.ch"),
    ("Bernina Finanz AG",           None,               "Basel",        "4002", "bernina-finanz.ch"),
    ("Emmental Fleischerei GmbH",   None,               "Burgdorf",     "3400", "emmental-fleisch.ch"),
    ("Oberland Kunststoff AG",      None,               "Interlaken",   "3800", "oberland-kunststoff.ch"),
]

INVOICE_TITLES = [
    "Beratungsdienstleistungen",
    "Softwareentwicklung Phase {n}",
    "Wartungsvertrag Q{q} {y}",
    "Lieferung Materialien",
    "Projektmanagement {month}",
    "Jahreswartung Anlage",
    "Schulung und Support",
    "Planung und Konzept",
    "Installation und Inbetriebnahme",
    "Reparaturarbeiten",
    "Technische Dokumentation",
    "Monatliche Dienstleistungen {month}",
    "Spezialauftrag Nr. {n}",
    "Lizenzen und Subscriptions {y}",
]

MONTHS_DE = [
    "Januar", "Februar", "März", "April", "Mai", "Juni",
    "Juli", "August", "September", "Oktober", "November", "Dezember",
]

# Swiss VAT 2024: 8.1%
VAT_RATE = 0.081
# Currency 1 = CHF in Bexio
CURRENCY_CHF = 1
COUNTRY_CH = 1  # Switzerland

# Bexio kb_item_status_id
STATUS_OPEN   = 7   # open / unpaid → counts as debtor
STATUS_PAID   = 9   # fully paid


# ── Helpers ───────────────────────────────────────────────────────────────────

def rand_amount() -> float:
    """Realistic Swiss B2B invoice net amount in CHF, rounded to 5 Rappen."""
    bucket = random.choices(
        ["small", "medium", "large"],
        weights=[50, 35, 15],
    )[0]
    if bucket == "small":
        raw = random.uniform(800, 8_000)
    elif bucket == "medium":
        raw = random.uniform(8_000, 60_000)
    else:
        raw = random.uniform(60_000, 220_000)
    # Round to nearest 5
    return round(raw / 5) * 5


def rand_date_in_month(year: int, month: int) -> date:
    """Random business day within given month."""
    first = date(year, month, 1)
    if month == 12:
        last = date(year, 12, 31)
    else:
        last = date(year, month + 1, 1) - timedelta(days=1)
    delta = (last - first).days
    d = first + timedelta(days=random.randint(0, delta))
    # Shift to next Monday if weekend
    if d.weekday() == 5:
        d += timedelta(days=2)
    elif d.weekday() == 6:
        d += timedelta(days=1)
    return d


def make_title(month: int, idx: int) -> str:
    template = random.choice(INVOICE_TITLES)
    return (
        template
        .replace("{n}", str(idx))
        .replace("{q}", str((month - 1) // 3 + 1))
        .replace("{y}", "2024")
        .replace("{month}", MONTHS_DE[month - 1])
    )


# ── Seed ──────────────────────────────────────────────────────────────────────

async def seed():
    # Create tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with SessionLocal() as db:
        # ── Contacts ──────────────────────────────────────────────────────────
        print("Seeding contacts…")
        contact_ids = []
        for i, (name_1, name_2, city, postcode, domain) in enumerate(CONTACTS, start=1):
            slug = name_1.lower().replace(" ", ".").replace("&", "und")[:20]
            raw = {
                "id": i,
                "name_1": name_1,
                "name_2": name_2,
                "nr": f"K{i:04d}",
                "mail": f"info@{domain}",
                "city": city,
                "postcode": postcode,
                "country_id": COUNTRY_CH,
                "is_customer_account": True,
                "updated_at": "2024-01-15T08:00:00Z",
            }
            contact = RawContact(
                id=i,
                name_1=name_1,
                name_2=name_2,
                nr=f"K{i:04d}",
                mail=f"info@{domain}",
                city=city,
                postcode=postcode,
                country_id=COUNTRY_CH,
                is_customer=True,
                updated_at=datetime(2024, 1, 15, 8, 0),
                raw_json=json.dumps(raw),
                synced_at=datetime.utcnow(),
            )
            await db.merge(contact)
            contact_ids.append(i)

        await db.commit()
        print(f"  → {len(contact_ids)} contacts inserted")

        # ── Invoices ──────────────────────────────────────────────────────────
        print("Seeding invoices…")

        # Distribute 100 invoices across 12 months
        # More in spring/autumn (typical KMU rhythm)
        monthly_counts = [7, 6, 9, 9, 8, 7, 6, 8, 9, 10, 11, 10]  # = 100
        assert sum(monthly_counts) == 100

        invoices_meta = []  # list of (invoice_id, date, total, status)
        inv_id = 1000

        for month, count in enumerate(monthly_counts, start=1):
            for _ in range(count):
                inv_id += 1
                contact_id = random.choice(contact_ids)
                invoice_date = rand_date_in_month(2024, month)
                due_date = invoice_date + timedelta(days=30)

                net = rand_amount()
                gross = round(net * (1 + VAT_RATE) / 5) * 5

                invoices_meta.append((inv_id, contact_id, invoice_date, due_date, net, gross))

        # Mark ~70% as paid (status 9), rest open (status 7)
        # Paid = invoices from earlier months; open = more recent
        # Shuffle and assign: first 70 paid, last 30 open
        paid_indices = set(random.sample(range(100), 70))

        invoice_ids_for_payment = []

        for idx, (inv_id, contact_id, inv_date, due_date, net, gross) in enumerate(invoices_meta):
            is_paid = idx in paid_indices
            status = STATUS_PAID if is_paid else STATUS_OPEN
            title = make_title(inv_date.month, inv_id)
            doc_nr = f"RE-2024-{inv_id - 1000:04d}"

            raw = {
                "id": inv_id,
                "document_nr": doc_nr,
                "contact_id": contact_id,
                "title": title,
                "total_gross": gross,
                "total_net": net,
                "total": gross,
                "currency_id": CURRENCY_CHF,
                "is_valid_from": inv_date.isoformat(),
                "is_valid_to": due_date.isoformat(),
                "kb_item_status_id": status,
                "updated_at": inv_date.isoformat() + "T10:00:00Z",
            }
            invoice = RawInvoice(
                id=inv_id,
                document_nr=doc_nr,
                contact_id=contact_id,
                title=title,
                total_gross=gross,
                total_net=net,
                total=gross,
                currency_id=CURRENCY_CHF,
                is_valid_from=inv_date,
                is_valid_to=due_date,
                kb_item_status_id=status,
                updated_at=datetime.combine(inv_date, datetime.min.time()),
                raw_json=json.dumps(raw),
                synced_at=datetime.utcnow(),
            )
            await db.merge(invoice)
            if is_paid:
                invoice_ids_for_payment.append((inv_id, inv_date, gross))

        await db.commit()
        print(f"  → 100 invoices inserted (70 paid, 30 open)")

        # ── Payments ──────────────────────────────────────────────────────────
        print("Seeding payments…")
        payment_count = 0
        for inv_id, inv_date, gross in invoice_ids_for_payment:
            # Payment arrives 10–45 days after invoice date
            pay_date = inv_date + timedelta(days=random.randint(10, 45))
            # Cap at 2024-12-31
            if pay_date > date(2024, 12, 31):
                pay_date = date(2024, 12, 31)

            raw = {
                "invoice_id": inv_id,
                "date": pay_date.isoformat(),
                "value": gross,
                "is_valid": True,
            }
            payment = RawInvoicePayment(
                invoice_id=inv_id,
                date=pay_date,
                value=gross,
                raw_json=json.dumps(raw),
                synced_at=datetime.utcnow(),
            )
            db.add(payment)
            payment_count += 1

        await db.commit()
        print(f"  → {payment_count} payments inserted")

    print("\nDone. DB ready at", os.path.abspath("./data/data.db"))


if __name__ == "__main__":
    asyncio.run(seed())
