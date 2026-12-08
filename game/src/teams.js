/* Team catalogue: invented clubs + national sides, each with kit colours
   and three ratings (attack / midfield / defence) that drive the sim. */
'use strict';

const CLUBS = [
  { name: 'Madrid Royals',   code: 'MDR', main: '#f5f6fa', trim: '#c9a227', shorts: '#f5f6fa', att: 92, mid: 90, def: 88 },
  { name: 'Catalan Stars',   code: 'CAT', main: '#a50044', trim: '#004d98', shorts: '#004d98', att: 91, mid: 92, def: 85 },
  { name: 'Manchester Reds', code: 'MCR', main: '#da291c', trim: '#ffffff', shorts: '#ffffff', att: 88, mid: 86, def: 84 },
  { name: 'London Blues',    code: 'LDB', main: '#034694', trim: '#ffffff', shorts: '#034694', att: 87, mid: 87, def: 86 },
  { name: 'Munich Machine',  code: 'MUN', main: '#dc052d', trim: '#ffffff', shorts: '#dc052d', att: 90, mid: 88, def: 87 },
  { name: 'Paris Lights',    code: 'PAR', main: '#004170', trim: '#da291c', shorts: '#ffffff', att: 91, mid: 87, def: 84 },
  { name: 'Milan Rossoneri', code: 'MIL', main: '#b01e24', trim: '#111111', shorts: '#111111', att: 86, mid: 85, def: 88 },
  { name: 'Turin Zebras',    code: 'TUR', main: '#e8e8e8', trim: '#111111', shorts: '#111111', att: 85, mid: 86, def: 87 },
  { name: 'Porto Dragons',   code: 'POR', main: '#003da5', trim: '#ffffff', shorts: '#ffffff', att: 84, mid: 84, def: 83 },
  { name: 'Jakarta Garuda',  code: 'JKT', main: '#e70011', trim: '#ffffff', shorts: '#ffffff', att: 82, mid: 81, def: 82 },
];

const NATIONS = [
  { name: 'Indonesia', code: 'IDN', main: '#e70011', trim: '#ffffff', shorts: '#ffffff', att: 80, mid: 79, def: 80 },
  { name: 'Brazil',    code: 'BRA', main: '#ffdf00', trim: '#009c3b', shorts: '#002776', att: 93, mid: 90, def: 88 },
  { name: 'Argentina', code: 'ARG', main: '#75aadb', trim: '#ffffff', shorts: '#ffffff', att: 92, mid: 89, def: 87 },
  { name: 'France',    code: 'FRA', main: '#002654', trim: '#ffffff', shorts: '#ffffff', att: 91, mid: 90, def: 89 },
  { name: 'England',   code: 'ENG', main: '#f2f2f2', trim: '#00247d', shorts: '#00247d', att: 89, mid: 88, def: 87 },
  { name: 'Germany',   code: 'GER', main: '#f7f7f7', trim: '#111111', shorts: '#111111', att: 88, mid: 89, def: 88 },
  { name: 'Spain',     code: 'ESP', main: '#aa151b', trim: '#f1bf00', shorts: '#aa151b', att: 89, mid: 91, def: 87 },
  { name: 'Japan',     code: 'JPN', main: '#001e60', trim: '#ffffff', shorts: '#001e60', att: 85, mid: 86, def: 84 },
  { name: 'Netherlands', code: 'NED', main: '#ff7a1a', trim: '#ffffff', shorts: '#ffffff', att: 87, mid: 87, def: 86 },
  { name: 'Morocco',   code: 'MAR', main: '#c1272d', trim: '#006233', shorts: '#006233', att: 84, mid: 84, def: 86 },
];

/* Formation shapes as [x, y] spots in a 0..1 box, keeper first.
   x runs along the pitch (0 = own goal), y across it. */
const FORMATIONS = {
  '4-4-2': [[.04,.5],[.16,.14],[.13,.38],[.13,.62],[.16,.86],[.36,.16],[.33,.38],[.33,.62],[.36,.84],[.58,.36],[.58,.64]],
  '4-3-3': [[.04,.5],[.16,.14],[.13,.38],[.13,.62],[.16,.86],[.34,.26],[.30,.5],[.34,.74],[.58,.16],[.62,.5],[.58,.84]],
  '3-5-2': [[.04,.5],[.14,.24],[.12,.5],[.14,.76],[.34,.08],[.32,.3],[.30,.5],[.32,.7],[.34,.92],[.58,.38],[.58,.62]],
  '5-3-2': [[.04,.5],[.17,.08],[.14,.3],[.12,.5],[.14,.7],[.17,.92],[.34,.26],[.31,.5],[.34,.74],[.57,.38],[.57,.62]],
};

const TACTICS = {
  Balanced:   { press: .5,  tempo: .5,  width: .5 },
  Attacking:  { press: .75, tempo: .7,  width: .65 },
  Defensive:  { press: .3,  tempo: .35, width: .4 },
  Possession: { press: .55, tempo: .3,  width: .6 },
};

const PLAYER_NAMES = [
  'Raka', 'Dimas', 'Bimo', 'Fajar', 'Rizky', 'Andi', 'Bima', 'Galih', 'Eko', 'Yoga',
  'Marco', 'Luca', 'Kenji', 'Ren', 'Diego', 'Pablo', 'Lucas', 'Mateo', 'Jonas', 'Felix',
  'Omar', 'Yassine', 'Thijs', 'Sven', 'Harry', 'Jack', 'Leo', 'Enzo', 'Rafael', 'Thiago',
];

function starString(att, mid, def) {
  const avg = (att + mid + def) / 3;
  const n = Math.max(3, Math.min(5, Math.round((avg - 76) / 4)));
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}
