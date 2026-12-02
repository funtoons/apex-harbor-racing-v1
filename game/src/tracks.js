// The 12 championship events. Each has its own layout pattern, palette,
// weather, scenery theme and difficulty. Pattern rows are
// [enter, hold, leave, curve, hill] in segments / curve units / world height.
const T = (name, sub, laps, weather, theme, diff, sky, ground, road, accent, pattern, desc) =>
  ({ name, sub, laps, weather, theme, diff, sky, ground, road, accent, pattern, desc });

export const TRACKS = [
  T('HARBOR LOOP', 'Port of Lights', 3, 'dusk', 'harbor', 1,
    ['#1b2a5e', '#7a3f7d', '#ff9a5c'], ['#17351f', '#12301b'], ['#3a3f4d', '#343945'], '#ffd23e',
    [[25, 25, 25, 2, 8], [30, 30, 30, -3, -6], [20, 20, 20, 4, 14], [35, 35, 35, -2, -10], [25, 25, 25, 5, 6], [30, 30, 30, -4, -4]],
    'Cranes, containers and a fast harbor sweep. Learn the ropes.'),
  T('NEON DOCKS', 'Container Maze', 3, 'night', 'neon', 2,
    ['#050818', '#101b4d', '#2b1a5e'], ['#0d1b2e', '#0a1626'], ['#2e3348', '#282d40'], '#37e0ff',
    [[20, 20, 20, -4, 4], [25, 25, 25, 5, -4], [18, 18, 18, -6, 8], [30, 30, 30, 3, -8], [22, 22, 22, 6, 2], [28, 28, 28, -5, 6]],
    'Tight dock roads under neon signs. Drift the container chicanes.'),
  T('CLIFFSIDE RUN', 'Sea Wall', 3, 'clear', 'cliff', 3,
    ['#2a6db5', '#7db8e8', '#cfe9ff'], ['#3f6b35', '#35602c'], ['#4a4a52', '#43434b'], '#ff8c42',
    [[30, 30, 30, 3, 26], [25, 25, 25, -5, 18], [35, 35, 35, 4, -30], [20, 20, 20, -6, -12], [30, 30, 30, 2, 22], [25, 25, 25, -3, -16]],
    'Big climbs and blind crests above the sea. Brake before the drop.'),
  T('DESERT MIRAGE', 'Salt Flats', 3, 'clear', 'desert', 3,
    ['#3a7bd5', '#f2c14e', '#ffe3a3'], ['#c99a55', '#bd8c48'], ['#55504a', '#4d4842'], '#ff4757',
    [[40, 40, 40, 2, 6], [25, 25, 25, -6, -4], [45, 45, 45, 1, 10], [20, 20, 20, 6, -6], [35, 35, 35, -3, 4], [25, 25, 25, -5, -8]],
    'Long straights, sudden hairpins, heat shimmer on the horizon.'),
  T('RAIN CITY GP', 'Downtown Downpour', 3, 'rain', 'city', 4,
    ['#0a1226', '#1c2c52', '#33507e'], ['#14202e', '#101a26'], ['#262c3a', '#212734'], '#37e0ff',
    [[22, 22, 22, 5, 4], [28, 28, 28, -4, -4], [18, 18, 18, 6, 8], [32, 32, 32, -3, -6], [24, 24, 24, -6, 2], [26, 26, 26, 4, -2]],
    'Wet city streets, spray and headlights. Grip is a rumor here.'),
  T('VOLCANO RIM', 'Ash Ridge', 3, 'dusk', 'volcano', 5,
    ['#2b0f1e', '#7d2438', '#ff7a3c'], ['#33231f', '#2b1d19'], ['#40383a', '#383032'], '#ffb03a',
    [[25, 25, 25, -5, 20], [30, 30, 30, 4, 14], [20, 20, 20, 6, -18], [35, 35, 35, -3, -22], [22, 22, 22, -6, 10], [28, 28, 28, 5, -8]],
    'A rim road over glowing cracks. The mountain sets the pace.'),
  T('FOREST SPRINT', 'Pine Tunnel', 3, 'clear', 'forest', 4,
    ['#1d4e6b', '#5d9e7a', '#d8f3c9'], ['#1e4d2a', '#184023'], ['#41464a', '#3a3f43'], '#3dff8e',
    [[20, 20, 20, 6, 10], [24, 24, 24, -6, -8], [18, 18, 18, 5, 14], [28, 28, 28, -4, -12], [22, 22, 22, 6, 4], [26, 26, 26, -5, -6]],
    'Fast slaloms between pines. Commit early, lift late.'),
  T('ICE HARBOR', 'Frozen Docks', 3, 'snow', 'ice', 6,
    ['#16283f', '#3d5a7a', '#a8c8e0'], ['#cfe0ee', '#bdd2e6'], ['#4a5566', '#424e5e'], '#9be7ff',
    [[28, 28, 28, 3, 6], [22, 22, 22, -5, -4], [30, 30, 30, 4, 8], [20, 20, 20, -6, -6], [26, 26, 26, 5, 2], [24, 24, 24, -4, -2]],
    'Frozen harbor roads. Every input arrives half a second late.'),
  T('SUNSET CAUSEWAY', 'Bay Crossing', 3, 'sunset', 'harbor', 5,
    ['#3b2a6e', '#c94f6d', '#ffb36b'], ['#1c3a3a', '#17302f'], ['#3d3a4a', '#363342'], '#ffd23e',
    [[45, 45, 45, 2, 4], [25, 25, 25, -5, 10], [40, 40, 40, -2, -6], [22, 22, 22, 6, 12], [38, 38, 38, 3, -8], [24, 24, 24, -4, 4]],
    'Flat-out over the bay into the sun. Nitro decides this one.'),
  T('METRO TUNNEL', 'Underpass Rush', 3, 'night', 'city', 7,
    ['#070a18', '#141c3d', '#232a55'], ['#101623', '#0d121d'], ['#2c3038', '#262a31'], '#ff5ce1',
    [[18, 18, 18, -6, -8], [26, 26, 26, 5, 6], [16, 16, 16, 6, -4], [30, 30, 30, -4, 10], [20, 20, 20, -6, -10], [24, 24, 24, 5, 6]],
    'Underpasses and neon gantries. Walls are closer than they look.'),
  T('CANYON HEAT', 'Red Rock', 3, 'clear', 'desert', 8,
    ['#7a3a8c', '#e06a4e', '#ffc46b'], ['#9c5638', '#8c4a2f'], ['#4d423c', '#453a34'], '#ffe14e',
    [[24, 24, 24, 6, 18], [20, 20, 20, -6, -14], [28, 28, 28, 5, 22], [18, 18, 18, -6, -18], [26, 26, 26, 4, 12], [22, 22, 22, -5, -10]],
    'Switchbacks carved in red rock. Tyres scream, then give up.'),
  T('MIDNIGHT FINAL', 'Championship Decider', 4, 'night', 'harbor', 9,
    ['#030612', '#0d1740', '#27407e'], ['#0e2030', '#0b1a28'], ['#2a3040', '#242a38'], '#ffd23e',
    [[22, 22, 22, 5, 12], [26, 26, 26, -6, -8], [20, 20, 20, 6, 16], [30, 30, 30, -4, -14], [24, 24, 24, -6, 8], [28, 28, 28, 5, -6], [20, 20, 20, -5, 10]],
    'Four laps, full field, everything on the line. Win the night.'),
];

export const trackByIndex = (i) => TRACKS[((i % TRACKS.length) + TRACKS.length) % TRACKS.length];

// Advised corner speed shown by the HUD warning for a curve strength.
export function advisedSpeed(curve) {
  const a = Math.abs(curve);
  if (a >= 5.5) return 80;
  if (a >= 4.5) return 105;
  if (a >= 3.5) return 135;
  if (a >= 2.5) return 170;
  return 210;
}

export function curveName(curve) {
  const a = Math.abs(curve);
  if (a >= 5.5) return 'HAIRPIN';
  if (a >= 4.5) return 'SHARP';
  if (a >= 3.5) return 'FAST KINK';
  return 'SWEEP';
}
