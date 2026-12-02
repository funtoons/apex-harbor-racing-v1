// Weather and atmosphere overlays: rain streaks, fog, night vignette,
// headlight pool and high-speed edge lines.
import { W, H } from './config.js';
import { clamp, mulberry } from './utils.js';
import { speedRatio } from './physics.js';

export function drawWeather(ctx, state) {
  const weather = state.track.weather;
  const t = state.frozen ? 12.5 : state.time;

  if (weather === 'night' || weather === 'rain') {
    // Headlight pool on the road ahead of the player.
    const grad = ctx.createRadialGradient(W / 2, H * 0.86, 30, W / 2, H * 0.72, 430);
    grad.addColorStop(0, 'rgba(255,240,190,0.20)');
    grad.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, H * 0.35, W, H * 0.65);
  }

  if (weather === 'rain') {
    const rng = mulberry(4242);
    ctx.strokeStyle = 'rgba(180,215,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 150; i++) {
      const seedX = rng() * W;
      const seedY = rng() * H;
      const speed = 620 + rng() * 420;
      const y = ((seedY + t * speed) % (H + 60)) - 30;
      const x = seedX + y * 0.14;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 24);
    }
    ctx.stroke();
    // Wet-road sheen band near the horizon.
    const sheen = ctx.createLinearGradient(0, H * 0.48, 0, H);
    sheen.addColorStop(0, 'rgba(120,170,255,0.10)');
    sheen.addColorStop(1, 'rgba(120,170,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, H * 0.48, W, H * 0.52);
  }

  if (weather === 'snow') {
    const rng = mulberry(777);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 130; i++) {
      const seedX = rng() * W;
      const seedY = rng() * H;
      const y = ((seedY + t * (60 + rng() * 70)) % (H + 20)) - 10;
      const x = seedX + Math.sin(t * 1.6 + i) * 22;
      ctx.beginPath();
      ctx.arc(x, y, 1.6 + rng() * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (weather === 'fog' || weather === 'rain' || weather === 'snow') {
    const fog = ctx.createLinearGradient(0, H * 0.3, 0, H * 0.62);
    fog.addColorStop(0, weather === 'rain' ? 'rgba(30,48,80,0.34)' : 'rgba(200,216,235,0.30)');
    fog.addColorStop(1, 'rgba(200,216,235,0)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, H * 0.3, W, H * 0.32);
  }

  // Speed lines + vignette when travelling fast.
  const ratio = speedRatio(state);
  if (ratio > 0.62) {
    const a = clamp((ratio - 0.62) * 0.9, 0, 0.4);
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.85);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(2,4,12,${a})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = `rgba(255,255,255,${a * 0.55})`;
    ctx.lineWidth = 3;
    const rng = mulberry(99);
    ctx.beginPath();
    for (let i = 0; i < 26; i++) {
      const side = i % 2 === 0 ? 0 : 1;
      const y = rng() * H;
      const len = 50 + rng() * 110;
      const x = side === 0 ? rng() * 130 : W - rng() * 130;
      ctx.moveTo(x, y);
      ctx.lineTo(x + (side === 0 ? len : -len), y + (y - H / 2) * 0.08);
    }
    ctx.stroke();
  }
}
