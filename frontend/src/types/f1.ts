export type NavPage =
  | 'overview'
  | 'race'
  | 'driver'
  | 'telemetry'
  | 'tyre'
  | 'constructor'
  | 'historical'

export type SeasonYear = number

export type TyreCompound = 'SOFT' | 'MEDIUM' | 'HARD' | 'INTER' | 'WET'

export interface DriverDNA {
  singleLap: number
  raceStint: number
  tyreLife: number
  wetWeather: number
  racecraft: number
  consistency: number
}

export interface Driver {
  id: string
  code: string
  number: number
  name: string
  nationality: string
  constructorId: string
  color: string
  dna: DriverDNA
  /** Base lap-time offset in seconds relative to reference (negative = faster) */
  basePaceOffset: number
  /** Seconds lost per lap due to tyre degradation */
  tyreDegFactor: number
  /** Lap-to-lap standard deviation in seconds */
  consistencySigma: number
  wins: number
  podiums: number
  poles: number
  points: number
  avgFinish: number
  qualifyingVsTeammate: string
  isCustom?: boolean
}

export interface Constructor {
  id: string
  name: string
  shortName: string
  color: string
  powerUnit: string
  base: string
  pointsBySeason: Record<SeasonYear, number>
  winsBySeason: Record<SeasonYear, number>
  championshipPos: Record<SeasonYear, number>
}

export interface TrackPoint3D {
  x: number
  y: number // elevation
  z: number
  speedNorm: number // 0..1 for heatmap
  sector: 1 | 2 | 3
}

export interface GrandPrix {
  id: string
  round: number
  name: string
  circuit: string
  country: string
  city: string
  laps: number
  trackLengthKm: number
  corners: number
  elevationDeltaM: number
  weather: string
  trackTempC: number
  airTempC: number
  baseLapSec: number
  trackPoints: TrackPoint3D[]
}

export interface RaceResultRow {
  position: number
  grid: number
  driverId: string
  driverCode: string
  driverName: string
  constructorId: string
  constructorName: string
  color: string
  lapsCompleted: number
  totalTime: string
  gapToLeader: string
  fastestLap: string
  fastestLapSec: number
  points: number
  status: 'FINISHED' | 'DNF'
}

export interface TelemetrySample {
  distanceM: number
  speedKmh: number
  throttlePct: number
  brakePct: number
  rpm: number
  gear: number
  drs: boolean
  sector: 1 | 2 | 3
}

export interface TyreStint {
  driverId: string
  driverCode: string
  color: string
  stintNumber: number
  compound: TyreCompound
  startLap: number
  endLap: number
  avgPaceSec: number
  degPerLap: number
}

export interface SectorCell {
  driverCode: string
  sector: string
  deltaSec: number
  speedKmh: number
  status: 'purple' | 'green' | 'amber'
}

export interface UnitSettings {
  speedUnit: 'kmh' | 'mph'
  density: 'comfortable' | 'compact'
  showTelemetryGrid: boolean
}

export interface CustomDriverInput {
  name: string
  code: string
  number: number
  nationality: string
  constructorId: string
  color: string
  singleLap: number
  raceStint: number
  tyreLife: number
  wetWeather: number
  racecraft: number
  consistency: number
}
