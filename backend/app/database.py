import os
from datetime import datetime
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase, mapped_column, Mapped
from sqlalchemy import Text, Float, Boolean, DateTime, Date, Integer, String

DATABASE_PATH = os.environ.get("DATABASE_PATH", "./data/data.db")
DATABASE_URL = f"sqlite+aiosqlite:///{DATABASE_PATH}"

engine = create_async_engine(DATABASE_URL, echo=False)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


class BexioConnection(Base):
    __tablename__ = "bexio_connection"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    access_token: Mapped[str] = mapped_column(Text, nullable=False)
    refresh_token: Mapped[str] = mapped_column(Text, nullable=False)
    token_expires_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    scopes: Mapped[str | None] = mapped_column(Text, nullable=True)
    last_sync_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)


class RawContact(Base):
    __tablename__ = "raw_contacts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name_1: Mapped[str | None] = mapped_column(Text)
    name_2: Mapped[str | None] = mapped_column(Text)
    nr: Mapped[str | None] = mapped_column(Text)
    mail: Mapped[str | None] = mapped_column(Text)
    city: Mapped[str | None] = mapped_column(Text)
    postcode: Mapped[str | None] = mapped_column(Text)
    country_id: Mapped[int | None] = mapped_column(Integer)
    is_customer: Mapped[bool] = mapped_column(Boolean, default=False)
    updated_at: Mapped[datetime | None] = mapped_column(DateTime)
    raw_json: Mapped[str] = mapped_column(Text, nullable=False)
    synced_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class RawInvoice(Base):
    __tablename__ = "raw_invoices"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    document_nr: Mapped[str | None] = mapped_column(Text)
    contact_id: Mapped[int | None] = mapped_column(Integer)
    title: Mapped[str | None] = mapped_column(Text)
    total_gross: Mapped[float | None] = mapped_column(Float)
    total_net: Mapped[float | None] = mapped_column(Float)
    total: Mapped[float | None] = mapped_column(Float)
    currency_id: Mapped[int | None] = mapped_column(Integer)
    is_valid_from: Mapped[str | None] = mapped_column(Date)
    is_valid_to: Mapped[str | None] = mapped_column(Date)
    kb_item_status_id: Mapped[int | None] = mapped_column(Integer)
    updated_at: Mapped[datetime | None] = mapped_column(DateTime)
    raw_json: Mapped[str] = mapped_column(Text, nullable=False)
    synced_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class RawInvoicePayment(Base):
    __tablename__ = "raw_invoice_payments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    invoice_id: Mapped[int] = mapped_column(Integer, nullable=False)
    date: Mapped[str | None] = mapped_column(Date)
    value: Mapped[float | None] = mapped_column(Float)
    raw_json: Mapped[str] = mapped_column(Text, nullable=False)
    synced_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_db():
    async with SessionLocal() as session:
        yield session
