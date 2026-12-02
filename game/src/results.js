// Results report: podium with the top three cars, full classification,
// lap times, sector splits, points, stars, credits and a driving analysis.
import { W, H, UI } from './config.js';
import { drawCar } from './render-cars.js';
import { fmtGap, fmtTime, label, panel, roundRect } from './utils.js';

export function drawResults(ctx, state, buttons, mouse) {
  const r = state.results;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0a1230');
  grad.addColorStop(0.65, '#141c44');
  grad.addColorStop(1, '#241238');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  drawConfetti(ctx);

  label(ctx, `EVENT ${r.eventIndex + 1}/12 · ${r.eventName}`, W / 2, 48, 22, UI.cyan, 'center');
  label(ctx, r.playerPos === 1 ? '🏆 VICTORY!' : `FINISHED P${r.playerPos}`,
    W / 2, 102, 54, r.playerPos <= 3 ? UI.accent : '#ffffff', 'center');

  drawPodium(ctx, r);
  drawClassification(ctx, r);
  drawReport(ctx, r);

  resultButton(ctx, buttons, mouse, 'next', 470, 612, 190, 56, 'NEXT EVENT ▶', UI.green, '#0c1a10');
  resultButton(ctx, buttons, mouse, 'retry', 674, 612, 150, 56, '↻ RETRY', 'rgba(16,24,52,0.92)', '#ffffff');
  resultButton(ctx, buttons, mouse, 'garage', 838, 612, 150, 56, 'GARAGE', 'rgba(16,24,52,0.92)', '#ffffff');
  label(ctx, 'Enter = next event · R = retry · G = garage', W / 2, H - 14, 15, UI.dim, 'center');
}

function drawConfetti(ctx) {
  const colors = ['#ffd23e', '#37e0ff', '#ff5ce1', '#3dff8e', '#ff8c42'];
  for (let i = 0; i < 90; i++) {
    const x = (i * 197 + 40) % W;
    const y = (i * 131 + 20) % 300;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i * 0.7);
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.75;
    ctx.fillRect(-5, -2, 10, 4);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawPodium(ctx, r) {
  const order = [r.rows[1], r.rows[0], r.rows[2]].filter(Boolean);
  const blocks = [
    { x: 462, top: 372, h: 96, pos: 2 },
    { x: 578, top: 322, h: 146, pos: 1 },
    { x: 694, top: 398, h: 70, pos: 3 },
  ];
  order.forEach((row, i) => {
    const b = blocks[i];
    const w = 96;
    // Car above the block
    drawCar(ctx, b.x + w / 2, b.top - 6, row.pos === 1 ? 152 : 124, row.color, row.accent, {
      plate: row.name, name: null,
    });
    // Block
    const grad = ctx.createLinearGradient(0, b.top, 0, b.top + b.h);
    grad.addColorStop(0, row.pos === 1 ? '#8a6d1f' : '#3a4468');
    grad.addColorStop(1, '#1c2444');
    ctx.fillStyle = grad;
    ctx.fillRect(b.x, b.top, w, b.h);
    ctx.strokeStyle = row.pos === 1 ? UI.accent : 'rgba(160,180,230,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, b.top, w, b.h);
    label(ctx, `${row.pos}`, b.x + w / 2, b.top + 44, 38, '#ffffff', 'center');
    label(ctx, row.name, b.x + w / 2, b.top + b.h - 12, 16,
      row.isPlayer ? UI.accent : UI.ink, 'center');
  });
  label(ctx, 'PODIUM', W / 2, 512, 18, UI.dim, 'center');
  const stars = '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars);
  label(ctx, stars, W / 2, 566, 46, r.stars ? UI.accent : UI.dim, 'center');
}

function drawClassification(ctx, r) {
  panel(ctx, 24, 128, 420, 452, 14);
  label(ctx, 'CLASSIFICATION', 44, 164, 22, UI.cyan);
  label(ctx, 'GAP', 330, 164, 15, UI.dim, 'right');
  label(ctx, 'PTS', 424, 164, 15, UI.dim, 'right');
  r.rows.forEach((row, i) => {
    const y = 186 + i * 48;
    if (row.isPlayer) {
      roundRect(ctx, 34, y - 28, 400, 42, 9);
      ctx.fillStyle = 'rgba(255,210,62,0.24)';
      ctx.fill();
      ctx.strokeStyle = UI.accent;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    label(ctx, `${row.pos}`, 52, y, 24, row.isPlayer ? UI.accent : '#ffffff');
    ctx.fillStyle = row.color;
    ctx.fillRect(84, y - 20, 20, 20);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.strokeRect(84, y - 20, 20, 20);
    label(ctx, row.name, 116, y, 22, row.isPlayer ? '#ffffff' : UI.ink);
    const gap = row.pos === 1 ? fmtTime(r.totalTime) : row.lapsDown > 0 ? `+${row.lapsDown} LAP` : fmtGap(row.gap);
    label(ctx, gap, 330, y, 19, UI.dim, 'right');
    label(ctx, `+${row.points}`, 424, y, 20, UI.accent, 'right');
  });
}

function drawReport(ctx, r) {
  panel(ctx, 836, 128, 420, 452, 14);
  label(ctx, 'RACE REPORT', 856, 164, 22, UI.cyan);
  let y = 202;
  label(ctx, 'LAP TIMES', 856, y, 16, UI.dim);
  y += 30;
  r.lapTimes.forEach((t, i) => {
    const isBest = r.bestLap != null && Math.abs(t - r.bestLap) < 0.005;
    label(ctx, `Lap ${i + 1}`, 856, y, 19, UI.ink);
    label(ctx, `${fmtTime(t)}${isBest ? '  ★ BEST' : ''}`, 1236, y, 19,
      isBest ? UI.accent : '#ffffff', 'right');
    y += 30;
  });
  y += 8;
  label(ctx, 'SECTOR SPLITS (FINAL LAP)', 856, y, 16, UI.dim);
  y += 30;
  r.sectorTimes.forEach((t, i) => {
    label(ctx, `Sector ${i + 1}`, 856, y, 19, UI.ink);
    label(ctx, t > 0 ? `${t.toFixed(2)}s` : '--', 1236, y, 19, '#ffffff', 'right');
    y += 30;
  });
  y += 10;
  label(ctx, `POINTS +${r.points}    CREDITS +${r.creditsEarned} cr`, 856, y, 21, UI.accent);
  y += 42;
  label(ctx, 'ANALYSIS', 856, y, 16, UI.dim);
  y += 28;
  for (const line of wrapText(r.analysis, 34)) {
    label(ctx, line, 856, y, 18, '#ffffff');
    y += 26;
  }
}

function wrapText(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > maxChars) {
      lines.push(line.trim());
      line = word;
    } else {
      line += ' ' + word;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

function resultButton(ctx, buttons, mouse, id, x, y, w, h, text, fill, ink) {
  buttons.push({ id, x, y, w, h });
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  if (mouse && mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  label(ctx, text, x + w / 2, y + h / 2 + 8, 21, ink, 'center');
}
