/* Team catalogue: clubs + national sides with full 16-man squads.
   Squad string order is fixed: GK, five DF, five MF, four FW, backup GK.
   A player's line rating comes from his band (def / mid / att) plus a
   per-slot delta, so stars sit a few points above their line mates. */
'use strict';

const SQUAD_POS = ['GK', 'DF', 'DF', 'DF', 'DF', 'DF', 'MF', 'MF', 'MF', 'MF', 'MF', 'FW', 'FW', 'FW', 'FW', 'GK'];
const SQUAD_NUM = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 9, 17, 19, 20, 22, 12];
const SQUAD_DELTA = [1, 2, 3, 2, 1, 0, 2, 3, 2, 1, 0, 4, 3, 1, 0, -4];

function buildSquad(team) {
  return team.sq.split(',').map((name, i) => {
    const pos = SQUAD_POS[i];
    const band = pos === 'GK' || pos === 'DF' ? team.def : pos === 'MF' ? team.mid : team.att;
    return { name, no: SQUAD_NUM[i], pos, ovr: Math.max(60, Math.min(97, band + SQUAD_DELTA[i])) };
  });
}

const CLUBS = [
  { name: 'Real Madrid', code: 'RMA', main: '#f5f6fa', trim: '#c9a227', shorts: '#f5f6fa', att: 92, mid: 90, def: 88,
    sq: 'Courtois,Carvajal,Militao,Rudiger,Alaba,Mendy,Valverde,Bellingham,Tchouameni,Vinicius,Rodrygo,Mbappe,Endrick,Brahim,Guler,Lunin' },
  { name: 'Barcelona', code: 'BAR', main: '#a50044', trim: '#004d98', shorts: '#004d98', att: 91, mid: 92, def: 85,
    sq: 'Ter Stegen,Kounde,Cubarsi,Inigo,Araujo,Balde,Pedri,De Jong,Olmo,Lamine,Raphinha,Lewandowski,Ferran,Fermin,Gavi,Szczesny' },
  { name: 'Man United', code: 'MUN', main: '#da291c', trim: '#ffffff', shorts: '#ffffff', att: 88, mid: 86, def: 84,
    sq: 'Onana,Dalot,De Ligt,Martinez,Mazraoui,Shaw,Ugarte,Mainoo,Bruno,Garnacho,Amad,Hojlund,Zirkzee,Rashford,Mount,Bayindir' },
  { name: 'Chelsea', code: 'CHE', main: '#034694', trim: '#ffffff', shorts: '#034694', att: 87, mid: 87, def: 86,
    sq: 'Sanchez,James,Fofana,Colwill,Cucurella,Gusto,Caicedo,Enzo,Palmer,Neto,Estevao,Joao Pedro,Delap,Jackson,Madueke,Jorgensen' },
  { name: 'Bayern Munich', code: 'BAY', main: '#dc052d', trim: '#ffffff', shorts: '#dc052d', att: 90, mid: 88, def: 87,
    sq: 'Neuer,Laimer,Upamecano,Tah,Kimmich,Davies,Goretzka,Gnabry,Musiala,Olise,Sane,Kane,Diaz,Coman,Jackson,Urbig' },
  { name: 'PSG', code: 'PSG', main: '#004170', trim: '#da291c', shorts: '#ffffff', att: 91, mid: 87, def: 84,
    sq: 'Chevalier,Hakimi,Marquinhos,Pacho,Mendes,Zaire-Emery,Vitinha,Ruiz,Dembele,Kvara,Doue,Barcola,Ramos,Lee,Mayulu,Safonov' },
  { name: 'AC Milan', code: 'MIL', main: '#b01e24', trim: '#111111', shorts: '#111111', att: 86, mid: 85, def: 88,
    sq: 'Maignan,Tomori,Gabbia,Pavlovic,Estupinan,Barthe,Modric,Rabiot,Fofana,Pulisic,Leao,Gimenez,Nkunku,Loftus,Saelemaekers,Terracciano' },
  { name: 'Juventus', code: 'JUV', main: '#e8e8e8', trim: '#111111', shorts: '#111111', att: 85, mid: 86, def: 87,
    sq: 'Di Gregorio,Kalulu,Gatti,Bremer,Cambiaso,Kelly,Locatelli,Thuram,McKennie,Yildiz,Conceicao,David,Vlahovic,Openda,Milik,Perin' },
  { name: 'FC Porto', code: 'POR', main: '#003da5', trim: '#ffffff', shorts: '#ffffff', att: 84, mid: 84, def: 83,
    sq: 'Costa,Joao Mario,Bednarek,Kiwior,Martim,Alberto,Varela,Froholdt,Veiga,Pepe,Borges,Samu,Gul,William,Sainz,Claudio' },
  { name: 'Jakarta Garuda', code: 'JKT', main: '#e70011', trim: '#ffffff', shorts: '#ffffff', att: 82, mid: 81, def: 82,
    sq: 'Andritany,Fahmi,Ridho,Ferarri,Syahwal,Arhan,Witan,Ryo,Hokky,Simic,Rayhan,Alfriyanto,Abimanyu,Gustavo,Cahyo,Ernando' },
];

const NATIONS = [
  { name: 'Indonesia', code: 'IDN', main: '#e70011', trim: '#ffffff', shorts: '#ffffff', att: 80, mid: 79, def: 80,
    sq: 'Paes,Walsh,Idzes,Hilgers,Verdonk,Hubner,Jenner,Haye,Marselino,Eliano,Ragnar,Struick,Sananta,Witan,Hokky,Ernando' },
  { name: 'Brazil', code: 'BRA', main: '#ffdf00', trim: '#009c3b', shorts: '#002776', att: 93, mid: 90, def: 88,
    sq: 'Alisson,Danilo,Marquinhos,Gabriel,Wesley,Alex Sandro,Casemiro,Bruno G,Paqueta,Raphinha,Vinicius,Endrick,Rodrygo,Estevao,Cunha,Ederson' },
  { name: 'Argentina', code: 'ARG', main: '#75aadb', trim: '#ffffff', shorts: '#ffffff', att: 92, mid: 89, def: 87,
    sq: 'E. Martinez,Tagliafico,Otamendi,Romero,Molina,Montiel,Mac Allister,E. Fernandez,De Paul,Lo Celso,Almada,Messi,Julian,Lautaro,Simeone,Rulli' },
  { name: 'France', code: 'FRA', main: '#002654', trim: '#ffffff', shorts: '#ffffff', att: 91, mid: 90, def: 89,
    sq: 'Maignan,Kounde,Saliba,Upamecano,Theo,Camavinga,Tchouameni,Rabiot,Olise,Dembele,Barcola,Mbappe,Thuram,Ekitike,Doue,Samba' },
  { name: 'England', code: 'ENG', main: '#f2f2f2', trim: '#00247d', shorts: '#00247d', att: 89, mid: 88, def: 87,
    sq: 'Pickford,James,Stones,Guehi,Lewis-Skelly,Shaw,Rice,Bellingham,Mainoo,Saka,Foden,Palmer,Kane,Watkins,Gordon,Henderson' },
  { name: 'Germany', code: 'GER', main: '#f7f7f7', trim: '#111111', shorts: '#111111', att: 88, mid: 89, def: 88,
    sq: 'Neuer,Kimmich,Tah,Rudiger,Schlotterbeck,Mittelstadt,Goretzka,Kroos,Musiala,Wirtz,Sane,Havertz,Fullkrug,Undav,Gnabry,Baumann' },
  { name: 'Spain', code: 'ESP', main: '#aa151b', trim: '#f1bf00', shorts: '#aa151b', att: 89, mid: 91, def: 87,
    sq: 'Simon,Porro,Cubarsi,Laporte,Cucurella,Grimaldo,Rodri,Pedri,Merino,Lamine,Nico,Oyarzabal,Morata,Ferran,Olmo,Raya' },
  { name: 'Japan', code: 'JPN', main: '#001e60', trim: '#ffffff', shorts: '#001e60', att: 85, mid: 86, def: 84,
    sq: 'Suzuki,Sugawara,Itakura,Tomiyasu,Nagatomo,Ito,Endo,Morita,Kamada,Kubo,Doan,Maeda,Ueda,Minamino,Ogawa,Z. Suzuki' },
  { name: 'Netherlands', code: 'NED', main: '#ff7a1a', trim: '#ffffff', shorts: '#ffffff', att: 87, mid: 87, def: 86,
    sq: 'Verbruggen,Dumfries,Van Dijk,Van de Ven,Ake,De Vrij,De Jong,Gravenberch,Reijnders,Simons,Gakpo,Depay,Weghorst,Malen,Lang,Bijlow' },
  { name: 'Morocco', code: 'MAR', main: '#c1272d', trim: '#006233', shorts: '#006233', att: 84, mid: 84, def: 86,
    sq: 'Bounou,Hakimi,Aguerd,Masina,Riad,Mazraoui,Amrabat,Ounahi,El Khannouss,Diaz,En-Nesyri,Rahimi,Cheddira,Ezzalzouli,Saibari,Munir' },
];

/* Formation shapes as [x, y] spots in a 0..1 box, keeper first, then the
   defensive, midfield and forward lines in order.
   x runs along the pitch (0 = own goal), y across it. */
const FORMATIONS = {
  '4-4-2': [[.04,.5],[.16,.14],[.13,.38],[.13,.62],[.16,.86],[.36,.16],[.33,.38],[.33,.62],[.36,.84],[.58,.36],[.58,.64]],
  '4-3-3': [[.04,.5],[.16,.14],[.13,.38],[.13,.62],[.16,.86],[.34,.26],[.30,.5],[.34,.74],[.58,.16],[.62,.5],[.58,.84]],
  '4-2-3-1': [[.04,.5],[.16,.14],[.13,.38],[.13,.62],[.16,.86],[.26,.36],[.26,.64],[.44,.14],[.40,.5],[.44,.86],[.62,.5]],
  '3-5-2': [[.04,.5],[.14,.24],[.12,.5],[.14,.76],[.34,.08],[.32,.3],[.30,.5],[.32,.7],[.34,.92],[.58,.38],[.58,.62]],
  '5-3-2': [[.04,.5],[.17,.08],[.14,.3],[.12,.5],[.14,.7],[.17,.92],[.34,.26],[.31,.5],[.34,.74],[.57,.38],[.57,.62]],
};

/* How many outfield spots each line takes, per formation. */
function formationLines(formation) {
  const parts = formation.split('-').map(Number);
  return { df: parts[0], mf: parts.slice(1, -1).reduce((a, b) => a + b, 0), fw: parts[parts.length - 1] };
}

/* Pick a starting XI (squad indices) + the 5-man bench for a formation. */
function pickXI(team, formation) {
  const lines = formationLines(formation);
  const squad = buildSquad(team);
  const byPos = { GK: [], DF: [], MF: [], FW: [] };
  squad.forEach((p, i) => byPos[p.pos].push(i));
  const xi = [byPos.GK[0],
    ...byPos.DF.slice(0, lines.df),
    ...byPos.MF.slice(0, lines.mf),
    ...byPos.FW.slice(0, lines.fw)];
  const bench = squad.map((_, i) => i).filter(i => !xi.includes(i));
  return { xi, bench };
}

const TACTICS = {
  Balanced:   { press: .5,  tempo: .5,  width: .5 },
  Attacking:  { press: .75, tempo: .7,  width: .65 },
  Defensive:  { press: .3,  tempo: .35, width: .4 },
  Possession: { press: .55, tempo: .3,  width: .6 },
};

/* Stadiums: palette + one signature structure each. */
const STADIUMS = [
  { name: 'Gelora Nusantara Stadium', city: 'Jakarta, Indonesia', cap: '78.000', kind: 'track',
    desc: { id: 'Stadion tropis megah dengan lintasan atletik merah dan tribun melingkar.', en: 'A tropical giant with a red athletics track and ringed stands.' } },
  { name: 'Santiago Royal Arena', city: 'Madrid, Spain', cap: '85.000', kind: 'steep',
    desc: { id: 'Benteng raksasa bertingkat biru-putih khas Eropa, curam dan rapat.', en: 'A steep blue-and-white European fortress, tight to the pitch.' } },
  { name: 'Modern Emirates Park', city: 'London, England', cap: '60.700', kind: 'canopy',
    desc: { id: 'Atap kanopi lengkung futuristik dengan suasana sore yang hangat.', en: 'A futuristic curved canopy roof with warm evening light.' } },
  { name: 'Classic Wembley Arch', city: 'London, England', cap: '90.000', kind: 'arch',
    desc: { id: 'Lengkungan baja raksasa ikonik di atas tribun utara.', en: 'The iconic giant steel arch over the north stand.' } },
];

/* Weather / time of day: sky colour, grass + stand palette shift, rain. */
const WEATHERS = {
  day:    { sky: [0.36, 0.56, 0.86], grassA: '#35ac58', grassB: '#2c9a4c', dim: 1 },
  sunset: { sky: [0.45, 0.26, 0.30], grassA: '#2f9a4e', grassB: '#278743', dim: .92 },
  night:  { sky: [0.02, 0.04, 0.10], grassA: '#2e9e4f', grassB: '#279146', dim: .85 },
  rain:   { sky: [0.10, 0.13, 0.18], grassA: '#2a8f47', grassB: '#227a3c', dim: .8 },
};

const DIFFICULTIES = {
  rookie: { aiSpeed: .93, tackle: .24, shootRange: 19, keeperReact: .34 },
  pro:    { aiSpeed: 1.0, tackle: .32, shootRange: 22, keeperReact: .22 },
  legend: { aiSpeed: 1.07, tackle: .42, shootRange: 27, keeperReact: .13 },
};

const CAMERAS = ['tv', 'dynamic', 'close'];

function starString(att, mid, def) {
  const avg = (att + mid + def) / 3;
  const n = Math.max(3, Math.min(5, Math.round((avg - 76) / 4)));
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

function teamOVR(team) { return Math.round((team.att + team.mid + team.def) / 3); }
