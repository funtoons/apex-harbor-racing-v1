// Perspective projection and camera placement for the pseudo-3D road.
import { W, H, CAM_H, CAM_DEPTH, ROAD_W, PLAYER_Z } from './config.js';
import { findSegment, roadYAt, segmentPercent } from './road.js';
import { lerp } from './utils.js';

// Project a world point into screen space (classic racer projection).
export function project(p, camX, camY, camZ) {
  const dz = Math.max(1, p.z - camZ);
  p.screen.scale = CAM_DEPTH / dz;
  p.screen.x = Math.round(W / 2 + (p.screen.scale * (p.x - camX) * W) / 2);
  p.screen.y = Math.round(H / 2 - (p.screen.scale * (p.y - camY) * H) / 2);
  p.screen.w = Math.round((p.screen.scale * ROAD_W * W) / 2);
  return p.screen;
}

// Camera state for this frame: follows the player, rises over hills,
// shifts with steering and shakes on rumble / impacts when enabled.
export function cameraFor(state) {
  const player = state.player;
  const playerSeg = findSegment(state.segments, player.z);
  const playerY = roadYAt(state.segments, player.z);
  const shakeAmp = state.profile.settings.shake ? state.shake : 0;
  const t = state.time * 47;
  return {
    x: player.x * ROAD_W,
    y: CAM_H + playerY,
    z: player.z - PLAYER_Z,
    playerSeg,
    playerY,
    playerPercent: segmentPercent(player.z),
    shakeX: Math.sin(t * 1.7) * shakeAmp * 14,
    shakeY: Math.cos(t * 2.3) * shakeAmp * 9,
    horizon: H * 0.5,
  };
}

// Interpolate a car's world Y on the road surface at position z.
export function carWorldY(segments, z) {
  const seg = findSegment(segments, z);
  return lerp(seg.y1, seg.y2, segmentPercent(z));
}
