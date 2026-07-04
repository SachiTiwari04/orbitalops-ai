# OrbitalOps AI: Roadmap

**Vision**: To deliver a complete, AI-augmented mission operations platform capable of managing satellite fleets, ingesting telemetry, simulating environments via digital twins, predicting failures, and providing an intelligent copilot for operators.

## Current Status
The project is currently in early foundation stages (pre-alpha, v0.1.0). The core backend architecture is established, and primary metadata and telemetry pipelines are operational. 

**Completed Milestones:**
- ✅ Backend Foundation: FastAPI, SQLAlchemy 2.0, Alembic, PostgreSQL, pytest.
- ✅ Satellite Management Module: Full CRUD, soft-delete, domain validation.
- ✅ Telemetry Module: Time-series ingestion, pagination, composite indexing.
- ✅ Architecture Documentation: ADR-001 finalized, Engineering Handbook completed (Sprint 3.5).

## Sprint Roadmap

### Sprint 4: Ground Station Network
- 🔲 Ground Station domain entity modeling (location, capabilities, status)
- 🔲 Ground Station CRUD API
- 🔲 Satellite-to-Ground-Station visibility scheduling
- 🔲 Communication link tracking

### Sprint 5: Orbital Simulation & Digital Twin
- 🔲 Orbital mechanics simulation engine
- 🔲 Spacecraft digital twin models
- 🔲 State propagation and prediction APIs
- 🔲 What-if operational analysis

### Sprint 6: AI Diagnostics & Predictive Maintenance
- 🔲 Telemetry anomaly detection models
- 🔲 Fault diagnosis from sensor data pipelines
- 🔲 Predictive maintenance integration
- 🔲 Health trend analysis
- 🔲 AI-powered mission copilot

### Sprint 7: Mission Control APIs
- 🔲 Mission planning and scheduling capabilities
- 🔲 Command and control workflows
- 🔲 Multi-satellite operational coordination
- 🔲 Real-time mission dashboard data APIs

### Sprint 8: Deployment & Portfolio Polish
- 🔲 Docker containerization and orchestration
- 🔲 CI/CD pipeline implementation (GitHub Actions)
- 🔲 Frontend mission dashboard application
- 🔲 API documentation site generation
- 🔲 Performance optimization & Security hardening (Auth)

## Timeline
```mermaid
gantt
    title OrbitalOps AI Roadmap
    dateFormat  YYYY-MM-DD
    section Foundation
    Backend Core           :done,    des1, 2026-06-15, 2026-06-25
    Satellite Mgmt         :done,    des2, 2026-06-26, 2026-07-02
    Telemetry System       :done,    des3, 2026-07-03, 2026-07-04
    Engineering Docs       :active,  des4, 2026-07-04, 1d
    section Expansion
    Ground Stations        :         des5, after des4, 7d
    Simulation & Twin      :         des6, after des5, 10d
    section AI & Ops
    AI Diagnostics         :         des7, after des6, 14d
    Mission Control        :         des8, after des7, 10d
    Deployment             :         des9, after des8, 7d
```

## Long-Term Vision
OrbitalOps AI seeks to bridge the gap between traditional aerospace operations and modern software intelligence, driving efficiency across complex satellite constellations through proactive, AI-managed insights.

## Repository Maturity
- **Current Version**: 0.1.0 (Pre-Alpha)
- **Module Implementation**: 2 of 7+ planned domain modules operational.
- **Architecture**: Validated and scalable. 
- **Pending**: Auth, Docker, CI/CD, Frontend application.

## Technology Stack
- Python 3.12+
- FastAPI
- SQLAlchemy (2.0)
- PostgreSQL
- Alembic
- Pydantic v2
- pytest
