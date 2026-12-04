import { kitchen } from './rooms/kitchen.js';
import { living } from './rooms/living.js';
import { bathroom } from './rooms/bathroom.js';
import { bedroom } from './rooms/bedroom.js';

export const ROOM_PHOTOS = {
  living: { src: 'assets/room.webp', width: 1280, height: 724, position: .5, portraitPosition: .52 },
  kitchen: { src: 'assets/kitchen.webp', width: 1280, height: 716, position: .48, portraitPosition: .65 },
  bathroom: { src: 'assets/bathroom.webp', width: 1280, height: 716, position: .5, portraitPosition: .58 },
  bedroom: { src: 'assets/bedroom.webp', width: 1280, height: 716, position: .58, portraitPosition: .52 }
};

export const CATALOG = [...kitchen, ...living, ...bathroom, ...bedroom];
