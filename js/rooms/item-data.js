import { ITEMS } from '../nova-products.js';

export const toggle = (key, label, initial = false, on = 'On', off = 'Off', transient = false) => ({
  type: 'switch', key, label, default: initial, on, off, transient
});
export const range = (key, label, min, max, initial, unit = '%', step = 1) => ({
  type: 'range', key, label, min, max, default: initial, unit, step
});
export const select = (key, label, options) => ({ type: 'select', key, label, options, default: options[0] });
export const cycle = (label, seconds) => ({
  type: 'cycle', key: 'cycle', label, seconds, default: 0, transient: true
});
const opening = (label = 'Door') => toggle('open', label, false, 'Open', 'Closed');
const rotate = range('rotation', 'Rotate preview', 0, 359, 0, '°');
const swatches = options => ({ type: 'swatches', key: 'finish', label: 'Finish', options, default: options[0][0] });

export const lightControls = [
  toggle('power', 'Light', true),
  range('brightness', 'Brightness', 0, 100, 64),
  { ...range('temperature', 'Color temperature', 2200, 6500, 3000, ' K', 50), colorTemperature: true },
  { type: 'color', key: 'color', label: 'Light color', default: '#ffb16e' },
  {
    type: 'presets', label: 'Presets', options: [
      { name: 'Warm', patch: { power: true, color: '#ffb16e', temperature: 3000, brightness: 64 } },
      { name: 'Daylight', patch: { power: true, color: '#fffafa', temperature: 6500, brightness: 85 } },
      { name: 'Sage', patch: { power: true, color: '#a1f3bc', brightness: 70 } },
      { name: 'Evening', patch: { power: true, color: '#f7a3d7', brightness: 42 } }
    ]
  }
];

export const wood = [['Natural oak','#aa7b52'],['Walnut','#5e3d2f'],['Smoked oak','#7b6b55'],['Painted sage','#82907d']];
export const linen = [['Oat linen','#d4c5ae'],['Ivory boucle','#e7dfcf'],['Moss woven','#66765a'],['Clay cotton','#ad7e68']];
export const ceramic = [['Chalk glaze','#eee7db'],['Sage glaze','#90a38e'],['Sand glaze','#cab295'],['Ink glaze','#43484c']];
export const metal = [['Brushed steel','#a9b1b3'],['Brass','#ae8a51'],['Matte black','#343a3b'],['Copper','#ad7251']];
export const greenery = [['Terracotta','#aa6850'],['Stoneware','#c2b39c'],['Charcoal','#444947'],['Soft sage','#99a78d']];
const woven = [['Natural jute','#b39973'],['Ivory weave','#e3dbcc'],['Sage weave','#8c9681'],['Ash weave','#898988']];
const paint = [['Soft sage','#7d8877'],['Mushroom','#a99580'],['White oak','#b88b58'],['Graphite','#424c49']];

const furniture = (price, dimensions, palette = wood) => ({ category: 'Furniture', price, dimensions, palette, turntable: true });
const storage = (price, dimensions, palette = wood, controls = []) => ({ category: 'Storage', price, dimensions, palette, controls, turntable: true });
const textile = (price, dimensions) => ({ category: 'Textiles', price, dimensions, palette: linen, turntable: true });
const decor = (price, dimensions, palette = ceramic) => ({ category: 'Decor', price, dimensions, palette, turntable: true });
const fixture = (price, dimensions, palette, controls = []) => ({ category: 'Fixtures', price, dimensions, palette, controls });
const appliance = (price, dimensions, controls, palette = metal) => ({ category: 'Appliances', price, dimensions, palette, controls });
const light = (price, dimensions) => ({ category: 'Lighting', price, dimensions, controls: lightControls, activateAt: .23 });
const flow = [
  toggle('running', 'Water flow'),
  range('flow', 'Flow rate', 10, 100, 65),
  range('waterTemp', 'Water temperature', 10, 48, 32, ' °C')
];

const profiles = {
  fridge: appliance(1249, '60 × 66 × 185 cm', [
    toggle('fridgeDoor', 'Fridge door', true, 'Open', 'Closed', true),
    toggle('freezerDoor', 'Freezer door', false, 'Open', 'Closed', true),
    range('fridgeTemp', 'Fridge temperature', 1, 7, 3, ' °C'),
    range('freezerTemp', 'Freezer temperature', -24, -14, -18, ' °C')
  ], null),
  pendant: light(89, 'Ø36 cm'), tableLamp: light(75, '28 × 28 × 42 cm'),
  sconce: light(64, 'Ø14 × 18 cm'), readingLamp: light(78, '23 × 18 × 43 cm'),
  oven: appliance(649, '60 × 55 × 60 cm', [
    opening('Oven door'), toggle('power', 'Oven heat'),
    range('heat', 'Temperature', 50, 250, 180, ' °C', 5),
    range('minutes', 'Timer length', 1, 120, 20, ' min'),
    { type: 'timer', key: 'timer', minutesKey: 'minutes', label: 'Cooking timer', default: 0 }
  ]),
  cooktop: appliance(429, '60 × 51 × 5 cm', [
    toggle('frontLeft', 'Front left zone'), toggle('frontRight', 'Front right zone'),
    toggle('rearLeft', 'Rear left zone'), toggle('rearRight', 'Rear right zone'),
    range('heat', 'Power level', 1, 9, 5, '')
  ], null),
  hood: appliance(289, '90 × 48 × 80 cm', [
    toggle('power', 'Extractor fan'), range('speed', 'Fan speed', 1, 3, 2, ''),
    toggle('light', 'Work light'), range('brightness', 'Light level', 0, 100, 75)
  ]),
  coffee: appliance(149, '22 × 28 × 34 cm', [cycle('Brew coffee', 7)], paint),
  kettle: appliance(54, '21 × 16 × 25 cm', [cycle('Boil water', 7)], metal),
  toaster: appliance(62, '29 × 18 × 19 cm', [cycle('Toast bread', 6), range('heat', 'Browning', 1, 6, 3, '')]),
  television: appliance(599, '123 × 25 × 77 cm', [
    toggle('power', 'Screen'), select('source', 'Input source', ['Nature', 'Clock', 'Color bars']),
    range('volume', 'Volume', 0, 100, 25), toggle('sound', 'Demo audio')
  ], null),
  radiator: appliance(219, '120 × 9 × 55 cm', [
    toggle('power', 'Heating'), range('heat', 'Target temperature', 16, 30, 21, ' °C')
  ], ceramic),
  tap: fixture(139, '19 × 23 × 36 cm', metal, flow),
  wallTap: fixture(139, '20 × 19 × 11 cm', metal, flow),
  shower: fixture(109, '150 cm hose', metal, flow),
  sink: fixture(249, '76 × 49 × 25 cm', ceramic, [toggle('open', 'Drain', false, 'Open', 'Closed'), range('level', 'Water level', 0, 100, 0)]),
  tub: fixture(999, '170 × 77 × 56 cm', ceramic, [
    { ...toggle('running', 'Fill water'), onEnable: state => state.level ? {} : { level: 100 } },
    range('level', 'Target fill level', 0, 100, 0), range('waterTemp', 'Water temperature', 20, 45, 38, ' °C'),
    { type: 'action', label: 'Drain bath', patch: { running: false, level: 0 } }
  ]),
  socket: fixture(16, '8.6 × 8.6 cm', ceramic, [toggle('power', 'Demo outlet')]),
  window: fixture(249, '120 × 135 cm', ceramic, [opening('Window sash')]),
  door: fixture(239, '84 × 202 cm', paint, [opening('Door')]),
  mirror: fixture(139, 'Ø90 cm', metal, [rotate]),
  rail: fixture(42, '56 × 7 × 4 cm', metal, [rotate]),
  basket: decor(49, 'Ø38 × 40 cm', woven),
  tray: decor(35, '72 × 21 × 3 cm', wood),
  candle: { ...decor(18, 'Ø8 × 7 cm'), controls: [toggle('power', 'Flame')] },
  dispenser: decor(22, 'Ø8 × 18 cm', ceramic),
  sofa: furniture(1290, '325 × 225 × 86 cm', linen),
  lounge: furniture(319, '78 × 78 × 83 cm', linen),
  woodLounge: furniture(279, '73 × 80 × 82 cm', linen),
  ottoman: furniture(249, '90 × 78 × 43 cm', linen),
  pouf: furniture(89, 'Ø54 × 34 cm', woven),
  coffeeTable: furniture(219, 'Ø92 × 40 cm'),
  diningTable: furniture(539, '165 × 88 × 76 cm'),
  island: furniture(899, '195 × 100 × 90 cm'),
  stool: furniture(109, 'Ø37 × 66 cm'),
  diningChair: furniture(119, '44 × 49 × 85 cm'),
  sideTable: furniture(89, 'Ø40 × 47 cm'),
  bed: furniture(699, '160 × 200 × 102 cm', linen),
  nightstand: storage(169, '47 × 42 × 58 cm', wood, [opening('Drawers')]),
  console: storage(369, '156 × 42 × 61 cm', wood, [opening('Cabinet doors')]),
  vanity: storage(549, '120 × 49 × 54 cm', wood, [opening('Drawers')]),
  drawers: storage(229, '70 × 58 × 82 cm', paint, [opening('Drawers')]),
  cabinet: storage(319, '60 × 54 × 92 cm', paint, [opening('Cabinet door')]),
  tallCabinet: storage(599, '65 × 55 × 200 cm', paint, [opening('Cabinet doors')]),
  wardrobe: storage(629, '120 × 58 × 205 cm', paint, [opening('Wardrobe doors')]),
  bookshelf: storage(259, '70 × 35 × 182 cm'),
  shelves: storage(105, '105 × 23 × 67 cm'),
  bookshelfInset: storage(249, '63 × 35 × 165 cm', paint),
  pillow: textile(35, '48 × 48 cm'), bedPillow: textile(45, '70 × 50 cm'),
  throw: textile(59, '130 × 170 cm'), duvet: textile(129, '220 × 240 cm'),
  runner: textile(29, '36 × 135 cm'), towel: textile(24, '50 × 90 cm'),
  robe: textile(55, '112 cm long'),
  curtain: { ...textile(99, '2 panels × 140 × 245 cm'), controls: [opening('Curtains')] },
  rug: { ...textile(159, '160 × 230 cm'), palette: woven },
  plant: decor(39, 'Ø26 × 65 cm', greenery),
  tree: decor(95, 'Ø34 × 150 cm', greenery),
  trailing: decor(33, 'Ø17 × 40 cm', greenery),
  flowers: decor(32, 'Ø18 × 35 cm'),
  vase: decor(27, 'Ø15 × 27 cm'),
  art: decor(72, '50 × 70 cm', wood), painting: decor(105, '90 × 62 cm', wood),
  books: decor(33, '23 × 16 × 30 cm', linen),
  crockery: decor(48, 'Ø23 cm', ceramic),
  glassware: decor(36, 'Ø7 × 13 cm', ceramic),
  fruit: decor(26, 'Ø27 cm', ceramic),
  boards: decor(34, '36 × 22 cm', wood),
  utensils: decor(29, 'Ø13 × 29 cm', ceramic),
  cup: decor(21, 'Ø9 × 8 cm'),
  clock: decor(32, 'Ø9 × 8 cm', metal),
  floor: { ...decor(46, '18 × 120 cm plank', wood), category: 'Surfaces', priceUnit: '/ m²' },
  terrazzo: { ...decor(49, '60 × 60 cm tile', ceramic), category: 'Surfaces', priceUnit: '/ m²' }
};

export function hit(shape, anchor, spill) {
  const parts = shape.split('/').map(part => part.trim().split(/\s+/).map(point => point.split(',').map(Number)));
  return { polygon: parts[0], parts, anchor, spill };
}

export function roomItem(room, slug, name, model, hotspot, description, options = {}) {
  const profile = profiles[model];
  const settings = { ...profile, ...options };
  const controls = [...(settings.controls ?? [])];
  if (settings.palette) controls.push(swatches(settings.palette));
  if (settings.turntable && !controls.some(control => control.key === 'rotation')) controls.push(rotate);
  return {
    id: room + '-' + slug, room, name, model, hotspot, description, appearance: settings.appearance,
    category: settings.category, price: settings.price, priceUnit: settings.priceUnit,
    specs: [['Dimensions', settings.dimensions], ...(settings.specs ?? [])],
    controls, animation: { activateAt: settings.activateAt ?? .46, turntable: settings.turntable ?? false }
  };
}

const products = Object.fromEntries(ITEMS.map((entry, index) => [entry.n.slice(5).toLowerCase(), { ...entry, index }]));

export function device(room, key, [x, y], description, controls, specs, icon, spill) {
  const product = products[key];
  const finish = swatches(product.c);
  if (key === 'glow') finish.changesLight = true;
  return {
    id: 'nova-' + key, room, name: product.n, model: 'nova', description,
    category: product.cat, price: product.p,
    specs: [['Type', product.t], ...specs],
    product: { index: product.index, key, icon, showsCamera: key === 'vision' || key === 'doorview' },
    controls: [...controls, finish, rotate],
    hotspot: { ...hit(`${x-12},${y-12} ${x+12},${y-12} ${x+12},${y+12} ${x-12},${y+12}`, [x,y], spill), overlay: true },
    animation: { activateAt: .25 }
  };
}
