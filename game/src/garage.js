// Garage + main menu screens: 12-event championship map, six cars with
// stat bars, five-level upgrades, credits/stars, saved build and settings.
// Every clickable region is pushed into `buttons` for the mouse handler.
import { W, H, UI } from './config.js';
import { TRACKS } from './tracks.js';
import { CARS } from './cars.js';
import {
  UPGRADES, eventUnlocked, maxStars, savedBuildLabel, totalStars, upgradeCost,
} from './championship.js';
import { drawCar } from './render-cars.js';
import { bar, label, panel, roundRect } from './utils.js';

export function drawGarage(ctx, profile, buttons, mouse) {
  drawBackdrop(ctx);
  label(ctx, 'APEX HARBOR GARAGE', 24, 52, 40, '#ffffff');
  label(ctx, `★ ${totalStars(profile)}/${maxStars()}   ${profile.credits.toLocaleString('en-US')} cr   ${profile.points} pts   ${profile.wins} wins`,
    W - 24, 50, 24, UI.accent, 'right');

  drawEventMap(ctx, profile, buttons, mouse);
  drawCarGrid(ctx, profile, buttons, mouse);
  drawUpgrades(ctx, profile, buttons, mouse);
  drawSettingsAndStart(ctx, profile, buttons, mouse);
  label(ctx, 'Click an event and a car, buy upgrades, then START RACE · Esc back to menu',
    W / 2, H - 12, 15, UI.dim, 'center');
}

function drawBackdrop(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0a1230');
  grad.addColorStop(0.6, '#101c44');
  grad.addColorStop(1, '#1a1030');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Harbor skyline silhouette + water lights along the bottom.
  ctx.fillStyle = 'rgba(6,10,24,0.85)';
  const heights = [90, 150, 70, 190, 110, 160, 80, 200, 120, 90, 170, 100, 140, 75, 185, 115];
  heights.forEach((h, i) => ctx.fillRect(i * 82, H - h, 64, h));
  ctx.fillStyle = 'rgba(255,210,110,0.8)';
  for (let i = 0; i < 110; i++) {
    const x = (i * 173) % W;
    const y = H - 18 - ((i * 97) % 150);
    ctx.fillRect(x, y, 3, 4);
  }
  ctx.fillStyle = 'rgba(5,8,20,0.55)';
  ctx.fillRect(0, 0, W, H);
}

function drawEventMap(ctx, profile, buttons, mouse) {
  panel(ctx, 18, 72, 438, 560, 14);
  label(ctx, 'CHAMPIONSHIP · 12 EVENTS', 36, 106, 21, UI.cyan);
  TRACKS.forEach((track, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 32 + col * 212;
    const y = 120 + row * 84;
    const w = 200;
    const h = 76;
    const unlocked = eventUnlocked(profile, i);
    const selected = profile.selectedEvent === i;
    buttons.push({ id: `event:${i}`, x, y, w, h });
    roundRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = selected ? 'rgba(255,210,62,0.22)' : 'rgba(16,24,52,0.85)';
    ctx.fill();
    ctx.strokeStyle = selected ? UI.accent : hovered(mouse, x, y, w, h) ? UI.cyan : 'rgba(140,170,255,0.35)';
    ctx.lineWidth = selected ? 3 : 1.6;
    ctx.stroke();
    ctx.fillStyle = track.accent;
    ctx.fillRect(x, y, 7, h);
    label(ctx, `${i + 1}. ${track.name}`, x + 16, y + 26, 16, unlocked ? '#ffffff' : UI.dim);
    label(ctx, unlocked ? `${track.weather.toUpperCase()} · ${track.laps} LAPS · LV${track.diff}` : 'LOCKED — finish previous',
      x + 16, y + 48, 13, UI.dim);
    const stars = profile.stars[i];
    label(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), x + 16, y + 69, 16,
      stars ? UI.accent : 'rgba(174,186,221,0.6)');
    if (profile.finished[i]) label(ctx, '✓', x + w - 14, y + 26, 18, UI.green, 'right');
  });
}

function drawCarGrid(ctx, profile, buttons, mouse) {
  panel(ctx, 470, 72, 792, 312, 14);
  label(ctx, 'CHOOSE YOUR CAR', 490, 106, 21, UI.cyan);
  label(ctx, `SAVED BUILD: ${savedBuildLabel(profile, CARS[profile.selectedCar].name)}`,
    W - 38, 106, 16, UI.accent, 'right');
  CARS.forEach((car, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 486 + col * 260;
    const y = 120 + row * 130;
    const w = 248;
    const h = 120;
    const selected = profile.selectedCar === i;
    buttons.push({ id: `car:${i}`, x, y, w, h });
    roundRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = selected ? 'rgba(55,224,255,0.16)' : 'rgba(16,24,52,0.85)';
    ctx.fill();
    ctx.strokeStyle = selected ? UI.cyan : hovered(mouse, x, y, w, h) ? UI.accent : 'rgba(140,170,255,0.35)';
    ctx.lineWidth = selected ? 3 : 1.6;
    ctx.stroke();
    drawCar(ctx, x + 70, y + 88, 104, car.color, car.accent, { plate: car.name.split(' ')[0] });
    label(ctx, car.name, x + 132, y + 30, 17, '#ffffff');
    label(ctx, `${car.topKmh} km/h`, x + 132, y + 50, 14, UI.dim);
    const stats = [['SPD', car.topKmh / 320], ['ACC', car.accel], ['GRP', car.grip], ['NIT', car.nitro]];
    stats.forEach(([name, v], s) => {
      const sy = y + 62 + s * 14;
      label(ctx, name, x + 132, sy + 4, 11, UI.dim);
      bar(ctx, x + 164, sy - 4, 72, 8, v, car.color);
    });
  });
}

function drawUpgrades(ctx, profile, buttons, mouse) {
  panel(ctx, 470, 396, 524, 236, 14);
  label(ctx, 'UPGRADES · 5 LEVELS EACH', 490, 430, 20, UI.cyan);
  UPGRADES.forEach((up, i) => {
    const y = 448 + i * 60;
    const level = profile.upgrades[up.key];
    const cost = upgradeCost(profile, up.key);
    label(ctx, up.name, 490, y + 24, 19, '#ffffff');
    label(ctx, up.desc, 490, y + 46, 13, UI.dim);
    for (let p = 0; p < 5; p++) {
      roundRect(ctx, 650 + p * 34, y + 4, 28, 20, 5);
      ctx.fillStyle = p < level ? UI.accent : 'rgba(255,255,255,0.14)';
      ctx.fill();
    }
    label(ctx, `Lv${level}/5`, 650, y + 46, 14, UI.dim);
    const bx = 836;
    const bw = 140;
    const bh = 42;
    buttons.push({ id: `upgrade:${up.key}`, x: bx, y, w: bw, h: bh });
    const afford = cost != null && profile.credits >= cost;
    roundRect(ctx, bx, y, bw, bh, 10);
    ctx.fillStyle = cost == null ? 'rgba(61,255,142,0.25)' : afford ? 'rgba(255,210,62,0.9)' : 'rgba(90,100,130,0.5)';
    ctx.fill();
    label(ctx, cost == null ? 'MAXED' : `BUY ${cost} cr`, bx + bw / 2, y + 28, 17,
      afford ? '#14161e' : '#ffffff', 'center');
    void mouse;
  });
}

function drawSettingsAndStart(ctx, profile, buttons, mouse) {
  panel(ctx, 1008, 396, 254, 236, 14);
  label(ctx, 'SETTINGS', 1026, 430, 20, UI.cyan);
  const rows = [
    ['setting:sound', `SOUND ${profile.settings.sound ? 'ON' : 'OFF'}`],
    ['setting:quality', `QUALITY ${profile.settings.quality.toUpperCase()}`],
    ['setting:shake', `CAM SHAKE ${profile.settings.shake ? 'ON' : 'OFF'}`],
  ];
  rows.forEach(([id, text], i) => {
    const x = 1026;
    const y = 444 + i * 40;
    buttons.push({ id, x, y, w: 218, h: 34 });
    roundRect(ctx, x, y, 218, 34, 8);
    ctx.fillStyle = hovered(mouse, x, y, 218, 34) ? 'rgba(55,224,255,0.25)' : 'rgba(16,24,52,0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,170,255,0.4)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    label(ctx, text, x + 12, y + 23, 15, UI.ink);
  });
  buttons.push({ id: 'start', x: 1026, y: 566, w: 218, h: 52 });
  roundRect(ctx, 1026, 566, 218, 52, 12);
  ctx.fillStyle = UI.green;
  ctx.fill();
  label(ctx, '▶ START RACE', 1135, 601, 23, '#0c1a10', 'center');
}

const hovered = (mouse, x, y, w, h) =>
  mouse && mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;

// Main menu drawn over the live race scene backdrop.
export function drawMenu(ctx, profile, buttons, mouse) {
  const grad = ctx.createLinearGradient(0, 0, W * 0.72, 0);
  grad.addColorStop(0, 'rgba(4,7,20,0.88)');
  grad.addColorStop(1, 'rgba(4,7,20,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  label(ctx, 'APEX', 56, 150, 96, '#ffffff');
  label(ctx, 'HARBOR', 56, 240, 96, UI.accent);
  label(ctx, 'NIGHT CIRCUIT CHAMPIONSHIP', 60, 282, 25, UI.cyan);
  const track = TRACKS[profile.selectedEvent];
  const car = CARS[profile.selectedCar];
  label(ctx, `EVENT ${profile.selectedEvent + 1}/12 · ${track.name} · ${track.laps} LAPS`, 60, 330, 20, '#ffffff');
  label(ctx, `${car.name} · ${savedBuildLabel(profile, car.name)}`, 60, 360, 17, UI.dim);
  label(ctx, `★ ${totalStars(profile)}/${maxStars()} · ${profile.credits.toLocaleString('en-US')} cr · ${profile.points} pts`,
    60, 390, 18, UI.accent);

  menuButton(ctx, buttons, mouse, 'start', 56, 424, 320, 62, '▶  START RACE', UI.green, '#0c1a10');
  menuButton(ctx, buttons, mouse, 'garage', 56, 500, 320, 62, '⚙  GARAGE / EVENTS', 'rgba(16,24,52,0.92)', '#ffffff');
  label(ctx, 'Arrows/WASD drive · Shift drift · N nitro', 60, 606, 17, UI.ink);
  label(ctx, 'Mouse: click menus, hold GAS / BRK / ◀ ▶', 60, 634, 17, UI.dim);
  label(ctx, '12 events · 6 cars · 7 rivals · podium or nothing', 60, 676, 16, UI.dim);
}

function menuButton(ctx, buttons, mouse, id, x, y, w, h, text, fill, ink) {
  buttons.push({ id, x, y, w, h });
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  if (hovered(mouse, x, y, w, h)) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  label(ctx, text, x + w / 2, y + h / 2 + 9, 25, ink, 'center');
}
