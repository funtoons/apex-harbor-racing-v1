// Small pure helpers shared by every module.
import { FONT, FONT_UI, UI } from './config.js';

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const pct = (v, total) => (total === 0 ? 0 : v / total);
export const sign = (v) => (v < 0 ? -1 : 1);

// Deterministic PRNG so scenery, weather and shot modes render identically.
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function fmtTime(sec) {
  if (!isFinite(sec) || sec == null) return '--:--.--';
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
}

export function fmtGap(sec) {
  if (!isFinite(sec)) return '+--.-';
  return `${sec >= 0 ? '+' : '-'}${Math.abs(sec).toFixed(1)}`;
}

export function fmtSplit(sec) {
  if (!isFinite(sec) || sec == null) return '';
  return `${sec <= 0 ? '-' : '+'}${Math.abs(sec).toFixed(2)}`;
}

// Mix two #rrggbb colors; t=0 gives a, t=1 gives b.
export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
  const g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
  const bl = Math.round(lerp(pa & 255, pb & 255, t));
  return `rgb(${r},${g},${bl})`;
}

export function shade(hex, t) {
  return t >= 0 ? mix(hex, '#ffffff', t) : mix(hex, '#000000', -t);
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, r = 12) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = UI.panel;
  ctx.fill();
  ctx.strokeStyle = UI.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function label(ctx, text, x, y, size, color = UI.ink, align = 'left', bold = true) {
  ctx.font = `${bold ? '' : ''}${size}px ${bold ? FONT : FONT_UI}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillText(text, x + 1, y + 1);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function bar(ctx, x, y, w, h, ratio, color, back = 'rgba(255,255,255,0.16)') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  const fw = clamp(ratio, 0, 1) * w;
  if (fw > 2) {
    roundRect(ctx, x, y, fw, h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

// Wrap a position into [0, length).
export const wrapZ = (z, length) => ((z % length) + length) % length;

// Signed shortest distance from a to b on a loop of the given length.
export function loopDelta(a, b, length) {
  let d = wrapZ(b - a, length);
  if (d > length / 2) d -= length;
  return d;
}
