# 🏎️ APEXIQ // F1 PERFORMANCE INTELLIGENCE PLATFORM

> **LIGHTS OUT AND AWAY WE GO.**  
> *From raw lap deltas to 3D wind-tunnel aerodynamics — an engineering-grade Formula 1 pitwall terminal built for race strategists, analysts, and motorsport data fanatics.*

![React](https://img.shields.io/badge/React-19-00E5EF?style=for-the-badge&logo=react&logoColor=000)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=fff)
![Three.js](https://img.shields.io/badge/Three.js-3D%20CFD%20%26%20Circuits-FF1E1A?style=for-the-badge&logo=threedotjs&logoColor=fff)
![GSAP](https://img.shields.io/badge/GSAP-Motion%20Choreography-88CE02?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/FastAPI-OpenF1%20%2B%20Jolpica--F1-009688?style=for-the-badge&logo=fastapi&logoColor=fff)

---

## ⚡ What Is ApexIQ?

Most F1 dashboards stop at static timing tables. **ApexIQ** transforms multi-season Formula 1 race, tyre, and telemetry data into an **interactive, dark-first pitwall command center** combining:

- **3D Interactive Wind Tunnel & Circuit Telemetry** powered by **Three.js**
- **F1 TV–Style Pitwall Timing Tower** with live lap scrubbing, tyre age, and purple/green/amber mini-sectors
- **Synchronized Multi-Channel Telemetry** (Speed, Throttle %, Brake %, RPM, Gear `1–8`) with a shared lap-distance crosshair
- **Virtual Driver Injection** — create custom drivers with 6-axis performance DNA and inject them live into every chart, classification, and telemetry overlay
- **Full 2000–2026 Historical Archive** — browse 27 seasons offline or query **1950–2026** live via FastAPI + **Jolpica-F1**

---

## 🏁 Pitwall Modules (7 Core Views)

| Sector | Module | Key Capabilities |
| :--- | :--- | :--- |
| **01** | **Overview Dashboard** | Asymmetric 3D Circuit Telemetry Ribbon, animated KPI count-ups, 3D Chassis Aero Inspector, podium spotlight, and championship standings |
| **02** | **Race Analysis** | **F1 TV Timing Tower** (GAP/INTERVAL, Tyre Compound + Age, S1–S3 Mini-Sectors, Speed Trap), position progression, lap pace charts, and sortable classification |
| **03** | **Driver Performance** | Multi-driver head-to-head matrix, 6-axis Driver DNA Radar, Qualifying vs Race scatter, Sector Heatmap, and live FastAPI Strategy Verdict |
| **04** | **Telemetry Analysis** | Synchronized Speed, Throttle, Brake, RPM, and Gear traces over lap distance + interactive 3D Wind-Tunnel Aero Zone Inspector |
| **05** | **Tyre & Pit Strategy** | Compound stint Gantt timeline (`S`/`M`/`H`), thermal degradation curves, pace-cliff detection, and interactive **Undercut / Overcut Simulator** |
| **06** | **Constructor Analytics** | Points progression across rounds, Car 1 vs Car 2 contribution split, and multi-era (`2000–2026`) team comparison |
| **07** | **Historical Explorer** | Searchable & sortable archive across `1990–2026` champions, All-Time Legends, circuits, constructors, and live **1950–2026 Jolpica-F1** queries |

---

## 🌪️ 3D & Motion Architecture

- **Interactive F1 Car Calibration Loader**: Rev-up telemetry boot sequence with aero scan lines and live PU/ERS/tyre readouts.
- **3D Circuit Telemetry Ribbon**: Extruded 3D track splines with elevation drop-lines, speed-heatmap coloring (`Apex Cyan → Mid Amber → Vmax Crimson`), pulsing sector beacons, and 3 orbiting racing light-trails.
- **3D Wind-Tunnel Aero Inspector**: Sculpted F1 car with spinning wheels, glowing brake rotors on **Brake Test**, animated **DRS flap**, real-time **Wind Tunnel Speed (`80–345 km/h`)** slider, and live Downforce / L:D / Brake Temp telemetry.
- **Global Utilities**: `Cmd/Ctrl + K` Global Search, **Virtual Driver Builder**, **Future-Scope AI/ML Analytics Drawer**, and **Pitwall Settings** (`km/h` vs `mph`, density, grid backdrop).

---

## 🛠️ Architecture

```text
┌───────────────────────────┐      REST / JSON       ┌───────────────────────────────┐
│   React + TypeScript UI   │ ◄────────────────────► │     FastAPI Backend (:8000)   │
│  Three.js · GSAP · Recharts│                        │ OpenF1 · Jolpica-F1 · Strategy│
└───────────────────────────┘                        └───────────────────────────────┘
```

- **Frontend (`frontend/`)**: Works **100% standalone** out of the box using deterministic `2000–2026` motorsport data generators.
- **Backend (`backend/`)**: Optional FastAPI service providing explainable tyre-degradation strategy verdicts, OpenF1 session proxies, and live Jolpica-F1 historical standings (`1950–2026`).

---

## 🚀 Pit-Stop Quickstart

### 1. Run Frontend (Standalone)
```powershell
npm.cmd install --prefix frontend
npm.cmd run dev --prefix frontend
```
Open `http://localhost:5173`.

### 2. Optional: Start FastAPI Telemetry & Historical Backend
```powershell
py -3.12 -m venv backend/.venv
backend/.venv/Scripts/pip install -r backend/requirements.txt
backend/.venv/Scripts/uvicorn app.main:app --app-dir backend --reload
```
API docs available at `http://localhost:8000/docs`.

---

## 🧪 Telemetry & Quality Checks

```powershell
# Frontend TypeScript check & production bundle
npm.cmd run build --prefix frontend

# Backend strategy unit tests
backend/.venv/Scripts/pytest backend/tests
```

---

## 📜 License & Data Notice

- Licensed under the [MIT License](LICENSE).
- Built for motorsport analytics, portfolio engineering, and educational visualization. Historical APIs use [OpenF1](https://openf1.org/) and [Jolpica-F1](https://api.jolpi.ca/).
