// Rival AI: individual pace and racing line, curve braking, lane changes
// to avoid the player, and light rubber-banding to keep the field close.
import { MAX_SPEED, SEG_LEN } from './config.js';
import { RIVALS } from './cars.js';
import { curveAhead, findSegment } from './road.js';
import { clamp, lerp, wrapZ } from './utils.js';

export function createRivals(track) {
  return RIVALS.map((def, i) => ({
    ...def,
    index: i,
    // Staggered grid ahead of the player, fastest rival at the front.
    z: (7 - i) * SEG_LEN * 6 + (i % 2) * SEG_LEN * 2,
    x: [-0.55, 0.5, -0.2, 0.65, -0.65, 0.15, -0.4][i],
    lane: [-0.55, 0.5, -0.2, 0.65, -0.65, 0.15, -0.4][i],
    speed: 0,
    lap: 1,
    progress: 0,
    finished: false,
    finishTime: null,
    phase: i * 1.37,
    aggression: 0.7 + (i % 3) * 0.18,
    basePace: def.skill * (0.928 + track.diff * 0.005),
  }));
}

export function rivalProgress(rival, trackLength) {
  return (rival.lap - 1) * trackLength + rival.z;
}

export function updateRivals(state, dt) {
  const playerProgress = (state.player.lap - 1) * state.trackLength + state.player.z;
  for (const r of state.rivals) {
    if (r.finished) {
      r.speed = Math.max(MAX_SPEED * 0.4, r.speed - MAX_SPEED * 0.1 * dt);
    }
    const seg = findSegment(state.segments, r.z);
    const ahead = curveAhead(state.segments, r.z, 34);
    // Brake for strong curves, harder on wet / icy events.
    const weatherBrake = state.track.weather === 'rain' ? 0.9 : state.track.weather === 'snow' ? 0.85 : 1;
    const curveCap = MAX_SPEED * clamp(1.02 - Math.abs(ahead) * 0.062, 0.52, 1) * weatherBrake;
    // Rubber-banding: far behind speeds up a touch, far ahead eases off.
    const gap = rivalProgress(r, state.trackLength) - playerProgress;
    const band = clamp(-gap / (state.trackLength * 0.4), -0.04, 0.06);
    const target = Math.min(MAX_SPEED * (r.basePace + band), Math.max(curveCap, MAX_SPEED * 0.5));
    const accel = target > r.speed ? MAX_SPEED * 0.21 : MAX_SPEED * 0.55;
    r.speed += clamp(target - r.speed, -accel * dt, accel * dt);

    // Racing line: drift toward the inside of the coming curve, wander a
    // little, and step aside when the player is right behind.
    const inside = clamp(-ahead * 0.09, -0.62, 0.62);
    let desired = inside + Math.sin(state.time * 0.35 + r.phase) * 0.22;
    const dzToPlayer = r.z - state.player.z;
    const wrapped = dzToPlayer > state.trackLength / 2 ? dzToPlayer - state.trackLength
      : dzToPlayer < -state.trackLength / 2 ? dzToPlayer + state.trackLength : dzToPlayer;
    if (wrapped > 0 && wrapped < SEG_LEN * 6 && Math.abs(r.x - state.player.x) < 0.6) {
      desired = clamp(r.x + (r.x < state.player.x ? -0.75 : 0.75) * r.aggression, -0.85, 0.85);
    }
    r.lane = lerp(r.lane, desired, Math.min(1, dt * 0.9));
    r.x = lerp(r.x, r.lane, Math.min(1, dt * 1.6));
    r.x -= seg.curve * 0.012 * (r.speed / MAX_SPEED) * dt * 8;
    r.x = clamp(r.x, -0.92, 0.92);

    const prevZ = r.z;
    r.z = wrapZ(r.z + r.speed * dt, state.trackLength);
    if (r.z < prevZ - state.trackLength / 2) {
      r.lap += 1;
      if (r.lap > state.track.laps && !r.finished) {
        r.finished = true;
        r.finishTime = state.time;
      }
    }
    r.progress = rivalProgress(r, state.trackLength);
  }
}
