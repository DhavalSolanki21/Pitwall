from pydantic import BaseModel


class Lap(BaseModel):
    driver: str
    lap_number: int
    stint: int
    compound: str
    tyre_age: int
    duration: float
    position: int
    is_pit_out: bool = False


class StrategyVerdict(BaseModel):
    driver: str
    actual_pit_lap: int
    recommended_pit_lap: int
    estimated_delta_seconds: float
    classification: str
    confidence: str
    rationale: str

