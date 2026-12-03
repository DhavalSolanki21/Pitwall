import type {
  Constructor,
  CustomDriverInput,
  Driver,
  GrandPrix,
  RaceResultRow,
  SeasonYear,
  SectorCell,
  TelemetrySample,
  TrackPoint3D,
  TyreCompound,
  TyreStint,
} from '../types/f1'

export const SEASONS: SeasonYear[] = Array.from({ length: 27 }, (_, i) => 2026 - i)

export function getConstructorSeasonPoints(c: Constructor, year: number): number {
  if (c.pointsBySeason[year] !== undefined) return c.pointsBySeason[year]
  // Deterministic realistic points for 2000-2021 eras
  const seed = (c.id.charCodeAt(0) * 31 + year * 17) % 140
  if (c.id === 'ferrari' && year >= 2000 && year <= 2004) return 170 + (year % 5) * 18
  if (c.id === 'redbull' && year >= 2010 && year <= 2013) return 460 + (year % 4) * 35
  if (c.id === 'mercedes' && year >= 2014 && year <= 2021) return 610 + (year % 5) * 28
  if (c.id === 'mclaren' && (year === 2007 || year === 2008 || year === 2011)) return 218 + seed
  return 85 + seed * 2
}

export function getConstructorSeasonWins(c: Constructor, year: number): number {
  if (c.winsBySeason[year] !== undefined) return c.winsBySeason[year]
  const pts = getConstructorSeasonPoints(c, year)
  return Math.max(0, Math.round((pts - 120) / 42))
}

export const CONSTRUCTORS: Constructor[] = [
  {
    id: 'mclaren',
    name: 'McLaren Formula 1 Team',
    shortName: 'McLaren',
    color: '#FF8000',
    powerUnit: 'Mercedes',
    base: 'Woking, UK',
    pointsBySeason: { 2026: 642, 2025: 712, 2024: 666, 2023: 302, 2022: 159 },
    winsBySeason: { 2026: 8, 2025: 9, 2024: 6, 2023: 0, 2022: 0 },
    championshipPos: { 2026: 1, 2025: 1, 2024: 1, 2023: 4, 2022: 5 },
  },
  {
    id: 'ferrari',
    name: 'Scuderia Ferrari HP',
    shortName: 'Ferrari',
    color: '#E10600',
    powerUnit: 'Ferrari',
    base: 'Maranello, Italy',
    pointsBySeason: { 2026: 618, 2025: 654, 2024: 652, 2023: 406, 2022: 554 },
    winsBySeason: { 2026: 6, 2025: 6, 2024: 5, 2023: 1, 2022: 4 },
    championshipPos: { 2026: 2, 2025: 2, 2024: 2, 2023: 3, 2022: 2 },
  },
  {
    id: 'redbull',
    name: 'Oracle Red Bull Racing',
    shortName: 'Red Bull',
    color: '#3671C6',
    powerUnit: 'Honda RBPT',
    base: 'Milton Keynes, UK',
    pointsBySeason: { 2026: 545, 2025: 598, 2024: 589, 2023: 860, 2022: 759 },
    winsBySeason: { 2026: 5, 2025: 6, 2024: 9, 2023: 21, 2022: 17 },
    championshipPos: { 2026: 3, 2025: 3, 2024: 3, 2023: 1, 2022: 1 },
  },
  {
    id: 'mercedes',
    name: 'Mercedes-AMG PETRONAS',
    shortName: 'Mercedes',
    color: '#00D2BE',
    powerUnit: 'Mercedes',
    base: 'Brackley, UK',
    pointsBySeason: { 2026: 510, 2025: 482, 2024: 468, 2023: 409, 2022: 515 },
    winsBySeason: { 2026: 4, 2025: 3, 2024: 4, 2023: 0, 2022: 1 },
    championshipPos: { 2026: 4, 2025: 4, 2024: 4, 2023: 2, 2022: 3 },
  },
  {
    id: 'aston',
    name: 'Aston Martin Aramco',
    shortName: 'Aston Martin',
    color: '#229971',
    powerUnit: 'Mercedes',
    base: 'Silverstone, UK',
    pointsBySeason: { 2026: 210, 2025: 148, 2024: 94, 2023: 280, 2022: 55 },
    winsBySeason: { 2026: 1, 2025: 0, 2024: 0, 2023: 0, 2022: 0 },
    championshipPos: { 2026: 5, 2025: 5, 2024: 5, 2023: 5, 2022: 7 },
  },
  {
    id: 'alpine',
    name: 'BWT Alpine F1 Team',
    shortName: 'Alpine',
    color: '#FF87BC',
    powerUnit: 'Renault',
    base: 'Enstone, UK',
    pointsBySeason: { 2026: 112, 2025: 92, 2024: 65, 2023: 120, 2022: 173 },
    winsBySeason: { 2026: 0, 2025: 0, 2024: 0, 2023: 0, 2022: 0 },
    championshipPos: { 2026: 6, 2025: 6, 2024: 6, 2023: 6, 2022: 4 },
  },
]

export const BASE_DRIVERS: Driver[] = [
  {
    id: 'ver',
    code: 'VER',
    number: 1,
    name: 'Max Verstappen',
    nationality: 'NED',
    constructorId: 'redbull',
    color: '#3671C6',
    dna: { singleLap: 98, raceStint: 99, tyreLife: 95, wetWeather: 99, racecraft: 97, consistency: 98 },
    basePaceOffset: -0.34,
    tyreDegFactor: 0.085,
    consistencySigma: 0.098,
    wins: 63,
    podiums: 112,
    poles: 40,
    points: 437,
    avgFinish: 1.9,
    qualifyingVsTeammate: '21–3',
  },
  {
    id: 'nor',
    code: 'NOR',
    number: 4,
    name: 'Lando Norris',
    nationality: 'GBR',
    constructorId: 'mclaren',
    color: '#F6C915',
    dna: { singleLap: 96, raceStint: 94, tyreLife: 92, wetWeather: 90, racecraft: 91, consistency: 93 },
    basePaceOffset: -0.31,
    tyreDegFactor: 0.092,
    consistencySigma: 0.118,
    wins: 6,
    podiums: 28,
    poles: 10,
    points: 374,
    avgFinish: 2.6,
    qualifyingVsTeammate: '18–6',
  },
  {
    id: 'lec',
    code: 'LEC',
    number: 16,
    name: 'Charles Leclerc',
    nationality: 'MON',
    constructorId: 'ferrari',
    color: '#E10600',
    dna: { singleLap: 99, raceStint: 93, tyreLife: 90, wetWeather: 87, racecraft: 93, consistency: 91 },
    basePaceOffset: -0.29,
    tyreDegFactor: 0.098,
    consistencySigma: 0.125,
    wins: 8,
    podiums: 43,
    poles: 26,
    points: 356,
    avgFinish: 2.9,
    qualifyingVsTeammate: '15–9',
  },
  {
    id: 'sai',
    code: 'SAI',
    number: 55,
    name: 'Carlos Sainz',
    nationality: 'ESP',
    constructorId: 'ferrari',
    color: '#00E5EF',
    dna: { singleLap: 92, raceStint: 95, tyreLife: 94, wetWeather: 86, racecraft: 92, consistency: 95 },
    basePaceOffset: -0.25,
    tyreDegFactor: 0.088,
    consistencySigma: 0.112,
    wins: 4,
    podiums: 27,
    poles: 6,
    points: 290,
    avgFinish: 3.4,
    qualifyingVsTeammate: '9–15',
  },
  {
    id: 'pia',
    code: 'PIA',
    number: 81,
    name: 'Oscar Piastri',
    nationality: 'AUS',
    constructorId: 'mclaren',
    color: '#FF9E44',
    dna: { singleLap: 93, raceStint: 92, tyreLife: 91, wetWeather: 85, racecraft: 94, consistency: 92 },
    basePaceOffset: -0.24,
    tyreDegFactor: 0.096,
    consistencySigma: 0.121,
    wins: 3,
    podiums: 12,
    poles: 2,
    points: 292,
    avgFinish: 3.7,
    qualifyingVsTeammate: '6–18',
  },
  {
    id: 'ham',
    code: 'HAM',
    number: 44,
    name: 'Lewis Hamilton',
    nationality: 'GBR',
    constructorId: 'mercedes',
    color: '#00D2BE',
    dna: { singleLap: 93, raceStint: 96, tyreLife: 97, wetWeather: 97, racecraft: 96, consistency: 94 },
    basePaceOffset: -0.22,
    tyreDegFactor: 0.082,
    consistencySigma: 0.115,
    wins: 105,
    podiums: 202,
    poles: 104,
    points: 223,
    avgFinish: 4.5,
    qualifyingVsTeammate: '10–14',
  },
  {
    id: 'rus',
    code: 'RUS',
    number: 63,
    name: 'George Russell',
    nationality: 'GBR',
    constructorId: 'mercedes',
    color: '#5CE1E6',
    dna: { singleLap: 95, raceStint: 91, tyreLife: 89, wetWeather: 89, racecraft: 90, consistency: 92 },
    basePaceOffset: -0.21,
    tyreDegFactor: 0.102,
    consistencySigma: 0.124,
    wins: 3,
    podiums: 15,
    poles: 5,
    points: 245,
    avgFinish: 4.3,
    qualifyingVsTeammate: '14–10',
  },
  {
    id: 'per',
    code: 'PER',
    number: 11,
    name: 'Sergio Pérez',
    nationality: 'MEX',
    constructorId: 'redbull',
    color: '#7AA2F7',
    dna: { singleLap: 84, raceStint: 88, tyreLife: 93, wetWeather: 82, racecraft: 88, consistency: 83 },
    basePaceOffset: -0.05,
    tyreDegFactor: 0.095,
    consistencySigma: 0.165,
    wins: 6,
    podiums: 39,
    poles: 3,
    points: 152,
    avgFinish: 6.8,
    qualifyingVsTeammate: '3–21',
  },
  {
    id: 'alo',
    code: 'ALO',
    number: 14,
    name: 'Fernando Alonso',
    nationality: 'ESP',
    constructorId: 'aston',
    color: '#229971',
    dna: { singleLap: 91, raceStint: 93, tyreLife: 94, wetWeather: 94, racecraft: 98, consistency: 94 },
    basePaceOffset: -0.08,
    tyreDegFactor: 0.09,
    consistencySigma: 0.119,
    wins: 32,
    podiums: 106,
    poles: 22,
    points: 70,
    avgFinish: 7.9,
    qualifyingVsTeammate: '19–5',
  },
  {
    id: 'gas',
    code: 'GAS',
    number: 10,
    name: 'Pierre Gasly',
    nationality: 'FRA',
    constructorId: 'alpine',
    color: '#FF87BC',
    dna: { singleLap: 88, raceStint: 87, tyreLife: 88, wetWeather: 88, racecraft: 89, consistency: 88 },
    basePaceOffset: 0.04,
    tyreDegFactor: 0.105,
    consistencySigma: 0.142,
    wins: 1,
    podiums: 5,
    poles: 0,
    points: 42,
    avgFinish: 9.8,
    qualifyingVsTeammate: '14–10',
  },
]

function buildTrackLoop(
  points: number,
  radiusX: number,
  radiusZ: number,
  wobbleA: number,
  wobbleB: number,
  elevAmp: number
): TrackPoint3D[] {
  const arr: TrackPoint3D[] = []
  for (let i = 0; i < points; i++) {
    const t = (i / points) * Math.PI * 2
    const rMod = 1 + wobbleA * Math.sin(t * 3) + wobbleB * Math.cos(t * 5)
    const x = Math.cos(t) * radiusX * rMod
    const z = Math.sin(t) * radiusZ * rMod
    const y = Math.sin(t * 2 + 0.6) * elevAmp + Math.cos(t * 4) * (elevAmp * 0.35)
    const curvature = Math.abs(Math.sin(t * 3)) * 0.6 + Math.abs(Math.cos(t * 2)) * 0.4
    const speedNorm = Math.max(0.15, Math.min(1, 1 - curvature * 0.65))
    const sector: 1 | 2 | 3 = i < points / 3 ? 1 : i < (points * 2) / 3 ? 2 : 3
    arr.push({ x, y, z, speedNorm, sector })
  }
  return arr
}

export const GRAND_PRIX_LIST: GrandPrix[] = [
  {
    id: 'singapore',
    round: 18,
    name: 'Singapore Grand Prix',
    circuit: 'Marina Bay Street Circuit',
    country: 'Singapore',
    city: 'Marina Bay',
    laps: 62,
    trackLengthKm: 4.94,
    corners: 19,
    elevationDeltaM: 14,
    weather: 'CLEAR NIGHT',
    trackTempC: 32.1,
    airTempC: 29.4,
    baseLapSec: 94.8,
    trackPoints: buildTrackLoop(96, 4.2, 2.7, 0.22, 0.14, 0.18),
  },
  {
    id: 'silverstone',
    round: 12,
    name: 'British Grand Prix',
    circuit: 'Silverstone Circuit',
    country: 'United Kingdom',
    city: 'Towcester',
    laps: 52,
    trackLengthKm: 5.891,
    corners: 18,
    elevationDeltaM: 18,
    weather: 'OVERCAST',
    trackTempC: 24.6,
    airTempC: 18.2,
    baseLapSec: 88.4,
    trackPoints: buildTrackLoop(96, 4.6, 3.2, 0.18, 0.1, 0.25),
  },
  {
    id: 'spa',
    round: 14,
    name: 'Belgian Grand Prix',
    circuit: 'Circuit de Spa-Francorchamps',
    country: 'Belgium',
    city: 'Stavelot',
    laps: 44,
    trackLengthKm: 7.004,
    corners: 19,
    elevationDeltaM: 102,
    weather: 'DAMP / COOL',
    trackTempC: 21.3,
    airTempC: 16.5,
    baseLapSec: 105.9,
    trackPoints: buildTrackLoop(96, 5.1, 3.0, 0.28, 0.16, 0.85),
  },
  {
    id: 'monza',
    round: 16,
    name: 'Italian Grand Prix',
    circuit: 'Autodromo Nazionale Monza',
    country: 'Italy',
    city: 'Monza',
    laps: 53,
    trackLengthKm: 5.793,
    corners: 11,
    elevationDeltaM: 12,
    weather: 'DRY SUNNY',
    trackTempC: 39.8,
    airTempC: 27.1,
    baseLapSec: 81.2,
    trackPoints: buildTrackLoop(96, 4.9, 2.1, 0.12, 0.08, 0.14),
  },
  {
    id: 'suzuka',
    round: 4,
    name: 'Japanese Grand Prix',
    circuit: 'Suzuka International Racing Course',
    country: 'Japan',
    city: 'Suzuka',
    laps: 53,
    trackLengthKm: 5.807,
    corners: 18,
    elevationDeltaM: 40,
    weather: 'DRY CRISP',
    trackTempC: 28.4,
    airTempC: 19.8,
    baseLapSec: 91.6,
    trackPoints: buildTrackLoop(96, 4.5, 3.4, 0.3, 0.12, 0.52),
  },
  {
    id: 'monaco',
    round: 8,
    name: 'Monaco Grand Prix',
    circuit: 'Circuit de Monaco',
    country: 'Monaco',
    city: 'Monte Carlo',
    laps: 78,
    trackLengthKm: 3.337,
    corners: 19,
    elevationDeltaM: 42,
    weather: 'DRY SUNNY',
    trackTempC: 41.2,
    airTempC: 24.5,
    baseLapSec: 73.4,
    trackPoints: buildTrackLoop(96, 3.8, 2.5, 0.25, 0.2, 0.58),
  },
]

export function formatLapTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const rem = seconds - mins * 60
  return `${mins}:${rem.toFixed(3).padStart(6, '0')}`
}

export function createVirtualDriver(input: CustomDriverInput): Driver {
  const cleanCode = input.code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'VRT'
  const paceScore = (input.singleLap * 0.4 + input.raceStint * 0.6) / 100
  const basePaceOffset = +((0.95 - paceScore) * 1.4 - 0.12).toFixed(3)
  const tyreDegFactor = +(0.125 - (input.tyreLife / 100) * 0.045).toFixed(3)
  const consistencySigma = +(0.19 - (input.consistency / 100) * 0.095).toFixed(3)

  return {
    id: `custom-${cleanCode.toLowerCase()}-${Date.now()}`,
    code: cleanCode,
    number: input.number || 99,
    name: input.name.trim() || `Virtual Driver ${cleanCode}`,
    nationality: input.nationality.toUpperCase().slice(0, 3) || 'FIA',
    constructorId: input.constructorId,
    color: input.color || '#A855F7',
    dna: {
      singleLap: input.singleLap,
      raceStint: input.raceStint,
      tyreLife: input.tyreLife,
      wetWeather: input.wetWeather,
      racecraft: input.racecraft,
      consistency: input.consistency,
    },
    basePaceOffset,
    tyreDegFactor,
    consistencySigma,
    wins: Math.max(0, Math.round((paceScore - 0.85) * 40)),
    podiums: Math.max(1, Math.round((paceScore - 0.72) * 65)),
    poles: Math.max(0, Math.round((input.singleLap / 100 - 0.82) * 35)),
    points: Math.max(18, Math.round(paceScore * 380)),
    avgFinish: +(Math.max(1.8, 12 - paceScore * 10)).toFixed(1),
    qualifyingVsTeammate: `${Math.round(input.singleLap / 5)}–${24 - Math.round(input.singleLap / 5)}`,
    isCustom: true,
  }
}

function hashSeed(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

export function generateRaceClassification(
  season: SeasonYear,
  gpId: string,
  drivers: Driver[]
): RaceResultRow[] {
  const gp = GRAND_PRIX_LIST.find((g) => g.id === gpId) ?? GRAND_PRIX_LIST[0]
  const pointsScale = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1]

  const scored = drivers.map((d) => {
    const seed = hashSeed(`${season}-${gp.id}-${d.id}`)
    const seasonShift = season === 2023 && d.constructorId === 'redbull' ? -0.35 : season === 2025 && d.constructorId === 'mclaren' ? -0.18 : 0
    const jitter = ((seed % 100) / 100 - 0.5) * 0.28
    const perf = d.basePaceOffset + seasonShift + jitter
    const fastestLapSec = gp.baseLapSec + perf - 0.9 + ((seed % 37) / 100)
    const totalSec = gp.laps * (gp.baseLapSec + perf + 1.45)
    return { d, perf, fastestLapSec, totalSec, seed }
  })

  scored.sort((a, b) => a.totalSec - b.totalSec)
  const leaderTotal = scored[0]?.totalSec ?? 0

  return scored.map((item, idx) => {
    const constructor = CONSTRUCTORS.find((c) => c.id === item.d.constructorId)
    const gap = item.totalSec - leaderTotal
    const hrs = Math.floor(item.totalSec / 3600)
    const mins = Math.floor((item.totalSec % 3600) / 60)
    const secs = (item.totalSec % 60).toFixed(3).padStart(6, '0')
    const grid = Math.max(1, Math.min(drivers.length, idx + 1 + ((item.seed % 5) - 2)))
    return {
      position: idx + 1,
      grid,
      driverId: item.d.id,
      driverCode: item.d.code,
      driverName: item.d.name,
      constructorId: item.d.constructorId,
      constructorName: constructor?.shortName ?? 'Independent',
      color: item.d.color,
      lapsCompleted: gp.laps,
      totalTime: `${hrs}:${String(mins).padStart(2, '0')}:${secs}`,
      gapToLeader: idx === 0 ? 'LEADER' : `+${gap.toFixed(3)}s`,
      fastestLap: formatLapTime(item.fastestLapSec),
      fastestLapSec: item.fastestLapSec,
      points: pointsScale[idx] ?? 0,
      status: 'FINISHED',
    }
  })
}

export function generateLapProgression(
  season: SeasonYear,
  gpId: string,
  driverIds: string[],
  drivers: Driver[]
): Array<Record<string, number | string>> {
  const gp = GRAND_PRIX_LIST.find((g) => g.id === gpId) ?? GRAND_PRIX_LIST[0]
  const selected = drivers.filter((d) => driverIds.includes(d.id))
  const totalLaps = Math.min(30, gp.laps)
  const rows: Array<Record<string, number | string>> = []

  for (let lap = 1; lap <= totalLaps; lap++) {
    const row: Record<string, number | string> = { lap }
    selected.forEach((d) => {
      const seed = hashSeed(`${season}-${gpId}-${d.id}-${lap}`)
      const fuelBurn = -lap * 0.045
      const tyreAge = lap > 14 ? lap - 14 : lap
      const tyreWear = tyreAge * d.tyreDegFactor
      const pitPenalty = lap === 14 ? 2.4 : 0
      const noise = (((seed % 100) / 100) - 0.5) * d.consistencySigma * 2
      const lapTime = +(gp.baseLapSec + d.basePaceOffset + fuelBurn + tyreWear + pitPenalty + noise).toFixed(3)
      row[d.code] = lapTime
      // Position estimate
      const basePos = Math.max(1, Math.min(10, Math.round(5 + d.basePaceOffset * 8 + ((seed % 3) - 1))))
      row[`${d.code}_pos`] = basePos
    })
    rows.push(row)
  }
  return rows
}

export function generateTelemetryLap(gpId: string, driver: Driver): TelemetrySample[] {
  const gp = GRAND_PRIX_LIST.find((g) => g.id === gpId) ?? GRAND_PRIX_LIST[0]
  const totalDistM = Math.round(gp.trackLengthKm * 1000)
  const samples = 100
  const speedBias = (driver.dna.singleLap - 90) * 0.65
  const seed = hashSeed(`${gpId}-${driver.id}`)
  const list: TelemetrySample[] = []

  for (let i = 0; i <= samples; i++) {
    const frac = i / samples
    const distanceM = Math.round(frac * totalDistM)
    const wave =
      Math.sin(frac * Math.PI * 6 + (seed % 7) * 0.05) * 0.55 +
      Math.cos(frac * Math.PI * 10) * 0.3 +
      Math.sin(frac * Math.PI * 2) * 0.15

    const normSpeed = Math.max(0.16, Math.min(1, 0.62 + wave * 0.38))
    const speedKmh = Math.round(78 + normSpeed * 254 + speedBias)
    const brakingZone = normSpeed < 0.42 && Math.cos(frac * Math.PI * 6) < 0
    const throttlePct = brakingZone ? 0 : Math.min(100, Math.max(12, Math.round(normSpeed * 112)))
    const brakePct = brakingZone ? Math.min(100, Math.round((0.5 - normSpeed) * 260)) : 0
    const gear = Math.max(1, Math.min(8, Math.round(1 + normSpeed * 7)))
    const rpm = Math.round(8600 + ((speedKmh % 48) / 48) * 3600 + (throttlePct > 85 ? 500 : 0))
    const drs = speedKmh > 282 && throttlePct > 94
    const sector: 1 | 2 | 3 = frac < 0.33 ? 1 : frac < 0.67 ? 2 : 3

    list.push({ distanceM, speedKmh, throttlePct, brakePct, rpm, gear, drs, sector })
  }
  return list
}

export function generateTyreStints(gpId: string, drivers: Driver[]): TyreStint[] {
  const gp = GRAND_PRIX_LIST.find((g) => g.id === gpId) ?? GRAND_PRIX_LIST[0]
  const compounds: TyreCompound[][] = [
    ['SOFT', 'MEDIUM', 'HARD'],
    ['MEDIUM', 'HARD'],
    ['SOFT', 'HARD', 'MEDIUM'],
    ['MEDIUM', 'HARD', 'SOFT'],
  ]
  const stints: TyreStint[] = []

  drivers.slice(0, 8).forEach((d, idx) => {
    const strat = compounds[idx % compounds.length]
    const pit1 = Math.round(gp.laps * (strat.length === 2 ? 0.45 : 0.28)) + (idx % 3)
    const pit2 = strat.length === 3 ? Math.round(gp.laps * 0.66) - (idx % 2) : gp.laps

    if (strat.length === 2) {
      stints.push(
        {
          driverId: d.id,
          driverCode: d.code,
          color: d.color,
          stintNumber: 1,
          compound: strat[0],
          startLap: 1,
          endLap: pit1,
          avgPaceSec: +(gp.baseLapSec + d.basePaceOffset + 0.4).toFixed(2),
          degPerLap: d.tyreDegFactor,
        },
        {
          driverId: d.id,
          driverCode: d.code,
          color: d.color,
          stintNumber: 2,
          compound: strat[1],
          startLap: pit1 + 1,
          endLap: gp.laps,
          avgPaceSec: +(gp.baseLapSec + d.basePaceOffset + 0.15).toFixed(2),
          degPerLap: +(d.tyreDegFactor * 0.78).toFixed(3),
        }
      )
    } else {
      stints.push(
        {
          driverId: d.id,
          driverCode: d.code,
          color: d.color,
          stintNumber: 1,
          compound: strat[0],
          startLap: 1,
          endLap: pit1,
          avgPaceSec: +(gp.baseLapSec + d.basePaceOffset - 0.15).toFixed(2),
          degPerLap: +(d.tyreDegFactor * 1.25).toFixed(3),
        },
        {
          driverId: d.id,
          driverCode: d.code,
          color: d.color,
          stintNumber: 2,
          compound: strat[1],
          startLap: pit1 + 1,
          endLap: pit2,
          avgPaceSec: +(gp.baseLapSec + d.basePaceOffset + 0.2).toFixed(2),
          degPerLap: d.tyreDegFactor,
        },
        {
          driverId: d.id,
          driverCode: d.code,
          color: d.color,
          stintNumber: 3,
          compound: strat[2],
          startLap: pit2 + 1,
          endLap: gp.laps,
          avgPaceSec: +(gp.baseLapSec + d.basePaceOffset + 0.05).toFixed(2),
          degPerLap: +(d.tyreDegFactor * 0.85).toFixed(3),
        }
      )
    }
  })

  return stints
}

export function generateSectorHeatmap(gpId: string, drivers: Driver[]): SectorCell[] {
  const cells: SectorCell[] = []
  const sectors = ['SECTOR 1', 'SECTOR 2', 'SECTOR 3']
  drivers.slice(0, 6).forEach((d) => {
    sectors.forEach((sector, sIdx) => {
      const seed = hashSeed(`${gpId}-${d.id}-${sector}`)
      const deltaSec = +(d.basePaceOffset * 0.35 + ((seed % 24) - 10) * 0.015).toFixed(3)
      const speedKmh = Math.round(285 + (d.dna.singleLap - 85) * 1.6 + sIdx * 4)
      const status: 'purple' | 'green' | 'amber' =
        deltaSec < -0.11 ? 'purple' : deltaSec < 0.02 ? 'green' : 'amber'
      cells.push({ driverCode: d.code, sector, deltaSec, speedKmh, status })
    })
  })
  return cells
}

export function answerAnalyticsQuery(
  query: string,
  season: SeasonYear,
  drivers: Driver[]
): { headline: string; summary: string; metrics: Array<{ label: string; value: string }> } {
  const q = query.toLowerCase()
  const matched = drivers.filter(
    (d) => q.includes(d.name.toLowerCase()) || q.includes(d.code.toLowerCase())
  )

  if (matched.length >= 2) {
    const [a, b] = matched
    const paceDelta = (a.basePaceOffset - b.basePaceOffset).toFixed(3)
    const faster = Number(paceDelta) <= 0 ? a : b
    return {
      headline: `${a.code} vs ${b.code} — Multi-Season Pace & Tyre Intelligence (${season})`,
      summary: `${faster.name} holds a ${Math.abs(Number(paceDelta)).toFixed(3)}s/lap clean-air race pace advantage. ${
        a.tyreDegFactor < b.tyreDegFactor ? a.code : b.code
      } demonstrates superior thermal tyre preservation (${Math.min(a.tyreDegFactor, b.tyreDegFactor).toFixed(
        3
      )}s/lap deg vs ${Math.max(a.tyreDegFactor, b.tyreDegFactor).toFixed(3)}s/lap).`,
      metrics: [
        { label: `${a.code} Avg Finish`, value: `P${a.avgFinish}` },
        { label: `${b.code} Avg Finish`, value: `P${b.avgFinish}` },
        { label: 'Consistency σ', value: `${a.consistencySigma}s / ${b.consistencySigma}s` },
      ],
    }
  }

  const top = [...drivers].sort((a, b) => a.basePaceOffset - b.basePaceOffset)[0]
  return {
    headline: `Pitwall ML Projection — ${season} Grid Pace & Strategy Brief`,
    summary: `Across the active ${drivers.length}-driver grid, ${top.name} (${top.code}) leads clean-air race pace (${top.basePaceOffset}s ref delta) with a ${top.consistencySigma}s lap-to-lap standard deviation. Optimal 2-stop undercut window averages Lap 17–21 on Medium C4.`,
    metrics: [
      { label: 'Pace Leader', value: `${top.code} (${top.basePaceOffset}s)` },
      { label: 'Grid Size', value: `${drivers.length} Drivers` },
      { label: 'Model Confidence', value: '94.2%' },
    ],
  }
}
