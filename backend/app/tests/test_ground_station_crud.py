from datetime import UTC, datetime
from unittest.mock import Mock

from sqlalchemy.dialects import postgresql

from app.crud import ground_station as crud
from app.models.ground_station import GroundStation


def _compiled_sql(statement) -> str:
    return str(statement.compile(dialect=postgresql.dialect()))


def test_create_ground_station_commits_and_refreshes(ground_station_sample):
    db = Mock()

    created = crud.create_ground_station(db, ground_station_sample)

    assert created is ground_station_sample
    db.add.assert_called_once_with(ground_station_sample)
    db.commit.assert_called_once()
    db.refresh.assert_called_once_with(ground_station_sample)


def test_get_ground_station_by_id_filters_archived_by_default(ground_station_id):
    db = Mock()
    db.execute.return_value.scalar_one_or_none.return_value = "ground_station"

    assert crud.get_ground_station_by_id(db, ground_station_id) == "ground_station"

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert "ground_stations.id = " in sql
    assert "ground_stations.deleted_at IS NULL" in sql


def test_get_ground_station_by_code_filters_archived_by_default():
    db = Mock()
    db.execute.return_value.scalar_one_or_none.return_value = "ground_station"

    assert crud.get_ground_station_by_code(db, "HOU-01") == "ground_station"

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert "ground_stations.code = " in sql
    assert "ground_stations.deleted_at IS NULL" in sql


def test_list_ground_stations_supports_pagination_and_archived_filter():
    db = Mock()
    db.execute.return_value.scalars.return_value.all.return_value = ["ground_station"]

    result = crud.list_ground_stations(db, skip=5, limit=25)

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert result == ["ground_station"]
    assert "ground_stations.deleted_at IS NULL" in sql
    assert "ORDER BY ground_stations.name ASC" in sql
    assert "OFFSET " in sql
    assert "LIMIT " in sql


def test_list_ground_stations_can_include_archived():
    db = Mock()
    db.execute.return_value.scalars.return_value.all.return_value = []

    crud.list_ground_stations(db, include_archived=True)

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert "ground_stations.deleted_at IS NULL" not in sql


def test_list_ground_stations_applies_filters():
    db = Mock()
    db.execute.return_value.scalars.return_value.all.return_value = []

    crud.list_ground_stations(db, organization="OrbitalOps", country="USA")

    statement = db.execute.call_args.args[0]
    sql = _compiled_sql(statement)
    assert "ground_stations.organization = " in sql
    assert "ground_stations.country = " in sql


def test_update_ground_station_applies_fields_and_commits(ground_station_sample):
    db = Mock()

    updated = crud.update_ground_station(
        db,
        ground_station_sample,
        {"description": "Updated description", "city": "Dallas"},
    )

    assert updated is ground_station_sample
    assert ground_station_sample.description == "Updated description"
    assert ground_station_sample.city == "Dallas"
    db.commit.assert_called_once()
    db.refresh.assert_called_once_with(ground_station_sample)


def test_archive_ground_station_returns_none_when_missing(ground_station_id):
    db = Mock()
    db.execute.return_value.scalar_one_or_none.return_value = None

    assert crud.archive_ground_station(db, ground_station_id) is None
    db.commit.assert_not_called()


def test_archive_ground_station_sets_deleted_at(ground_station_id, ground_station_sample):
    db = Mock()
    db.execute.return_value.scalar_one_or_none.return_value = ground_station_sample

    archived = crud.archive_ground_station(db, ground_station_id)

    assert archived is ground_station_sample
    assert isinstance(ground_station_sample.deleted_at, datetime)
    assert ground_station_sample.deleted_at.tzinfo is not None
    assert ground_station_sample.deleted_at <= datetime.now(UTC)
    db.commit.assert_called_once()
    db.refresh.assert_called_once_with(ground_station_sample)
