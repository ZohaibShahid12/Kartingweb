import { GameScore, TournamentDriver, TournamentState } from "./types";

const TOURNAMENT_KEY = "sparkrive_tournament_data";
const STANDINGS_KEY = "sparkrive_tournament_standings";

const seedDrivers: TournamentDriver[] = [
  { name: "Ali Khan", races: 4, wins: 2, fastestLapMs: 48210, points: 82, trend: "same" },
  { name: "Maya Carter", races: 4, wins: 1, fastestLapMs: 48930, points: 76, trend: "up" },
  { name: "Usman Shah", races: 4, wins: 1, fastestLapMs: 49600, points: 69, trend: "down" },
  { name: "Noah Bennett", races: 4, wins: 0, fastestLapMs: 50100, points: 58, trend: "same" },
  { name: "Elena Rossi", races: 3, wins: 0, fastestLapMs: 50410, points: 47, trend: "up" },
];

const safeParse = <T,>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
};

export const tournamentCards = [
  { id: "sprint-cup", title: "Sparkrive Sprint Cup", rounds: 6, raceType: "90s Feature Race", entry: "Open grid", registered: 42, prize: "Champion trophy + 2 free sessions", countdown: "Next round in 02d 14h", description: "Balanced qualifying and feature sprints for drivers chasing a season score." },
  { id: "night-rush", title: "Night Rush Championship", rounds: 5, raceType: "100s Grand Final", entry: "Open grid", registered: 31, prize: "Night Rush jacket + podium pass", countdown: "Qualifying opens Friday", description: "Low lights, high pressure and a longer grand-final format." },
  { id: "weekend-gp", title: "Weekend Grand Prix", rounds: 4, raceType: "60s Sprint", entry: "Limited seats", registered: 28, prize: "Race voucher + podium medals", countdown: "Next grid Sunday", description: "Fast weekend rounds for every level of racer." },
  { id: "corporate-grid", title: "Corporate Grid Battle", rounds: 3, raceType: "Team relay", entry: "Team booking", registered: 18, prize: "Corporate Cup trophy", countdown: "Registration open", description: "Digital practice before your team’s hosted race day." },
  { id: "rookie-league", title: "Rookie to Racer League", rounds: 5, raceType: "60s coaching sprint", entry: "New drivers", registered: 37, prize: "Coaching session + race credit", countdown: "New grid Monday", description: "A friendly route from first laps to competitive pace." },
] as const;

export const getTournamentState = (): TournamentState => safeParse<TournamentState>(TOURNAMENT_KEY, { joinedTournamentId: null, entries: {} });

const saveTournamentState = (state: TournamentState) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOURNAMENT_KEY, JSON.stringify(state));
  localStorage.setItem(STANDINGS_KEY, JSON.stringify(state.entries));
  window.dispatchEvent(new CustomEvent("sparkrive-tournament-updated"));
};

export const joinTournament = (tournamentId: string) => {
  const state = getTournamentState();
  state.joinedTournamentId = tournamentId;
  state.joinedAt = new Date().toISOString();
  if (!state.entries[tournamentId]) state.entries[tournamentId] = [...seedDrivers];
  saveTournamentState(state);
  return state;
};

export const getCurrentTournament = () => {
  const state = getTournamentState();
  return tournamentCards.find((item) => item.id === state.joinedTournamentId) || null;
};

export const getTournamentStandings = (tournamentId: string): TournamentDriver[] => {
  const state = getTournamentState();
  const drivers = state.entries[tournamentId] || seedDrivers;
  return [...drivers].sort((a, b) => b.points - a.points || a.fastestLapMs - b.fastestLapMs || b.wins - a.wins);
};

const positionPoints = [0, 25, 18, 15, 12, 10, 8];

export const addGameResultToTournament = (score: GameScore) => {
  const state = getTournamentState();
  const tournamentId = state.joinedTournamentId;
  if (!tournamentId) return null;
  const existing = state.entries[tournamentId] || [...seedDrivers];
  const current = existing.find((driver) => driver.name.toLowerCase() === score.playerName.toLowerCase());
  const finishing = positionPoints[Math.min(6, Math.max(1, score.position))] || 8;
  const fastestBonus = score.bestLapMs < 49000 ? 3 : 0;
  const cleanBonus = score.collisions === 0 ? 2 : 0;
  const boostBonus = score.boosts >= 4 ? 1 : 0;
  const totalPoints = finishing + fastestBonus + cleanBonus + boostBonus;
  const nextDriver: TournamentDriver = current
    ? {
        ...current,
        races: current.races + 1,
        wins: current.wins + (score.position === 1 ? 1 : 0),
        fastestLapMs: Math.min(current.fastestLapMs, score.bestLapMs),
        points: current.points + totalPoints,
        trend: "up",
        lastPosition: score.position,
      }
    : {
        name: score.playerName,
        races: 1,
        wins: score.position === 1 ? 1 : 0,
        fastestLapMs: score.bestLapMs,
        points: totalPoints,
        trend: "up",
        lastPosition: score.position,
      };
  state.entries[tournamentId] = current ? existing.map((driver) => driver === current ? nextDriver : driver) : [...existing, nextDriver];
  saveTournamentState(state);
  return { tournament: tournamentCards.find((item) => item.id === tournamentId) || null, points: totalPoints };
};

export const clearTournamentData = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOURNAMENT_KEY);
  localStorage.removeItem(STANDINGS_KEY);
  window.dispatchEvent(new CustomEvent("sparkrive-tournament-updated"));
};
