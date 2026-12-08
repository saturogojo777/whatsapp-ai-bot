import { R, type Rect, type Pt } from "../map";

// M02 — "Lakeside Villa" — bigger, 2x loot, dog patrol, more hides
// Reuses same WORLD size but new interior: open-plan living + 2 bedrooms

export const M02_ROOMS = [
  { id: 'lobby', name: 'the lobby', rect: R(240,160,340,260) },
  { id: 'gallery', name: 'the gallery', rect: R(580,160,620,260) },
  { id: 'hall2', name: 'the hall', rect: R(240,420,960,70) },
  { id: 'master', name: 'the master suite', rect: R(240,490,420,310) },
  { id: 'lounge', name: 'the lounge', rect: R(660,490,540,310) },
];

export const M02_WALLS: Rect[] = [
  // reuse simple perimeter + a few inners for now — full geometry baked in world layer
  R(240-7,160,14,660), R(1200-7,160,14,660),
  R(240,160-7,960,14), R(240,800-7,960,14),
  R(580-5,160,10,260), R(660-5,490,10,310),
];

export const M02_LOOT = [
  { id: 'm02_vase', name: 'Porcelain Vase', value: 600, heavy: false, x: 320, y: 210, use: {x:320,y:260} as Pt, kind: 'jewel' },
  { id: 'm02_safe', name: 'Wall Safe', value: 2000, heavy: true, x: 900, y: 240, use: {x:900,y:290} as Pt, kind: 'clock', target:true },
  { id: 'm02_laptop', name: 'Laptop', value: 400, heavy: false, x: 800, y: 620, use: {x:800,y:670} as Pt, kind: 'cutlery' },
];

export const M02_HIDES = [
  { id: 'm02_closet', name: 'Coat closet', x: 270, y: 445, use: {x:315,y:445} as Pt },
  { id: 'm02_pantry', name: 'Pantry', x: 500, y: 680, use: {x:550,y:680} as Pt },
];

export const M02_ROUTE = [
  { x: 850, y: 640, face: 0, wait: 6, sweep: 0.3, label: 'By the fire' },
  { x: 420, y: 310, face: Math.PI, wait: 5, sweep: 0.6, label: 'Checking gallery' },
  { x: 400, y: 650, face: -Math.PI/2, wait: 4, sweep: 0.4, label: 'In the master' },
];

