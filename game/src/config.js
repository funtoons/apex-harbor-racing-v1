// Shared constants for the whole game: canvas size, road geometry, palette.
export const W = 1280;
export const H = 720;

export const SEG_LEN = 200;        // world units per road segment
export const ROAD_W = 2100;        // half-width of the road in world units
export const CAM_H = 1150;         // camera height above the road
export const CAM_DEPTH = 0.84;     // perspective depth (1 / tan(fov/2))
export const PLAYER_Z = CAM_H * CAM_DEPTH;
export const DRAW_DIST = 110;      // segments drawn ahead (high quality)
export const DRAW_DIST_LOW = 70;
export const RUMBLE = 3;           // segments per rumble-strip band
export const LANES = 3;
export const MAX_SPEED = SEG_LEN * 62; // world units per second at ratio 1

export const FONT = '"Arial Black", Arial, system-ui, sans-serif';
export const FONT_UI = 'Arial, system-ui, sans-serif';

export const UI = {
  ink: '#f4f7ff',
  dim: '#aebadd',
  panel: 'rgba(7,11,26,0.78)',
  panelEdge: 'rgba(140,170,255,0.45)',
  accent: '#ffd23e',
  cyan: '#37e0ff',
  red: '#ff4757',
  green: '#3dff8e',
};

export const RIVAL_NAMES = ['VEX', 'MIRA', 'KOBALT', 'SABLE', 'ORIN', 'PIKE', 'JUNO'];
export const PLAYER_NAME = 'YOU';
