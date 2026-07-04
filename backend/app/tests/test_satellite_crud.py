from datetime import UTC, datetime
from unittest.mock import Mock

from sqlalchemy.dialects import postgresql

from app.crud import satellite as crud
from app.models.satellite import Satellite


def _compiled_sql(statement) -> str:
    return str(statement.compile(dialect=postgresql.dialect()))


def test_create_satellite_commits_and_refreshes(satellite_sample):
    db = Mock()

    created = crud.create_satellite(db, satellite_sample)

    assert created is satellite_sample
    db.add.assert_called_once_with(satellite_sample)
    db.commit.assert_called_once()
    db.refresh.assert_called_once_with(satellite_sample)


def test_get_satellite_by_id_filters_archived_by_default(satellite_id):
    db = Mock()
    db.execute.return_value.scalar_one_or_none.return_value = "satellite"

    assert crud.get_satellite_by_id(db, satellite_id) == "satellite"

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert "satellites.id = " in sql
    assert "satellites.deleted_at IS NULL" in sql


def test_get_satellite_by_name_filters_archived_by_default():
    db = Mock()
    db.execute.return_value.scalar_one_or_none.return_value = "satellite"

    assert crud.get_satellite_by_name(db, "OPS-DEMO-1") == "satellite"

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert "satellites.name = " in sql
    assert "satellites.deleted_at IS NULL" in sql


def test_list_satellites_supports_pagination_and_archived_filter():
    db = Mock()
    db.execute.return_value.scalars.return_value.all.return_value = ["satellite"]

    result = crud.list_satellites(db, skip=5, limit=25)

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert result == ["satellite"]
    assert "satellites.deleted_at IS NULL" in sql
    assert "ORDER BY satellites.name ASC" in sql
    assert "OFFSET " in sql
    assert "LIMIT " in sql


def test_list_satellites_can_include_archived():
    db = Mock()
    db.execute.return_value.scalars.return_value.all.return_value = []

    crud.list_satellites(db, include_archived=True)

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert "satellites.deleted_at IS NULL" not in sql


def test_update_satellite_applies_fields_and_commits(satellite_sample):
    db = Mock()

    updated = crud.update_satellite(
        db,
        satellite_sample,
        {"mission_name": "Updated Mission", "dry_mass_kg": 512.5},
    )

    assert updated is satellite_sample
    assert satellite_sample.mission_name == "Updated Mission"
    assert satellite_sample.dry_mass_kg == 512.5
    db.commit.assert_called_once()
    db.refresh.assert_called_once_with(satellite_sample)


def test_archive_satellite_returns_none_when_missing(satellite_id):
    db = Mock()
    db.execute.return_value.scalar_one_or_none.return_value = None

    assert crud.archive_satellite(db, satellite_id) is None
    db.commit.assert_not_called()


def test_archive_satellite_sets_deleted_at(satellite_id, satellite_sample):
    db = Mock()
    db.execute.return_value.scalar_one_or_none.return_value = satellite_sample

    archived = crud.archive_satellite(db, satellite_id)

    assert archived is satellite_sample
    assert isinstance(satellite_sample.deleted_at, datetime)
    assert satellite_sample.deleted_at.tzinfo is not None
    assert satellite_sample.deleted_at <= datetime.now(UTC)
    db.commit.assert_called_once()
    db.refresh.assert_called_once_with(satellite_sample)


def test_satellite_model_preserves_telemetry_relationship():
    assert "telemetry" in Satellite.__mapper__.relationships
