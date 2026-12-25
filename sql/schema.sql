-- APEX / pitwall.sql Strategy Engine: PostgreSQL-compatible Analytical Schema (DuckDB & PostgreSQL)

CREATE TABLE IF NOT EXISTS circuits (
    circuit_id VARCHAR PRIMARY KEY,
    name VARCHAR NOT NULL,
    short_name VARCHAR NOT NULL,
    country VARCHAR NOT NULL,
    length_m INTEGER NOT NULL,
    total_laps INTEGER NOT NULL,
    pit_loss_s DOUBLE PRECISION NOT NULL,
    track_temp_c DOUBLE PRECISION NOT NULL,
    air_temp_c DOUBLE PRECISION NOT NULL,
    svg_path_points VARCHAR NOT NULL
);

CREATE TABLE IF NOT EXISTS circuit_corners (
    circuit_id VARCHAR NOT NULL,
    corner_num INTEGER NOT NULL,
    name VARCHAR NOT NULL,
    distance_m DOUBLE PRECISION NOT NULL,
    apex_speed_ref_kph DOUBLE PRECISION NOT NULL,
    sector_label VARCHAR NOT NULL,
    PRIMARY KEY (circuit_id, corner_num)
);

CREATE TABLE IF NOT EXISTS season_cars (
    season INTEGER NOT NULL,
    team VARCHAR NOT NULL,
    chassis_name VARCHAR NOT NULL,
    power_unit VARCHAR NOT NULL,
    aero_era VARCHAR NOT NULL,
    min_weight_kg INTEGER NOT NULL,
    top_speed_kph INTEGER NOT NULL,
    color_primary VARCHAR NOT NULL,
    color_secondary VARCHAR NOT NULL,
    driver_1 VARCHAR NOT NULL,
    driver_2 VARCHAR NOT NULL,
    PRIMARY KEY (season, team)
);

CREATE TABLE IF NOT EXISTS sessions (
    session_id VARCHAR PRIMARY KEY,
    season INTEGER NOT NULL,
    grand_prix VARCHAR NOT NULL,
    circuit_id VARCHAR NOT NULL,
    session_type VARCHAR NOT NULL,
    total_laps INTEGER NOT NULL,
    rain_start_lap INTEGER,
    rain_end_lap INTEGER,
    track_temp_c DOUBLE PRECISION NOT NULL DEFAULT 30.0
);

CREATE TABLE IF NOT EXISTS session_drivers (
    session_id VARCHAR NOT NULL,
    driver_code VARCHAR NOT NULL,
    full_name VARCHAR NOT NULL,
    team VARCHAR NOT NULL,
    chassis_name VARCHAR NOT NULL DEFAULT '',
    power_unit VARCHAR NOT NULL DEFAULT '',
    color_hex VARCHAR NOT NULL,
    line_style VARCHAR NOT NULL DEFAULT 'solid',
    finish_pos INTEGER NOT NULL,
    gap_to_leader_s DOUBLE PRECISION NOT NULL,
    status VARCHAR NOT NULL,
    fastest_lap_s DOUBLE PRECISION NOT NULL,
    fastest_lap_num INTEGER NOT NULL,
    PRIMARY KEY (session_id, driver_code)
);

CREATE TABLE IF NOT EXISTS laps (
    session_id VARCHAR NOT NULL,
    driver_code VARCHAR NOT NULL,
    lap_number INTEGER NOT NULL,
    lap_time_s DOUBLE PRECISION NOT NULL,
    sector_1_us BIGINT NOT NULL,
    sector_2_us BIGINT NOT NULL,
    sector_3_us BIGINT NOT NULL,
    compound VARCHAR NOT NULL,
    tyre_age INTEGER NOT NULL,
    stint_number INTEGER NOT NULL,
    gap_to_leader_s DOUBLE PRECISION NOT NULL,
    is_pit_in BOOLEAN NOT NULL DEFAULT FALSE,
    is_pit_out BOOLEAN NOT NULL DEFAULT FALSE,
    is_accurate BOOLEAN NOT NULL DEFAULT TRUE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (session_id, driver_code, lap_number)
);

CREATE TABLE IF NOT EXISTS telemetry_samples (
    session_id VARCHAR NOT NULL,
    driver_code VARCHAR NOT NULL,
    lap_number INTEGER NOT NULL,
    distance_m DOUBLE PRECISION NOT NULL,
    speed_kph DOUBLE PRECISION NOT NULL,
    throttle_pct DOUBLE PRECISION NOT NULL,
    brake_on INTEGER NOT NULL,
    gear INTEGER NOT NULL,
    drs_open INTEGER NOT NULL,
    time_s DOUBLE PRECISION NOT NULL
);

CREATE TABLE IF NOT EXISTS micro_sectors (
    session_id VARCHAR NOT NULL,
    circuit_id VARCHAR NOT NULL,
    segment_idx INTEGER NOT NULL,
    name VARCHAR NOT NULL,
    start_dist_m DOUBLE PRECISION NOT NULL,
    end_dist_m DOUBLE PRECISION NOT NULL,
    driver_a_code VARCHAR NOT NULL,
    driver_b_code VARCHAR NOT NULL,
    driver_a_time_s DOUBLE PRECISION NOT NULL,
    driver_b_time_s DOUBLE PRECISION NOT NULL,
    faster_driver VARCHAR NOT NULL,
    delta_s DOUBLE PRECISION NOT NULL,
    PRIMARY KEY (session_id, segment_idx, driver_a_code, driver_b_code)
);

CREATE TABLE IF NOT EXISTS race_control_events (
    session_id VARCHAR NOT NULL,
    lap_number INTEGER NOT NULL,
    title VARCHAR NOT NULL,
    description VARCHAR NOT NULL,
    category VARCHAR NOT NULL,
    flag_type VARCHAR NOT NULL DEFAULT 'INFO',
    driver_code VARCHAR
);
