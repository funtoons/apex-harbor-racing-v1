// Pseudo-3D scene rendering: projected road polygons, rumble strips, lane
// markings, finish checker, gantries, roadside sprites and rival cars,
// drawn far-to-near with hill clipping.
import { W, H, ROAD_W, SEG_LEN, DRAW_DIST, DRAW_DIST_LOW, FONT } from './config.js';
import { cameraFor, project } from './camera.js';
import { findSegment, segmentPercent } from './road.js';
import { drawBackground } from './scenery.js';
import { drawSprite } from './sprites.js';
import { drawCar, drawPlayerCar } from './render-cars.js';
import { clamp, lerp, mix } from './utils.js';

const SPRITE_WIDTH = {
  lamp: 0.3, crane: 0.62, container: 0.46, building: 0.58, neonSign: 0.42,
  billboard: 0.52, sign: 0.34, pine: 0.5, tree: 0.56, deadTree: 0.44,
  rock: 0.58, cactus: 0.42,
};

function polygon(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
}

export function renderScene(ctx, state) {
  drawBackground(ctx, state);
  const cam = cameraFor(state);
  const segments = state.segments;
  const drawDist = state.profile.settings.quality === 'low' ? DRAW_DIST_LOW : DRAW_DIST;
  const base = findSegment(segments, cam.z);
  const basePercent = segmentPercent(cam.z);
  let maxy = H;
  let x = 0;
  let dx = -(base.curve * basePercent);
  const drawn = [];

  for (let n = 0; n < drawDist; n++) {
    const seg = segments[(base.index + n) % segments.length];
    const looped = seg.index < base.index;
    const camZ = cam.z - (looped ? state.trackLength : 0);
    seg.p1.y = seg.y1;
    seg.p2.y = seg.y2;
    project(seg.p1, cam.x - x, cam.y, camZ);
    const x1 = x;
    x += dx;
    dx += seg.curve;
    project(seg.p2, cam.x - x, cam.y, camZ);
    seg.view = null;
    if (seg.p1.z - camZ <= 0) continue;
    if (seg.p2.screen.y >= seg.p1.screen.y) continue;
    if (seg.p2.screen.y >= maxy) continue;
    const clip = maxy;
    drawSegment(ctx, state, seg, n / drawDist);
    seg.view = {
      x1: seg.p1.screen.x + cam.shakeX, y1: seg.p1.screen.y + cam.shakeY, w1: seg.p1.screen.w,
      x2: seg.p2.screen.x + cam.shakeX, y2: seg.p2.screen.y + cam.shakeY, w2: seg.p2.screen.w,
      clip: clip + cam.shakeY,
      xOff1: x1,
    };
    drawn.push(seg);
    maxy = seg.p1.screen.y;
  }

  // Sprites, gantries and rival cars, far to near.
  const rivalViews = rivalScreenViews(state, base, drawDist);
  for (let i = drawn.length - 1; i >= 0; i--) {
    const seg = drawn[i];
    const v = seg.view;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, Math.max(0, v.clip));
    ctx.clip();
    for (const sprite of seg.sprites) {
      // Skip scenery on the nearest segments: at that scale a container or
      // building would fill half the screen as a flat block.
      if (v.w1 > 460) continue;
      const destX = v.x1 + sprite.offset * v.w1;
      if (destX < -320 || destX > W + 320) continue;
      const destW = Math.min(205, v.w1 * (SPRITE_WIDTH[sprite.type] || 0.6) * sprite.scale);
      if (destW < 2) continue;
      drawSprite(ctx, sprite, destX, v.y1, destW, state.track);
    }
    if (seg.gantry) drawGantry(ctx, seg, v, state);
    for (const rv of rivalViews) {
      if (rv.segIndex === seg.index) {
        drawCar(ctx, rv.x + cam.shakeX, rv.y + cam.shakeY, rv.w, rv.rival.color, rv.rival.accent, {
          name: rv.rival.name,
          braking: rv.rival.speed < state.player.speed * 0.7 && rv.w > 90,
          angle: clamp(-seg.curve * 0.014, -0.12, 0.12),
          plate: rv.rival.name,
          frozen: state.frozen,
        });
      }
    }
    ctx.restore();
  }

  drawPlayerCar(ctx, state, cam);
  return cam;
}

function drawSegment(ctx, state, seg, fogRatio) {
  const track = state.track;
  const x1 = seg.p1.screen.x;
  const y1 = seg.p1.screen.y;
  const w1 = seg.p1.screen.w;
  const x2 = seg.p2.screen.x;
  const y2 = seg.p2.screen.y;
  const w2 = seg.p2.screen.w;
  const alt = seg.alt;

  // Ground band
  ctx.fillStyle = alt ? track.ground[0] : track.ground[1];
  ctx.fillRect(0, y2, W, y1 - y2 + 1);

  // Rumble strips
  const rumble = alt ? '#e8ecf4' : '#d8344a';
  polygon(ctx, x1 - w1 * 1.16, y1, x1 + w1 * 1.16, y1, x2 + w2 * 1.16, y2, x2 - w2 * 1.16, y2, rumble);
  // Road surface
  polygon(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, alt ? track.road[0] : track.road[1]);

  if (seg.finish) {
    drawChecker(ctx, x1, y1, w1, x2, y2, w2);
  } else if (alt) {
    // Lane markings (two dashed lines for three lanes)
    const lw1 = Math.max(1, w1 * 0.022);
    const lw2 = Math.max(1, w2 * 0.022);
    for (const laneX of [-1 / 3, 1 / 3]) {
      polygon(ctx,
        x1 + laneX * w1 - lw1, y1, x1 + laneX * w1 + lw1, y1,
        x2 + laneX * w2 + lw2, y2, x2 + laneX * w2 - lw2, y2,
        'rgba(240,246,255,0.92)');
    }
    // Edge lines
    for (const edge of [-0.94, 0.94]) {
      polygon(ctx,
        x1 + edge * w1 - lw1, y1, x1 + edge * w1 + lw1, y1,
        x2 + edge * w2 + lw2, y2, x2 + edge * w2 - lw2, y2,
        track.accent);
    }
  }

  // Distance fog / night falloff
  const weather = track.weather;
  const fogStrength = weather === 'rain' || weather === 'snow' ? 0.75 : weather === 'night' ? 0.55 : 0.4;
  const a = Math.pow(fogRatio, 2.1) * fogStrength;
  if (a > 0.02) {
    ctx.fillStyle = hexWithAlpha(track.sky[1], a);
    ctx.fillRect(0, y2, W, y1 - y2 + 1);
  }
}

function hexWithAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
}

function drawChecker(ctx, x1, y1, w1, x2, y2, w2) {
  const cols = 10;
  const rows = 2;
  for (let r = 0; r < rows; r++) {
    const t0 = r / rows;
    const t1 = (r + 1) / rows;
    const ya = lerp(y1, y2, t0);
    const yb = lerp(y1, y2, t1);
    const xa = lerp(x1, x2, t0);
    const xb = lerp(x1, x2, t1);
    const wa = lerp(w1, w2, t0);
    const wb = lerp(w1, w2, t1);
    for (let c = 0; c < cols; c++) {
      const f0 = -1 + (2 * c) / cols;
      const f1 = -1 + (2 * (c + 1)) / cols;
      polygon(ctx,
        xa + f0 * wa, ya, xa + f1 * wa, ya,
        xb + f1 * wb, yb, xb + f0 * wb, yb,
        (r + c) % 2 === 0 ? '#f4f7ff' : '#14161e');
    }
  }
}

function drawGantry(ctx, seg, v, state) {
  const postH = v.w1 * 1.02;
  if (postH < 14) return;
  const leftX = v.x1 - v.w1 * 1.22;
  const rightX = v.x1 + v.w1 * 1.22;
  const topY = v.y1 - postH;
  ctx.fillStyle = '#39415a';
  const postW = Math.max(2, v.w1 * 0.05);
  ctx.fillRect(leftX - postW / 2, topY, postW, postH);
  ctx.fillRect(rightX - postW / 2, topY, postW, postH);
  // Truss
  ctx.strokeStyle = 'rgba(160,180,220,0.8)';
  ctx.lineWidth = Math.max(1, v.w1 * 0.018);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const fx = lerp(leftX, rightX, i / 8);
    const tx = lerp(leftX, rightX, (i + 1) / 8);
    ctx.moveTo(fx, topY + v.w1 * 0.16);
    ctx.lineTo(tx, topY);
  }
  ctx.stroke();
  // Banner
  const bannerH = v.w1 * 0.3;
  const isFinish = seg.gantry === 'FINISH';
  ctx.fillStyle = isFinish ? '#101830' : '#0d2c3a';
  ctx.fillRect(leftX, topY - bannerH * 0.15, rightX - leftX, bannerH);
  if (isFinish) {
    const cols = 16;
    const cell = (rightX - leftX) / cols;
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = c % 2 === 0 ? '#f4f7ff' : '#14161e';
      ctx.fillRect(leftX + c * cell, topY - bannerH * 0.15, cell, bannerH * 0.22);
      ctx.fillStyle = c % 2 === 0 ? '#14161e' : '#f4f7ff';
      ctx.fillRect(leftX + c * cell, topY + bannerH * 0.63, cell, bannerH * 0.22);
    }
  }
  ctx.strokeStyle = state.track.accent;
  ctx.lineWidth = Math.max(1.5, v.w1 * 0.02);
  ctx.strokeRect(leftX, topY - bannerH * 0.15, rightX - leftX, bannerH);
  if (v.w1 > 60) {
    ctx.font = `${Math.floor(bannerH * 0.52)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = isFinish ? '#ffd23e' : '#37e0ff';
    ctx.fillText(isFinish ? '★ FINISH ★' : 'CHECKPOINT', (leftX + rightX) / 2, topY + bannerH * 0.58);
  }
  // Start lights under the banner
  if (isFinish && v.w1 > 90) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = state.phase === 'countdown' ? '#ff4757' : '#3dff8e';
      ctx.beginPath();
      ctx.arc(v.x1 + (i - 1) * v.w1 * 0.14, topY + bannerH * 1.05, v.w1 * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Project each rival into screen space if it is inside the drawn range.
function rivalScreenViews(state, base, drawDist) {
  const views = [];
  const len = state.segments.length;
  for (const rival of state.rivals) {
    const seg = findSegment(state.segments, rival.z);
    const n = (seg.index - base.index + len) % len;
    if (n >= drawDist) continue;
    if (!seg.view && n > 2) {
      // Segment may have been hill-clipped; still allow near rivals.
      if (!seg.view) continue;
    }
    const v = seg.view;
    if (!v) continue;
    const percent = segmentPercent(rival.z);
    const x = lerp(v.x1, v.x2, percent) + rival.x * lerp(v.w1, v.w2, percent);
    const y = lerp(v.y1, v.y2, percent);
    const w = lerp(v.w1, v.w2, percent) * 0.3;
    if (w < 6 || y < 0 || y > H + 160) continue;
    views.push({ rival, segIndex: seg.index, x, y, w: Math.min(w, 430) });
  }
  // Far rivals first within the same segment pass ordering.
  views.sort((a, b) => a.w - b.w);
  void SEG_LEN;
  void ROAD_W;
  void mix;
  return views;
}
