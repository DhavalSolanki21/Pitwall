# PitwallPRO — `pitwall.sql` v3.0 (*The Paddock Edition*) (`SPEC.md`)

## 1. Multi-Season Expansion (2020–2025) & Full 24-GP Calendars
- **6 Seasons**: `2020`, `2021`, `2022`, `2023`, `2024`, `2025`.
- **All 24 Official F1 Circuits** extracted directly from the provided circuit outline PNGs (`frontend/assets/circuits/*.png`):
  - Bahrain, Saudi Arabia (Jeddah), Australia (Melbourne), Japan (Suzuka), China (Shanghai), Miami, Imola, Monaco, Canada (Montreal), Spain (Barcelona), Austria (Spielberg), Great Britain (Silverstone), Hungary (Budapest), Belgium (Spa), Netherlands (Zandvoort), Italy (Monza), Azerbaijan (Baku), Singapore (Marina Bay), USA (Austin COTA), Mexico, Brazil (Interlagos), Las Vegas, Qatar (Losail), Abu Dhabi (Yas Marina).
- **Fast Vectorized DuckDB Seeding**: Uses DuckDB bulk DataFrame registration (`conn.register` + `INSERT INTO ... SELECT * FROM df`) so seeding **144 races** (~165,000 laps) completes in under 5 seconds.

## 2. Season-Accurate Drivers, Teammate Colors & Constructor Car Details
- **`season_cars` Table**:
  - `(season, team, chassis_name, power_unit, aero_era, min_weight_kg, top_speed_kph, color_primary, color_secondary)`
  - Authentic historical chassis & power units for every team from `2020` to `2025` (e.g., 2025 `McLaren MCL39`, `Ferrari SF-25`, `Red Bull RB21`; 2020 `Mercedes W11`, `Ferrari SF1000`, `Racing Point RP20`), plus historical driver lineups (`HAM` at Ferrari in 2025, `SAI` at Williams in 2025, `VET` / `RIC` / `RAI` in 2020–2022).
- **Distinct Teammate Colors**:
  - Every driver receives a distinct livery-faithful color (`color_primary` for Car 1, `color_secondary` for Car 2 — e.g., McLaren Papaya `#ff8000` vs Burnt Papaya `#b45309`, Alpine Blue `#0093cc` vs BWT Pink `#ec4899`, Mercedes Teal `#00d2be` vs Deep Emerald `#0f766e`) alongside `solid` vs `dashed` line styles so teammates are unmistakable in every chart, map, and table.
- **UI Car Spec Integration**:
  - Driver dropdowns & classification table show chassis + power unit (`NOR · MCL39`), and a crisp **Season Constructors & Car Specs** card/grid on Overview & Telemetry displays the year's technical regulations, chassis names, power units, and driver color keys.
