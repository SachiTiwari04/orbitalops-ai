from datetime import UTC, datetime, timedelta
from unittest.mock import Mock

from sqlalchemy.dialects import postgresql

from app.crud import telemetry as crud
from app.models.telemetry import HealthStatus, Telemetry


def _compiled_sql(statement) -> str:
    return str(statement.compile(dialect=postgresql.dialect()))


def test_create_telemetry_commits_and_refreshes(telemetry_sample):
    db = Mock()

    created = crud.create_telemetry(db, telemetry_sample)

    assert created is telemetry_sample
    db.add.assert_called_once_with(telemetry_sample)
    db.commit.assert_called_once()
    db.refresh.assert_called_once_with(telemetry_sample)


def test_get_telemetry_by_id_uses_primary_key_lookup(telemetry_id):
    db = Mock()
    db.get.return_value = "record"

    assert crud.get_telemetry_by_id(db, telemetry_id) == "record"
    db.get.assert_called_once_with(Telemetry, telemetry_id)


def test_get_latest_telemetry_filters_by_satellite(satellite_id, telemetry_sample):
    db = Mock()
    db.execute.return_value.scalar_one_or_none.return_value = telemetry_sample

    result = crud.get_latest_telemetry(db, satellite_id)

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert result is telemetry_sample
    assert "WHERE telemetry.satellite_id = " in sql
    assert "ORDER BY telemetry.timestamp DESC" in sql
    assert "LIMIT " in sql


def test_get_latest_telemetry_records_supports_limit_and_status(satellite_id):
    db = Mock()
    db.execute.return_value.scalars.return_value.all.return_value = ["newest"]

    result = crud.get_latest_telemetry_records(
        db, satellite_id, limit=5, health_status=HealthStatus.WARNING
    )

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert result == ["newest"]
    assert "telemetry.health_status = " in sql
    assert "ORDER BY telemetry.timestamp DESC" in sql
    assert "LIMIT " in sql


def test_get_telemetry_history_supports_time_range_status_and_pagination(
    satellite_id,
):
    db = Mock()
    start_time = datetime.now(UTC) - timedelta(hours=2)
    end_time = datetime.now(UTC)
    db.execute.return_value.scalars.return_value.all.return_value = ["record"]

    result = crud.get_telemetry_history(
        db,
        satellite_id,
        skip=10,
        limit=25,
        start_time=start_time,
        end_time=end_time,
        health_status=HealthStatus.CRITICAL,
    )

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert result == ["record"]
    assert "telemetry.timestamp >= " in sql
    assert "telemetry.timestamp <= " in sql
    assert "telemetry.health_status = " in sql
    assert "OFFSET " in sql
    assert "LIMIT " in sql


def test_count_telemetry_for_satellite_applies_filters(satellite_id):
    db = Mock()
    db.execute.return_value.scalar_one.return_value = 3

    count = crud.count_telemetry_for_satellite(
        db, satellite_id, health_status=HealthStatus.HEALTHY
    )

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert count == 3
    assert "count(*)" in sql
    assert "telemetry.satellite_id = " in sql
    assert "telemetry.health_status = " in sql


def test_delete_telemetry_returns_false_when_not_found(telemetry_id):
    db = Mock()
    db.get.return_value = None

    assert crud.delete_telemetry(db, telemetry_id) is False
    db.delete.assert_not_called()
    db.commit.assert_not_called()


def test_delete_telemetry_deletes_and_commits(telemetry_id, telemetry_sample):
    db = Mock()
    db.get.return_value = telemetry_sample

    assert crud.delete_telemetry(db, telemetry_id) is True
    db.delete.assert_called_once_with(telemetry_sample)
    db.commit.assert_called_once()
