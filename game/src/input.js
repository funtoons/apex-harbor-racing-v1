// Keyboard + mouse input. Keys drive; the mouse clicks menus and can hold
// the on-screen steer / GAS / BRK buttons drawn by the HUD.
import { W, H } from './config.js';

export function createInput() {
  return {
    left: false, right: false, up: false, down: false,
    drift: false, nitro: false,
    mouse: { x: -99, y: -99, down: false },
    keys: new Set(),
  };
}

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ShiftLeft: 'drift', ShiftRight: 'drift', Space: 'drift',
  KeyN: 'nitro', ControlLeft: 'nitro', ControlRight: 'nitro',
};

export function attachKeyboard(input, onAction) {
  window.addEventListener('keydown', (e) => {
    const field = KEYMAP[e.code];
    if (field) { input[field] = true; e.preventDefault(); }
    if (!e.repeat) {
      input.keys.add(e.code);
      onAction(e.code);
    }
  });
  window.addEventListener('keyup', (e) => {
    const field = KEYMAP[e.code];
    if (field) input[field] = false;
    input.keys.delete(e.code);
  });
  window.addEventListener('blur', () => {
    input.left = input.right = input.up = input.down = input.drift = input.nitro = false;
    input.mouse.down = false;
  });
}

export function canvasPoint(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * W,
    y: ((clientY - r.top) / r.height) * H,
  };
}

export function attachMouse(canvas, input, onClick) {
  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPoint(canvas, e.clientX, e.clientY);
    input.mouse.x = p.x; input.mouse.y = p.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = canvasPoint(canvas, e.clientX, e.clientY);
    input.mouse.x = p.x; input.mouse.y = p.y; input.mouse.down = true;
    onClick(p.x, p.y);
  });
  window.addEventListener('mouseup', () => { input.mouse.down = false; });
  canvas.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    const p = canvasPoint(canvas, t.clientX, t.clientY);
    input.mouse.x = p.x; input.mouse.y = p.y; input.mouse.down = true;
    onClick(p.x, p.y);
    e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    const t = e.changedTouches[0];
    const p = canvasPoint(canvas, t.clientX, t.clientY);
    input.mouse.x = p.x; input.mouse.y = p.y;
    e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('touchend', () => { input.mouse.down = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}

// On-screen driving buttons (also drawn by hud.js from these rects).
export const DRIVE_BUTTONS = [
  { id: 'left', x: 196, y: 636, w: 62, h: 62, text: '◀' },
  { id: 'right', x: 268, y: 636, w: 62, h: 62, text: '▶' },
  { id: 'down', x: 950, y: 636, w: 74, h: 62, text: 'BRK' },
  { id: 'up', x: 1034, y: 636, w: 74, h: 62, text: 'GAS' },
  { id: 'nitro', x: 1118, y: 636, w: 74, h: 62, text: 'N₂O' },
];

export function applyMouseDrive(input) {
  if (!input.mouse.down) return;
  for (const b of DRIVE_BUTTONS) {
    const { x, y } = input.mouse;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) input[b.id] = true;
  }
}

// Per-frame sync: a drive field is on only while its key is physically
// held or the mouse is held inside the matching on-screen button. This
// prevents a released mouse button from leaving GAS stuck on.
export function syncDriveInput(input) {
  for (const b of DRIVE_BUTTONS) {
    const keyHeld = [...input.keys].some((code) => KEYMAP[code] === b.id);
    input[b.id] = keyHeld;
  }
  applyMouseDrive(input);
}
