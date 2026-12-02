// Roadside sprite drawing: harbor cranes, containers, lamps, buildings,
// trees, rocks, cacti, signs and billboards — all vector shapes, scaled
// by perspective. (x, y) is the base center; w is the sprite width.
import { FONT } from './config.js';
import { shade } from './utils.js';

const CONTAINER_COLORS = ['#c94f4f', '#3f7dc9', '#3fae6a', '#e08a2e', '#7a5fd0', '#2ea8a0'];
const BILLBOARDS = ['APEX', 'HARBOR', 'TURBO+', 'NITRO', 'GP NIGHT', 'KESTREL'];

export function drawSprite(ctx, sprite, x, y, w, track) {
  const s = sprite.seed || 0;
  switch (sprite.type) {
    case 'lamp': return drawLamp(ctx, x, y, w, track);
    case 'crane': return drawCrane(ctx, x, y, w, s);
    case 'container': return drawContainer(ctx, x, y, w, s);
    case 'building': return drawBuilding(ctx, x, y, w, s, track);
    case 'neonSign': return drawNeonSign(ctx, x, y, w, s);
    case 'billboard': return drawBillboard(ctx, x, y, w, s, track);
    case 'sign': return drawSign(ctx, x, y, w, s);
    case 'pine': return drawPine(ctx, x, y, w, track);
    case 'tree': return drawTree(ctx, x, y, w, track);
    case 'deadTree': return drawDeadTree(ctx, x, y, w);
    case 'rock': return drawRock(ctx, x, y, w, s);
    case 'cactus': return drawCactus(ctx, x, y, w);
    default: return drawSign(ctx, x, y, w, s);
  }
}

function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.52, w * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawLamp(ctx, x, y, w, track) {
  const h = w * 2.6;
  ctx.strokeStyle = '#39415a';
  ctx.lineWidth = Math.max(1.5, w * 0.055);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.lineTo(x + (x < 640 ? w * 0.42 : -w * 0.42), y - h);
  ctx.stroke();
  const lx = x + (x < 640 ? w * 0.42 : -w * 0.42);
  const glow = ctx.createRadialGradient(lx, y - h, 0, lx, y - h, w * 0.85);
  glow.addColorStop(0, 'rgba(255,224,150,0.85)');
  glow.addColorStop(1, 'rgba(255,224,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - w * 0.85, y - h - w * 0.85, w * 1.7, w * 1.7);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(lx, y - h, Math.max(1.6, w * 0.09), 0, Math.PI * 2);
  ctx.fill();
  void track;
}

function drawCrane(ctx, x, y, w, s) {
  shadow(ctx, x, y, w);
  const h = w * 2.5;
  const dir = s < 0.5 ? 1 : -1;
  ctx.strokeStyle = '#e8b23a';
  ctx.lineWidth = Math.max(2, w * 0.07);
  ctx.beginPath();
  ctx.moveTo(x - w * 0.3, y);
  ctx.lineTo(x - w * 0.12, y - h);
  ctx.moveTo(x + w * 0.3, y);
  ctx.lineTo(x + w * 0.12, y - h);
  ctx.moveTo(x - w * 0.12, y - h);
  ctx.lineTo(x + dir * w * 1.15, y - h * 0.94);
  ctx.moveTo(x + w * 0.12, y - h);
  ctx.lineTo(x - dir * w * 0.5, y - h * 0.9);
  ctx.stroke();
  ctx.lineWidth = Math.max(1, w * 0.03);
  ctx.strokeStyle = '#cfd6e8';
  ctx.beginPath();
  ctx.moveTo(x + dir * w * 0.95, y - h * 0.95);
  ctx.lineTo(x + dir * w * 0.95, y - h * 0.58);
  ctx.stroke();
  ctx.fillStyle = CONTAINER_COLORS[Math.floor(s * 6) % 6];
  ctx.fillRect(x + dir * w * 0.95 - w * 0.34, y - h * 0.58, w * 0.68, w * 0.3);
  ctx.fillStyle = '#39415a';
  ctx.fillRect(x - w * 0.2, y - h - w * 0.12, w * 0.4, w * 0.2);
}

function drawContainer(ctx, x, y, w, s) {
  shadow(ctx, x, y, w * 1.5);
  const stacks = 1 + Math.floor(s * 3);
  for (let i = 0; i < stacks; i++) {
    const color = CONTAINER_COLORS[(Math.floor(s * 6) + i * 2) % 6];
    const cy = y - i * w * 0.42;
    ctx.fillStyle = shade(color, -0.12);
    ctx.fillRect(x - w * 0.85, cy - w * 0.42, w * 1.7, w * 0.42);
    ctx.fillStyle = color;
    ctx.fillRect(x - w * 0.85, cy - w * 0.42, w * 1.7, w * 0.1);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = Math.max(1, w * 0.025);
    for (let r = 1; r < 6; r++) {
      const rx = x - w * 0.85 + (w * 1.7 * r) / 6;
      ctx.beginPath();
      ctx.moveTo(rx, cy - w * 0.42);
      ctx.lineTo(rx, cy);
      ctx.stroke();
    }
  }
}

function drawBuilding(ctx, x, y, w, s, track) {
  shadow(ctx, x, y, w * 1.4);
  const h = w * (2.2 + s * 2.2);
  const bw = w * 1.25;
  ctx.fillStyle = shade('#232c47', s * 0.12);
  ctx.fillRect(x - bw / 2, y - h, bw, h);
  ctx.fillStyle = '#161d33';
  ctx.fillRect(x - bw / 2, y - h, bw, w * 0.14);
  const cols = 4;
  const rows = Math.max(3, Math.floor(h / (w * 0.42)));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = ((r * 7 + c * 3 + Math.floor(s * 10)) % 5) < 3;
      ctx.fillStyle = lit ? 'rgba(255,214,120,0.95)' : 'rgba(90,120,170,0.5)';
      ctx.fillRect(
        x - bw / 2 + bw * (0.12 + c * 0.22),
        y - h + w * 0.3 + r * w * 0.42,
        bw * 0.13, w * 0.24,
      );
    }
  }
  void track;
}

function drawNeonSign(ctx, x, y, w, s) {
  const h = w * 2.1;
  ctx.strokeStyle = '#39415a';
  ctx.lineWidth = Math.max(1.5, w * 0.06);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.stroke();
  const colors = ['#ff5ce1', '#37e0ff', '#3dff8e', '#ffd23e'];
  const color = colors[Math.floor(s * 4) % 4];
  const bw = w * 1.5;
  const bh = w * 0.62;
  ctx.fillStyle = 'rgba(10,12,28,0.92)';
  ctx.fillRect(x - bw / 2, y - h - bh, bw, bh);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, w * 0.05);
  ctx.strokeRect(x - bw / 2, y - h - bh, bw, bh);
  if (w > 26) {
    ctx.font = `${Math.floor(bh * 0.52)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.fillText(['BAR', 'GP', 'HOTEL', '24H'][Math.floor(s * 4) % 4], x, y - h - bh * 0.32);
  }
}

function drawBillboard(ctx, x, y, w, s, track) {
  shadow(ctx, x, y, w * 1.6);
  const bw = w * 2.1;
  const bh = w * 0.95;
  const top = y - w * 1.9;
  ctx.strokeStyle = '#39415a';
  ctx.lineWidth = Math.max(2, w * 0.09);
  ctx.beginPath();
  ctx.moveTo(x - bw * 0.32, y);
  ctx.lineTo(x - bw * 0.32, top + bh);
  ctx.moveTo(x + bw * 0.32, y);
  ctx.lineTo(x + bw * 0.32, top + bh);
  ctx.stroke();
  ctx.fillStyle = '#101830';
  ctx.fillRect(x - bw / 2, top, bw, bh);
  ctx.strokeStyle = track.accent;
  ctx.lineWidth = Math.max(1.5, w * 0.045);
  ctx.strokeRect(x - bw / 2, top, bw, bh);
  if (w > 30) {
    ctx.font = `${Math.floor(bh * 0.5)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = track.accent;
    ctx.fillText(BILLBOARDS[Math.floor(s * BILLBOARDS.length) % BILLBOARDS.length], x, top + bh * 0.66);
  }
}

function drawSign(ctx, x, y, w, s) {
  const h = w * 1.35;
  ctx.strokeStyle = '#8a93a8';
  ctx.lineWidth = Math.max(1.5, w * 0.07);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.stroke();
  const dir = s < 0.5 ? 1 : -1;
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(x, y - h - w * 0.34);
  ctx.lineTo(x + dir * w * 0.62, y - h - w * 0.17);
  ctx.lineTo(x, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = Math.max(1, w * 0.035);
  ctx.stroke();
}

function drawPine(ctx, x, y, w, track) {
  shadow(ctx, x, y, w);
  const h = w * 2.7;
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(x - w * 0.07, y - h * 0.22, w * 0.14, h * 0.22);
  const green = track.weather === 'snow' ? '#2e5d4f' : '#1e5d38';
  for (let i = 0; i < 3; i++) {
    const ty = y - h * (0.18 + i * 0.27);
    const tw = w * (1.05 - i * 0.27);
    ctx.fillStyle = shade(green, i * 0.08);
    ctx.beginPath();
    ctx.moveTo(x - tw / 2, ty);
    ctx.lineTo(x, ty - h * 0.42);
    ctx.lineTo(x + tw / 2, ty);
    ctx.closePath();
    ctx.fill();
    if (track.weather === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.moveTo(x - tw * 0.2, ty - h * 0.3);
      ctx.lineTo(x, ty - h * 0.42);
      ctx.lineTo(x + tw * 0.2, ty - h * 0.3);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawTree(ctx, x, y, w, track) {
  shadow(ctx, x, y, w * 1.2);
  const h = w * 1.9;
  ctx.strokeStyle = '#4a3421';
  ctx.lineWidth = Math.max(2, w * 0.12);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h * 0.55);
  ctx.stroke();
  const green = track.theme === 'desert' ? '#6a8c3a' : '#2e7d46';
  ctx.fillStyle = green;
  for (const [dx, dy, r] of [[0, -h * 0.82, 0.62], [-0.42, -h * 0.62, 0.45], [0.42, -h * 0.62, 0.45]]) {
    ctx.beginPath();
    ctx.arc(x + dx * w, y + dy, r * w, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = shade(green, 0.16);
  ctx.beginPath();
  ctx.arc(x - w * 0.18, y - h * 0.92, w * 0.34, 0, Math.PI * 2);
  ctx.fill();
}

function drawDeadTree(ctx, x, y, w) {
  const h = w * 2.1;
  ctx.strokeStyle = '#2b1d19';
  ctx.lineWidth = Math.max(2, w * 0.1);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w * 0.14, y - h * 0.5, x - w * 0.1, y - h);
  ctx.moveTo(x + w * 0.05, y - h * 0.55);
  ctx.lineTo(x + w * 0.62, y - h * 0.82);
  ctx.moveTo(x - w * 0.02, y - h * 0.72);
  ctx.lineTo(x - w * 0.55, y - h * 0.95);
  ctx.stroke();
}

function drawRock(ctx, x, y, w, s) {
  shadow(ctx, x, y, w * 1.3);
  const h = w * (0.75 + s * 0.7);
  ctx.fillStyle = shade('#6b5a52', s * 0.1);
  ctx.beginPath();
  ctx.moveTo(x - w * 0.8, y);
  ctx.lineTo(x - w * 0.42, y - h);
  ctx.lineTo(x + w * 0.18, y - h * 1.08);
  ctx.lineTo(x + w * 0.8, y - h * 0.4);
  ctx.lineTo(x + w * 0.85, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.42, y - h);
  ctx.lineTo(x + w * 0.18, y - h * 1.08);
  ctx.lineTo(x + w * 0.3, y - h * 0.45);
  ctx.lineTo(x - w * 0.1, y - h * 0.4);
  ctx.closePath();
  ctx.fill();
}

function drawCactus(ctx, x, y, w) {
  shadow(ctx, x, y, w);
  const h = w * 2.0;
  ctx.fillStyle = '#2e7d46';
  const arm = (ax, ay, ah) => {
    ctx.fillRect(ax - w * 0.09, ay - ah, w * 0.18, ah);
    ctx.beginPath();
    ctx.arc(ax, ay - ah, w * 0.09, 0, Math.PI * 2);
    ctx.fill();
  };
  arm(x, y, h);
  ctx.fillRect(x - w * 0.52, y - h * 0.62, w * 0.44, w * 0.16);
  arm(x - w * 0.52, y - h * 0.62, h * 0.3);
  ctx.fillRect(x + w * 0.1, y - h * 0.48, w * 0.42, w * 0.16);
  arm(x + w * 0.52, y - h * 0.48, h * 0.24);
}
