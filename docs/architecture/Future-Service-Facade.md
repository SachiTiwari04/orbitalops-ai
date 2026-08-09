# Future Architecture: The Service-Facade Pattern (v2)

**Status:** Recommended for OrbitalOps AI v2
**Phase:** Post-RC-1

## 1. Problem Statement

In v1, offline behavior and "Demo Mode" fallback logic is hardcoded into `frontend/src/services/api.ts`. The API transport layer automatically catches network errors and silently returns mock data. 

While this prevents crashes, it creates several architectural problems:
- **Violation of Single Responsibility:** `api.ts` manages both network transport and mock data generation.
- **Masks Failures:** Context engines (like `TelemetryContext`) cannot accurately determine if the backend is down, bypassing their built-in retry mechanisms and connection state alerts.
- **Scalability Issues:** As we introduce WebSockets, Authentication, and Caching, having the lowest-level transport layer handle mocking makes testing and routing complex.

Moving mock fallbacks into the Contexts or UI Pages (where every component implements an `if (isDemoMode)` branch) was evaluated and rejected because it tightly couples UI rendering with data generation.

## 2. Recommended Solution: The Service-Facade Pattern

The optimal solution is to introduce an `ApiManager` facade. This splits the `api.ts` module into three distinct responsibilities:

1. **Facade (`api.ts`)**: Exposes a unified API contract to the application. Contexts and Pages only interact with this layer.
2. **NetworkClient (`realApi.ts`)**: A pure transport layer. It executes `fetch` requests and **always throws typed errors** on failure.
3. **MockClient (`mockApi.ts`)**: An in-memory repository (e.g., `MockDatabase`). It implements the exact same contract as the `NetworkClient`, but performs full CRUD operations on a stateful mock array in memory.

### 2.1 Demo Mode Ownership
- **ConnectionContext** owns the *UI State* (rendering badges, disabling destructive actions).
- **ApiManager** owns the *Data Source Route*. When `MissionContext` detects an offline backend on startup, it calls `ApiManager.enableDemoMode()` which silently routes all future `api.ts` calls to the `MockClient`.

## 3. Architecture Diagrams

### 3.1 Proposed Data Flow

```mermaid
flowchart TD
    UI[Pages / Components] --> Contexts[Contexts / Hooks]
    Contexts --> API[api.ts Facade]
    
    subgraph "API Service Layer (v2)"
        API --> Router{ApiManager.isDemoMode}
        Router -- false --> Network[NetworkClient (realApi.ts)]
        Router -- true --> Mock[MockClient (mockApi.ts)]
        
        Mock --> DB[(In-Memory Mock Database)]
        Network --> HTTP[(Real Backend via HTTP)]
    end
    
    Network -- "Network Error" --> API
    API -- "Throws Error" --> Contexts
    
    Contexts --> RetryEngine{Context Retry Logic}
    RetryEngine -- "Fails 3x" --> Fallback[Call ApiManager.enableDemoMode()]
```

## 4. Benefits

1. **Robust Error Handling**: Contexts can finally catch real network errors, execute backoff retries, and gracefully degrade the user experience with appropriate alerts.
2. **True CRUD in Demo Mode**: The `MockClient` acts as a stateful database. Creating a satellite in Demo Mode will actually add it to the mock registry, making the demo fully interactive.
3. **Testing**: The `MockClient` can be used directly for Cypress/Playwright E2E testing without needing to spin up a backend or rely on network interception.
4. **Maintainability**: Adding React Query (or RTK Query) in the future is trivial. The caching layer sits above the Facade and doesn't care whether the data came from the network or the mock client.

## 5. Migration Strategy

To implement this in v2, proceed in the following order:

1. **Step 1: Create the Clients**
   - Implement `NetworkClient` (pure fetch wrapper that throws).
   - Implement `MockClient` (stateful class holding `mockSatellites` and `mockGroundStations`).
2. **Step 2: Update the Facade**
   - Refactor `api.ts` to export an `ApiManager` with a routing toggle.
3. **Step 3: Update Contexts**
   - Ensure `MissionContext` sets Demo Mode dynamically if `NetworkClient` throws on startup.
   - Ensure `TelemetryContext` implements its 3-retry fallback correctly.
4. **Step 4: Update Workspaces**
   - Update `SatellitesPage` and `GroundStationsPage` to properly display alerts when the `NetworkClient` throws an error during Live Mode operations.
