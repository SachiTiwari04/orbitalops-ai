"""Initial schema

Revision ID: 20260702_0001
Revises:
Create Date: 2026-07-02 12:03:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "20260702_0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


health_status_enum = postgresql.ENUM(
    "HEALTHY",
    "WARNING",
    "CRITICAL",
    name="health_status",
    create_type=False,
)


def upgrade() -> None:
    health_status_enum.create(op.get_bind(), checkfirst=True)

    op.create_table(
        "satellites",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_satellites"),
    )
    op.create_table(
        "telemetry",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("satellite_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("battery", sa.Integer(), nullable=False),
        sa.Column("temperature", sa.Float(), nullable=False),
        sa.Column("voltage", sa.Float(), nullable=False),
        sa.Column("current", sa.Float(), nullable=False),
        sa.Column("latitude", sa.Float(), nullable=False),
        sa.Column("longitude", sa.Float(), nullable=False),
        sa.Column("altitude", sa.Float(), nullable=False),
        sa.Column("speed", sa.Float(), nullable=False),
        sa.Column("health_status", health_status_enum, nullable=False),
        sa.Column("signal_strength", sa.Integer(), nullable=False),
        sa.Column(
            "timestamp",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["satellite_id"],
            ["satellites.id"],
            name="fk_telemetry_satellite_id_satellites",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_telemetry"),
    )
    op.create_index(
        "ix_telemetry_satellite_id_timestamp",
        "telemetry",
        ["satellite_id", "timestamp"],
        unique=False,
    )
    op.create_index("ix_telemetry_timestamp", "telemetry", ["timestamp"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_telemetry_timestamp", table_name="telemetry")
    op.drop_index("ix_telemetry_satellite_id_timestamp", table_name="telemetry")
    op.drop_table("telemetry")
    op.drop_table("satellites")
    health_status_enum.drop(op.get_bind(), checkfirst=True)
