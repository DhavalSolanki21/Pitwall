export type Lap = { driver: string; lap_number: number; stint: number; compound: string; tyre_age: number; duration: number; position: number; is_pit_out: boolean }
export type Verdict = { driver: string; actual_pit_lap: number; recommended_pit_lap: number; estimated_delta_seconds: number; classification: string; confidence: string; rationale: string }

