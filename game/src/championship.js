// Championship scoring: points, stars, credits, upgrades and unlocks.
import { TRACKS } from './tracks.js';

export const POINTS_TABLE = [25, 18, 15, 12, 10, 8, 6, 4];
export const pointsFor = (pos) => POINTS_TABLE[pos - 1] || 0;

// Podium earns stars: 3 for a win, 2 for second, 1 for third.
export const starsFor = (pos) => (pos === 1 ? 3 : pos === 2 ? 2 : pos === 3 ? 1 : 0);

export function creditsFor(pos, eventIndex) {
  const base = [900, 650, 480, 340, 260, 200, 160, 120][pos - 1] || 100;
  return base + eventIndex * 60;
}

export const UPGRADES = [
  { key: 'engine', name: 'ENGINE', desc: '+top speed & launch', costs: [300, 550, 900, 1400, 2100] },
  { key: 'tyres', name: 'TYRES', desc: '+grip, less wear', costs: [260, 480, 820, 1250, 1900] },
  { key: 'nitro', name: 'NITRO', desc: '+tank & refill', costs: [280, 520, 860, 1320, 2000] },
];

export const upgradeCost = (profile, key) => {
  const def = UPGRADES.find((u) => u.key === key);
  const level = profile.upgrades[key] || 0;
  return level >= 5 ? null : def.costs[level];
};

export function buyUpgrade(profile, key) {
  const cost = upgradeCost(profile, key);
  if (cost == null || profile.credits < cost) return false;
  profile.credits -= cost;
  profile.upgrades[key] += 1;
  return true;
}

// Effective car stats after garage upgrades (each level is a small step).
export function effectiveStats(car, upgrades) {
  return {
    topKmh: car.topKmh + upgrades.engine * 4,
    accel: Math.min(1, car.accel + upgrades.engine * 0.035),
    grip: Math.min(1, car.grip + upgrades.tyres * 0.04),
    nitro: Math.min(1.2, car.nitro + upgrades.nitro * 0.07),
    wearRate: Math.max(0.45, 1 - upgrades.tyres * 0.11),
  };
}

export const totalStars = (profile) => profile.stars.reduce((a, b) => a + b, 0);
export const maxStars = () => TRACKS.length * 3;

// Events unlock in order; finishing one (any position) opens the next.
export const eventUnlocked = (profile, i) => i === 0 || profile.finished[i - 1] || profile.stars[i] > 0;

export function savedBuildLabel(profile, carName) {
  const u = profile.upgrades;
  return `${carName} · ENG Lv${u.engine} · TYR Lv${u.tyres} · NIT Lv${u.nitro}`;
}
