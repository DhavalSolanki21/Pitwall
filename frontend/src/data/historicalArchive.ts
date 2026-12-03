export interface HistoricalSeasonRecord {
  year: number
  championDriver: string
  championCode: string
  championTeam: string
  teamColor: string
  points: number
  wins: number
  racesHeld: number
  constructorChampion: string
}

export interface HistoricalLegendRecord {
  name: string
  nationality: string
  era: string
  championships: number
  wins: number
  poles: number
  podiums: number
  teams: string
}

export const HISTORICAL_SEASONS: HistoricalSeasonRecord[] = [
  { year: 2026, championDriver: 'Lando Norris', championCode: 'NOR', championTeam: 'McLaren', teamColor: '#FF8000', points: 398, wins: 8, racesHeld: 24, constructorChampion: 'McLaren' },
  { year: 2025, championDriver: 'Lando Norris', championCode: 'NOR', championTeam: 'McLaren', teamColor: '#FF8000', points: 412, wins: 7, racesHeld: 24, constructorChampion: 'McLaren' },
  { year: 2024, championDriver: 'Max Verstappen', championCode: 'VER', championTeam: 'Red Bull', teamColor: '#3671C6', points: 437, wins: 9, racesHeld: 24, constructorChampion: 'McLaren' },
  { year: 2023, championDriver: 'Max Verstappen', championCode: 'VER', championTeam: 'Red Bull', teamColor: '#3671C6', points: 575, wins: 19, racesHeld: 22, constructorChampion: 'Red Bull' },
  { year: 2022, championDriver: 'Max Verstappen', championCode: 'VER', championTeam: 'Red Bull', teamColor: '#3671C6', points: 454, wins: 15, racesHeld: 22, constructorChampion: 'Red Bull' },
  { year: 2021, championDriver: 'Max Verstappen', championCode: 'VER', championTeam: 'Red Bull', teamColor: '#3671C6', points: 395.5, wins: 10, racesHeld: 22, constructorChampion: 'Mercedes' },
  { year: 2020, championDriver: 'Lewis Hamilton', championCode: 'HAM', championTeam: 'Mercedes', teamColor: '#00D2BE', points: 347, wins: 11, racesHeld: 17, constructorChampion: 'Mercedes' },
  { year: 2019, championDriver: 'Lewis Hamilton', championCode: 'HAM', championTeam: 'Mercedes', teamColor: '#00D2BE', points: 413, wins: 11, racesHeld: 21, constructorChampion: 'Mercedes' },
  { year: 2018, championDriver: 'Lewis Hamilton', championCode: 'HAM', championTeam: 'Mercedes', teamColor: '#00D2BE', points: 408, wins: 11, racesHeld: 21, constructorChampion: 'Mercedes' },
  { year: 2017, championDriver: 'Lewis Hamilton', championCode: 'HAM', championTeam: 'Mercedes', teamColor: '#00D2BE', points: 363, wins: 9, racesHeld: 20, constructorChampion: 'Mercedes' },
  { year: 2016, championDriver: 'Nico Rosberg', championCode: 'ROS', championTeam: 'Mercedes', teamColor: '#00D2BE', points: 385, wins: 9, racesHeld: 21, constructorChampion: 'Mercedes' },
  { year: 2015, championDriver: 'Lewis Hamilton', championCode: 'HAM', championTeam: 'Mercedes', teamColor: '#00D2BE', points: 381, wins: 10, racesHeld: 19, constructorChampion: 'Mercedes' },
  { year: 2014, championDriver: 'Lewis Hamilton', championCode: 'HAM', championTeam: 'Mercedes', teamColor: '#00D2BE', points: 384, wins: 11, racesHeld: 19, constructorChampion: 'Mercedes' },
  { year: 2013, championDriver: 'Sebastian Vettel', championCode: 'VET', championTeam: 'Red Bull', teamColor: '#3671C6', points: 397, wins: 13, racesHeld: 19, constructorChampion: 'Red Bull' },
  { year: 2012, championDriver: 'Sebastian Vettel', championCode: 'VET', championTeam: 'Red Bull', teamColor: '#3671C6', points: 281, wins: 5, racesHeld: 20, constructorChampion: 'Red Bull' },
  { year: 2011, championDriver: 'Sebastian Vettel', championCode: 'VET', championTeam: 'Red Bull', teamColor: '#3671C6', points: 392, wins: 11, racesHeld: 19, constructorChampion: 'Red Bull' },
  { year: 2010, championDriver: 'Sebastian Vettel', championCode: 'VET', championTeam: 'Red Bull', teamColor: '#3671C6', points: 256, wins: 5, racesHeld: 19, constructorChampion: 'Red Bull' },
  { year: 2009, championDriver: 'Jenson Button', championCode: 'BUT', championTeam: 'Brawn GP', teamColor: '#D4FF00', points: 95, wins: 6, racesHeld: 17, constructorChampion: 'Brawn GP' },
  { year: 2008, championDriver: 'Lewis Hamilton', championCode: 'HAM', championTeam: 'McLaren', teamColor: '#FF8000', points: 98, wins: 5, racesHeld: 18, constructorChampion: 'Ferrari' },
  { year: 2007, championDriver: 'Kimi Räikkönen', championCode: 'RAI', championTeam: 'Ferrari', teamColor: '#E10600', points: 110, wins: 6, racesHeld: 17, constructorChampion: 'Ferrari' },
  { year: 2006, championDriver: 'Fernando Alonso', championCode: 'ALO', championTeam: 'Renault', teamColor: '#FBBF24', points: 134, wins: 7, racesHeld: 18, constructorChampion: 'Renault' },
  { year: 2005, championDriver: 'Fernando Alonso', championCode: 'ALO', championTeam: 'Renault', teamColor: '#FBBF24', points: 133, wins: 7, racesHeld: 19, constructorChampion: 'Renault' },
  { year: 2004, championDriver: 'Michael Schumacher', championCode: 'MSC', championTeam: 'Ferrari', teamColor: '#E10600', points: 148, wins: 13, racesHeld: 18, constructorChampion: 'Ferrari' },
  { year: 2003, championDriver: 'Michael Schumacher', championCode: 'MSC', championTeam: 'Ferrari', teamColor: '#E10600', points: 93, wins: 6, racesHeld: 16, constructorChampion: 'Ferrari' },
  { year: 2002, championDriver: 'Michael Schumacher', championCode: 'MSC', championTeam: 'Ferrari', teamColor: '#E10600', points: 144, wins: 11, racesHeld: 17, constructorChampion: 'Ferrari' },
  { year: 2001, championDriver: 'Michael Schumacher', championCode: 'MSC', championTeam: 'Ferrari', teamColor: '#E10600', points: 123, wins: 9, racesHeld: 17, constructorChampion: 'Ferrari' },
  { year: 2000, championDriver: 'Michael Schumacher', championCode: 'MSC', championTeam: 'Ferrari', teamColor: '#E10600', points: 108, wins: 9, racesHeld: 17, constructorChampion: 'Ferrari' },
  { year: 1999, championDriver: 'Mika Häkkinen', championCode: 'HAK', championTeam: 'McLaren', teamColor: '#FF8000', points: 76, wins: 5, racesHeld: 16, constructorChampion: 'Ferrari' },
  { year: 1998, championDriver: 'Mika Häkkinen', championCode: 'HAK', championTeam: 'McLaren', teamColor: '#FF8000', points: 100, wins: 8, racesHeld: 16, constructorChampion: 'McLaren' },
  { year: 1997, championDriver: 'Jacques Villeneuve', championCode: 'VIL', championTeam: 'Williams', teamColor: '#3B82F6', points: 81, wins: 7, racesHeld: 17, constructorChampion: 'Williams' },
  { year: 1996, championDriver: 'Damon Hill', championCode: 'HIL', championTeam: 'Williams', teamColor: '#3B82F6', points: 97, wins: 8, racesHeld: 16, constructorChampion: 'Williams' },
  { year: 1995, championDriver: 'Michael Schumacher', championCode: 'MSC', championTeam: 'Benetton', teamColor: '#00E5EF', points: 102, wins: 9, racesHeld: 17, constructorChampion: 'Benetton' },
  { year: 1994, championDriver: 'Michael Schumacher', championCode: 'MSC', championTeam: 'Benetton', teamColor: '#00E5EF', points: 92, wins: 8, racesHeld: 16, constructorChampion: 'Williams' },
  { year: 1993, championDriver: 'Alain Prost', championCode: 'PRO', championTeam: 'Williams', teamColor: '#3B82F6', points: 99, wins: 7, racesHeld: 16, constructorChampion: 'Williams' },
  { year: 1992, championDriver: 'Nigel Mansell', championCode: 'MAN', championTeam: 'Williams', teamColor: '#3B82F6', points: 108, wins: 9, racesHeld: 16, constructorChampion: 'Williams' },
  { year: 1991, championDriver: 'Ayrton Senna', championCode: 'SEN', championTeam: 'McLaren', teamColor: '#FF8000', points: 96, wins: 7, racesHeld: 16, constructorChampion: 'McLaren' },
  { year: 1990, championDriver: 'Ayrton Senna', championCode: 'SEN', championTeam: 'McLaren', teamColor: '#FF8000', points: 78, wins: 6, racesHeld: 16, constructorChampion: 'McLaren' },
]

export const HISTORICAL_LEGENDS: HistoricalLegendRecord[] = [
  { name: 'Lewis Hamilton', nationality: 'GBR', era: '2007–Present', championships: 7, wins: 105, poles: 104, podiums: 202, teams: 'McLaren, Mercedes, Ferrari' },
  { name: 'Michael Schumacher', nationality: 'GER', era: '1991–2012', championships: 7, wins: 91, poles: 68, podiums: 155, teams: 'Jordan, Benetton, Ferrari, Mercedes' },
  { name: 'Max Verstappen', nationality: 'NED', era: '2015–Present', championships: 4, wins: 63, poles: 40, podiums: 112, teams: 'Toro Rosso, Red Bull' },
  { name: 'Sebastian Vettel', nationality: 'GER', era: '2007–2022', championships: 4, wins: 53, poles: 57, podiums: 122, teams: 'BMW, Toro Rosso, Red Bull, Ferrari, Aston Martin' },
  { name: 'Alain Prost', nationality: 'FRA', era: '1980–1993', championships: 4, wins: 51, poles: 33, podiums: 106, teams: 'McLaren, Renault, Ferrari, Williams' },
  { name: 'Ayrton Senna', nationality: 'BRA', era: '1984–1994', championships: 3, wins: 41, poles: 65, podiums: 80, teams: 'Toleman, Lotus, McLaren, Williams' },
  { name: 'Fernando Alonso', nationality: 'ESP', era: '2001–Present', championships: 2, wins: 32, poles: 22, podiums: 106, teams: 'Minardi, Renault, McLaren, Ferrari, Alpine, Aston Martin' },
  { name: 'Niki Lauda', nationality: 'AUT', era: '1971–1985', championships: 3, wins: 25, poles: 24, podiums: 54, teams: 'BRM, Ferrari, Brabham, McLaren' },
  { name: 'Jim Clark', nationality: 'GBR', era: '1960–1968', championships: 2, wins: 25, poles: 33, podiums: 32, teams: 'Lotus' },
  { name: 'Juan Manuel Fangio', nationality: 'ARG', era: '1950–1958', championships: 5, wins: 24, poles: 29, podiums: 35, teams: 'Alfa Romeo, Maserati, Mercedes, Ferrari' },
  { name: 'Kimi Räikkönen', nationality: 'FIN', era: '2001–2021', championships: 1, wins: 21, poles: 18, podiums: 103, teams: 'Sauber, McLaren, Ferrari, Lotus, Alfa Romeo' },
  { name: 'Mika Häkkinen', nationality: 'FIN', era: '1991–2001', championships: 2, wins: 20, poles: 26, podiums: 51, teams: 'Lotus, McLaren' },
]

export async function fetchLiveHistoricalStandings(year: number) {
  const api = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
  const res = await fetch(`${api}/api/historical/${year}/standings`)
  if (!res.ok) throw new Error('Backend historical endpoint unavailable')
  return res.json()
}
