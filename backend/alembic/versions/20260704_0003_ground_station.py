"""Add ground station metadata

Revision ID: 20260704_0003
Revises: 20260704_0002
Create Date: 2026-07-04 01:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "20260704_0003"
down_revision: Union[str, None] = "20260704_0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


ground_station_status_enum = postgresql.ENUM(
    "ACTIVE",
    "MAINTENANCE",
    "OFFLINE",
    name="ground_station_status",
    create_type=False,
)
antenna_type_enum = postgresql.ENUM(
    "PARABOLIC",
    "PHASED_ARRAY",
    "YAGI",
    "HORN",
    "HELICAL",
    name="antenna_type",
    create_type=False,
)
frequency_band_enum = postgresql.ENUM(
    "L",
    "S",
    "C",
    "X",
    "KU",
    "KA",
    "UHF",
    "VHF",
    name="frequency_band",
    create_type=False,
)


def upgrade() -> None:
    bind = op.get_bind()
    ground_station_status_enum.create(bind, checkfirst=True)
    antenna_type_enum.create(bind, checkfirst=True)
    frequency_band_enum.create(bind, checkfirst=True)

    op.create_table(
        "ground_stations",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("code", sa.String(length=32), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("organization", sa.String(length=160), nullable=True),
        sa.Column("country", sa.String(length=160), nullable=True),
        sa.Column("city", sa.String(length=160), nullable=True),
        sa.Column("latitude", sa.Float(), nullable=True),
        sa.Column("longitude", sa.Float(), nullable=True),
        sa.Column("altitude_m", sa.Float(), nullable=True),
        sa.Column("antenna_type", antenna_type_enum, nullable=True),
        sa.Column("frequency_band", frequency_band_enum, nullable=True),
        sa.Column("max_range_km", sa.Float(), nullable=True),
        sa.Column("status", ground_station_status_enum, nullable=False, server_default="ACTIVE"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_index(
        "uq_ground_stations_active_name",
        "ground_stations",
        ["name"],
        unique=True,
        postgresql_where=sa.text("deleted_at IS NULL"),
    )
    op.create_index(
        "uq_ground_stations_active_code",
        "ground_stations",
        ["code"],
        unique=True,
        postgresql_where=sa.text("deleted_at IS NULL"),
    )
    op.create_index("ix_ground_stations_status", "ground_stations", ["status"], unique=False)
    op.create_index("ix_ground_stations_country", "ground_stations", ["country"], unique=False)
    op.create_index("ix_ground_stations_organization", "ground_stations", ["organization"], unique=False)
    op.create_index("ix_ground_stations_city", "ground_stations", ["city"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_ground_stations_city", table_name="ground_stations")
    op.drop_index("ix_ground_stations_organization", table_name="ground_stations")
    op.drop_index("ix_ground_stations_country", table_name="ground_stations")
    op.drop_index("ix_ground_stations_status", table_name="ground_stations")
    op.drop_index("uq_ground_stations_active_code", table_name="ground_stations")
    op.drop_index("uq_ground_stations_active_name", table_name="ground_stations")
    op.drop_table("ground_stations")

    bind = op.get_bind()
    frequency_band_enum.drop(bind, checkfirst=True)
    antenna_type_enum.drop(bind, checkfirst=True)
    ground_station_status_enum.drop(bind, checkfirst=True)
