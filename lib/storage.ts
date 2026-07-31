import { Booking, EventRegistration, RaceResult, TrackState } from "./types";
import { timeSlots } from "./data";

const BOOKINGS_KEY = "sparkrive-bookings";
const EVENTS_KEY = "sparkrive-event-registrations";
const TRACK_KEY = "sparkrive-track-state";
const RESULTS_KEY = "sparkrive-race-results";

export const getBookings = (): Booking[] => {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]"); } catch { return []; }
};

export const saveBooking = (booking: Booking) => {
  const bookings = getBookings();
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify([booking, ...bookings]));
};

export const updateBooking = (id: string, patch: Partial<Booking>) => {
  const updated = getBookings().map((booking) => booking.id === id ? { ...booking, ...patch } : booking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(updated));
  return updated;
};

export const getSlotAvailability = (date: string, time: string) => {
  const slot = timeSlots.find((item) => item.time === time);
  if (!slot) return { remaining: 0, capacity: 0, label: time, note: "Unavailable", isPrivate: false, isFull: true };
  const used = getBookings().filter((booking) => booking.date === date && booking.time === time && booking.status !== "Cancelled").reduce((sum, booking) => sum + booking.racers, 0);
  const remaining = Math.max(0, slot.baseRemaining - used);
  return { remaining, capacity: slot.capacity, label: slot.label, note: slot.note, isPrivate: Boolean("private" in slot && slot.private), isFull: remaining === 0 || Boolean("private" in slot && slot.private) };
};

export const getEventRegistrations = (): EventRegistration[] => {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(EVENTS_KEY) || "[]"); } catch { return []; }
};

export const saveEventRegistration = (registration: EventRegistration) => {
  const registrations = getEventRegistrations();
  localStorage.setItem(EVENTS_KEY, JSON.stringify([registration, ...registrations]));
};

const defaultTrackState: TrackState = {
  mode: "Open",
  message: "Track open. Check-in for the next grid is now live.",
  nextRaceLabel: "Night Rush — Heat 03",
  nextRaceAt: new Date(Date.now() + 1000 * 60 * 12).toISOString(),
  updatedAt: new Date().toISOString(),
};

export const getTrackState = (): TrackState => {
  if (typeof window === "undefined") return defaultTrackState;
  try { return { ...defaultTrackState, ...JSON.parse(localStorage.getItem(TRACK_KEY) || "{}") }; } catch { return defaultTrackState; }
};

export const saveTrackState = (state: TrackState) => localStorage.setItem(TRACK_KEY, JSON.stringify({ ...state, updatedAt: new Date().toISOString() }));

export const getRaceResults = (): RaceResult[] => {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(RESULTS_KEY) || "[]"); } catch { return []; }
};

export const saveRaceResult = (result: RaceResult) => {
  const results = getRaceResults();
  localStorage.setItem(RESULTS_KEY, JSON.stringify([result, ...results]));
};
