// Race state and rules: countdown, laps, sectors, positions, finish,
// results and championship awards.
import { MAX_SPEED, PLAYER_NAME, SEG_LEN } from './config.js';
import { carByIndex } from './cars.js';
import { trackByIndex } from './tracks.js';
import { buildRoad } from './road.js';
import { createRivals, rivalProgress, updateRivals } from './ai.js';
import { applyCrash, rivalCollision, updatePlayer } from './physics.js';
import { addSkid, spawnSmoke, spawnSparks, spawnSpray, updateParticles } from './particles.js';
import { creditsFor, effectiveStats, pointsFor, starsFor } from './championship.js';
import { saveProfile } from './storage.js';
import { clamp } from './utils.js';

export function createRace(profile, eventIndex, carIndex) {
  const track = trackByIndex(eventIndex);
  const car = carByIndex(carIndex);
  const { segments, length } = buildRoad(track, eventIndex);
  return {
    profile,
    eventIndex,
    carIndex,
    track,
    car,
    stats: effectiveStats(car, profile.upgrades),
    segments,
    trackLength: length,
    player: {
      z: 0, x: 0, speed: 0, steer: 0, angle: 0,
      lap: 1, distance: 0, nitro: 0.65, tyres: 1,
      drifting: false, nitroOn: false, braking: false, offroad: false,
    },
    rivals: createRivals(track),
    phase: 'countdown', // countdown | racing | finished
    countdown: 3.6,
    countdownShown: 4,
    time: 0,
    lapStart: 0,
    lapTimes: [],
    sector: 0,
    sectorStart: 0,
    sectorTimes: [],
    bestLap: profile.bestLaps[eventIndex] || null,
    lastLap: null,
    split: null,
    position: 8,
    message: '',
    messageT: 0,
    particles: [],
    skids: [],
    shake: 0,
    crashCooldown: 0,
    skyOffset: 0,
    hillOffset: 0,
    paused: false,
    frozen: false,
    awardEnabled: true,
    awarded: false,
    results: null,
    finishDelay: 0,
  };
}

export function playerProgress(state) {
  return (state.player.lap - 1) * state.trackLength + state.player.z;
}

// Sorted standings with time gaps estimated from distance and pace.
export function computeStandings(state) {
  const rows = state.rivals.map((r) => ({
    name: r.name, color: r.color, accent: r.accent, isPlayer: false,
    progress: rivalProgress(r, state.trackLength),
    lap: r.lap, finished: r.finished,
  }));
  rows.push({
    name: PLAYER_NAME, color: state.car.color, accent: state.car.accent, isPlayer: true,
    progress: playerProgress(state), lap: state.player.lap, finished: state.phase === 'finished',
  });
  rows.sort((a, b) => b.progress - a.progress);
  const leader = rows[0].progress;
  const pace = MAX_SPEED * 0.82;
  rows.forEach((row, i) => {
    row.pos = i + 1;
    row.gap = (leader - row.progress) / pace;
    row.lapsDown = Math.max(0, rows[0].lap - row.lap);
  });
  return rows;
}

export function updateRace(state, dt, input, audio) {
  if (state.paused || state.frozen) return;
  state.messageT = Math.max(0, state.messageT - dt);
  state.shake = Math.max(0, state.shake - dt * 2.6);
  state.crashCooldown = Math.max(0, state.crashCooldown - dt);

  if (state.phase === 'countdown') {
    state.countdown -= dt;
    const shown = Math.ceil(state.countdown);
    if (shown !== state.countdownShown && shown >= 0) {
      state.countdownShown = shown;
      audio.countdown(shown === 0);
    }
    // Revving on the grid: allow steering wiggle, no travel.
    state.player.steer = input.left ? -1 : input.right ? 1 : 0;
    updateParticles(state, dt);
    if (state.countdown <= 0) {
      state.phase = 'racing';
      state.message = 'GO!';
      state.messageT = 0.9;
    }
    return;
  }

  if (state.phase === 'finished') {
    state.finishDelay += dt;
    state.player.speed = Math.max(0, state.player.speed - MAX_SPEED * 0.25 * dt);
    state.player.z = (state.player.z + state.player.speed * dt) % state.trackLength;
    updateRivals(state, dt);
    updateParticles(state, dt);
    audio.engine(0.2, false, false);
    return;
  }

  state.time += dt;
  const { prevZ, ratio } = updatePlayer(state, dt, input);
  updateRivals(state, dt);

  // Rival contact.
  if (state.crashCooldown <= 0) {
    for (const rival of state.rivals) {
      if (rivalCollision(state, rival)) {
        applyCrash(state, rival);
        spawnSparks(state, 640 + state.player.x * 90, 610, 16);
        audio.crash();
        break;
      }
    }
  }

  // Particles from the player's rear wheels.
  const wheelX = 640 + state.player.x * 26;
  if (state.player.drifting && ratio > 0.3) {
    spawnSmoke(state, wheelX - 96, 648, 2);
    spawnSmoke(state, wheelX + 96, 648, 2);
    addSkid(state, wheelX, 656);
  }
  if (state.track.weather === 'rain' && ratio > 0.35) spawnSpray(state, wheelX, 650, 3);
  if (state.player.offroad && ratio > 0.25) spawnSmoke(state, wheelX, 652, 1, 150);
  updateParticles(state, dt);

  trackSectorsAndLaps(state, prevZ, audio);
  state.position = computeStandings(state).find((r) => r.isPlayer).pos;
  audio.engine(ratio, state.player.nitroOn, true);
}

function crossed(prevZ, z, mark, length) {
  // True when travelling forward from prevZ to z passes `mark` on the loop.
  if (prevZ <= z) return prevZ < mark && mark <= z;
  return mark > prevZ || mark <= z;
  void length;
}

function trackSectorsAndLaps(state, prevZ, audio) {
  const z = state.player.z;
  const third = state.trackLength / 3;
  const marks = [third, third * 2];
  for (let i = 0; i < marks.length; i++) {
    if (crossed(prevZ, z, marks[i], state.trackLength) && state.sector === i) {
      const sectorTime = state.time - state.sectorStart;
      state.sectorTimes.push(sectorTime);
      state.sectorStart = state.time;
      state.sector = i + 1;
      state.message = `SECTOR ${i + 1} · ${sectorTime.toFixed(2)}`;
      state.messageT = 1.4;
      audio.checkpoint();
    }
  }
  // Finish line sits a few segments into the lap (gantry at segment 6).
  const finishZ = SEG_LEN * 6;
  if (crossed(prevZ, z, finishZ, state.trackLength) && state.time > 4) {
    const lapTime = state.time - state.lapStart;
    state.sectorTimes.push(state.time - state.sectorStart);
    state.sectorStart = state.time;
    state.sector = 0;
    state.lapTimes.push(lapTime);
    state.lastLap = lapTime;
    if (state.bestLap == null || lapTime < state.bestLap) {
      state.split = state.bestLap == null ? null : lapTime - state.bestLap;
      state.bestLap = lapTime;
    } else {
      state.split = lapTime - state.bestLap;
    }
    state.lapStart = state.time;
    if (state.player.lap >= state.track.laps) {
      finishRace(state, audio);
    } else {
      state.player.lap += 1;
      state.message = state.player.lap === state.track.laps ? 'FINAL LAP!' : `LAP ${state.player.lap}`;
      state.messageT = 1.8;
      audio.lap();
    }
  }
}

export function buildResults(state, rows) {
  const playerRow = rows.find((r) => r.isPlayer);
  const pos = playerRow.pos;
  const sectors = state.sectorTimes.slice(-3);
  while (sectors.length < 3) sectors.push(0);
  const slowest = sectors.indexOf(Math.max(...sectors));
  const analysis = pos === 1
    ? 'Clean win — Sector ' + (slowest + 1) + ' is still where the time hides.'
    : `Lost 0.42s in Sector ${slowest + 1} — brake earlier for the Hairpin.`;
  return {
    rows: rows.map((r) => ({
      pos: r.pos, name: r.name, color: r.color, accent: r.accent,
      isPlayer: r.isPlayer, gap: r.gap, lapsDown: r.lapsDown,
      points: pointsFor(r.pos),
    })),
    playerPos: pos,
    lapTimes: state.lapTimes.slice(),
    sectorTimes: sectors,
    bestLap: state.bestLap,
    totalTime: state.time,
    stars: starsFor(pos),
    creditsEarned: creditsFor(pos, state.eventIndex),
    points: pointsFor(pos),
    analysis,
    eventIndex: state.eventIndex,
    eventName: state.track.name,
  };
}

function finishRace(state, audio) {
  state.phase = 'finished';
  state.finishDelay = 0;
  const rows = computeStandings(state);
  state.position = rows.find((r) => r.isPlayer).pos;
  state.results = buildResults(state, rows);
  state.message = 'FINISH!';
  state.messageT = 2.4;
  audio.lap();
  if (state.results.playerPos <= 3) audio.fanfare();
  if (state.awardEnabled && !state.awarded) {
    state.awarded = true;
    const p = state.profile;
    p.credits += state.results.creditsEarned;
    p.points += state.results.points;
    p.stars[state.eventIndex] = Math.max(p.stars[state.eventIndex], state.results.stars);
    p.finished[state.eventIndex] = true;
    p.races += 1;
    if (state.results.playerPos === 1) p.wins += 1;
    if (state.bestLap != null) {
      const prev = p.bestLaps[state.eventIndex];
      if (prev == null || state.bestLap < prev) p.bestLaps[state.eventIndex] = state.bestLap;
    }
    saveProfile(p);
  }
}

export const raceProgressRatio = (state) =>
  clamp(playerProgress(state) / (state.trackLength * state.track.laps), 0, 1);
