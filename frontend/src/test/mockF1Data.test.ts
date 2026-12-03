import { describe, expect, it } from 'vitest'
import {
  answerAnalyticsQuery,
  BASE_DRIVERS,
  CONSTRUCTORS,
  createVirtualDriver,
  generateRaceClassification,
  generateTelemetryLap,
  getConstructorSeasonPoints,
  GRAND_PRIX_LIST,
  SEASONS,
} from '../data/mockF1Data'

describe('F1 Data & Virtual Driver Engine', () => {
  it('covers all seasons from 2000 to 2026', () => {
    expect(SEASONS[0]).toBe(2026)
    expect(SEASONS[SEASONS.length - 1]).toBe(2000)
    expect(SEASONS).toHaveLength(27)
  })

  it('creates a virtual driver and integrates them into race classification', () => {
    const custom = createVirtualDriver({
      name: 'Kimi Antonelli',
      code: 'ant',
      number: 12,
      nationality: 'ita',
      constructorId: 'mercedes',
      color: '#A855F7',
      singleLap: 94,
      raceStint: 92,
      tyreLife: 90,
      wetWeather: 89,
      racecraft: 91,
      consistency: 90,
    })

    expect(custom.code).toBe('ANT')
    expect(custom.isCustom).toBe(true)

    const grid = [custom, ...BASE_DRIVERS]
    const results = generateRaceClassification(2026, GRAND_PRIX_LIST[0].id, grid)
    expect(results).toHaveLength(grid.length)
    expect(results[0].gapToLeader).toBe('LEADER')
    expect(results.some((r) => r.driverCode === 'ANT')).toBe(true)
  })

  it('generates 101 synchronized telemetry samples within realistic F1 bounds', () => {
    const samples = generateTelemetryLap(GRAND_PRIX_LIST[0].id, BASE_DRIVERS[0])
    expect(samples).toHaveLength(101)
    for (const s of samples) {
      expect(s.speedKmh).toBeGreaterThan(60)
      expect(s.speedKmh).toBeLessThan(360)
      expect(s.gear).toBeGreaterThanOrEqual(1)
      expect(s.gear).toBeLessThanOrEqual(8)
    }
  })

  it('computes constructor points for historical 2000-2026 seasons and AI comparison queries', () => {
    const ferrari = CONSTRUCTORS.find((c) => c.id === 'ferrari')!
    expect(getConstructorSeasonPoints(ferrari, 2004)).toBeGreaterThan(150)

    const answer = answerAnalyticsQuery('Compare Verstappen and Norris pace', 2025, BASE_DRIVERS)
    expect(answer.headline).toContain('VER vs NOR')
    expect(answer.metrics).toHaveLength(3)
  })
})
