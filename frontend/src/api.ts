import type { Lap, Verdict } from './types'
const api = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
export const getLaps = async (): Promise<Lap[]> => (await fetch(`${api}/api/sessions/9165/laps`)).json()
export const getStrategy = async (driver: string): Promise<{ verdict: Verdict; degradation_seconds_per_lap: number }> => (await fetch(`${api}/api/sessions/9165/strategy/${driver}`)).json()

