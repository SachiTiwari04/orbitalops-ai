# OrbitalOps AI: Engineering Guidelines

## 1. Project Vision
OrbitalOps AI is an AI-powered mission operations platform for satellite fleets. It aims to provide scalable telemetry ingestion, orbital simulation via digital twins, and AI-driven fault diagnosis and predictive maintenance.

## 2. Engineering Philosophy
- **Strict Layering**: A unidirectional layered architecture ensures separation of concerns. No layer reaches past its immediate neighbor.
- **Domain-Driven Design**: Code structure and naming conventions reflect the space industry domain (e.g., NORAD ID, COSPAR ID).
- **Safe Data Lifecycle**: Emphasize historical preservation using soft deletes.
- **Test Isolation**: Exhaustive testing at the boundaries of each architectural layer using test doubles and dependency injection.

## 3. Layered Architecture
```mermaid
flowchart TD
    Client[Client Request] --> API[FastAPI Router]
    API --> Service[Service Layer]
    Service --> CRUD[CRUD Layer]
    CRUD --> DB[(PostgreSQL)]
    
    style Client fill:#f9f,stroke:#333,stroke-width:2px
    style API fill:#bbf,stroke:#333,stroke-width:2px
    style Service fill:#dfd,stroke:#333,stroke-width:2px
    style CRUD fill:#fdd,stroke:#333,stroke-width:2px
    style DB fill:#eee,stroke:#333,stroke-width:2px
```

## 4. Folder Structure
The repository is organized strictly by responsibility:
```text
backend/
├── main.py                    # FastAPI app entry point
├── requirements.txt
├── alembic.ini
├── alembic/
│   ├── env.py
│   └── versions/
└── app/
    ├── __init__.py
    ├── api/                   # FastAPI routers
    ├── services/              # Business logic orchestration
    ├── crud/                  # Data access / repository layer
    ├── models/                # SQLAlchemy ORM models
    ├── schemas/               # Pydantic request/response schemas
    ├── database/              # Engine, session factory, Base
    ├── core/                  # App constants, shared utilities
    ├── digital_twin/          # Future module
    ├── simulation/            # Future module
    ├── ai/                    # Future module
    └── tests/                 # pytest test suite
```

## 5. Layer Responsibilities

### API Layer (`app/api/`)
- Owns HTTP concerns: status codes, `HTTPException`, `Query()` parameters, `response_model`.
- Uses `Depends(get_db)` for database session injection.
- Employs `APIRouter(prefix="/...", tags=["..."])`.
- Requires OpenAPI metadata (`summary`, `description`, `response_description`) on all endpoints.

### Service Layer (`app/services/`)
- Orchestrates business logic and constructs ORM models from Pydantic schemas.
- Delegates data access to the CRUD layer.
- Handles partial updates using `model_dump(exclude_unset=True)` and defaults via `model_dump(exclude_none=True)`.

### CRUD Layer (`app/crud/`)
- Exclusively manages data access using SQLAlchemy 2.0 `select()` syntax.
- Functions take `db: Session` as the first argument.
- Implements the transaction pattern: `db.add() → try: db.commit() except: db.rollback() raise → db.refresh()`.
- Implements soft-delete filtering via `include_archived` parameter.
- Re-exports all functions via `__init__.py`.

### Models Layer (`app/models/`)
- SQLAlchemy ORM models inheriting from `declarative_base()`.
- Utilizes UUID primary keys.
- Implements domain enums inheriting from `str` and `Enum`.
- Manages lifecycle timestamps: `created_at`, `updated_at`, `deleted_at`.
- Defines relationships with `back_populates`.
- Declares indexes in `__table_args__`.

### Schemas Layer (`app/schemas/`)
- Pydantic v2 `BaseModel`.
- Follows a Create/Update/Response pattern.
- Rich field validation: `Field(..., ge=, le=, min_length=, max_length=, examples=[])`.
- Custom `field_validator` decorators for data sanitization.
- Requires `from_attributes=True` on Response schemas.
- Implements `json_schema_extra` with realistic examples.

### Database Layer (`app/database/`)
- Exposes `Base = declarative_base()` and `DatabaseSession = Session`.
- Configures connection pooling and the `get_db()` dependency generator.

### Core Layer (`app/core/`)
- Houses global constants (e.g., `APP_VERSION`) and shared utilities.

## 6. SQLAlchemy Standards
- Use SQLAlchemy 2.0 style queries (`db.execute(select(...))`).
- Models must use UUIDs for primary keys (`UUID(as_uuid=True)`).
- Implement standard timestamps (`created_at`, `updated_at`, `deleted_at`).
- Define explicit table arguments for complex indexing (e.g., partial unique indexes for soft deletes).

## 7. FastAPI Standards
- Routers must have explicit prefixes and tags.
- Every endpoint must define a `response_model`.
- Meaningful HTTP status codes must be used (e.g., 201 for creation, 204 for deletion).
- Document all endpoints extensively for OpenAPI.

## 8. Pydantic Standards
- Adopt Pydantic v2 conventions.
- Provide comprehensive `Field` constraints.
- Separate base, create, update, and response schemas logically.
- Reuse validators via assignment (e.g., in Update schemas).

## 9. Alembic Standards
- Migrations must be hand-written (not purely auto-generated) for precision.
- Revision IDs must be human-readable and chronologically prefix-sortable (e.g., `20260702_0001`).
- `upgrade()` and `downgrade()` must both be fully implemented.
- Use safe schema evolution patterns (nullable → backfill → NOT NULL).

## 10. Testing Standards
- Tests live in the `tests/` directory, mapped by module (e.g., `test_{module}_{layer}.py`).
- API tests use `TestClient` with mocked database dependencies.
- Service tests use monkeypatching to isolate CRUD functions.
- CRUD tests mock the SQLAlchemy session and verify compiled SQL logic.
- Prefer `SimpleNamespace` for lightweight ORM mock objects in tests.

## 11. Documentation Standards
- Write professional, precise documentation.
- Maintain architecture documentation, ADRs, and guidelines in the `docs/` folder.
- Follow Markdown best practices.

## 12. ADR Rules
- Architecture Decision Records (ADRs) are stored in `docs/ADR/`.
- Naming format: `ADR-NNN-descriptive-name.md`.
- Required sections: Status, Context, Decision, Consequences.

## 13. Git Workflow
- Exclude compiled bytecode, caches, virtual environments, `.env` files, and logs via `.gitignore`.
- Ensure clean commits that address specific sprint tasks.

## 14. Definition of Done
- Implementation aligns with the layered architecture.
- Full test coverage provided (API, Service, CRUD layers).
- Schema validation covers edge cases.
- Reversible Alembic migration included.
- OpenAPI specs and appropriate documentation updated.

## 15. AI Agent Guidelines
- Do NOT invent new architectural patterns or folder structures.
- Adhere strictly to the existing codebase conventions outlined here.
- Operate within the bounds of the layered architecture.
- Always implement exhaustive testing and proper error propagation.
