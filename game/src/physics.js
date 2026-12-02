// Player car physics: acceleration, steering, drift, nitro, off-road,
// tyre wear and the centrifugal pull of curves.
import { MAX_SPEED, SEG_LEN } from './config.js';
import { findSegment } from './road.js';
import { clamp, wrapZ } from './utils.js';

export const speedRatio = (state) => clamp(state.player.speed / MAX_SPEED, 0, 1.15);
export const speedKmh = (state) => Math.round(speedRatio(state) * state.stats.topKmh);

export function updatePlayer(state, dt, input) {
  const p = state.player;
  const stats = state.stats;
  const seg = findSegment(state.segments, p.z);
  const ratio = speedRatio(state);
  const wet = state.track.weather === 'rain' ? 0.82 : state.track.weather === 'snow' ? 0.72 : 1;
  const grip = stats.grip * wet * (0.55 + 0.45 * p.tyres);

  p.offroad = Math.abs(p.x) > 1.02;
  p.drifting = input.drift && ratio > 0.28 && (input.left || input.right || Math.abs(seg.curve) > 2.5);
  p.nitroOn = input.nitro && p.nitro > 0.02 && ratio > 0.12 && !p.offroad;
  p.braking = input.down && ratio > 0.02;

  // --- longitudinal ---
  const accelRate = MAX_SPEED * (0.16 + stats.accel * 0.22);
  if (input.up) p.speed += accelRate * dt * (1 - ratio * 0.72);
  else p.speed -= MAX_SPEED * 0.055 * dt; // engine braking / coast
  if (input.down) p.speed -= MAX_SPEED * 0.62 * dt;
  if (p.nitroOn) {
    p.speed += MAX_SPEED * 0.34 * stats.nitro * dt;
    p.nitro = Math.max(0, p.nitro - dt * 0.34);
  } else {
    // Nitro refills from clean fast driving and from drifting.
    const refill = (ratio > 0.55 && !p.offroad ? 0.028 : 0) + (p.drifting ? 0.075 : 0);
    p.nitro = Math.min(1, p.nitro + refill * stats.nitro * dt);
  }
  if (p.drifting) p.speed -= MAX_SPEED * 0.045 * dt;
  if (p.offroad) {
    const cap = MAX_SPEED * 0.34;
    if (p.speed > cap) p.speed -= MAX_SPEED * 0.85 * dt;
    state.shake = Math.max(state.shake, ratio * 0.55);
  }
  const topCap = MAX_SPEED * (p.nitroOn ? 1.12 : 1);
  p.speed = clamp(p.speed, 0, topCap);

  // --- lateral ---
  const steerPower = (1.55 + grip * 1.15) * (p.drifting ? 1.65 : 1);
  const steerAuthority = clamp(ratio * 2.4, 0, 1) * (1 - ratio * 0.18);
  let steer = 0;
  if (input.left) steer -= 1;
  if (input.right) steer += 1;
  p.steer = steer;
  p.x += steer * steerPower * steerAuthority * dt;
  // Centrifugal force pushes the car out of curves; grip resists it.
  const centrifugal = 0.31 - grip * 0.13 - (p.drifting ? 0.05 : 0);
  p.x -= seg.curve * centrifugal * ratio * dt;
  p.x = clamp(p.x, -2.7, 2.7);
  p.angle = clamp(steer * (p.drifting ? 0.42 : 0.16) + seg.curve * -0.012, -0.55, 0.55);

  // --- tyres ---
  if (p.drifting) p.tyres = Math.max(0.25, p.tyres - dt * 0.028 * stats.wearRate);
  else if (ratio > 0.7) p.tyres = Math.max(0.25, p.tyres - dt * 0.004 * stats.wearRate);
  if (p.offroad && ratio > 0.3) p.tyres = Math.max(0.25, p.tyres - dt * 0.012 * stats.wearRate);

  // --- advance along the road ---
  const prevZ = p.z;
  p.z = wrapZ(p.z + p.speed * dt, state.trackLength);
  p.distance += p.speed * dt;
  state.skyOffset += seg.curve * ratio * dt * 14;
  state.hillOffset += (seg.y2 - seg.y1) * ratio * dt * 0.002;
  return { prevZ, seg, ratio };
}

// Collision with a rival: overlap in z and lane costs speed and shakes.
export function rivalCollision(state, rival) {
  const p = state.player;
  const dz = rival.z - p.z;
  const wrapped = dz > state.trackLength / 2 ? dz - state.trackLength
    : dz < -state.trackLength / 2 ? dz + state.trackLength : dz;
  if (Math.abs(wrapped) > SEG_LEN * 1.15) return false;
  return Math.abs(rival.x - p.x) < 0.52;
}

export function applyCrash(state, rival) {
  const p = state.player;
  p.speed = Math.min(p.speed, rival.speed * 0.82);
  p.x += (p.x < rival.x ? -1 : 1) * 0.22;
  p.tyres = Math.max(0.25, p.tyres - 0.02);
  state.shake = 1;
  state.crashCooldown = 0.7;
  state.message = 'CONTACT!';
  state.messageT = 1.1;
}
