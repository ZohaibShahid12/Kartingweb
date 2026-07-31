export type ExperienceCategory = "Adults" | "Kids" | "Groups" | "Corporate" | "Parties" | "Membership";

export type Experience = {
  id: string;
  name: string;
  category: ExperienceCategory;
  price: number;
  duration: string;
  minAge: string;
  racers: string;
  description: string;
  features: string[];
  image: string;
  popular?: boolean;
};

export type RacingEvent = {
  id: string;
  title: string;
  category: "This Week" | "This Month" | "Racing League" | "Family Events" | "Corporate Events" | "Night Racing";
  date: string;
  displayDate: string;
  time: string;
  raceType: string;
  fee: number;
  slots: number;
  capacity: number;
  image: string;
  description: string;
  prize: string;
};

export type BookingStatus = "Confirmed" | "Pending" | "Cancelled";
export type CheckInStatus = "Not checked in" | "Waiver pending" | "Ready to race" | "On track" | "Complete";
export type WaiverStatus = "Pending" | "Complete";

export type Booking = {
  id: string;
  name: string;
  email: string;
  phone: string;
  packageId: string;
  packageName: string;
  date: string;
  time: string;
  racers: number;
  addOns: string[];
  promoCode?: string;
  paymentMethod?: "Online card" | "Pay at venue";
  subtotal: number;
  addOnTotal: number;
  tax: number;
  total: number;
  status: BookingStatus;
  checkInStatus?: CheckInStatus;
  waiverStatus?: WaiverStatus;
  createdAt: string;
};

export type EventRegistration = {
  id: string;
  eventId: string;
  eventName: string;
  name: string;
  email: string;
  racers: number;
  total: number;
  createdAt: string;
};

export type TrackState = {
  mode: "Open" | "Private Event" | "Weather Delay" | "Maintenance";
  message: string;
  nextRaceLabel: string;
  nextRaceAt: string;
  updatedAt: string;
};

export type LeaderboardEntry = {
  position: number;
  driver: string;
  kart: string;
  lap: string;
  gap: string;
  laps: number;
  trend?: "up" | "down" | "same";
};

export type RaceResult = {
  bookingId: string;
  driver: string;
  position: number;
  fastestLap: string;
  totalLaps: number;
  averageSpeed: string;
  points: number;
  completedAt: string;
};

export type GameDuration = 60 | 90 | 100;
export type GameBadge = "Track Rookie" | "Smooth Driver" | "Fast Lane" | "Overtake Specialist" | "Precision Racer" | "Sparkrive Champion";

export type GameScore = {
  id: string;
  playerName: string;
  score: number;
  position: number;
  bestLapMs: number;
  duration: GameDuration;
  coins: number;
  boosts: number;
  collisions: number;
  laps: number;
  averageSpeed: number;
  overtakes: number;
  championshipPoints: number;
  rivalName: string;
  badge: GameBadge;
  createdAt: string;
};

export type TournamentCard = {
  id: string;
  title: string;
  rounds: number;
  raceType: string;
  entry: string;
  registered: number;
  prize: string;
  countdown: string;
  description: string;
};

export type TournamentDriver = {
  name: string;
  races: number;
  wins: number;
  fastestLapMs: number;
  points: number;
  trend: "up" | "down" | "same";
  lastPosition?: number;
};

export type TournamentState = {
  joinedTournamentId: string | null;
  joinedAt?: string;
  entries: Record<string, TournamentDriver[]>;
};
