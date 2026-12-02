// Six selectable cars with distinct stats, plus the seven rival liveries.
// Stats are 0..1 except topKmh. Upgrades in the garage add on top.
export const CARS = [
  { name: 'KESTREL S', maker: 'Harborworks', color: '#e83a4e', accent: '#ffd23e', topKmh: 292, accel: 0.72, grip: 0.78, nitro: 0.7, desc: 'Balanced harbor coupe. Forgiving, quick everywhere.' },
  { name: 'VIPER GT-R', maker: 'Kobalt', color: '#2456e8', accent: '#37e0ff', topKmh: 308, accel: 0.8, grip: 0.62, nitro: 0.78, desc: 'Top-speed missile. Nervous in hairpins.' },
  { name: 'ORCA DRIFT', maker: 'Sable Auto', color: '#f2f4f8', accent: '#e83a4e', topKmh: 284, accel: 0.68, grip: 0.92, nitro: 0.62, desc: 'Drift specialist. Slides on command, saves tyres.' },
  { name: 'FALCON RS', maker: 'Apex Works', color: '#ffb03a', accent: '#20242e', topKmh: 300, accel: 0.88, grip: 0.7, nitro: 0.72, desc: 'Launch rocket. Wins the run to turn one.' },
  { name: 'GHOSTLINE X', maker: 'Neon Nine', color: '#7a3cff', accent: '#3dffc8', topKmh: 296, accel: 0.76, grip: 0.82, nitro: 0.95, desc: 'Nitro tank with a car attached. Burns bright.' },
  { name: 'TITAN V12', maker: 'Ironport', color: '#18a058', accent: '#f2f4f8', topKmh: 314, accel: 0.64, grip: 0.58, nitro: 0.8, desc: 'Heavy V12 bruiser. Fastest here, hardest to stop.' },
];

export const RIVALS = [
  { name: 'VEX', color: '#ff5ce1', accent: '#1c1030', skill: 0.985 },
  { name: 'MIRA', color: '#37e0ff', accent: '#0b2a3a', skill: 0.968 },
  { name: 'KOBALT', color: '#2456e8', accent: '#ffd23e', skill: 0.952 },
  { name: 'SABLE', color: '#2b2f3a', accent: '#ff4757', skill: 0.94 },
  { name: 'ORIN', color: '#3dff8e', accent: '#0e2e1a', skill: 0.926 },
  { name: 'PIKE', color: '#ff8c42', accent: '#3a1c08', skill: 0.91 },
  { name: 'JUNO', color: '#f2e33c', accent: '#33300a', skill: 0.895 },
];

export const carByIndex = (i) => CARS[((i % CARS.length) + CARS.length) % CARS.length];
