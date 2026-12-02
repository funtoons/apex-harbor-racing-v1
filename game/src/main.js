// Boot + screen flow: menu (over a live scene), garage, race, results.
// Wires input, audio, persistence and the deterministic shot modes together.
import { MAX_SPEED, SEG_LEN } from './config.js';
import { loadProfile, saveProfile } from './storage.js';
import { buyUpgrade, eventUnlocked } from './championship.js';
import { createInput, attachKeyboard, attachMouse, syncDriveInput } from './input.js';
import { createAudio } from './audio.js';
import { createRace, updateRace } from './race.js';
import { renderScene } from './render-road.js';
import { drawParticles } from './particles.js';
import { drawWeather } from './weather.js';
import { drawHUD } from './hud.js';
import { drawGarage, drawMenu } from './garage.js';
import { drawResults } from './results.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const app = {
  profile: loadProfile(),
  screen: 'menu',
  state: null,
  buttons: [],
  shot: new URLSearchParams(location.search).get('shot'),
};
const input = createInput();
const audio = createAudio(app.profile.settings);

function demoState() {
  const state = createRace(app.profile, app.profile.selectedEvent, app.profile.selectedCar);
  state.awardEnabled = false;
  state.phase = 'racing';
  state.countdown = 0;
  state.player.speed = MAX_SPEED * 0.72;
  state.player.nitroOn = true;
  state.player.nitro = 0.8;
  state.rivals.forEach((rival, i) => {
    rival.z = (10 + i * 9) * SEG_LEN;
    rival.speed = MAX_SPEED * 0.7;
    rival.lap = 1;
  });
  state.position = 5;
  return state;
}

app.state = demoState();
if (app.shot) applyShot(app, app.shot);

function startRace(eventIndex) {
  app.profile.selectedEvent = eventIndex;
  saveProfile(app.profile);
  app.state = createRace(app.profile, eventIndex, app.profile.selectedCar);
  app.screen = 'race';
  audio.ensure();
}

function goMenu() {
  app.state = demoState();
  app.screen = 'menu';
}

function handleAction(id) {
  audio.ensure();
  if (id === 'start') { audio.click(); startRace(app.profile.selectedEvent); return; }
  if (id === 'garage') { audio.click(); app.screen = 'garage'; return; }
  if (id === 'menu') { audio.click(); goMenu(); return; }
  if (id === 'mute') {
    app.profile.settings.sound = !app.profile.settings.sound;
    audio.setMuted(!app.profile.settings.sound);
    saveProfile(app.profile);
    return;
  }
  if (id === 'next') {
    const next = Math.min(11, app.state.eventIndex + 1);
    audio.click();
    startRace(next);
    return;
  }
  if (id === 'retry') { audio.click(); startRace(app.state.eventIndex); return; }
  if (id.startsWith('event:')) {
    const i = Number(id.slice(6));
    if (eventUnlocked(app.profile, i)) {
      app.profile.selectedEvent = i;
      saveProfile(app.profile);
      audio.click();
    }
    return;
  }
  if (id.startsWith('car:')) {
    app.profile.selectedCar = Number(id.slice(4));
    saveProfile(app.profile);
    audio.click();
    return;
  }
  if (id.startsWith('upgrade:')) {
    if (buyUpgrade(app.profile, id.slice(8))) {
      saveProfile(app.profile);
      audio.buy();
    } else {
      audio.click();
    }
    return;
  }
  if (id.startsWith('setting:')) {
    const key = id.slice(8);
    if (key === 'sound') {
      app.profile.settings.sound = !app.profile.settings.sound;
      audio.setMuted(!app.profile.settings.sound);
    } else if (key === 'quality') {
      app.profile.settings.quality = app.profile.settings.quality === 'high' ? 'low' : 'high';
    } else if (key === 'shake') {
      app.profile.settings.shake = !app.profile.settings.shake;
    }
    saveProfile(app.profile);
    audio.click();
  }
}

attachMouse(canvas, input, (x, y) => {
  // Topmost (last drawn) button wins.
  for (let i = app.buttons.length - 1; i >= 0; i--) {
    const b = app.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      handleAction(b.id);
      return;
    }
  }
  audio.ensure();
});

attachKeyboard(input, (code) => {
  audio.ensure();
  if (code === 'KeyM') { handleAction('mute'); return; }
  if (app.screen === 'menu') {
    if (code === 'Enter' || code === 'Space') startRace(app.profile.selectedEvent);
    if (code === 'KeyG') app.screen = 'garage';
  } else if (app.screen === 'garage') {
    if (code === 'Enter') startRace(app.profile.selectedEvent);
    if (code === 'Escape') goMenu();
  } else if (app.screen === 'race') {
    if (code === 'KeyP') app.state.paused = !app.state.paused;
    if (code === 'KeyR') startRace(app.state.eventIndex);
    if (code === 'KeyG') app.screen = 'garage';
    if (code === 'Escape') goMenu();
  } else if (app.screen === 'results') {
    if (code === 'Enter') handleAction('next');
    if (code === 'KeyR') handleAction('retry');
    if (code === 'KeyG') app.screen = 'garage';
    if (code === 'Escape') goMenu();
  }
});

function advanceDemo(dt) {
  const state = app.state;
  state.time += dt;
  state.player.z = (state.player.z + state.player.speed * dt) % state.trackLength;
  state.skyOffset += dt * 6;
  for (const rival of state.rivals) {
    rival.z = (rival.z + rival.speed * dt) % state.trackLength;
  }
}

function draw() {
  app.buttons = [];
  if (app.screen === 'garage') {
    drawGarage(ctx, app.profile, app.buttons, input.mouse);
  } else if (app.screen === 'results' && app.state.results) {
    drawResults(ctx, app.state, app.buttons, input.mouse);
  } else if (app.screen === 'race') {
    renderScene(ctx, app.state);
    drawParticles(ctx, app.state);
    drawWeather(ctx, app.state);
    drawHUD(ctx, app.state, input, app.buttons);
  } else {
    renderScene(ctx, app.state);
    drawWeather(ctx, app.state);
    drawMenu(ctx, app.profile, app.buttons, input.mouse);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, Math.max(0, (now - last) / 1000));
  last = now;
  if (!app.shot) {
    if (app.screen === 'race') {
      syncDriveInput(input);
      updateRace(app.state, dt, input, audio);
      if (app.state.phase === 'finished' && app.state.finishDelay > 1.7) {
        app.screen = 'results';
      }
    } else if (app.screen === 'menu') {
      advanceDemo(dt);
    }
  }
  draw();
  requestAnimationFrame(frame);
}

draw();
requestAnimationFrame(frame);
