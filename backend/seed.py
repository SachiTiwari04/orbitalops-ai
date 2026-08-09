import datetime
import uuid
import math
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from app.database import SessionLocal, engine, Base
from app.models.satellite import Satellite, SatelliteType, OrbitType, SatelliteStatus
from app.models.ground_station import GroundStation, AntennaType, FrequencyBand, GroundStationStatus
from app.models.telemetry import Telemetry, HealthStatus

# Primary Default Seed Target Satellite UUID matching standard frontend mock default
PRIMARY_SATELLITE_ID = uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f66afa6")
PRIMARY_GROUND_STATION_ID = uuid.UUID("7c9e6679-7425-40de-944b-e07fc1f90ae7")

# Constellation definition for 8 seeded satellites
SEED_SATELLITES = [
    {
        "id": PRIMARY_SATELLITE_ID,
        "name": "OPS-SAT-1",
        "norad_id": 59001,
        "cospar_id": "2026-001A",
        "mission_name": "Earth Observation",
        "satellite_type": SatelliteType.EARTH_OBSERVATION,
        "orbit_type": OrbitType.LEO,
        "status": SatelliteStatus.ACTIVE,
        "operator": "OrbitalOps",
        "manufacturer": "OrbitalOps Aerospace",
        "launch_date": datetime.date(2026, 3, 15),
        "design_life_years": 5.0,
        "dry_mass_kg": 420.5,
        "description": "Primary Earth observation constellation unit.",
    },
    {
        "id": uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f66afa7"),
        "name": "OPS-SAT-2",
        "norad_id": 59002,
        "cospar_id": "2026-002B",
        "mission_name": "Weather Imaging",
        "satellite_type": SatelliteType.EARTH_OBSERVATION,
        "orbit_type": OrbitType.SUN_SYNCHRONOUS,
        "status": SatelliteStatus.ACTIVE,
        "operator": "OrbitalOps",
        "manufacturer": "OrbitalOps Aerospace",
        "launch_date": datetime.date(2026, 4, 10),
        "design_life_years": 5.0,
        "dry_mass_kg": 380.0,
        "description": "Sun-synchronous meteorological imaging unit.",
    },
    {
        "id": uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f66afa8"),
        "name": "OPS-SAT-3",
        "norad_id": 59003,
        "cospar_id": "2026-003C",
        "mission_name": "Maritime Tracking",
        "satellite_type": SatelliteType.COMMUNICATION,
        "orbit_type": OrbitType.LEO,
        "status": SatelliteStatus.ACTIVE,
        "operator": "OrbitalOps",
        "manufacturer": "OrbitalOps Aerospace",
        "launch_date": datetime.date(2026, 5, 2),
        "design_life_years": 3.5,
        "dry_mass_kg": 290.0,
        "description": "AIS and vessel tracking payload node.",
    },
    {
        "id": uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f66afa9"),
        "name": "OPS-SAT-4",
        "norad_id": 59004,
        "cospar_id": "2026-004D",
        "mission_name": "Communications Relay",
        "satellite_type": SatelliteType.COMMUNICATION,
        "orbit_type": OrbitType.GEO,
        "status": SatelliteStatus.MAINTENANCE,
        "operator": "OrbitalOps",
        "manufacturer": "AeroSpace Dynamics Corp",
        "launch_date": datetime.date(2026, 5, 20),
        "design_life_years": 10.0,
        "dry_mass_kg": 850.0,
        "description": "Geostationary high-bandwidth Ku/Ka relay satellite.",
    },
    {
        "id": uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f66af10"),
        "name": "OPS-SAT-5",
        "norad_id": 59005,
        "cospar_id": "2026-005E",
        "mission_name": "Navigation Demonstrator",
        "satellite_type": SatelliteType.NAVIGATION,
        "orbit_type": OrbitType.MEO,
        "status": SatelliteStatus.ACTIVE,
        "operator": "OrbitalOps",
        "manufacturer": "OrbitalOps Aerospace",
        "launch_date": datetime.date(2026, 6, 1),
        "design_life_years": 7.0,
        "dry_mass_kg": 620.0,
        "description": "Medium Earth Orbit precise positioning testbed.",
    },
    {
        "id": uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f66af11"),
        "name": "OPS-SAT-6",
        "norad_id": 59006,
        "cospar_id": "2026-006F",
        "mission_name": "Scientific Payload",
        "satellite_type": SatelliteType.SCIENTIFIC,
        "orbit_type": OrbitType.POLAR,
        "status": SatelliteStatus.MAINTENANCE,
        "operator": "OrbitalOps",
        "manufacturer": "Nordic Space Systems",
        "launch_date": datetime.date(2026, 6, 15),
        "design_life_years": 4.0,
        "dry_mass_kg": 310.0,
        "description": "Polar magnetosphere and aurora research platform.",
    },
    {
        "id": uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f66af12"),
        "name": "OPS-SAT-7",
        "norad_id": 59007,
        "cospar_id": "2026-007G",
        "mission_name": "Disaster Monitoring",
        "satellite_type": SatelliteType.EARTH_OBSERVATION,
        "orbit_type": OrbitType.SUN_SYNCHRONOUS,
        "status": SatelliteStatus.ACTIVE,
        "operator": "OrbitalOps",
        "manufacturer": "OrbitalOps Aerospace",
        "launch_date": datetime.date(2026, 6, 28),
        "design_life_years": 5.0,
        "dry_mass_kg": 405.0,
        "description": "Rapid-response multispectral imagery constellation node.",
    },
    {
        "id": uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f66af13"),
        "name": "OPS-SAT-8",
        "norad_id": 59008,
        "cospar_id": "2026-008H",
        "mission_name": "Experimental AI Platform",
        "satellite_type": SatelliteType.EXPERIMENTAL,
        "orbit_type": OrbitType.HEO,
        "status": SatelliteStatus.DECOMMISSIONED,
        "operator": "OrbitalOps Lab",
        "manufacturer": "OrbitalOps Aerospace",
        "launch_date": datetime.date(2026, 7, 5),
        "design_life_years": 2.0,
        "dry_mass_kg": 210.0,
        "description": "High Elliptical Orbit edge AI processing demonstrator.",
    },
]

def seed_database():
    print("Starting database seed operation for 8 constellation satellites...")
    
    # Ensure tables are created if running on a fresh database
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # 1. Seed all 8 Satellites
        for s_data in SEED_SATELLITES:
            existing_sat = db.query(Satellite).filter(Satellite.id == s_data["id"]).first()
            if not existing_sat:
                sat = Satellite(**s_data)
                db.add(sat)
                print(f"Created Satellite: {sat.name} ({sat.norad_id}) [{sat.orbit_type.value}]")
            else:
                print(f"Satellite {existing_sat.name} ({existing_sat.id}) already exists.")

        # 2. Seed Ground Stations (5 Canonical Units)
        SEED_GROUND_STATIONS = [
            {
                "id": PRIMARY_GROUND_STATION_ID,
                "name": "Houston Operations Center",
                "code": "HOU-01",
                "description": "Primary S/X-Band ground station network node",
                "organization": "OrbitalOps",
                "country": "United States",
                "city": "Houston",
                "latitude": 29.5543,
                "longitude": -95.0972,
                "altitude_m": 15.0,
                "antenna_type": AntennaType.PARABOLIC,
                "frequency_band": FrequencyBand.X,
                "max_range_km": 3500.0,
                "status": GroundStationStatus.ACTIVE,
            },
            {
                "id": uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f660002"),
                "name": "Bangalore Tracking Station",
                "code": "BLR-01",
                "description": "Asia-Pacific tracking & telemetry node",
                "organization": "OrbitalOps",
                "country": "India",
                "city": "Bangalore",
                "latitude": 12.9716,
                "longitude": 77.5946,
                "altitude_m": 920.0,
                "antenna_type": AntennaType.PHASED_ARRAY,
                "frequency_band": FrequencyBand.S,
                "max_range_km": 4500.0,
                "status": GroundStationStatus.ACTIVE,
            },
            {
                "id": uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f660003"),
                "name": "Svalbard Arctic Station",
                "code": "SVB-01",
                "description": "High-latitude polar orbit tracking & Ka-Band downlink array",
                "organization": "OrbitalOps",
                "country": "Norway",
                "city": "Svalbard",
                "latitude": 78.2232,
                "longitude": 15.6267,
                "altitude_m": 15.0,
                "antenna_type": AntennaType.PARABOLIC,
                "frequency_band": FrequencyBand.KA,
                "max_range_km": 5000.0,
                "status": GroundStationStatus.ACTIVE,
            },
            {
                "id": uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f660004"),
                "name": "Madrid Tracking Station",
                "code": "MAD-01",
                "description": "European telemetry & tracking gateway",
                "organization": "OrbitalOps",
                "country": "Spain",
                "city": "Madrid",
                "latitude": 40.4168,
                "longitude": -3.7038,
                "altitude_m": 667.0,
                "antenna_type": AntennaType.PARABOLIC,
                "frequency_band": FrequencyBand.X,
                "max_range_km": 3800.0,
                "status": GroundStationStatus.ACTIVE,
            },
            {
                "id": uuid.UUID("3fa85f64-5717-4562-b3fc-2c963f660005"),
                "name": "Perth Tracking Station",
                "code": "PER-01",
                "description": "Southern ocean AIS & S-Band telemetry contact node",
                "organization": "OrbitalOps",
                "country": "Australia",
                "city": "Perth",
                "latitude": -31.9505,
                "longitude": 115.8605,
                "altitude_m": 32.0,
                "antenna_type": AntennaType.PHASED_ARRAY,
                "frequency_band": FrequencyBand.S,
                "max_range_km": 4200.0,
                "status": GroundStationStatus.MAINTENANCE,
            },
        ]

        for gs_data in SEED_GROUND_STATIONS:
            existing_gs = db.query(GroundStation).filter(
                (GroundStation.id == gs_data["id"]) | (GroundStation.code == gs_data["code"])
            ).first()
            if not existing_gs:
                gs = GroundStation(**gs_data)
                db.add(gs)
                print(f"Created Ground Station: {gs.name} ({gs.code})")
            else:
                print(f"Ground Station {existing_gs.name} ({existing_gs.code}) already exists.")

        db.commit()

        # 3. Seed Telemetry Records for Primary Satellite
        existing_telemetry_count = db.query(Telemetry).filter(Telemetry.satellite_id == PRIMARY_SATELLITE_ID).count()
        if existing_telemetry_count < 50:
            now = datetime.datetime.now(datetime.timezone.utc)
            records_to_create = 50 - existing_telemetry_count
            print(f"Seeding {records_to_create} telemetry records for primary satellite {PRIMARY_SATELLITE_ID}...")

            for i in range(records_to_create):
                minutes_ago = (records_to_create - i)
                timestamp = now - datetime.timedelta(minutes=minutes_ago)
                
                t_factor = i / 10.0
                lat = 51.6 * math.sin(t_factor)
                lon = (-180.0 + (i * 7.2)) % 360.0
                if lon > 180:
                    lon -= 360

                telemetry = Telemetry(
                    id=uuid.uuid4(),
                    satellite_id=PRIMARY_SATELLITE_ID,
                    battery=int(85 + 10 * math.sin(t_factor * 0.5)),
                    temperature=round(22.5 + 3.0 * math.cos(t_factor * 0.5), 1),
                    voltage=round(28.0 + 0.4 * math.sin(t_factor), 1),
                    current=round(4.2 + 0.3 * math.cos(t_factor), 2),
                    latitude=round(lat, 4),
                    longitude=round(lon, 4),
                    altitude=round(408.5 + math.sin(t_factor) * 2.0, 1),
                    speed=round(7660.0 + math.cos(t_factor) * 5.0, 0),
                    health_status=HealthStatus.HEALTHY,
                    signal_strength=int(92 + 5 * math.sin(t_factor)),
                    timestamp=timestamp,
                )
                db.add(telemetry)

            db.commit()
            print(f"Successfully seeded 50 telemetry records.")
        else:
            print(f"Database already contains {existing_telemetry_count} telemetry records.")

        print("Database seed operation complete!")

    except Exception as e:
        db.rollback()
        print(f"Error during database seed: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
