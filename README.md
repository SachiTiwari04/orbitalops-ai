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

## LLM Integration — Google Gemini

The Python backend includes a Gemini diagnostic provider using the official `google-genai` SDK. It constructs contextual prompts from application state, requests JSON output, parses responses into a typed domain result, and maps provider and parsing errors to application exceptions.

- [Gemini provider](backend/app/ai/gemini_provider.py): SDK integration, generation settings and response parsing.
- [AI service](backend/app/services/ai_service.py): orchestration and provider abstraction.
- [Configuration](backend/app/core/ai_config.py): environment-based configuration using `GEMINI_API_KEY`, with optional `GEMINI_MODEL`, `GEMINI_TEMPERATURE` and `GEMINI_MAX_OUTPUT_TOKENS`.
- [Provider tests](backend/app/tests/test_gemini_provider.py): automated test cases for the provider.

Configure the API key in the backend process environment; never commit credentials. RAG-backed manual retrieval remains future work.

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
- [LLM Integration](#llm-integration--google-gemini)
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
| **LLM Provider** | Google Gemini (`google-genai`) | Contextual diagnostic generation and structured JSON parsing. |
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
   For Gemini-backed diagnostics, add `GEMINI_API_KEY=your_key_here` to the local backend `.env` file. Optional settings are `GEMINI_MODEL`, `GEMINI_TEMPERATURE` and `GEMINI_MAX_OUTPUT_TOKENS`. Never commit real keys.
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

## Platform Interface Tour (Screenshots 1 – 36 in Sequence)

Below is the complete sequence of **36 operational screenshots** demonstrating every feature, interactive 3D view, sub-panel, modal, and diagnostic tool across OrbitalOps AI:

---

### 🛰️ Module 1: Operations Dashboard

#### 1. Operations Dashboard Overview & 3D Earth View
*Real-time satellite position, 3D Earth orbit visualization, live telemetry parameters, and signal quality metrics.*
<br>
<img src="docs/images/01_dashboard_overview.png" alt="01 Operations Dashboard Overview" width="100%" />

<br>

#### 2. Subsystem Metrics & System Logs
*CPU & Memory usage gauges, continuous system uptime counter, and real-time AI subsystem events log.*
<br>
<img src="docs/images/02_dashboard_metrics_logs.png" alt="02 Subsystem Metrics & System Logs" width="100%" />

---

### 📡 Module 2: Satellite Management & Fleet Operations

#### 3. Fleet KPI & Operations Overview
*Constellation-wide health overview, active/warning/critical satellite counters, and link availability metrics.*
<br>
<img src="docs/images/03_fleet_overview.png" alt="03 Fleet KPI & Operations Overview" width="100%" />

<br>

#### 4. Active Constellation Registry
*Filterable constellation table with NORAD IDs, orbit types, battery levels, RF signal strength, and quick actions.*
<br>
<img src="docs/images/04_fleet_constellation_registry.png" alt="04 Active Constellation Registry" width="100%" />

<br>

#### 5. Spacecraft State Vector Drawer
*Detailed state vector inspection drawer showing spacecraft subsystem telemetry and health scores.*
<br>
<img src="docs/images/05_satellite_detail_drawer.png" alt="05 Spacecraft State Vector Drawer" width="100%" />

<br>

#### 6. Subsystem Detailed Telemetry View
*Granular channel breakdown for power, thermal, ADCS, and comms for selected spacecraft.*
<br>
<img src="docs/images/06_satellite_subsystem_telemetry.png" alt="06 Subsystem Detailed Telemetry View" width="100%" />

<br>

#### 7. Command History & Pass Schedule
*Timeline of operator commands executed, ground link pass windows, and downlink logs.*
<br>
<img src="docs/images/07_satellite_command_history.png" alt="07 Command History & Pass Schedule" width="100%" />

<br>

#### 8. Add / Register Spacecraft Modal
*Interface to onboard new satellites into the constellation registry with custom parameters.*
<br>
<img src="docs/images/08_add_satellite_modal.png" alt="08 Add Spacecraft Modal" width="100%" />

<br>

#### 9. Mission Intelligence & Health Scoring
*AI-driven spacecraft health scoring index and predictive trend summary.*
<br>
<img src="docs/images/09_mission_intelligence_score.png" alt="09 Mission Intelligence & Health Scoring" width="100%" />

<br>

#### 10. AI Mission Copilot Assistant
*Natural-language conversational copilot assisting operators with quick status queries and SOP recommendations.*
<br>
<img src="docs/images/10_mission_copilot_assistant.png" alt="10 AI Mission Copilot Assistant" width="100%" />

---

### 📈 Module 3: Telemetry Stream Inspector

#### 11. Live Telemetry Streams
*High-density time-series plots monitoring EPS (voltage/current), TCS (thermal nodes), and ADCS channels in real time.*
<br>
<img src="docs/images/11_telemetry_live_streams.png" alt="11 Live Telemetry Streams" width="100%" />

<br>

#### 12. Historical Telemetry Trends
*Long-term parameter drift trends with customizable time ranges and multi-sensor overlays.*
<br>
<img src="docs/images/12_telemetry_historical_trends.png" alt="12 Historical Telemetry Trends" width="100%" />

<br>

#### 13. Subsystem Limit Bounds & Thresholds
*Visual upper/lower safety limits, redline boundaries, and active threshold violation indicators.*
<br>
<img src="docs/images/13_telemetry_channel_limits.png" alt="13 Subsystem Limit Bounds & Thresholds" width="100%" />

<br>

#### 14. Telemetry Stream Filtering & Data Export
*Channel selection controls, streaming sample rate configuration, and CSV/JSON dataset exporter.*
<br>
<img src="docs/images/14_telemetry_export_filter.png" alt="14 Telemetry Stream Filtering & Data Export" width="100%" />

---

### 🧊 Module 4: 3D Digital Twin Visualizer

#### 15. 3D Digital Twin Viewport
*Interactive 60 FPS WebGL satellite model with real-time attitude orientation and orbit trajectory vectors.*
<br>
<img src="docs/images/15_digital_twin_3d_view.png" alt="15 3D Digital Twin Viewport" width="100%" />

<br>

#### 16. Subsystem Thermal Heatmap Mode
*Surface thermal gradient map showing temperature distribution across bus panels and payload instruments.*
<br>
<img src="docs/images/16_digital_twin_thermal_heatmap.png" alt="16 Subsystem Thermal Heatmap Mode" width="100%" />

<br>

#### 17. Component Structure & Subsystem Diagnostics
*Interactive component breakdown revealing internal battery packs, reaction wheels, and transponders.*
<br>
<img src="docs/images/17_digital_twin_exploded_view.png" alt="17 Component Structure & Subsystem Diagnostics" width="100%" />

<br>

#### 18. Solar Array & Power Vector Tracking
*Solar vector alignment indicator and panel deployment state visualization.*
<br>
<img src="docs/images/18_digital_twin_vector_tracking.png" alt="18 Solar Array & Power Vector Tracking" width="100%" />

<br>

#### 19. Digital Twin Telemetry State Sync
*Live synchronization panel mapping incoming telemetry frames directly to physical twin state variables.*
<br>
<img src="docs/images/19_digital_twin_telemetry_sync.png" alt="19 Digital Twin Telemetry State Sync" width="100%" />

<br>

#### 20. Diagnostics Rationale & State Overview
*On-screen diagnostic overlay providing physical context for out-of-family parameter anomalies.*
<br>
<img src="docs/images/20_digital_twin_diagnostics_panel.png" alt="20 Diagnostics Rationale & State Overview" width="100%" />

<br>

#### 21. Fullscreen WebGL Viewport
*Immersive full-screen operations view with camera presets and light source angle controls.*
<br>
<img src="docs/images/21_digital_twin_fullscreen_view.png" alt="21 Fullscreen WebGL Viewport" width="100%" />

---

### 🌐 Module 5: Ground Station Tracking Network

#### 22. Ground Station Network Map
*Global map displaying ground station locations (Goldstone, Svalbard, Bangalore, Houston) and active contact cones.*
<br>
<img src="docs/images/22_ground_stations_map.png" alt="22 Ground Station Network Map" width="100%" />

<br>

#### 23. Pass Schedule & Contact Windows
*Upcoming pass timetable with acquisition of signal (AOS), loss of signal (LOS), and maximum elevation angles.*
<br>
<img src="docs/images/23_ground_stations_pass_schedule.png" alt="23 Pass Schedule & Contact Windows" width="100%" />

<br>

#### 24. Signal Quality & RF Link Metrics
*Downlink bitrate (Mbps), Signal-to-Noise Ratio (SNR), carrier frequency drift, and packet error rates.*
<br>
<img src="docs/images/24_ground_stations_signal_link.png" alt="24 Signal Quality & RF Link Metrics" width="100%" />

<br>

#### 25. Goldstone GS-1 Station Details
*Tracking status, dish elevation profile, and active pass telemetry for Goldstone Deep Space Communications Complex.*
<br>
<img src="docs/images/25_ground_station_detail_goldstone.png" alt="25 Goldstone GS-1 Station Details" width="100%" />

<br>

#### 26. Svalbard SVB-01 Station Details
*Polar pass tracking metrics and downlink status for Svalbard Satellite Station.*
<br>
<img src="docs/images/26_ground_station_detail_svalbard.png" alt="26 Svalbard SVB-01 Station Details" width="100%" />

<br>

#### 27. Ground Station Configuration Modal
*RF routing setup, transponder pairing, and ground link priority configuration.*
<br>
<img src="docs/images/27_ground_station_config_modal.png" alt="27 Ground Station Configuration Modal" width="100%" />

---

### 🧠 Module 6: Explainable AI & Predictive Analytics

#### 28. Analytics Command Center
*Central intelligence hub aggregating anomaly detection streams, health indices, and predictive models.*
<br>
<img src="docs/images/28_analytics_command_center.png" alt="28 Analytics Command Center" width="100%" />

<br>

#### 29. Predictive Health Trend Forecasts
*Multi-orbit time-series projections with confidence bands forecasting battery DoD and thermal equilibrium points.*
<br>
<img src="docs/images/29_analytics_predictive_trends.png" alt="29 Predictive Health Trend Forecasts" width="100%" />

<br>

#### 30. Explainable ODSS Diagnostic Card
*Operator Decision Support System card explaining root causes, confidence levels, and severity classifications.*
<br>
<img src="docs/images/30_analytics_explainable_odss.png" alt="30 Explainable ODSS Diagnostic Card" width="100%" />

<br>

#### 31. Diagnostic Correlation Matrix
*Cross-subsystem anomaly correlation tree mapping parameter dependencies and fault propagation paths.*
<br>
<img src="docs/images/31_analytics_diagnostic_correlation.png" alt="31 Diagnostic Correlation Matrix" width="100%" />

<br>

#### 32. SOP Execution & Action Panel
*Structured Standard Operating Procedure (SOP) action checklist for flight controller emergency response.*
<br>
<img src="docs/images/32_analytics_sop_execution.png" alt="32 SOP Execution & Action Panel" width="100%" />

---

### 🧪 Module 7: What-If Simulation Sandbox

#### 33. Simulation Sandbox Control Center
*Interactive simulation controls for orbital parameters, eclipse duration, and fault injection scenarios.*
<br>
<img src="docs/images/33_simulation_sandbox_control.png" alt="33 Simulation Sandbox Control Center" width="100%" />

<br>

#### 34. Eclipse Transition & Thermal Excursion Run
*Real-time simulation execution curve showing rapid battery discharge during shadow transit.*
<br>
<img src="docs/images/34_simulation_eclipse_transition.png" alt="34 Eclipse Transition & Thermal Excursion Run" width="100%" />

<br>

#### 35. Nominal vs Simulated Baseline Comparison
*Comparative telemetry overlay contrasting nominal operational baseline against simulated failure modes.*
<br>
<img src="docs/images/35_simulation_baseline_comparison.png" alt="35 Nominal vs Simulated Baseline Comparison" width="100%" />

<br>

#### 36. Trade-Off Profile & Survivability Margin
*Electrical vs RF trade-off curves and post-recovery mission survivability index calculation.*
<br>
<img src="docs/images/36_simulation_tradeoff_survivability.png" alt="36 Trade-Off Profile & Survivability Margin" width="100%" />

---

## Verification & Quality Assurance

To verify backend services and API schemas:
```bash
cd backend
python -m pytest app/tests/ -v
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
* **Containerized Deployment:** Package backend services and database setups with Docker Compose for simplified deployment. The current Compose file is a placeholder; use the manual setup above.

---

## Contributors

* **Sachi Tiwari** - *Def-Space Summer Intern* - [BSERC Def-Space Summer Internship 2026](#)

---

## License

This project is licensed under the **MIT License** - see the [`LICENSE`](LICENSE) file for details.

---

## Acknowledgements

* **BSERC Def-Space Summer Internship 2026** — Guidance and domain mentorship for space software development.
* **Open Source Aerospace Community** — Scientific software libraries and orbital mechanics reference materials.
* **React Three Fiber & FastAPI Communities** — Robust open-source tooling for WebGL graphics and high-performance Python APIs.
