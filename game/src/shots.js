// Deterministic screenshot modes (?shot=cover|garage|results|rain).
// These freeze the real game state at a chosen moment — same renderer,
// same HUD — so marketing shots always match actual gameplay.
import { MAX_SPEED, SEG_LEN } from './config.js';
import { createRace, computeStandings } from './race.js';
import { findSegment } from './road.js';
import { clamp } from './utils.js';

// A rich mid-championship profile so garage/HUD depth is visible.
export function shotProfile(profile) {
  profile.credits = 8450;
  profile.points = 124;
  profile.wins = 3;
  profile.races = 7;
  profile.stars = [3, 3, 3, 2, 3, 2, 1, 0, 0, 0, 0, 0];
  profile.finished = [true, true, true, true, true, true, true, false, false, false, false, false];
  profile.upgrades = { engine: 3, tyres: 2, nitro: 3 };
  profile.selectedCar = 0;
  return profile;
}

// Find a strong-curve segment in the middle of the lap for the action shot.
function actionSegment(state) {
  const segs = state.segments;
  let best = segs[Math.floor(segs.length * 0.4)];
  let bestScore = -1;
  for (let i = Math.floor(segs.length * 0.25); i < segs.length * 0.75; i++) {
    const seg = segs[i];
    const slope = Math.abs(seg.y2 - seg.y1);
    const score = Math.abs(seg.curve) - slope * 0.004;
    if (Math.abs(seg.curve) > 3.2 && score > bestScore) {
      best = seg;
      bestScore = score;
    }
  }
  return best;
}

function placeField(state, leadersAhead) {
  // Rivals strung out ahead of the player: the first `leadersAhead` are on
  // the player's lap (ahead on position), the rest are lapped traffic.
  const distances = [8, 14, 20, 27, 34, 43, 53];
  const lanes = [-0.45, 0.42, -0.15, 0.62, -0.66, 0.2, -0.35];
  state.rivals.forEach((rival, i) => {
    rival.z = (state.player.z + distances[i] * SEG_LEN) % state.trackLength;
    rival.x = lanes[i];
    rival.lane = lanes[i];
    rival.lap = i < leadersAhead ? state.player.lap : state.player.lap - 1;
    rival.speed = MAX_SPEED * (0.66 - i * 0.012);
    rival.finished = false;
  });
}

function prefillSmoke(state, spray) {
  state.particles = [];
  state.skids = [];
  for (let i = 0; i < 30; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    state.particles.push({
      kind: spray && i % 3 === 0 ? 'spray' : 'smoke',
      x: 640 + side * (122 + (i % 5) * 20) + ((i * 37) % 36) - 18,
      y: 672 - (i % 6) * 10,
      vx: side * 40, vy: -40,
      r: 11 + (i % 5) * 6,
      life: 1.4, age: (i % 7) * 0.11,
    });
  }
  for (let i = 0; i < 9; i++) {
    state.skids.push({ x: 640 - i * 7, y: 660 + i * 7, age: i * 0.09 });
  }
}

function raceShot(profile, eventIndex, opts) {
  const state = createRace(profile, eventIndex, profile.selectedCar);
  state.awardEnabled = false;
  state.frozen = true;
  state.phase = 'racing';
  state.countdown = 0;
  const target = actionSegment(state);
  // Finish gantry + checker right where the action is, so it reads on cover.
  target.gantry = 'FINISH';
  target.finish = true;
  state.segments[(target.index - 1 + state.segments.length) % state.segments.length].finish = true;
  state.segments[(target.index + 1) % state.segments.length].finish = true;
  state.player.z = (target.z1 - 30 * SEG_LEN + state.trackLength) % state.trackLength;
  const seg = findSegment(state.segments, state.player.z);
  const dir = seg.curve >= 0 ? 1 : -1;
  state.player.x = -dir * 0.32;
  state.player.steer = dir;
  state.player.angle = dir * 0.26;
  state.player.lap = 2;
  state.player.speed = MAX_SPEED * clamp(opts.kmh / state.stats.topKmh, 0, 1);
  state.player.nitro = opts.nitro;
  state.player.tyres = opts.tyres;
  state.player.drifting = true;
  state.player.nitroOn = opts.nitroOn;
  state.player.braking = false;
  state.time = opts.time;
  state.lapStart = opts.time - 14.2;
  state.bestLap = opts.bestLap;
  state.lastLap = opts.bestLap + 0.42;
  state.split = -0.42;
  state.skyOffset = 140;
  state.message = '';
  state.messageT = 0;
  placeField(state, opts.leadersAhead);
  prefillSmoke(state, opts.spray);
  state.position = computeStandings(state).find((r) => r.isPlayer).pos;
  return state;
}

export function applyShot(app, shot) {
  shotProfile(app.profile);
  if (shot === 'cover') {
    app.profile.selectedEvent = 0;
    app.state = raceShot(app.profile, 0, {
      kmh: 187, leadersAhead: 2, nitro: 0.72, tyres: 0.78,
      nitroOn: true, spray: false, time: 38.64, bestLap: 24.18,
    });
    app.screen = 'race';
  } else if (shot === 'rain') {
    app.profile.selectedEvent = 4;
    app.state = raceShot(app.profile, 4, {
      kmh: 164, leadersAhead: 3, nitro: 0.46, tyres: 0.66,
      nitroOn: false, spray: true, time: 41.27, bestLap: 26.03,
    });
    app.screen = 'race';
  } else if (shot === 'garage') {
    app.profile.selectedEvent = 4;
    app.screen = 'garage';
  } else if (shot === 'results') {
    app.profile.selectedEvent = 0;
    const state = createRace(app.profile, 0, app.profile.selectedCar);
    state.awardEnabled = false;
    state.frozen = true;
    state.phase = 'finished';
    state.time = 73.48;
    state.lapTimes = [24.86, 24.18, 24.44];
    state.sectorTimes = [8.12, 8.64, 7.68];
    state.bestLap = 24.18;
    state.results = {
      rows: [
        { pos: 1, name: 'VEX', color: '#ff5ce1', accent: '#1c1030', isPlayer: false, gap: 0, lapsDown: 0, points: 25 },
        { pos: 2, name: 'YOU', color: state.car.color, accent: state.car.accent, isPlayer: true, gap: 1.24, lapsDown: 0, points: 18 },
        { pos: 3, name: 'MIRA', color: '#37e0ff', accent: '#0b2a3a', isPlayer: false, gap: 2.87, lapsDown: 0, points: 15 },
        { pos: 4, name: 'KOBALT', color: '#2456e8', accent: '#ffd23e', isPlayer: false, gap: 4.41, lapsDown: 0, points: 12 },
        { pos: 5, name: 'SABLE', color: '#2b2f3a', accent: '#ff4757', isPlayer: false, gap: 6.02, lapsDown: 0, points: 10 },
        { pos: 6, name: 'ORIN', color: '#3dff8e', accent: '#0e2e1a', isPlayer: false, gap: 7.65, lapsDown: 0, points: 8 },
        { pos: 7, name: 'PIKE', color: '#ff8c42', accent: '#3a1c08', isPlayer: false, gap: 9.3, lapsDown: 0, points: 6 },
        { pos: 8, name: 'JUNO', color: '#f2e33c', accent: '#33300a', isPlayer: false, gap: 11.08, lapsDown: 0, points: 4 },
      ],
      playerPos: 2,
      lapTimes: state.lapTimes,
      sectorTimes: state.sectorTimes,
      bestLap: state.bestLap,
      totalTime: state.time,
      stars: 2,
      creditsEarned: 650,
      points: 18,
      analysis: 'Lost 0.42s in Sector 2 — brake earlier for the Hairpin.',
      eventIndex: 0,
      eventName: state.track.name,
    };
    app.state = state;
    app.screen = 'results';
  }
  return app;
}
