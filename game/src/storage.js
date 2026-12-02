// Persistent profile in localStorage: credits, stars, upgrades, settings.
import { TRACKS } from './tracks.js';

const KEY = 'apex-harbor-profile-v1';

export function defaultProfile() {
  return {
    credits: 2400,
    points: 0,
    stars: TRACKS.map(() => 0),
    finished: TRACKS.map(() => false),
    bestLaps: {},
    selectedCar: 0,
    selectedEvent: 0,
    upgrades: { engine: 1, tyres: 1, nitro: 1 },
    settings: { sound: true, quality: 'high', shake: true },
    races: 0,
    wins: 0,
  };
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultProfile();
    const saved = JSON.parse(raw);
    const base = defaultProfile();
    const merged = { ...base, ...saved };
    merged.upgrades = { ...base.upgrades, ...(saved.upgrades || {}) };
    merged.settings = { ...base.settings, ...(saved.settings || {}) };
    if (!Array.isArray(merged.stars) || merged.stars.length !== TRACKS.length) merged.stars = base.stars;
    if (!Array.isArray(merged.finished) || merged.finished.length !== TRACKS.length) merged.finished = base.finished;
    return merged;
  } catch {
    return defaultProfile();
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Private mode or quota: the game still runs without persistence.
  }
}
