// Segmented pseudo-3D road construction: curves, hills, scenery placement,
// checkpoint and finish gantries. Pure data — rendering lives elsewhere.
import { SEG_LEN, RUMBLE } from './config.js';
import { clamp, lerp, mulberry, wrapZ } from './utils.js';

const THEME_SPRITES = {
  harbor: ['lamp', 'container', 'crane', 'billboard', 'lamp', 'container', 'sign'],
  neon: ['neonSign', 'container', 'lamp', 'building', 'neonSign', 'billboard'],
  cliff: ['rock', 'sign', 'tree', 'lamp', 'rock', 'billboard'],
  desert: ['cactus', 'rock', 'sign', 'cactus', 'billboard', 'rock'],
  city: ['building', 'lamp', 'neonSign', 'building', 'billboard', 'lamp'],
  volcano: ['rock', 'deadTree', 'sign', 'rock', 'billboard', 'deadTree'],
  forest: ['pine', 'tree', 'pine', 'sign', 'tree', 'pine'],
  ice: ['lamp', 'container', 'pine', 'sign', 'crane', 'lamp'],
};

function lastY(segments) {
  return segments.length === 0 ? 0 : segments[segments.length - 1].y2;
}

function addSegment(segments, curve, y) {
  const n = segments.length;
  segments.push({
    index: n,
    curve,
    y1: lastY(segments),
    y2: y,
    z1: n * SEG_LEN,
    z2: (n + 1) * SEG_LEN,
    alt: Math.floor(n / RUMBLE) % 2 === 0,
    sprites: [],
    gantry: null,
    finish: false,
    p1: { x: 0, y: 0, z: n * SEG_LEN, screen: { x: 0, y: 0, w: 0, scale: 0 } },
    p2: { x: 0, y: 0, z: (n + 1) * SEG_LEN, screen: { x: 0, y: 0, w: 0, scale: 0 } },
  });
}

function easeIn(a, b, t) { return a + (b - a) * t * t; }
function easeInOut(a, b, t) { return a + (b - a) * (-Math.cos(t * Math.PI) / 2 + 0.5); }

function addRoad(segments, enter, hold, leave, curve, hill) {
  const startY = lastY(segments);
  const endY = startY + hill * SEG_LEN;
  const total = enter + hold + leave;
  for (let n = 0; n < enter; n++) {
    addSegment(segments, easeIn(0, curve, n / enter), easeInOut(startY, endY, n / total));
  }
  for (let n = 0; n < hold; n++) {
    addSegment(segments, curve, easeInOut(startY, endY, (enter + n) / total));
  }
  for (let n = 0; n < leave; n++) {
    addSegment(segments, easeInOut(curve, 0, n / leave), easeInOut(startY, endY, (enter + hold + n) / total));
  }
}

function addStraight(segments, len) { addRoad(segments, len, len, len, 0, 0); }

export function buildRoad(track, trackIndex) {
  const segments = [];
  addStraight(segments, 14); // start / finish straight
  for (const [enter, hold, leave, curve, hill] of track.pattern) {
    addRoad(segments, enter, hold, leave, curve, hill);
  }
  // Return leg mirrors the pattern so the lap feels like a closed circuit.
  for (let i = track.pattern.length - 1; i >= 0; i--) {
    const [enter, hold, leave, curve, hill] = track.pattern[i];
    addRoad(segments, Math.round(enter * 0.8), Math.round(hold * 0.8), Math.round(leave * 0.8), -curve * 0.85, -hill);
  }
  addStraight(segments, 10);
  // Flatten the seam so the loop joins smoothly at the finish line.
  const seamY = lastY(segments);
  const tail = Math.min(30, segments.length);
  for (let i = 0; i < tail; i++) {
    const seg = segments[segments.length - tail + i];
    const t = (i + 1) / tail;
    seg.y2 = lerp(seg.y2, 0, t * t);
    if (i > 0) seg.y1 = segments[segments.length - tail + i - 1].y2;
  }
  if (segments.length) segments[0].y1 = 0;
  void seamY;

  placeScenery(segments, track, trackIndex);
  markGantries(segments);
  return { segments, length: segments.length * SEG_LEN };
}

function placeScenery(segments, track, trackIndex) {
  const rng = mulberry(1234 + trackIndex * 7919);
  const types = THEME_SPRITES[track.theme] || THEME_SPRITES.harbor;
  for (let i = 4; i < segments.length; i++) {
    const seg = segments[i];
    // Roadside lamps / posts at a steady rhythm on both sides.
    if (i % 6 === 0) {
      seg.sprites.push({ type: 'lamp', offset: -1.55, scale: 1, seed: rng() });
      seg.sprites.push({ type: 'lamp', offset: 1.55, scale: 1, seed: rng() });
    }
    if (rng() < 0.3) {
      const side = rng() < 0.5 ? -1 : 1;
      seg.sprites.push({
        type: types[Math.floor(rng() * types.length)],
        offset: side * (2.5 + rng() * 3.0),
        scale: 0.8 + rng() * 0.8,
        seed: rng(),
      });
    }
    if (rng() < 0.14) {
      const side = rng() < 0.5 ? -1 : 1;
      seg.sprites.push({
        type: types[Math.floor(rng() * types.length)],
        offset: side * (5.6 + rng() * 3.4),
        scale: 1.2 + rng() * 1.0,
        seed: rng(),
      });
    }
  }
}

function markGantries(segments) {
  const n = segments.length;
  const finish = segments[6 % n];
  finish.gantry = 'FINISH';
  finish.finish = true;
  segments[Math.floor(n / 3)].gantry = 'CHECKPOINT';
  segments[Math.floor((2 * n) / 3)].gantry = 'CHECKPOINT';
  // Checker strip on the two segments under the finish gantry.
  segments[5 % n].finish = true;
  segments[7 % n].finish = true;
}

export function findSegment(segments, z) {
  const length = segments.length * SEG_LEN;
  const idx = Math.floor(wrapZ(z, length) / SEG_LEN) % segments.length;
  return segments[idx];
}

export function segmentPercent(z) {
  return (wrapZ(z, SEG_LEN)) / SEG_LEN;
}

export function roadYAt(segments, z) {
  const seg = findSegment(segments, z);
  return lerp(seg.y1, seg.y2, segmentPercent(z));
}

// Strongest curve in the next `ahead` segments (for HUD warnings / AI braking).
export function curveAhead(segments, z, ahead = 42) {
  const base = findSegment(segments, z).index;
  let worst = 0;
  for (let i = 4; i < ahead; i++) {
    const c = segments[(base + i) % segments.length].curve;
    if (Math.abs(c) > Math.abs(worst)) worst = c;
  }
  return worst;
}

export const clampOffset = (x) => clamp(x, -2.6, 2.6);
