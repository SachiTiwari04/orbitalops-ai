from unittest.mock import patch
from uuid import uuid4

from fastapi import status
from fastapi.testclient import TestClient

from app.database import get_db
from app.models.ground_station import AntennaType, FrequencyBand, GroundStationStatus
from main import app


client = TestClient(app)


def override_get_db():
    yield "dummy"


app.dependency_overrides[get_db] = override_get_db


def test_create_ground_station_success(ground_station_payload, ground_station_sample):
    with patch("app.api.ground_station.get_ground_station_record_by_code") as mock_get:
        mock_get.return_value = None
        with patch("app.api.ground_station.create_ground_station_record") as mock_create:
            mock_create.return_value = ground_station_sample
            
            response = client.post("/ground-stations", json=ground_station_payload)
            
            assert response.status_code == status.HTTP_201_CREATED
            data = response.json()
            assert data["name"] == "Houston Operations Center"
            assert data["code"] == "HOU-01"


def test_create_ground_station_conflict(ground_station_payload, ground_station_sample):
    with patch("app.api.ground_station.get_ground_station_record_by_code") as mock_get:
        mock_get.return_value = ground_station_sample
        
        response = client.post("/ground-stations", json=ground_station_payload)
        
        assert response.status_code == status.HTTP_409_CONFLICT
        assert "already exists" in response.json()["detail"]


def test_create_ground_station_validation_error():
    payload = {"name": "", "code": " "}
    response = client.post("/ground-stations", json=payload)
    
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_read_ground_stations(ground_station_sample):
    with patch("app.api.ground_station.list_ground_station_records") as mock_list:
        mock_list.return_value = [ground_station_sample]
        
        response = client.get("/ground-stations?status=ACTIVE&country=USA")
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.json()) == 1


def test_read_ground_station_by_id_success(ground_station_id, ground_station_sample):
    with patch("app.api.ground_station.get_ground_station_record") as mock_get:
        mock_get.return_value = ground_station_sample
        
        response = client.get(f"/ground-stations/{ground_station_id}")
        
        assert response.status_code == status.HTTP_200_OK


def test_read_ground_station_by_id_not_found(ground_station_id):
    with patch("app.api.ground_station.get_ground_station_record") as mock_get:
        mock_get.return_value = None
        
        response = client.get(f"/ground-stations/{ground_station_id}")
        
        assert response.status_code == status.HTTP_404_NOT_FOUND


def test_read_ground_station_by_code_success(ground_station_sample):
    with patch("app.api.ground_station.get_ground_station_record_by_code") as mock_get:
        mock_get.return_value = ground_station_sample
        
        response = client.get("/ground-stations/code/HOU-01")
        
        assert response.status_code == status.HTTP_200_OK
        mock_get.assert_called_once_with("dummy", "HOU-01")


def test_update_ground_station_success(ground_station_id, ground_station_sample):
    with patch("app.api.ground_station.get_ground_station_record") as mock_get:
        mock_get.return_value = ground_station_sample
        with patch("app.api.ground_station.update_ground_station_record") as mock_update:
            mock_update.return_value = ground_station_sample
            
            response = client.put(
                f"/ground-stations/{ground_station_id}", 
                json={"status": "MAINTENANCE"}
            )
            
            assert response.status_code == status.HTTP_200_OK


def test_delete_ground_station_success(ground_station_id, ground_station_sample):
    with patch("app.api.ground_station.archive_ground_station_record") as mock_archive:
        mock_archive.return_value = ground_station_sample
        
        response = client.delete(f"/ground-stations/{ground_station_id}")
        
        assert response.status_code == status.HTTP_204_NO_CONTENT
