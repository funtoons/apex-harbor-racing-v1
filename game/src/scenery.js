// Distant scenery: sky gradient, sun/moon, stars, clouds, mountain and
// city silhouettes with parallax from the road's curvature.
import { W, H } from './config.js';
import { mix, mulberry } from './utils.js';

export function drawBackground(ctx, state) {
  const track = state.track;
  const horizon = H * 0.52;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 40);
  sky.addColorStop(0, track.sky[0]);
  sky.addColorStop(0.62, track.sky[1]);
  sky.addColorStop(1, track.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizon + 40);

  const night = track.weather === 'night' || track.weather === 'rain';
  const dusk = track.weather === 'dusk' || track.weather === 'sunset';
  if (night) drawStars(ctx, state);
  drawSunMoon(ctx, track, night, dusk, horizon);
  drawClouds(ctx, state, night, horizon);
  drawFarLayer(ctx, state, horizon, 0.35, mix(track.sky[0], '#000000', 0.25), 130, 11);
  drawFarLayer(ctx, state, horizon, 0.7, mix(track.sky[0], '#000000', 0.48), 86, 29);
  if (track.theme === 'harbor' || track.theme === 'neon' || track.theme === 'ice' || track.theme === 'city') {
    drawCityLights(ctx, state, horizon);
  }
  // Ground base below the horizon (road polygons draw over the middle).
  ctx.fillStyle = track.ground[1];
  ctx.fillRect(0, horizon, W, H - horizon);
}

function drawStars(ctx, state) {
  const rng = mulberry(31337);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 150; i++) {
    const x = ((rng() * W * 1.4 - state.skyOffset * 0.4) % W + W) % W;
    const y = rng() * H * 0.42;
    const r = rng() < 0.12 ? 2 : 1.1;
    ctx.globalAlpha = 0.35 + rng() * 0.65;
    ctx.fillRect(x, y, r, r);
  }
  ctx.globalAlpha = 1;
}

function drawSunMoon(ctx, track, night, dusk, horizon) {
  const x = W * 0.74;
  const y = night ? H * 0.16 : dusk ? horizon - 52 : H * 0.18;
  const r = night ? 34 : dusk ? 58 : 44;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 3.4);
  glow.addColorStop(0, night ? 'rgba(210,228,255,0.35)' : 'rgba(255,190,90,0.5)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
  ctx.fillStyle = night ? '#e8f0ff' : '#ffd98a';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (night) {
    ctx.fillStyle = track.sky[0];
    ctx.beginPath();
    ctx.arc(x + r * 0.42, y - r * 0.22, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawClouds(ctx, state, night, horizon) {
  const rng = mulberry(2024);
  ctx.fillStyle = night ? 'rgba(40,54,96,0.55)' : 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 9; i++) {
    const baseX = rng() * W * 1.5;
    const x = ((baseX - state.skyOffset * (0.5 + i * 0.05)) % (W + 320) + W + 320) % (W + 320) - 160;
    const y = 36 + rng() * horizon * 0.5;
    const s = 0.7 + rng() * 1.1;
    ctx.beginPath();
    ctx.ellipse(x, y, 74 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 44 * s, y + 6 * s, 52 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 48 * s, y + 7 * s, 46 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Jagged mountain / skyline silhouette scrolling slower than the road.
function drawFarLayer(ctx, state, horizon, parallax, color, height, seed) {
  const rng = mulberry(seed * 1000 + state.eventIndex);
  const peaks = [];
  for (let i = 0; i < 26; i++) peaks.push(0.35 + rng() * 0.85);
  const offset = ((state.skyOffset * parallax) % (W / 12) + W / 12) % (W / 12);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-offset - 4, horizon + 2);
  const step = W / 12;
  for (let i = 0; i <= 14; i++) {
    const x = i * step - offset;
    const peak = peaks[i % peaks.length];
    ctx.lineTo(x + step * 0.5, horizon - height * peak);
    ctx.lineTo(x + step, horizon + 2);
  }
  ctx.lineTo(W + 4, horizon + 2);
  ctx.closePath();
  ctx.fill();
}

function drawCityLights(ctx, state, horizon) {
  const rng = mulberry(555 + state.eventIndex * 13);
  for (let i = 0; i < 90; i++) {
    const x = ((rng() * W * 1.3 - state.skyOffset * 0.85) % W + W) % W;
    const y = horizon - 6 - rng() * 54;
    ctx.fillStyle = rng() < 0.7 ? 'rgba(255,210,110,0.9)' : 'rgba(120,230,255,0.9)';
    ctx.fillRect(x, y, 3, 4);
  }
}
