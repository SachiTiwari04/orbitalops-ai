from unittest.mock import patch

from app.schemas.ground_station import GroundStationCreate, GroundStationUpdate
from app.services import ground_station_service as service


def test_create_ground_station_record(ground_station_payload, ground_station_sample):
    schema = GroundStationCreate(**ground_station_payload)
    
    with patch("app.services.ground_station_service.create_ground_station") as mock_create:
        mock_create.return_value = ground_station_sample
        result = service.create_ground_station_record(db="dummy", ground_station_data=schema)
        
        assert result is ground_station_sample
        mock_create.assert_called_once()
        passed_model = mock_create.call_args.args[1]
        assert passed_model.name == "Houston Operations Center"
        assert passed_model.code == "HOU-01"


def test_get_ground_station_record(ground_station_id, ground_station_sample):
    with patch("app.services.ground_station_service.get_ground_station_by_id") as mock_get:
        mock_get.return_value = ground_station_sample
        result = service.get_ground_station_record(db="dummy", ground_station_id=ground_station_id)
        
        assert result is ground_station_sample
        mock_get.assert_called_once_with("dummy", ground_station_id, include_archived=False)


def test_get_ground_station_record_by_code(ground_station_sample):
    with patch("app.services.ground_station_service.get_ground_station_by_code") as mock_get:
        mock_get.return_value = ground_station_sample
        result = service.get_ground_station_record_by_code(db="dummy", code="HOU-01")
        
        assert result is ground_station_sample
        mock_get.assert_called_once_with("dummy", "HOU-01", include_archived=False)


def test_list_ground_station_records(ground_station_sample):
    with patch("app.services.ground_station_service.list_ground_stations") as mock_list:
        mock_list.return_value = [ground_station_sample]
        result = service.list_ground_station_records(db="dummy", skip=10, limit=20)
        
        assert result == [ground_station_sample]
        mock_list.assert_called_once_with(
            "dummy",
            organization=None,
            country=None,
            status=None,
            frequency_band=None,
            skip=10,
            limit=20,
            include_archived=False,
        )


def test_update_ground_station_record(ground_station_sample):
    update_data = GroundStationUpdate(city="Dallas")
    
    with patch("app.services.ground_station_service.update_ground_station") as mock_update:
        mock_update.return_value = ground_station_sample
        result = service.update_ground_station_record(
            db="dummy", ground_station=ground_station_sample, ground_station_data=update_data
        )
        
        assert result is ground_station_sample
        mock_update.assert_called_once_with("dummy", ground_station_sample, {"city": "Dallas"})


def test_archive_ground_station_record(ground_station_id, ground_station_sample):
    with patch("app.services.ground_station_service.archive_ground_station") as mock_archive:
        mock_archive.return_value = ground_station_sample
        result = service.archive_ground_station_record(db="dummy", ground_station_id=ground_station_id)
        
        assert result is ground_station_sample
        mock_archive.assert_called_once_with("dummy", ground_station_id)
