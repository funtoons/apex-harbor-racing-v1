// Screen-space particles: drift smoke, rain spray, crash sparks and the
// skid streaks left behind the player car.
import { W, H } from './config.js';
import { clamp } from './utils.js';

export function spawnSmoke(state, x, y, n = 2, spread = 46) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      kind: 'smoke',
      x: x + (Math.random() - 0.5) * spread,
      y: y + (Math.random() - 0.5) * 12,
      vx: (Math.random() - 0.5) * 90 - state.player.steer * 60,
      vy: -30 - Math.random() * 55,
      r: 12 + Math.random() * 20,
      life: 0.9 + Math.random() * 0.7,
      age: 0,
    });
  }
}

export function spawnSpray(state, x, y, n = 3) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      kind: 'spray',
      x: x + (Math.random() - 0.5) * 120,
      y,
      vx: (Math.random() - 0.5) * 160,
      vy: -120 - Math.random() * 160,
      r: 3 + Math.random() * 6,
      life: 0.45 + Math.random() * 0.3,
      age: 0,
    });
  }
}

export function spawnSparks(state, x, y, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 90 + Math.random() * 260;
    state.particles.push({
      kind: 'spark', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
      r: 2 + Math.random() * 3,
      life: 0.35 + Math.random() * 0.3, age: 0,
    });
  }
}

export function addSkid(state, x, y) {
  state.skids.push({ x, y, age: 0 });
  if (state.skids.length > 90) state.skids.shift();
}

export function updateParticles(state, dt) {
  for (const p of state.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'smoke') { p.r += dt * 46; p.vy -= dt * 26; }
    if (p.kind === 'spray') p.vy += dt * 520;
    if (p.kind === 'spark') p.vy += dt * 640;
  }
  state.particles = state.particles.filter((p) => p.age < p.life && p.y < H + 60);
  for (const s of state.skids) { s.age += dt; s.y += dt * 130; }
  state.skids = state.skids.filter((s) => s.age < 1.15 && s.y < H + 30);
}

export function drawParticles(ctx, state) {
  // Skid streaks under the car, fading as they fall behind.
  ctx.lineCap = 'round';
  for (const s of state.skids) {
    const a = clamp(0.5 - s.age * 0.42, 0, 0.5);
    ctx.strokeStyle = `rgba(8,8,12,${a})`;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(s.x - 92, s.y);
    ctx.lineTo(s.x - 92 + state.player.steer * 26, s.y + 30);
    ctx.moveTo(s.x + 92, s.y);
    ctx.lineTo(s.x + 92 + state.player.steer * 26, s.y + 30);
    ctx.stroke();
  }
  for (const p of state.particles) {
    const t = 1 - p.age / p.life;
    if (p.kind === 'smoke') {
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      grad.addColorStop(0, `rgba(235,238,245,${0.22 * t})`);
      grad.addColorStop(1, 'rgba(235,238,245,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spray') {
      ctx.fillStyle = `rgba(190,220,255,${0.5 * t})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(255,${170 + Math.floor(70 * t)},60,${t})`;
      ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
    }
  }
  void W;
}
