"""Add satellite management metadata

Revision ID: 20260704_0002
Revises: 20260702_0001
Create Date: 2026-07-04 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "20260704_0002"
down_revision: Union[str, None] = "20260702_0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


satellite_type_enum = postgresql.ENUM(
    "COMMUNICATION",
    "EARTH_OBSERVATION",
    "NAVIGATION",
    "SCIENTIFIC",
    "WEATHER",
    "MILITARY",
    "TECHNOLOGY_DEMONSTRATION",
    "EXPERIMENTAL",
    name="satellite_type",
    create_type=False,
)
orbit_type_enum = postgresql.ENUM(
    "LEO",
    "MEO",
    "GEO",
    "HEO",
    "POLAR",
    "SUN_SYNCHRONOUS",
    name="orbit_type",
    create_type=False,
)
satellite_status_enum = postgresql.ENUM(
    "ACTIVE",
    "STANDBY",
    "MAINTENANCE",
    "DECOMMISSIONED",
    "LOST_CONTACT",
    name="satellite_status",
    create_type=False,
)


def upgrade() -> None:
    bind = op.get_bind()
    satellite_type_enum.create(bind, checkfirst=True)
    orbit_type_enum.create(bind, checkfirst=True)
    satellite_status_enum.create(bind, checkfirst=True)

    op.add_column("satellites", sa.Column("name", sa.String(length=120), nullable=True))
    op.add_column("satellites", sa.Column("norad_id", sa.Integer(), nullable=True))
    op.add_column("satellites", sa.Column("cospar_id", sa.String(length=32), nullable=True))
    op.add_column("satellites", sa.Column("mission_name", sa.String(length=160), nullable=True))
    op.add_column("satellites", sa.Column("satellite_type", satellite_type_enum, nullable=True))
    op.add_column("satellites", sa.Column("orbit_type", orbit_type_enum, nullable=True))
    op.add_column("satellites", sa.Column("status", satellite_status_enum, nullable=True))
    op.add_column("satellites", sa.Column("operator", sa.String(length=160), nullable=True))
    op.add_column("satellites", sa.Column("manufacturer", sa.String(length=160), nullable=True))
    op.add_column("satellites", sa.Column("launch_date", sa.Date(), nullable=True))
    op.add_column("satellites", sa.Column("design_life_years", sa.Float(), nullable=True))
    op.add_column("satellites", sa.Column("dry_mass_kg", sa.Float(), nullable=True))
    op.add_column("satellites", sa.Column("description", sa.Text(), nullable=True))
    op.add_column(
        "satellites",
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.add_column(
        "satellites",
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.add_column("satellites", sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True))

    op.create_unique_constraint("uq_satellites_norad_id", "satellites", ["norad_id"])
    op.create_unique_constraint("uq_satellites_cospar_id", "satellites", ["cospar_id"])
    op.create_index(
        "uq_satellites_active_name",
        "satellites",
        ["name"],
        unique=True,
        postgresql_where=sa.text("deleted_at IS NULL"),
    )
    op.create_index("ix_satellites_status", "satellites", ["status"], unique=False)
    op.create_index("ix_satellites_orbit_type", "satellites", ["orbit_type"], unique=False)

    op.execute(
        """
        UPDATE satellites
        SET
            name = COALESCE(name, CONCAT('SAT-', id::text)),
            satellite_type = COALESCE(satellite_type, 'EXPERIMENTAL'::satellite_type),
            orbit_type = COALESCE(orbit_type, 'LEO'::orbit_type),
            status = COALESCE(status, 'ACTIVE'::satellite_status)
        """
    )

    op.alter_column("satellites", "name", existing_type=sa.String(length=120), nullable=False)
    op.alter_column("satellites", "satellite_type", existing_type=satellite_type_enum, nullable=False)
    op.alter_column("satellites", "orbit_type", existing_type=orbit_type_enum, nullable=False)
    op.alter_column("satellites", "status", existing_type=satellite_status_enum, nullable=False)


def downgrade() -> None:
    op.drop_index("ix_satellites_orbit_type", table_name="satellites")
    op.drop_index("ix_satellites_status", table_name="satellites")
    op.drop_index("uq_satellites_active_name", table_name="satellites")
    op.drop_constraint("uq_satellites_cospar_id", "satellites", type_="unique")
    op.drop_constraint("uq_satellites_norad_id", "satellites", type_="unique")
    op.drop_column("satellites", "deleted_at")
    op.drop_column("satellites", "updated_at")
    op.drop_column("satellites", "created_at")
    op.drop_column("satellites", "description")
    op.drop_column("satellites", "dry_mass_kg")
    op.drop_column("satellites", "design_life_years")
    op.drop_column("satellites", "launch_date")
    op.drop_column("satellites", "manufacturer")
    op.drop_column("satellites", "operator")
    op.drop_column("satellites", "status")
    op.drop_column("satellites", "orbit_type")
    op.drop_column("satellites", "satellite_type")
    op.drop_column("satellites", "mission_name")
    op.drop_column("satellites", "cospar_id")
    op.drop_column("satellites", "norad_id")
    op.drop_column("satellites", "name")
    satellite_status_enum.drop(op.get_bind(), checkfirst=True)
    orbit_type_enum.drop(op.get_bind(), checkfirst=True)
    satellite_type_enum.drop(op.get_bind(), checkfirst=True)
