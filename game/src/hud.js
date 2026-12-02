// Race HUD: big lap / position / speed readouts, event banner, times and
// splits, nitro + tyre meters, corner warning, minimap, standings tower
// and the on-screen mouse driving buttons. Kept to the edges so the road
// center stays clear.
import { W, H, UI } from './config.js';
import { curveAhead } from './road.js';
import { advisedSpeed, curveName } from './tracks.js';
import { speedKmh, speedRatio } from './physics.js';
import { raceProgressRatio } from './race.js';
import { totalStars, maxStars } from './championship.js';
import { DRIVE_BUTTONS } from './input.js';
import { drawMinimap } from './minimap.js';
import { drawStandings } from './standings.js';
import { bar, fmtSplit, fmtTime, label, panel, roundRect } from './utils.js';

export function drawHUD(ctx, state, input, buttons) {
  const profile = state.profile;
  const p = state.player;

  // --- top-left: event, lap, position, times ---
  panel(ctx, 18, 16, 318, 132, 14);
  label(ctx, `EVENT ${state.eventIndex + 1}/12 · ${state.track.name}`, 34, 46, 19, UI.cyan);
  label(ctx, `LAP ${Math.min(p.lap, state.track.laps)}/${state.track.laps}`, 34, 96, 38, '#ffffff');
  label(ctx, `POS ${state.position}/8`, 192, 96, 38, UI.accent);
  const splitText = state.split != null ? `  ${fmtSplit(state.split)}` : '';
  label(ctx, `TIME ${fmtTime(state.time)}   BEST ${fmtTime(state.bestLap)}${splitText}`, 34, 130, 17, UI.dim);
  // Race progress strip
  bar(ctx, 34, 138, 286, 6, raceProgressRatio(state), UI.green);

  // --- championship wallet, small, above the minimap ---
  panel(ctx, 18, 404, 212, 40, 10);
  label(ctx, `★ ${totalStars(profile)}/${maxStars()} · ${profile.credits.toLocaleString('en-US')} cr · ${profile.points} pts`,
    30, 431, 16, UI.accent);

  // --- minimap bottom-left ---
  drawMinimap(ctx, state, 18, 452, 212, 168);

  // --- standings tower top-right ---
  drawStandings(ctx, state, W - 234, 16, 216);

  // --- speed + meters bottom-right ---
  panel(ctx, W - 278, 438, 260, 182, 14);
  const kmh = speedKmh(state);
  label(ctx, `${kmh}`, W - 262, 522, 82, '#ffffff');
  ctx.font = '82px "Arial Black", Arial, sans-serif';
  label(ctx, 'km/h', W - 262 + ctx.measureText(`${kmh}`).width + 10, 522, 24, UI.dim);
  label(ctx, 'NITRO', W - 262, 554, 15, UI.cyan);
  bar(ctx, W - 196, 540, 162, 16, p.nitro, p.nitroOn ? '#7df3ff' : UI.cyan);
  label(ctx, 'TYRES', W - 262, 584, 15, UI.dim);
  bar(ctx, W - 196, 570, 162, 16, p.tyres, p.tyres > 0.55 ? UI.green : p.tyres > 0.38 ? UI.accent : UI.red);
  const status = p.drifting ? 'DRIFT!' : p.offroad ? 'OFF ROAD!' : p.nitroOn ? 'NITRO!' : '';
  if (status) label(ctx, status, W - 262, 612, 19, p.offroad ? UI.red : UI.accent);

  // --- corner warning top-center ---
  const ahead = curveAhead(state.segments, p.z, 46);
  if (Math.abs(ahead) >= 3.4 && speedRatio(state) > 0.3 && state.phase === 'racing') {
    const arrow = ahead > 0 ? '▶' : '◀';
    panel(ctx, W / 2 - 158, 16, 316, 58, 12);
    label(ctx, `${arrow} ${curveName(ahead)} ${advisedSpeed(ahead)}`, W / 2, 56, 32,
      Math.abs(ahead) >= 5 ? UI.red : UI.accent, 'center');
  }

  // --- menu / mute buttons top-center under the warning slot ---
  drawHudButton(ctx, buttons, 'menu', W / 2 - 108, 82, 100, 34, '☰ MENU');
  drawHudButton(ctx, buttons, 'mute', W / 2 + 8, 82, 100, 34, profile.settings.sound ? '♪ SOUND' : '♪ MUTED');

  // --- center messages: countdown, GO, lap, contact ---
  if (state.phase === 'countdown') {
    const n = Math.ceil(state.countdown);
    const text = n > 0 ? `${n}` : 'GO!';
    ctx.font = `150px "Arial Black", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillText(text, W / 2 + 5, 330 + 5);
    ctx.fillStyle = n > 0 ? UI.red : UI.green;
    ctx.fillText(text, W / 2, 330);
    label(ctx, `${state.track.name} · ${state.track.laps} LAPS · ${state.car.name}`, W / 2, 382, 24, '#ffffff', 'center');
    label(ctx, 'Hold ↑ / GAS to launch · Shift drift · N nitro', W / 2, 414, 18, UI.dim, 'center');
  } else if (state.messageT > 0 && state.message) {
    const size = state.message.length > 14 ? 34 : 58;
    label(ctx, state.message, W / 2, 196, size,
      state.message.includes('CONTACT') ? UI.red : UI.accent, 'center');
  }

  if (state.paused) {
    ctx.fillStyle = 'rgba(4,6,16,0.62)';
    ctx.fillRect(0, 0, W, H);
    label(ctx, 'PAUSED', W / 2, 320, 72, '#ffffff', 'center');
    label(ctx, 'P resume · R restart · G garage · Esc menu', W / 2, 372, 22, UI.dim, 'center');
  }

  drawDriveButtons(ctx, input);
}

function drawHudButton(ctx, buttons, id, x, y, w, h, text) {
  buttons.push({ id, x, y, w, h });
  roundRect(ctx, x, y, w, h, 9);
  ctx.fillStyle = 'rgba(7,11,26,0.72)';
  ctx.fill();
  ctx.strokeStyle = UI.panelEdge;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2 + 6, 15, UI.ink, 'center');
}

function drawDriveButtons(ctx, input) {
  for (const b of DRIVE_BUTTONS) {
    const active = input && input[b.id];
    roundRect(ctx, b.x, b.y, b.w, b.h, 14);
    ctx.fillStyle = active ? 'rgba(255,210,62,0.5)' : 'rgba(7,11,26,0.55)';
    ctx.fill();
    ctx.strokeStyle = active ? UI.accent : UI.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, b.text, b.x + b.w / 2, b.y + b.h / 2 + 9, b.text.length > 1 ? 20 : 26,
      active ? '#14161e' : UI.ink, 'center');
  }
}
