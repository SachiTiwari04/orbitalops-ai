<div align="center">

  <h1>OrbitalOps AI</h1>
  <p><b>AI-Powered Mission Operations Platform featuring an Explainable Digital Twin for Satellite Health Monitoring, Anomaly Detection, Predictive Analytics, and Operator Decision Support</b></p>

  [![Project Status](https://img.shields.io/badge/Project_Status-Completed_(v1.0)-success.svg)](#project-status)
  [![Internship](https://img.shields.io/badge/BSERC-Space_Internship_2026-blue.svg)](#executive-overview)
  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
  [![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
  [![FastAPI](https://img.shields.io/badge/FastAPI-0.100%2B-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
  [![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.0%2B-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15.0%2B-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

</div>

<br>

<p align="center">
  <img src="docs/images/dashboard.png"
       alt="OrbitalOps AI Dashboard"
       width="100%">
</p>

---

## Project Status

- **Current Status:** Completed (BSERC Space Internship 2026 Submission)
- **Version:** v1.0
- **Development Breakdown:**
  - **Backend Services:** Complete (FastAPI REST API, WebSockets, SQLAlchemy ORM)
  - **Frontend Console:** Complete (React 19, TypeScript, TailwindCSS)
  - **3D Digital Twin:** Complete (React Three Fiber, Three.js)
  - **AI & Analytics Modules:** Complete (Anomaly Detection, Trend Prediction, Diagnosis Engine)
  - **Simulation Mode:** Complete (Realistic Telemetry Data Generator)
  - **Live Hardware Integration:** Planned (Future Scope)

---

## Executive Overview

**OrbitalOps AI** was developed as part of the **BSERC Space Internship 2026** as a prototype mission operations platform designed to improve satellite health monitoring and operator situational awareness. 

The platform demonstrates how an **Explainable Digital Twin (X-DT)** can synthesize multi-channel satellite telemetry into intuitive 3D visualizations, automated anomaly detection, predictive health analytics, and actionable operator decision support. By coupling real-time telemetry processing with telemetry-driven diagnostics, OrbitalOps AI aims to assist flight controllers in rapidly understanding spacecraft state and responding to potential subsystem anomalies.

---

## Why OrbitalOps AI?

Modern satellite constellations transmit high-frequency telemetry streams across multiple complex onboard subsystems. Traditional ground-based operations face several operational challenges:

1. **Telemetry Overload:** Monitoring dozens of telemetry channels simultaneously during rapid orbital passes introduces cognitive fatigue for flight operators.
2. **The "Black-Box" AI Problem:** Standard machine learning models may flag anomalies without clarifying the underlying cause, making operators cautious when evaluating recommendations.
3. **Reactive Anomaly Handling:** Threshold alarms alert operators after limits have already been breached, leaving little time for preventive mitigation.

**OrbitalOps AI** addresses these issues by combining a **3D Digital Twin** with an **Explainable Diagnostic Pipeline**. Rather than simply flagging a parameter limit breach, the platform correlates telemetry changes across subsystems, forecasts future trend degradation, and presents flight controllers with clear, contextualized recovery options.

---

## Table of Contents

- [Project Status](#project-status)
- [Executive Overview](#executive-overview)
- [Why OrbitalOps AI?](#why-orbitalops-ai)
- [Key Capabilities](#key-capabilities)
- [System Architecture](#system-architecture)
- [AI Pipeline & Explainability Engine](#ai-pipeline--explainability-engine)
- [System Capabilities & Specifications](#system-capabilities--specifications)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Installation & Setup](#installation--setup)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
  - [Running Integrated Services](#running-integrated-services)
- [Platform Interface Tour](#platform-interface-tour)
- [Verification & Quality Assurance](#verification--quality-assurance)
- [Future Scope](#future-scope)
- [Contributors](#contributors)
- [License](#license)
- [Acknowledgements](#acknowledgements)

---

## Key Capabilities

### 🛰️ Real-Time Telemetry Dashboard
* **Multi-Subsystem Data Ingestion:** Processes telemetry for Electrical Power System (EPS), Thermal Control System (TCS), Attitude Determination & Control System (ADCS), and Communications.
* **Stream Visualization:** High-density time-series charts displaying real-time data trends alongside telemetry upper/lower safety bounds.
* **Realistic Simulation Mode:** Built-in telemetry generator capable of streaming simulated orbital cycles, solar eclipses, and transient anomalies.

### 🧊 Explainable Digital Twin (X-DT)
* **Interactive 3D Render:** Renders an interactive 3D spacecraft model using React Three Fiber to reflect physical status.
* **Subsystem Heatmaps:** Displays localized thermal gradients and status indicators directly on the 3D model.
* **State Vector Tracking:** Visualizes solar array deployment, battery charge state, and structural subsystem health.

### 🧠 AI-Assisted Diagnostics & Decision Support
* **Statistical Anomaly Detection:** Identifies out-of-family parameter variations using statistical trends and threshold boundary logic.
* **Subsystem Health Index:** Aggregates telemetry indicators into a normalized (0–100%) health score per subsystem and overall spacecraft score.
* **Trend Prediction:** Projects parameter drift (e.g., battery depth of discharge or thermal buildup) across upcoming orbital phases.
* **Operator Decision Support System (ODSS):** Generates structured diagnostic rationale along with recommended corrective procedures.

### 📡 Ground Station Tracking & Sandbox Simulation
* **Ground Station Analytics:** Displays contact windows, pass schedules, azimuth/elevation tracking, and link quality metrics.
* **What-If Simulation:** Offers a sandbox environment to test maneuver effects, thermal loads, and fault injections prior to command execution.

---

## System Architecture

The platform separates real-time data ingestion, backend intelligence processing, and 3D frontend rendering into decoupled layers.

```mermaid
graph TD
    subgraph DataLayer["Data & Telemetry Layer"]
        SimGen["Realistic Telemetry Generator"]
        DataFeed["Telemetry Payload Streamer"]
    end

    subgraph BackendCore["FastAPI Backend Service"]
        APIGW["REST & WebSocket API Gateway"]
        
        subgraph Pipeline["Processing Core"]
            IngestEngine["Telemetry Processing Engine"]
            DigitalTwinState["Digital Twin State Manager"]
        end

        subgraph Analytics["AI & Diagnostics Suite"]
            AnomalyDet["Anomaly Detection Module"]
            TrendPred["Predictive Analytics Engine"]
            DiagnosisEng["Explainable Diagnosis Provider"]
        end

        DB[(PostgreSQL Database)]
    end

    subgraph FrontendConsole["React 19 Operations Console"]
        StateStore["Client State Manager"]
        DashView["Telemetry & Health Dashboard"]
        TwinCanvas["3D Digital Twin (React Three Fiber)"]
        StationView["Ground Station Analytics"]
    end

    SimGen -->|WebSocket Stream| APIGW
    DataFeed -->|REST API| APIGW
    APIGW <--> IngestEngine
    IngestEngine --> DigitalTwinState
    DigitalTwinState --> AnomalyDet
    DigitalTwinState --> TrendPred
    AnomalyDet --> DiagnosisEng
    TrendPred --> DiagnosisEng
    
    Pipeline <--> DB
    Analytics <--> DB

    APIGW <-->|WebSockets / JSON| StateStore
    StateStore --> DashView
    StateStore --> TwinCanvas
    StateStore --> StationView
```

> [!NOTE]  
> The backend leverages Python's asynchronous event loop (`asyncio` / FastAPI) to push live telemetry updates to connected clients over WebSockets without blocking analytical pipelines.

---

## AI Pipeline & Explainability Engine

The AI and diagnostic workflow transforms raw telemetry frames into structured operator guidance through five steps:

```
+-------------------+      +-------------------+      +-------------------+
| 1. Ingestion &    | ---> | 2. Digital Twin   | ---> | 3. Anomaly &     |
|   Validation      |      |   State Sync      |      |   Drift Detection |
+-------------------+      +-------------------+      +-------------------+
                                                                |
                                                                v
+-------------------+      +-------------------+      +-------------------+
| Operator Decision | <--- | 5. Explainable    | <--- | 4. Predictive     |
|    Support        |      |   Diagnosis       |      |   Trend Analysis  |
+-------------------+      +-------------------+      +-------------------+
```

1. **Ingestion & Validation:** Parses incoming telemetry parameters, normalizes units, and checks against structural schema definitions.
2. **Digital Twin State Sync:** Updates physical variables within the state machine (e.g., thermal nodes, battery level, attitude rates).
3. **Anomaly & Drift Detection:** Evaluates statistical trends and predefined operational thresholds to flag out-of-family parameters and sensor anomalies.
4. **Predictive Trend Analysis:** Extrapolates telemetry data across upcoming orbital cycles to forecast potential threshold excursions (e.g., thermal equilibrium points).
5. **Explainable Diagnosis:** Correlates detected anomalies with subsystem state dependencies to generate clear root-cause explanations and operator action items.

---

## System Capabilities & Specifications

| Feature / Metric | Operational Capability | Description |
| :--- | :--- | :--- |
| **Telemetry Streaming** | Real-Time WebSockets | Delivers live parameter updates from backend to client console. |
| **Subsystem Coverage** | 5 Subsystems Monitored | EPS (Power), TCS (Thermal), ADCS (Attitude), COMMS (Radio), Payload. |
| **Anomaly Detection Strategy** | Statistical & Rule-Based | Evaluates telemetry limit boundaries and statistical trends. |
| **Digital Twin Rendering** | 60 FPS WebGL Stage | Real-time interactive 3D model rendering via React Three Fiber. |
| **Data Persistence** | Relational Time-Series Schema | Structured telemetry logging and configuration storage in PostgreSQL. |
| **Simulation Mode** | Realistic Data Streamer | Generates eclipse transitions, sensor noise, and fault conditions. |

---

## Technology Stack

| Layer | Technology | Usage & Role |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19, TypeScript, Vite | Component rendering, type safety, and fast local development bundling. |
| **3D Engine** | React Three Fiber, Three.js | WebGL-based rendering for the satellite 3D Digital Twin view. |
| **UI Styling** | TailwindCSS, Lucide Icons | Responsive layout design, telemetry status indicators, and dark-theme console UI. |
| **Backend API** | FastAPI, Python 3.10+ | Asynchronous REST endpoints and WebSocket stream handlers. |
| **Database & ORM** | PostgreSQL, SQLAlchemy 2.0 | Persistent storage for satellite metadata, historical telemetry, and system configs. |
| **Database Migrations** | Alembic | Version-controlled database schema migrations. |
| **Analytics Core** | Python (NumPy, SciPy) | Numerical calculations, statistical anomaly detection, and trend prediction. |

---

## Repository Structure

```text
OrbitalOps_AI/
├── backend/
│   ├── alembic/                  # Database migration scripts
│   ├── app/
│   │   ├── ai/                   # Anomaly detection & diagnosis logic
│   │   ├── api/                  # REST routers & WebSocket routes
│   │   ├── core/                 # Configuration settings & database sessions
│   │   ├── crud/                 # Database access operations
│   │   ├── database/             # SQLAlchemy base models
│   │   ├── digital_twin/         # State machine & subsystem logic
│   │   ├── models/               # Database ORM models
│   │   ├── schemas/              # Pydantic schemas for data validation
│   │   ├── services/             # Telemetry ingestion & business services
│   │   └── simulation/           # Telemetry stream generator
│   ├── tests/                    # Backend automated tests
│   ├── alembic.ini               # Alembic configuration
│   ├── main.py                   # FastAPI server entry point
│   └── requirements.txt          # Python dependencies
├── frontend/
│   ├── public/                   # Static assets & textures
│   ├── src/
│   │   ├── assets/               # 3D models (.gltf/.glb) & icons
│   │   ├── components/           # Reusable UI controls and charts
│   │   ├── hooks/                # Custom React hooks (WebSockets, Telemetry)
│   │   ├── pages/                # Views (Dashboard, Digital Twin, Telemetry, etc.)
│   │   ├── services/             # API client & WebSocket connections
│   │   ├── store/                # Global state management
│   │   ├── types/                # TypeScript interface definitions
│   │   └── utils/                # Calculation utilities
│   ├── package.json              # Frontend scripts & dependencies
│   ├── tsconfig.json             # TypeScript configuration
│   └── vite.config.ts            # Vite bundler configuration
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
* **Node.js**: `v18.0` or higher
* **Python**: `v3.10` or higher
* **PostgreSQL**: `v14.0` or higher

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   # On Linux/macOS:
   python3 -m venv venv
   source venv/bin/activate

   # On Windows (PowerShell):
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the `backend/` directory based on your PostgreSQL database configuration:
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/orbitalops_db
   ```
5. Execute database migrations:
   ```bash
   alembic upgrade head
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Running Integrated Services

**Terminal 1 (Backend Server):**
```bash
cd backend
source venv/bin/activate  # Activate virtualenv
uvicorn main:app --reload --port 8000
```

**Terminal 2 (Frontend Console):**
```bash
cd frontend
npm run dev
```

Open your browser at **`http://localhost:5173`** to access the operations console.

---

<details>
<summary><b>Click to view Screenshots & Visual Tour</b></summary>

<br>

### 1. Operations Dashboard
*Displays system-wide status, telemetry overview, and alert counters.*
![Dashboard View](docs/images/dashboard.png)

### 2. 3D Digital Twin Visualizer
*Renders interactive satellite orientation and subsystem state heatmaps.*
![Digital Twin View](docs/images/digital-twin.png)

### 3. Telemetry Stream Inspector
*Time-series graphs monitoring EPS, TCS, and ADCS telemetry channels.*
![Telemetry Inspector](docs/images/telemetry.png)

### 4. Predictive Analytics & Anomaly Panel
*Statistical anomaly detection alerts and explainable operator diagnostics.*
![Analytics View](docs/images/analytics.png)

### 5. Ground Station Tracking
*Ground station pass predictions and signal quality analytics.*
![Ground Station View](docs/images/ground-stations.png)

</details>

---

## Verification & Quality Assurance

To verify backend services and API schemas:
```bash
cd backend
pytest tests/ -v
```

To run frontend TypeScript checking and production build validation:
```bash
cd frontend
npm run build
```

---

## Future Scope

* **Live Telemetry & CCSDS Packet Integration:** Extend the ingestion pipeline to parse binary CCSDS (Consultative Committee for Space Data Systems) packets from ground hardware.
* **SGP4 Orbital Propagator:** Integrate TLE (Two-Line Element) orbital propagation libraries for live ephemeris calculation.
* **LLM Operator Assistant:** Explore RAG-backed natural language querying against satellite operations manuals and anomaly handling procedures.
* **Containerized Deployment:** Package backend services and database setups with Docker Compose for simplified deployment.

---

## Contributors

* **Sachi Tiwari** - *Space Systems Software Engineering Intern* - [BSERC Space Internship 2026](#)

---

## License

This project is licensed under the **MIT License** - see the [`LICENSE`](LICENSE) file for details.

---

## Acknowledgements

* **BSERC Def-Space Summer Internship 2026** — Guidance and domain mentorship for space software development.
* **Open Source Aerospace Community** — Scientific software libraries and orbital mechanics reference materials.
* **React Three Fiber & FastAPI Communities** — Robust open-source tooling for WebGL graphics and high-performance Python APIs.
