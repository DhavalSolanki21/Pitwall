"""Curated PostgreSQL-compatible analytical F1 strategy queries."""

STRATEGY_QUERIES = [
    {
        "id": "01_sector_dominance",
        "num": "01",
        "title": "Sector dominance",
        "filename": "01_sector_dominance.sql",
        "dialect": "PostgreSQL / DuckDB",
        "badge": "CTE / ROW_NUMBER",
        "subtitle": "Best valid Sector 1 time per driver in this session",
        "sql": """-- Best valid Sector 1 time per driver in this session
WITH ranked AS (
  SELECT sd.driver_code, l.lap_number, l.sector_1_us,
    ROW_NUMBER() OVER (
      PARTITION BY l.driver_code
      ORDER BY l.sector_1_us ASC, l.lap_number ASC
    ) AS rn
  FROM laps l
  JOIN session_drivers sd
    USING (session_id, driver_code)
  WHERE l.session_id = :session_id
    AND l.is_accurate = TRUE
    AND l.is_deleted = FALSE
    AND l.sector_1_us IS NOT NULL
),
best AS (
  SELECT driver_code, lap_number AS best_lap,
    ROUND(sector_1_us / 1000000.0, 3) AS sector_1_s
  FROM ranked WHERE rn = 1
)
SELECT
  ROW_NUMBER() OVER (ORDER BY sector_1_s ASC) AS rank,
  driver_code AS driver,
  best_lap,
  sector_1_s,
  ROUND(sector_1_s - MIN(sector_1_s) OVER (), 3) AS gap_s,
  CASE
    WHEN sector_1_s = MIN(sector_1_s) OVER () THEN 'SESSION BEST'
    ELSE 'PERSONAL BEST'
  END AS marker
FROM best
ORDER BY sector_1_s ASC;""",
    },
    {
        "id": "02_pit_lane_transit",
        "num": "02",
        "title": "Pit-lane transit",
        "filename": "02_pit_lane_transit.sql",
        "dialect": "PostgreSQL / DuckDB",
        "badge": "LEAD",
        "subtitle": "In-lap and out-lap pit transit time comparison",
        "sql": """-- Pit-lane transit & compound switch detection using LEAD
WITH pit_pairs AS (
  SELECT
    driver_code,
    lap_number AS in_lap,
    compound AS old_compound,
    lap_time_s AS in_lap_s,
    LEAD(lap_number) OVER (PARTITION BY driver_code ORDER BY lap_number) AS out_lap,
    LEAD(compound) OVER (PARTITION BY driver_code ORDER BY lap_number) AS new_compound,
    LEAD(lap_time_s) OVER (PARTITION BY driver_code ORDER BY lap_number) AS out_lap_s,
    is_pit_in
  FROM laps
  WHERE session_id = :session_id
)
SELECT
  driver_code AS driver,
  in_lap,
  old_compound || ' -> ' || new_compound AS switch,
  ROUND(in_lap_s, 3) AS in_lap_s,
  ROUND(out_lap_s, 3) AS out_lap_s,
  ROUND(in_lap_s + out_lap_s, 3) AS combined_transit_s
FROM pit_pairs
WHERE is_pit_in = TRUE
ORDER BY in_lap ASC, combined_transit_s ASC;""",
    },
    {
        "id": "03_stint_pace",
        "num": "03",
        "title": "Stint pace",
        "filename": "03_stint_pace.sql",
        "dialect": "PostgreSQL / DuckDB",
        "badge": "PERCENTILE_CONT",
        "subtitle": "Median and P25 clean stint pace by compound",
        "sql": """-- Clean stint pace distribution using PERCENTILE_CONT
SELECT
  driver_code AS driver,
  stint_number AS stint,
  compound,
  COUNT(*) AS clean_laps,
  ROUND(PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY lap_time_s), 3) AS p25_pace_s,
  ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY lap_time_s), 3) AS median_pace_s,
  ROUND(MIN(lap_time_s), 3) AS best_lap_s
FROM laps
WHERE session_id = :session_id
  AND is_accurate = TRUE
  AND is_pit_in = FALSE
  AND is_pit_out = FALSE
GROUP BY driver_code, stint_number, compound
ORDER BY driver_code ASC, stint_number ASC;""",
    },
    {
        "id": "04_rolling_degradation",
        "num": "04",
        "title": "Rolling degradation",
        "filename": "04_rolling_degradation.sql",
        "dialect": "PostgreSQL / DuckDB",
        "badge": "Rolling AVG",
        "subtitle": "3-lap rolling average pace across tyre age",
        "sql": """-- 3-lap rolling average pace to smooth traffic & fuel effects
SELECT
  driver_code AS driver,
  lap_number,
  compound,
  tyre_age,
  ROUND(lap_time_s, 3) AS lap_time_s,
  ROUND(AVG(lap_time_s) OVER (
    PARTITION BY driver_code, stint_number
    ORDER BY lap_number
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
  ), 3) AS rolling_3lap_avg_s
FROM laps
WHERE session_id = :session_id
  AND is_accurate = TRUE
  AND driver_code IN ('HAM', 'NOR', 'VER', 'LEC')
ORDER BY driver_code, lap_number
LIMIT 40;""",
    },
    {
        "id": "05_race_gap_trace",
        "num": "05",
        "title": "Race gap trace",
        "filename": "05_race_gap_trace.sql",
        "dialect": "PostgreSQL / DuckDB",
        "badge": "Windowed MIN",
        "subtitle": "Closest battle intervals and gap-to-leader progression",
        "sql": """-- Minimum gap to leader per driver across race stints
SELECT
  l.driver_code AS driver,
  sd.team,
  l.stint_number AS stint,
  l.compound,
  ROUND(MIN(l.gap_to_leader_s), 3) AS min_gap_s,
  ROUND(AVG(l.gap_to_leader_s), 3) AS avg_gap_s,
  ROUND(MAX(l.gap_to_leader_s), 3) AS max_gap_s
FROM laps l
JOIN session_drivers sd USING (session_id, driver_code)
WHERE l.session_id = :session_id
GROUP BY l.driver_code, sd.team, sd.finish_pos, l.stint_number, l.compound
ORDER BY sd.finish_pos ASC, l.stint_number ASC;""",
    },
    {
        "id": "06_undercut_outcomes",
        "num": "06",
        "title": "Undercut outcomes",
        "filename": "06_undercut_outcomes.sql",
        "dialect": "PostgreSQL / DuckDB",
        "badge": "LAG / LEAD",
        "subtitle": "Pre-pit vs post-pit pace gain on fresh tyres",
        "sql": """-- Pre-pit vs post-pit clean lap delta using LAG and LEAD
WITH lap_ctx AS (
  SELECT
    driver_code,
    lap_number,
    compound,
    is_pit_in,
    LAG(lap_time_s, 1) OVER (PARTITION BY driver_code ORDER BY lap_number) AS pre_pit_lap_s,
    LEAD(lap_time_s, 2) OVER (PARTITION BY driver_code ORDER BY lap_number) AS post_pit_flying_s,
    LEAD(compound, 2) OVER (PARTITION BY driver_code ORDER BY lap_number) AS new_compound
  FROM laps
  WHERE session_id = :session_id
)
SELECT
  driver_code AS driver,
  lap_number AS pit_lap,
  compound || ' -> ' || new_compound AS transition,
  ROUND(pre_pit_lap_s, 3) AS pre_pit_s,
  ROUND(post_pit_flying_s, 3) AS post_pit_s,
  ROUND(post_pit_flying_s - pre_pit_lap_s, 3) AS fresh_tyre_delta_s
FROM lap_ctx
WHERE is_pit_in = TRUE
  AND post_pit_flying_s IS NOT NULL
ORDER BY fresh_tyre_delta_s ASC;""",
    },
]
