# OrbitalOps AI: Architecture

## 1. Introduction
OrbitalOps AI is a modular, backend-first monorepo designed to serve as an AI-powered satellite mission operations platform. It is built using Python, FastAPI, SQLAlchemy, and PostgreSQL.

## 2. High-Level Architecture
The project is structured as a backend-focused monorepo, designed to scale with future frontends and AI modules.

```mermaid
graph TD
    Root[OrbitalOps_AI]
    Root --> Backend[backend/]
    Root --> Frontend[frontend/ - Future]
    Root --> Docs[docs/]
    Root --> Design[design/ - Future]
    Root --> Assets[assets/ - Future]
    Root --> Github[.github/ - Future CI/CD]
    Root --> Docker[docker-compose.yml]

    classDef future fill:#eee,stroke:#333,stroke-dasharray: 5 5;
    class Frontend,Design,Assets,Github future;
```

## 3. Backend Architecture
The backend follows a strict unidirectional layered architecture to ensure clean separation of concerns.

```mermaid
flowchart LR
    Client((Client)) --> API[API Layer\nFastAPI Router]
    API --> Service[Service Layer\nBusiness Logic]
    Service --> CRUD[CRUD Layer\nData Access]
    CRUD --> DB[(Database\nPostgreSQL)]

    style API fill:#bbf,stroke:#333
    style Service fill:#dfd,stroke:#333
    style CRUD fill:#fdd,stroke:#333
```

## 4. Module Organization
The backend is organized by functional area and architectural layer:

```text
backend/app/
├── api/              # FastAPI routers — HTTP concerns only
├── services/         # Business logic orchestration
├── crud/             # Data access via SQLAlchemy
├── models/           # ORM model definitions
├── schemas/          # Pydantic request/response schemas
├── database/         # Engine, session factory, Base
├── core/             # Constants, shared utilities
├── ai/               # Future: diagnosis/, prediction/, copilot/
├── digital_twin/     # Future: spacecraft digital twin
├── simulation/       # Future: orbital simulation
└── tests/            # pytest test suite
```

## 5. Domain Model
Currently, the system models the core entities of a satellite operation.

```mermaid
erDiagram
    SATELLITES {
        uuid id PK
        string name "Unique among active"
        string norad_id "Unique"
        string cospar_id "Unique"
        enum satellite_type
        enum orbit_type
        enum status
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at "Soft delete"
    }
    
    TELEMETRY {
        uuid id PK
        uuid satellite_id FK
        int battery
        float temperature
        float voltage
        float current
        float latitude
        float longitude
        float altitude
        float speed
        enum health_status
        int signal_strength
        timestamp timestamp
    }

    SATELLITES ||--o{ TELEMETRY : "has many"
```

## 6. API Surface

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Backend liveness check |

### Satellites (`/satellites`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Create satellite |
| GET | `/` | List satellites (paginated, optional archive inclusion) |
| GET | `/name/{name}` | Get satellite by name |
| GET | `/{id}` | Get satellite by ID |
| PUT | `/{id}` | Update satellite |
| DELETE | `/{id}` | Archive satellite (soft delete) |

### Telemetry (`/telemetry`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Create telemetry record |
| GET | `/latest/{satellite_id}` | Get latest single record |
| GET | `/satellites/{satellite_id}/latest` | Get latest N records (filterable) |
| GET | `/satellites/{satellite_id}/history`| Paginated history (time/health filters) |
| GET | `/satellites/{satellite_id}/count` | Count records with filters |
| GET | `/history/{satellite_id}` | Legacy history route |
| GET | `/{id}` | Get telemetry by ID |
| DELETE | `/{id}` | Hard delete telemetry record |

## 7. Key Architectural Decisions
- **ADR-001 (Satellite Lifecycle)**: Satellites store metadata only. Telemetry is modeled as a separate time-series entity. A soft-delete strategy (`deleted_at`) is employed to preserve historical data references.
- **Strict Layering**: The CRUD layer manages all persistence details (e.g., `include_archived` filtering), ensuring API and Service layers remain isolated from database logic.

## 8. Database & Indexing Strategy
- **Partial Unique Indexes**: Used for active-record constraints (e.g., `uq_satellites_active_name` enforces unique names only where `deleted_at IS NULL`).
- **Composite Indexes**: Optimized for time-series querying (e.g., `ix_telemetry_satellite_id_timestamp` on telemetry for rapid historical retrieval).
- **Enums**: Utilizes PostgreSQL native ENUM types for data integrity (SatelliteType, OrbitType, Status, HealthStatus).

## 9. Technology Stack
- **Runtime**: Python 3.12+
- **Framework**: FastAPI
- **Server**: Uvicorn
- **ORM**: SQLAlchemy (2.0 query style)
- **Database**: PostgreSQL (via `psycopg2-binary`)
- **Migrations**: Alembic
- **Validation**: Pydantic v2
- **Testing**: pytest, `FastAPI TestClient`, `httpx`

## 10. Planned Architecture
Future expansions will introduce domain intelligence and complex modeling.

```mermaid
graph TD
    API[API Gateway] --> SatMod[Satellite Management]
    API --> TelMod[Telemetry Processing]
    
    API -.-> GSM[Ground Station Network]
    API -.-> DT[Digital Twin & Simulation]
    API -.-> AI[AI Diagnostics & Copilot]
    API -.-> MC[Mission Control APIs]

    classDef implemented fill:#dfd,stroke:#333,stroke-width:2px;
    classDef planned fill:#fff,stroke:#333,stroke-dasharray: 5 5;
    
    class API,SatMod,TelMod implemented;
    class GSM,DT,AI,MC planned;
```
