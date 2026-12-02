// Track minimap: the circuit outline is integrated from segment curves,
// with live dots for the player and every rival plus the finish tick.
import { UI } from './config.js';
import { label, panel } from './utils.js';

export function buildMinimapPoints(segments) {
  const pts = [];
  let heading = -Math.PI / 2;
  let x = 0;
  let y = 0;
  for (const seg of segments) {
    heading += seg.curve * 0.0078;
    x += Math.cos(heading);
    y += Math.sin(heading);
    pts.push({ x, y });
  }
  // Close the loop visually by easing the tail back toward the start.
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    pts[i].x -= pts[n - 1].x * t * t;
    pts[i].y -= pts[n - 1].y * t * t;
  }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  }
  return { pts, minX, maxX, minY, maxY };
}

export function drawMinimap(ctx, state, x, y, w, h) {
  if (!state.minimap) state.minimap = buildMinimapPoints(state.segments);
  const map = state.minimap;
  panel(ctx, x, y, w, h, 12);
  label(ctx, 'TRACK MAP', x + 12, y + 22, 13, UI.dim);
  const pad = 16;
  const top = y + 30;
  const scale = Math.min(
    (w - pad * 2) / Math.max(1, map.maxX - map.minX),
    (h - 30 - pad) / Math.max(1, map.maxY - map.minY),
  );
  const ox = x + w / 2 - ((map.minX + map.maxX) / 2) * scale;
  const oy = top + (h - 30 - pad) / 2 - ((map.minY + map.maxY) / 2) * scale;
  const toScreen = (p) => ({ x: ox + p.x * scale, y: oy + p.y * scale });

  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(10,14,28,0.9)';
  ctx.lineWidth = 9;
  tracePath(ctx, map.pts, toScreen);
  ctx.strokeStyle = '#e8ecf4';
  ctx.lineWidth = 4.5;
  tracePath(ctx, map.pts, toScreen);
  ctx.strokeStyle = state.track.accent;
  ctx.lineWidth = 1.6;
  tracePath(ctx, map.pts, toScreen);

  // Finish tick at segment 6.
  const fin = toScreen(map.pts[6 % map.pts.length]);
  ctx.fillStyle = '#14161e';
  ctx.fillRect(fin.x - 6, fin.y - 6, 12, 12);
  ctx.fillStyle = '#f4f7ff';
  ctx.fillRect(fin.x - 6, fin.y - 6, 6, 6);
  ctx.fillRect(fin.x, fin.y, 6, 6);

  const segCount = state.segments.length;
  const dotAt = (z, color, r, ring) => {
    const idx = Math.floor((z / state.trackLength) * segCount) % segCount;
    const p = toScreen(map.pts[(idx + segCount) % segCount]);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    if (ring) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  };
  for (const rival of state.rivals) dotAt(rival.z, rival.color, 4.5, false);
  dotAt(state.player.z, '#ffffff', 6.5, true);
  ctx.fillStyle = state.car.color;
  const pIdx = Math.floor((state.player.z / state.trackLength) * segCount) % segCount;
  const pp = toScreen(map.pts[(pIdx + segCount) % segCount]);
  ctx.beginPath();
  ctx.arc(pp.x, pp.y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function tracePath(ctx, pts, toScreen) {
  ctx.beginPath();
  pts.forEach((p, i) => {
    const s = toScreen(p);
    if (i === 0) ctx.moveTo(s.x, s.y);
    else ctx.lineTo(s.x, s.y);
  });
  ctx.closePath();
  ctx.stroke();
}
