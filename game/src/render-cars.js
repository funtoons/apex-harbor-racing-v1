// Car drawing: detailed rear-view silhouettes for the player (large) and
// rivals (perspective-scaled), with spoiler, glowing tail lights, exhaust
// flames under nitro and a soft shadow.
import { FONT } from './config.js';
import { roundRect, shade } from './utils.js';

// (x, y) is the bottom-center of the car; w is its width on screen.
export function drawCar(ctx, x, y, w, color, accent, opts = {}) {
  const h = w * 0.52;
  const angle = opts.angle || 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.02, w * 0.54, h * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Exhaust flames (behind the body, under nitro)
  if (opts.nitro) {
    for (const ex of [-0.3, 0.3]) {
      const flicker = opts.frozen ? 0.9 : 0.75 + Math.random() * 0.5;
      const fl = w * 0.34 * flicker;
      const grad = ctx.createLinearGradient(ex * w, -h * 0.1, ex * w, -h * 0.1 + fl);
      grad.addColorStop(0, 'rgba(190,240,255,0.95)');
      grad.addColorStop(0.35, 'rgba(70,170,255,0.85)');
      grad.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ex * w - w * 0.055, -h * 0.1);
      ctx.lineTo(ex * w, -h * 0.1 + fl);
      ctx.lineTo(ex * w + w * 0.055, -h * 0.1);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Wheels
  ctx.fillStyle = '#0c0e14';
  for (const side of [-1, 1]) {
    roundRect(ctx, side * w * 0.5 - w * 0.085, -h * 0.42, w * 0.17, h * 0.42, w * 0.045);
    ctx.fill();
    ctx.fillStyle = '#3a4152';
    ctx.beginPath();
    ctx.arc(side * w * 0.5, -h * 0.16, w * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c0e14';
  }

  // Main body
  const bodyGrad = ctx.createLinearGradient(0, -h, 0, 0);
  bodyGrad.addColorStop(0, shade(color, 0.22));
  bodyGrad.addColorStop(0.55, color);
  bodyGrad.addColorStop(1, shade(color, -0.32));
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.08);
  ctx.lineTo(-w * 0.5, -h * 0.42);
  ctx.quadraticCurveTo(-w * 0.5, -h * 0.62, -w * 0.36, -h * 0.66);
  ctx.lineTo(w * 0.36, -h * 0.66);
  ctx.quadraticCurveTo(w * 0.5, -h * 0.62, w * 0.5, -h * 0.42);
  ctx.lineTo(w * 0.5, -h * 0.08);
  ctx.quadraticCurveTo(w * 0.5, 0, w * 0.42, 0);
  ctx.lineTo(-w * 0.42, 0);
  ctx.quadraticCurveTo(-w * 0.5, 0, -w * 0.5, -h * 0.08);
  ctx.closePath();
  ctx.fill();

  // Cabin / rear window
  const cabGrad = ctx.createLinearGradient(0, -h, 0, -h * 0.6);
  cabGrad.addColorStop(0, '#2c3e5e');
  cabGrad.addColorStop(1, '#101a2e');
  ctx.fillStyle = cabGrad;
  ctx.beginPath();
  ctx.moveTo(-w * 0.34, -h * 0.64);
  ctx.quadraticCurveTo(-w * 0.3, -h * 0.98, -w * 0.16, -h * 1.0);
  ctx.lineTo(w * 0.16, -h * 1.0);
  ctx.quadraticCurveTo(w * 0.3, -h * 0.98, w * 0.34, -h * 0.64);
  ctx.closePath();
  ctx.fill();
  // Roof stripe + window shine
  ctx.fillStyle = accent;
  ctx.fillRect(-w * 0.045, -h * 1.0, w * 0.09, h * 0.36);
  ctx.fillStyle = 'rgba(190,225,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(-w * 0.26, -h * 0.66);
  ctx.lineTo(-w * 0.12, -h * 0.97);
  ctx.lineTo(-w * 0.02, -h * 0.97);
  ctx.lineTo(-w * 0.14, -h * 0.66);
  ctx.closePath();
  ctx.fill();

  // Spoiler
  ctx.fillStyle = shade(color, -0.45);
  ctx.fillRect(-w * 0.3, -h * 0.86, w * 0.07, h * 0.24);
  ctx.fillRect(w * 0.23, -h * 0.86, w * 0.07, h * 0.24);
  const wingGrad = ctx.createLinearGradient(0, -h * 1.02, 0, -h * 0.84);
  wingGrad.addColorStop(0, shade(color, 0.1));
  wingGrad.addColorStop(1, shade(color, -0.4));
  ctx.fillStyle = wingGrad;
  roundRect(ctx, -w * 0.56, -h * 1.0, w * 1.12, h * 0.15, h * 0.05);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.fillRect(-w * 0.56, -h * 0.9, w * 1.12, h * 0.045);
  // End plates
  ctx.fillStyle = shade(color, -0.5);
  ctx.fillRect(-w * 0.58, -h * 1.06, w * 0.045, h * 0.26);
  ctx.fillRect(w * 0.535, -h * 1.06, w * 0.045, h * 0.26);

  // Mirrors
  ctx.fillStyle = shade(color, -0.25);
  roundRect(ctx, -w * 0.56, -h * 0.72, w * 0.11, h * 0.13, h * 0.04);
  ctx.fill();
  roundRect(ctx, w * 0.45, -h * 0.72, w * 0.11, h * 0.13, h * 0.04);
  ctx.fill();

  // Tail lights with glow
  const braking = opts.braking;
  for (const side of [-1, 1]) {
    const lx = side * w * 0.33;
    const glowR = w * (braking ? 0.3 : 0.2);
    const glow = ctx.createRadialGradient(lx, -h * 0.5, 0, lx, -h * 0.5, glowR);
    glow.addColorStop(0, braking ? 'rgba(255,60,70,0.75)' : 'rgba(255,60,70,0.45)');
    glow.addColorStop(1, 'rgba(255,60,70,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - glowR, -h * 0.5 - glowR, glowR * 2, glowR * 2);
    ctx.fillStyle = braking ? '#ff2e3e' : '#d81f30';
    roundRect(ctx, lx - w * 0.14, -h * 0.57, w * 0.28, h * 0.14, h * 0.05);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,190,190,0.9)';
    ctx.fillRect(lx - w * 0.14, -h * 0.57, w * 0.28, h * 0.04);
  }

  // Racing stripe, plate, diffuser, exhausts
  ctx.fillStyle = accent;
  ctx.fillRect(-w * 0.045, -h * 0.64, w * 0.09, h * 0.3);
  ctx.fillStyle = '#eef2fa';
  roundRect(ctx, -w * 0.11, -h * 0.42, w * 0.22, h * 0.17, 3);
  ctx.fill();
  if (w > 120) {
    ctx.font = `${Math.floor(h * 0.13)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#141a2c';
    ctx.fillText(opts.plate || 'APEX-1', 0, -h * 0.29);
  }
  ctx.fillStyle = '#14161e';
  ctx.fillRect(-w * 0.44, -h * 0.16, w * 0.88, h * 0.16);
  ctx.fillStyle = '#2c303c';
  for (let i = 0; i < 5; i++) ctx.fillRect(-w * 0.36 + i * w * 0.17, -h * 0.15, w * 0.05, h * 0.13);
  for (const ex of [-0.3, 0.3]) {
    ctx.fillStyle = '#565e70';
    ctx.beginPath();
    ctx.arc(ex * w, -h * 0.1, w * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0a0c12';
    ctx.beginPath();
    ctx.arc(ex * w, -h * 0.1, w * 0.028, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Rival name tag
  if (opts.name && w > 64) {
    ctx.font = `${Math.max(11, Math.floor(w * 0.11))}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    const tw = ctx.measureText(opts.name).width + 14;
    roundRect(ctx, x - tw / 2, y - h * 1.32, tw, Math.max(16, w * 0.16), 6);
    ctx.fill();
    ctx.fillStyle = '#f4f7ff';
    ctx.fillText(opts.name, x, y - h * 1.32 + Math.max(13, w * 0.125));
  }
}

export function drawPlayerCar(ctx, state, cam) {
  const p = state.player;
  const bounce = state.frozen ? 0 : Math.sin(state.time * 31) * (p.offroad ? 3.2 : 0.8) * (p.speed > 0 ? 1 : 0);
  const x = 640 + p.steer * 16 + (cam ? cam.shakeX : 0);
  const y = 700 + bounce + (cam ? cam.shakeY : 0);
  drawCar(ctx, x, y, 332, state.car.color, state.car.accent, {
    angle: p.angle * 0.38,
    nitro: p.nitroOn,
    braking: p.braking,
    plate: 'APEX-1',
    frozen: state.frozen,
  });
  return { x, y };
}
