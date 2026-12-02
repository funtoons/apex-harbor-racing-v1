// Live standings tower: all eight drivers, gaps to the leader, player row
// highlighted. Also used (in table form) by the results report.
import { UI } from './config.js';
import { computeStandings } from './race.js';
import { fmtGap, label, panel, roundRect } from './utils.js';

export function drawStandings(ctx, state, x, y, w) {
  const rows = computeStandings(state);
  const rowH = 27;
  const h = 34 + rows.length * rowH + 8;
  panel(ctx, x, y, w, h, 12);
  label(ctx, 'LIVE POSITIONS', x + 12, y + 24, 14, UI.dim);
  label(ctx, 'GAP', x + w - 12, y + 24, 14, UI.dim, 'right');
  rows.forEach((row, i) => {
    const ry = y + 34 + i * rowH;
    if (row.isPlayer) {
      roundRect(ctx, x + 5, ry + 1, w - 10, rowH - 3, 7);
      ctx.fillStyle = 'rgba(255,210,62,0.28)';
      ctx.fill();
      ctx.strokeStyle = UI.accent;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    label(ctx, `${row.pos}`, x + 14, ry + 20, 17, row.isPlayer ? UI.accent : UI.ink);
    ctx.fillStyle = row.color;
    ctx.fillRect(x + 38, ry + 6, 14, 14);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 38, ry + 6, 14, 14);
    label(ctx, row.name, x + 60, ry + 20, 16, row.isPlayer ? '#ffffff' : UI.ink);
    const gapText = row.pos === 1 ? 'LEADER' : row.lapsDown > 0 ? `+${row.lapsDown} LAP` : fmtGap(row.gap);
    label(ctx, gapText, x + w - 12, ry + 20, 15, UI.dim, 'right');
  });
  return h;
}
