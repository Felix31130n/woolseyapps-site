// King's Word: every picture in the game, drawn in code. Flat shapes, light from the left, one shadow plane.
(function () {
'use strict';
const K = window.K; let uid = 0;
const C = K.COL = { agnes: ['#e8542f', '#ffd9a0'], alaric: ['#6c2bb8', '#f2d04a'], maren: ['#2f9e44', '#ffe25a'], dario: ['#0f86c9', '#ffffff'], sunniva: ['#0b6b57', '#f4a63a'], crispin: ['#f0b323', '#7a1230'], you: ['#b3122d', '#ffd24a'], foe: ['#26324d', '#9fd3ff'], free: ['#ff7a1a', '#fff'] };

// ---- small pictures, 64 x 64: used on cards, promises and the tapestry
const M = {
  castle: '<path d="M10 56V26h7v6h7v-6h7v6h2v-6h7v6h7v-6h7v30z" fill="#e9d3a6"/><path d="M34 26h20v30H34z" fill="#c7a86f" opacity=".55"/><path d="M26 56V44a6 6 0 0 1 12 0v12z" fill="#5c2f1c"/><path d="M32 26V8l14 5-14 5" fill="#e02c3f" stroke="#5c2f1c" stroke-width="2"/>',
  cup: '<path d="M16 10h32c0 18-6 25-13 27v9l9 8H20l9-8v-9c-7-2-13-9-13-27z" fill="#ffc52e"/><path d="M34 10h14c0 18-6 25-13 27v9l9 8H34z" fill="#c98a10"/><ellipse cx="32" cy="11" rx="16" ry="4" fill="#6b0f2a"/><circle cx="26" cy="22" r="3" fill="#e02c3f"/>',
  scales: '<path d="M32 8v44M18 54h28M12 18h40" stroke="#ffc52e" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M4 36l9-17 9 17c-3 7-15 7-18 0z" fill="#fff0c9"/><path d="M42 36l9-17 9 17c-3 7-15 7-18 0z" fill="#e0b862"/>',
  axe: '<path d="M30 6l6 2-9 50-6-1z" fill="#8a5226"/><path d="M33 10c12-6 20 0 22 10 0 8-6 13-13 13 0-7-4-11-12-12z" fill="#dbe7f5"/><path d="M42 33c7 0 13-5 13-13l-9 1c-5 1-9 0-16-1 8 2 12 6 12 13z" fill="#93a9c4"/>',
  bread: '<path d="M8 38c0-14 12-22 24-22s24 8 24 22c0 9-5 12-24 12S8 47 8 38z" fill="#e39a3c"/><path d="M32 50c19 0 24-3 24-12 0-9-5-16-12-19 2 12-2 25-16 31z" fill="#b86a1c"/><path d="M20 24l5 10M31 21l4 11M42 24l3 10" stroke="#ffe0a3" stroke-width="4" stroke-linecap="round"/>',
  ship: '<path d="M6 40h52l-9 15H16z" fill="#8a4b22"/><path d="M34 40h24l-9 15H34z" fill="#5e2f12"/><path d="M31 6h3v34h-3z" fill="#5e2f12"/><path d="M34 9c13 5 17 15 16 26H34z" fill="#fff3d6"/><path d="M30 13C19 18 14 26 14 35h16z" fill="#e02c3f"/>',
  sword: '<path d="M32 4l6 8v28H26V12z" fill="#e8f0fa"/><path d="M32 4l6 8v28h-6z" fill="#9fb3cb"/><path d="M16 40h32v6H16z" fill="#ffc52e"/><path d="M29 46h6v10h-6z" fill="#7a3b1c"/><circle cx="32" cy="58" r="4" fill="#ffc52e"/>',
  wolf: '<path d="M10 8l12 10h20L54 8l2 26-12 14-12 10-12-10L8 34z" fill="#7d8ea6"/><path d="M32 18h10L54 8l2 26-12 14-12 10z" fill="#58687f"/><path d="M18 30l9 3-7 3zM46 30l-9 3 7 3z" fill="#ffe25a"/><path d="M27 46h10l-5 6z" fill="#1c2233"/>',
  wheat: '<path d="M32 60V20" stroke="#c98a10" stroke-width="4"/><path d="M32 20c-6-5-5-12 0-16 5 4 6 11 0 16zM31 32c-9 0-13-5-13-12 8 0 13 4 13 12zM33 32c9 0 13-5 13-12-8 0-13 4-13 12zM31 45c-9 0-13-5-13-12 8 0 13 4 13 12zM33 45c9 0 13-5 13-12-8 0-13 4-13 12z" fill="#ffc52e"/><path d="M33 32c9 0 13-5 13-12-8 0-13 4-13 12zM33 45c9 0 13-5 13-12-8 0-13 4-13 12z" fill="#d9921a"/>',
  bell: '<path d="M32 6c14 2 15 14 16 26l6 14H10l6-14C17 20 18 8 32 6z" fill="#ffc52e"/><path d="M34 6c12 3 13 15 14 26l6 14H36c4-14 3-30-2-40z" fill="#c98a10"/><circle cx="32" cy="51" r="6" fill="#7a3b1c"/>',
  coin: '<ellipse cx="25" cy="46" rx="19" ry="9" fill="#b87a0c"/><ellipse cx="25" cy="41" rx="19" ry="9" fill="#ffc52e"/><ellipse cx="36" cy="30" rx="19" ry="9" fill="#b87a0c"/><ellipse cx="36" cy="25" rx="19" ry="9" fill="#ffdc6b"/><ellipse cx="36" cy="25" rx="10" ry="4" fill="none" stroke="#b87a0c" stroke-width="2.5"/>',
  bridge: '<path d="M4 34c14-14 42-14 56 0v18h-9c0-9-7-13-12-13v13H25V39c-5 0-12 4-12 13H4z" fill="#d8c09a"/><path d="M39 39c5 0 12 4 12 13h9V34c-6-6-14-9-21-10z" fill="#a98a5b"/><path d="M2 56c8-4 12 4 20 0s12 4 20 0 12 4 20 0" stroke="#37a5e6" stroke-width="4" fill="none"/>',
  ring: '<circle cx="32" cy="40" r="16" fill="none" stroke="#ffc52e" stroke-width="7"/><path d="M42 27a16 16 0 0 1 0 26" fill="none" stroke="#c98a10" stroke-width="7"/><path d="M22 10h20l6 8-16 14-16-14z" fill="#e02c3f"/><path d="M32 10h10l6 8-16 14z" fill="#9a1130"/>',
  skull: '<path d="M32 8c15 0 22 10 22 21 0 8-4 11-8 14v11H18V43c-4-3-8-6-8-14C10 18 17 8 32 8z" fill="#fff5de"/><path d="M34 8c14 1 20 11 20 21 0 8-4 11-8 14v11H36z" fill="#dcc9a2"/><circle cx="23" cy="31" r="6" fill="#43202b"/><circle cx="41" cy="31" r="6" fill="#43202b"/><path d="M27 54v-7M32 54v-7M37 54v-7" stroke="#43202b" stroke-width="2.5"/>',
  mask: '<path d="M6 18c16 6 36 6 52 0 3 20-9 32-26 38C15 50 3 38 6 18z" fill="#e02c3f"/><path d="M32 22c10 0 19-1 26-4 3 20-9 32-26 38z" fill="#9a1130"/><path d="M14 29c6-4 11-2 13 3-6 3-10 2-13-3zM50 29c-6-4-11-2-13 3 6 3 10 2 13-3z" fill="#fff5de"/>',
  horse: '<path d="M18 58c2-14-2-18 0-28C20 16 30 8 42 6l1 7c9 5 13 14 14 23l-8 6-12-7c0 9 6 13 7 23z" fill="#a8b2c4"/><path d="M42 6l1 7c9 5 13 14 14 23l-8 6-12-7c4-8 5-18 5-29z" fill="#7a869e"/><path d="M40 7C26 9 16 18 14 36c-1 8 0 14-4 20 7-1 11-4 12-8-2-20 6-32 18-41z" fill="#43202b"/><circle cx="44" cy="22" r="2.6" fill="#1c1418"/>',
  letter: '<path d="M8 14h48v36H8z" fill="#fff3d6"/><path d="M34 14h22v36H34z" fill="#e6d0a2"/><path d="M8 14l24 21 24-21" fill="none" stroke="#b08b4d" stroke-width="3"/><circle cx="32" cy="36" r="9" fill="#e02c3f"/><path d="M28 38l-1-6 3 3 2-4 2 4 3-3-1 6z" fill="#ffd24a"/>',
  fire: '<path d="M34 4c4 14 18 18 18 35 0 12-9 20-20 20S12 51 12 40c0-9 6-13 8-21 5 3 6 7 6 11 6-6 9-15 8-26z" fill="#ff7a1a"/><path d="M33 28c3 8 10 10 10 19 0 7-5 12-11 12s-11-5-11-11c0-6 4-8 5-12 3 2 3 4 3 6 3-3 4-8 4-14z" fill="#ffe25a"/>',
  goose: '<path d="M10 40c8 0 14-3 18-10 2-6 0-12 0-17C28 5 40 4 41 13l10 4-10 3c0 6-1 10-1 14 10 2 14 8 12 14-4 8-34 10-42-8z" fill="#fff"/><path d="M40 34c10 2 14 8 12 14-3 6-20 9-31 4 11 0 18-6 19-18z" fill="#c9d6e6"/><path d="M41 13l10 4-10 3z" fill="#ff8a1f"/><circle cx="36" cy="12" r="2" fill="#1c1418"/><path d="M28 55v6M36 55v6" stroke="#ff8a1f" stroke-width="3"/>',
  crown: '<path d="M8 48L5 18l14 12L32 9l13 21 14-12-3 30z" fill="#ffc52e"/><path d="M32 9l13 21 14-12-3 30H32z" fill="#d9921a"/><path d="M8 48h48v7H8z" fill="#b3122d"/><circle cx="32" cy="38" r="4.5" fill="#1f7ae0"/><circle cx="19" cy="40" r="3" fill="#e02c3f"/><circle cx="45" cy="40" r="3" fill="#e02c3f"/>',
  seal: '<path d="M32 5c6 5 11 1 15 6s1 9 7 13 3 9 2 14-7 6-9 12-8 3-15 8c-7-5-13-1-16-8s-8-6-9-12 0-10 3-14 1-9 6-13S26 10 32 5z" fill="#d1183a"/><circle cx="32" cy="32" r="16" fill="#a00d2a"/><path d="M22 40l-2-14 7 6 5-9 5 9 7-6-2 14z" fill="#ffb3bd"/>',
  eye: '<path d="M4 32c14-22 42-22 56 0-14 22-42 22-56 0z" fill="#fff5de"/><circle cx="32" cy="32" r="11" fill="#1f7ae0"/><circle cx="32" cy="32" r="5" fill="#121a33"/>'
};
K.motif = (n, s = 48, c = '') => `<svg class="mo ${c}" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true">${M[n] || M.crown}</svg>`;
// the four things you count
const IC = {
  gold: '<circle cx="12" cy="12" r="10" fill="#b87a0c"/><circle cx="12" cy="11" r="9" fill="#ffc52e"/><path d="M7.5 14l-.8-6 3 2.6L12 6.6l2.300 4 3-2.600-.8 6z" fill="#a8670a"/>',
  grain: '<path d="M6 9c-3 5-2 13 6 13s9-8 6-13z" fill="#d9a05a"/><path d="M12 22c8 0 9-8 6-13h-5z" fill="#a86a28"/><path d="M6 8c2-1 1-4 0-6 3 1 9 1 12 0-1 2-2 5 0 6z" fill="#f0c98a"/><path d="M6 8.500h12" stroke="#6b3d12" stroke-width="2"/>',
  men: '<path d="M5 12C5 5 8 2 12 2s7 3 7 10v9H5z" fill="#c5d3e6"/><path d="M12 2c4 0 7 3 7 10v9h-7z" fill="#8296b3"/><path d="M6 11h12v3h-4.500v7h-3v-7H6z" fill="#1f2740"/>',
  word: '<path d="M12 1.500c2 2 4 .4 5.600 2.300s.4 3.400 2.600 5 1 3.400.8 5.200-2.700 2.200-3.400 4.500-3 1-5.600 3c-2.600-2-4.900-.4-6-3s-3-2.300-3.400-4.500 0-3.700 1.100-5.200.4-3.400 2.300-5S9.700 3.400 12 1.500z" fill="#e02c4a"/><path d="M8 15.500L7.300 10l2.600 2.200L12 8.800l2.100 3.400 2.600-2.200-.7 5.500z" fill="#ffd9de"/>',
  foe: '<path d="M4 3l8 5 8-5-2 11-6 8-6-8z" fill="#26324d" stroke="#9fd3ff" stroke-width="1.500"/><path d="M8 11l3 1.500M16 11l-3 1.500" stroke="#ff5a5a" stroke-width="2"/>',
  peace: '<path d="M2 13c5 0 7-2 8-6 2 2 5 2 6-1 0-2 3-3 4-1l2 1-2 1c0 7-4 12-11 12-3 0-6-1-7-6z" fill="#fff"/><path d="M3 21c4-1 5-3 6-5" stroke="#3fae5a" stroke-width="2" fill="none"/>',
  clue: '<circle cx="10" cy="10" r="7" fill="#bfe6ff" stroke="#ffc52e" stroke-width="2.500"/><path d="M15 15l7 7" stroke="#ffc52e" stroke-width="3.500" stroke-linecap="round"/>',
  timber: '<path d="M3 13h15v7H3z" fill="#a8662c"/><circle cx="18" cy="16.500" r="3.800" fill="#f0c98a" stroke="#8a4b1c" stroke-width="1.300"/><path d="M4 5h13v7H4z" fill="#c07a38"/><circle cx="17" cy="8.500" r="3.800" fill="#f7d9a0" stroke="#8a4b1c" stroke-width="1.300"/>',
  iron: '<path d="M2 19l3-7h9l3 7z" fill="#7f93b0"/><path d="M7 11l3-7h8l4 7z" fill="#c5d3e6"/><path d="M14 11h8l-3 8h-2z" fill="#5a6a86"/>',
  heart: '<path d="M12 21C2 14 2 4 8 4c2 0 3 1 4 3 1-2 2-3 4-3 6 0 6 10-4 17z" fill="#ff4f6d"/>'
};
K.ic = (n, s = 20) => `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${IC[n]}</svg>`;

// ---- shields
const CH = {
  agnes: '<path d="M11 27c0-7 5-11 11-11s11 4 11 11c0 4-3 5-11 5s-11-1-11-5z"/><path d="M17 19l2 6M23 18l2 6" stroke="var(--f)" stroke-width="2"/>',
  alaric: '<path d="M22 38l-6-10-5-3 5-2-1-5-6-3-1-6 4 4 3 1-1-6 4 7h8l4-7-1 6 3-1 4-4-1 6-6 3-1 5 5 2-5 3z"/>',
  maren: '<path d="M22 40V20" stroke="var(--c)" stroke-width="3"/><path d="M22 19c-5-4-4-9 0-12 4 3 5 8 0 12zM21 28c-7 0-9-4-9-9 6 0 9 3 9 9zM23 28c7 0 9-4 9-9-6 0-9 3-9 9zM21 37c-7 0-9-4-9-9 6 0 9 3 9 9zM23 37c7 0 9-4 9-9-6 0-9 3-9 9z"/>',
  dario: '<path d="M10 29h24l-5 8H15zM21 9h2v19h-2zM24 11c7 3 9 9 8 15h-8zM20 13c-5 3-8 7-8 13h8z"/>',
  sunniva: '<path d="M22 7l7 10h-4l6 9h-5l6 8H12l6-8h-5l6-9h-4z"/><path d="M20 34h4v5h-4z"/>',
  crispin: '<path d="M19 9h6v9h8v6h-8v15h-6V24h-8v-6h8z"/>',
  you: '<path d="M11 32L9 15l8 7 5-11 5 11 8-7-2 17z"/>', foe: '<path d="M22 8c9 0 12 7 9 13l5 4-9 2-1 10-4-5-4 5-1-10-9-2 5-4c-3-6 0-13 9-13z"/><circle cx="18" cy="18" r="2" fill="var(--f)"/><circle cx="26" cy="18" r="2" fill="var(--f)"/>',
  free: '<path d="M22 8l4 10h10l-8 6 3 11-9-7-9 7 3-11-8-6h10z"/>', red: '<path d="M22 8c7 10 10 14 10 20a10 10 0 0 1-20 0c0-6 3-10 10-20z"/>'
};
C.red = ['#8d97a8', '#fff'];
K.shieldG = k => `<g style="--f:${C[k][0]};--c:${C[k][1]}"><path d="M4 4h36v20c0 12-9 19-18 23C13 43 4 36 4 24z" fill="${C[k][0]}" stroke="#fff4dc" stroke-width="3"/><path d="M22 4h18v20c0 12-9 19-18 23z" fill="#000" opacity=".16"/><g fill="${C[k][1]}">${CH[k]}</g></g>`;
K.shield = (k, s = 34) => `<svg class="sh" viewBox="0 0 44 50" width="${s}" height="${s * 50 / 44}" aria-hidden="true">${K.shieldG(k)}</svg>`;
// a face that says how somebody feels: works with no color at all
K.face = v => { const m = v >= 62 ? 5 : v >= 50 ? 2.500 : v >= 35 ? 0 : v >= 22 ? -3 : -5, c = v >= 62 ? '#3fc35f' : v >= 50 ? '#b6d63a' : v >= 35 ? '#ffc52e' : v >= 22 ? '#ff8a1f' : '#ff3b3b'; return `<circle r="9.500" fill="${c}" stroke="#2b0a16" stroke-width="1.500"/><circle cx="-3.200" cy="-2" r="1.400" fill="#2b0a16"/><circle cx="3.200" cy="-2" r="1.400" fill="#2b0a16"/><path d="M-4.500 ${4 - m * .35} Q0 ${4 + m * .9} 4.500 ${4 - m * .35}" fill="none" stroke="#2b0a16" stroke-width="1.700" stroke-linecap="round"/>${v < 22 ? '<path d="M-5.500 -5.500l3.500 1.600M5.500 -5.500l-3.500 1.600" stroke="#2b0a16" stroke-width="1.500"/>' : ''}`; };
K.faceSvg = (v, s = 22) => `<svg viewBox="-11 -11 22 22" width="${s}" height="${s}" aria-hidden="true">${K.face(v)}</svg>`;

// ---- people
const P = {
  alaric: { skin: '#e9b48c', sh: '#c98a62', hair: '#c9ced8', hs: '#98a0b0', w: 31, j: 24, robe: '#5b23a0', r2: '#3d1573', back: 'swept', front: 'swept', beard: 'short', collar: 'fur', hat: 'circlet', brow: '#8a90a0', scar: 1, old: 1 },
  maren: { skin: '#f0bd93', sh: '#d3946a', hair: '#e0a63a', hs: '#b87a1c', w: 33, j: 26, robe: '#2f8f3f', r2: '#1f6a2d', back: 'braid', front: 'part', hat: 'straw', brow: '#a86a1c', freck: 1, collar: 'lace' },
  dario: { skin: '#9a5f38', sh: '#77431f', hair: '#1f1518', hs: '#0f0a0c', w: 30, j: 20, robe: '#0f78b8', r2: '#0a5688', back: 'curls', front: 'curls', beard: 'goatee', hat: 'feather', brow: '#1f1518', ear: 1, collar: 'ruff' },
  sunniva: { skin: '#f6d3bd', sh: '#dba98d', hair: '#c2401d', hs: '#8f2a10', w: 29, j: 19, robe: '#0b6b57', r2: '#074a3c', back: 'long', front: 'part', hat: 'hood', brow: '#8f2a10', collar: 'leather' },
  crispin: { skin: '#efc3a0', sh: '#d09a74', hair: '#8a5a34', hs: '#6b4224', w: 35, j: 30, robe: '#8a1f3d', r2: '#64122a', back: 'none', front: 'tonsure', brow: '#6b4224', specs: 1, collar: 'cross' },
  agnes: { skin: '#7d4a2c', sh: '#5e331b', hair: '#2a1a16', hs: '#1c100d', w: 32, j: 25, robe: '#e8542f', r2: '#b93a1b', back: 'none', front: 'none', hat: 'scarf', brow: '#2a1a16', collar: 'apron', flour: 1 },
  tibbs: { skin: '#f2c9a8', sh: '#d6a27a', hair: '#f2efe8', hs: '#cfc9bb', w: 26, j: 16, robe: '#2546c8', r2: '#182f92', back: 'none', front: 'wisps', hat: 'cap', brow: '#dcd6c6', nose: 1.700, old: 1, collar: 'ruff' },
  quill: { skin: '#d9a77a', sh: '#b57f53', hair: '#3a3340', hs: '#26212b', w: 28, j: 18, robe: '#3b3550', r2: '#262138', back: 'none', front: 'none', hat: 'doctor', brow: '#3a3340', specs: 1, collar: 'plain', nose: 1.300 },
  halvard: { skin: '#f0c4a4', sh: '#cf9571', hair: '#e8d9a0', hs: '#c2ad66', w: 34, j: 27, robe: '#3a4a6e', r2: '#26324d', back: 'braids', front: 'swept', beard: 'big', hat: 'helm', brow: '#c2ad66', collar: 'fur' },
  ragna: { skin: '#f7dccb', sh: '#d8b09a', hair: '#f3ead0', hs: '#cdbf95', w: 29, j: 18, robe: '#26324d', r2: '#161f35', back: 'braids', front: 'part', hat: 'iron', brow: '#b8a978', collar: 'steel' },
  boy: { skin: '#e8b88f', sh: '#c68e63', hair: '#6b3d1c', hs: '#4a2810', w: 31, j: 22, robe: '#9a7a4a', r2: '#765a30', back: 'none', front: 'mop', brow: '#4a2810', freck: 1, big: 1, collar: 'plain' },
  pim: { skin: '#c98d5e', sh: '#a56c40', hair: '#3a1f12', hs: '#26130a', w: 29, j: 18, robe: '#ff8a1f', r2: '#cc6408', back: 'curls', front: 'mop', hat: 'bells', brow: '#3a1f12', collar: 'ruff' },
  soldier: { skin: '#e3ae84', sh: '#bf855b', hair: '#5a3a22', hs: '#3f2614', w: 30, j: 23, robe: '#a01530', r2: '#75091f', back: 'none', front: 'none', beard: 'short', hat: 'helm', brow: '#3f2614', collar: 'steel' },
  heir: { skin: '#f0c09a', sh: '#cf9168', hair: '#8a4a1f', hs: '#643010', w: 29, j: 19, robe: '#b3122d', r2: '#7f0a1f', back: 'bob', front: 'part', hat: 'crown', brow: '#643010', collar: 'ermine' },
  ash: { skin: '#8a5534', sh: '#693b1f', hair: '#20161a', hs: '#120b0e', w: 31, j: 23, robe: '#8e1026', r2: '#640618', back: 'none', front: 'crop', hat: 'crown', brow: '#20161a', scar: 1, collar: 'steel' },
  wren: { skin: '#e2b488', sh: '#bd875b', hair: '#1e1a2b', hs: '#110e1a', w: 28, j: 17, robe: '#c01a4a', r2: '#8b0d31', back: 'long', front: 'part', hat: 'crown', brow: '#1e1a2b', ear: 1, collar: 'ermine' }
};
// each ruler can be drawn as a king or a queen
P.heirK = { ...P.heir, back: 'none', front: 'swept', beard: 'short', w: 31, j: 23 };
P.ashQ = { ...P.ash, back: 'braids', front: 'part', w: 29, j: 19, ear: 1 };
P.wrenK = { ...P.wren, front: 'swept', beard: 'goatee', w: 30, j: 21 };
P.wrenK.back = 'swept';
P.prince = { ...P.heirK, hat: '', beard: '', w: 30, j: 21, robe: '#2546c8', r2: '#182f92' };
P.princess = { ...P.heir, hat: '', robe: '#2546c8', r2: '#182f92' };
K.P = P;
// mood: -1 cross, 0 calm, 1 pleased. Draws head and shoulders in a 200 x 210 box.
K.bust = (k, mood = 0) => {
  const p = P[k], id = 'b' + (++uid), w = p.w, j = p.j, X = 100, o = [];
  const head = `M${X - w} 80C${X - w} 36 ${X + w} 36 ${X + w} 80C${X + w} 104 ${X + j} 134 ${X} 137C${X - j} 134 ${X - w} 104 ${X - w} 80Z`;
  o.push(`<defs><clipPath id="${id}"><path d="${head}"/></clipPath></defs>`);
  // hair behind
  const hb = { swept: `<path d="M${X - w - 5} 74C${X - w - 9} 26 ${X + w + 9} 26 ${X + w + 5} 74L${X + w + 6} 118L${X - w - 6} 118Z"/>`, long: `<path d="M${X - w - 6} 70C${X - w - 8} 22 ${X + w + 8} 22 ${X + w + 6} 70C${X + w + 12} 120 ${X + w + 8} 150 ${X + w + 14} 172L${X - w - 14} 172C${X - w - 8} 150 ${X - w - 12} 120 ${X - w - 6} 70Z"/>`, bob: `<path d="M${X - w - 6} 70C${X - w - 8} 22 ${X + w + 8} 22 ${X + w + 6} 70C${X + w + 10} 100 ${X + w + 8} 118 ${X + w + 2} 128L${X - w - 2} 128C${X - w - 8} 118 ${X - w - 10} 100 ${X - w - 6} 70Z"/>`,
    curls: [[-w - 3, 62, 13], [-w - 7, 82, 12], [-w - 4, 101, 11], [w + 3, 62, 13], [w + 7, 82, 12], [w + 4, 101, 11], [0, 42, 24]].map(c => `<circle cx="${X + c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join(''),
    braid: `<path d="M${X - w - 5} 74C${X - w - 8} 26 ${X + w + 8} 26 ${X + w + 5} 74V108H${X - w - 5}Z"/>` + [118, 134, 150, 166].map((y, i) => `<ellipse cx="${X - w - 4 + i * 2}" cy="${y}" rx="${10 - i}" ry="11"/>`).join(''),
    braids: `<path d="M${X - w - 5} 74C${X - w - 8} 26 ${X + w + 8} 26 ${X + w + 5} 74V108H${X - w - 5}Z"/>` + [116, 132, 148, 164, 179].map((y, i) => `<ellipse cx="${X - w - 5 + i}" cy="${y}" rx="${10 - i * .8}" ry="11"/><ellipse cx="${X + w + 5 - i}" cy="${y}" rx="${10 - i * .8}" ry="11"/>`).join('') }[p.back];
  if (p.hat === 'hood') o.push(`<path d="M${X - 46} 176C${X - 58} 90 ${X - 50} 22 ${X} 12C${X + 50} 22 ${X + 58} 90 ${X + 46} 176Z" fill="${p.r2}"/><path d="M${X} 12C${X + 50} 22 ${X + 58} 90 ${X + 46} 176H${X}Z" fill="#000" opacity=".18"/>`);
  if (hb) o.push(`<g fill="${p.hs}">${hb}</g>`);
  // shoulders
  const b = p.big ? 10 : 0, sho = `M${8 + b * 2} 212C${10 + b * 2} ${170 + b} ${44 + b} ${156 + b} 80 150L120 150C${156 - b} ${156 + b} ${190 - b * 2} ${170 + b} ${192 - b * 2} 212Z`;
  o.push(`<path d="${sho}" fill="${p.robe}"/><path d="M104 150h16C${156 - b} ${156 + b} ${190 - b * 2} ${170 + b} ${192 - b * 2} 212H112Z" fill="${p.r2}"/>`);
  o.push(`<path d="M83 118h34v30c-8 14-26 14-34 0z" fill="${p.sh}"/>`);
  const col = {
    fur: `<path d="M40 168c6-14 22-20 40-22 8 14 32 14 40 0 18 2 34 8 40 22-6 12-16 8-22 14-8-4-12 6-20 4-6 8-14 2-18 8-6-6-14 0-20-8-8 2-12-8-20-4-6-6-14-2-20-14z" fill="#7a5a44"/><path d="M50 166l5 8M64 160l4 10M78 160l3 12M96 166v12M114 164l-3 10M130 160l-4 10M146 164l-5 9" stroke="#a5836a" stroke-width="3" stroke-linecap="round"/>`,
    ermine: `<path d="M36 176c6-18 24-26 44-30 8 16 32 16 40 0 20 4 38 12 44 30-10 14-24 12-32 20-10-4-20 4-32 4s-22-8-32-4c-8-8-22-6-32-20z" fill="#fff8ea"/><path d="M104 158c8-2 13-6 16-12 20 4 38 12 44 30-10 14-24 12-32 20-8-3-18 2-28 4z" fill="#e2d2b8"/>` + [[56, 172], [74, 184], [92, 176], [112, 184], [130, 174], [148, 176]].map(q => `<path d="M${q[0]} ${q[1]}l3 9h-6z" fill="#2b1a22"/>`).join(''),
    ruff: `<path d="M66 152l8-8 6 8 7-7 6 9 7-7 7 7 6-9 7 7 6-8 8 8-6 12-10-3-8 7-10-4-10 4-8-7-10 3z" fill="#fff8ea"/><path d="M100 147l7 7 6-9 7 7 6-8 8 8-6 12-10-3-8 7-10-4z" fill="#dccdb2"/>`,
    lace: `<path d="M74 150c4 22 48 22 52 0l8 4c-6 34-62 34-68 0z" fill="#fff3d6"/>`, leather: `<path d="M70 152l30 34 30-34 8 4-38 52-38-52z" fill="#7a4a24"/><circle cx="100" cy="190" r="6" fill="#f4a63a"/>`,
    cross: `<path d="M72 151c6 14 50 14 56 0l5 3-33 40-33-40z" fill="#fff8ea"/><path d="M97 176h6v8h8v6h-8v16h-6v-16h-8v-6h8z" fill="#ffc52e"/>`, apron: `<path d="M74 152h8l6 24h24l6-24h8l-4 60H78z" fill="#fff3d6"/><path d="M106 176h6l6-24h8l-4 60h-16z" fill="#dcc79c"/>`,
    steel: `<path d="M70 150c10 16 50 16 60 0l10 8c-8 28-72 28-80 0z" fill="#c5d3e6"/><path d="M102 162c12 0 22-4 28-12l10 8c-4 14-20 21-38 21z" fill="#8296b3"/>`, plain: `<path d="M74 151c6 16 46 16 52 0l5 3c-8 24-54 24-62 0z" fill="${p.r2}"/>` }[p.collar];
  o.push(col || '');
  // ears and head
  o.push(`<ellipse cx="${X - w - 1}" cy="88" rx="6" ry="10" fill="${p.skin}"/><ellipse cx="${X + w + 1}" cy="88" rx="6" ry="10" fill="${p.sh}"/>${p.ear ? `<circle cx="${X - w - 3}" cy="102" r="4.500" fill="none" stroke="#ffc52e" stroke-width="2.500"/>` : ''}`);
  o.push(`<path d="${head}" fill="${p.skin}"/><g clip-path="url(#${id})"><path d="M${X + 12} 30C${X + 20} 70 ${X + 14} 100 ${X + 2} 140H180V30Z" fill="${p.sh}" opacity=".7"/><ellipse cx="${X - 16}" cy="103" rx="8" ry="5" fill="#ff6a5a" opacity=".22"/><ellipse cx="${X + 18}" cy="103" rx="8" ry="5" fill="#ff6a5a" opacity=".22"/>${p.freck ? [[-19, 100], [-14, 104], [-9, 100], [14, 100], [19, 104], [23, 100]].map(q => `<circle cx="${X + q[0]}" cy="${q[1]}" r="1.200" fill="${p.sh}"/>`).join('') : ''}${p.old ? `<path d="M${X - 23} 98q4 4 9 3M${X + 23} 98q-4 4-9 3" stroke="${p.sh}" stroke-width="1.800" fill="none"/>` : ''}${p.flour ? '<path d="M116 104l9-3-2 7z" fill="#fff" opacity=".85"/>' : ''}</g>`);
  // beard under the mouth
  const bd = { short: `<path d="M${X - w + 1} 92C${X - w + 6} 108 ${X - 14} 106 ${X} 105C${X + 14} 106 ${X + w - 6} 108 ${X + w - 1} 92C${X + w} 128 ${X + 14} 146 ${X} 146C${X - 14} 146 ${X - w} 128 ${X - w + 1} 92Z"/>`, big: `<path d="M${X - w + 1} 92C${X - w + 6} 108 ${X - 14} 104 ${X} 103C${X + 14} 104 ${X + w - 6} 108 ${X + w - 1} 92C${X + w + 6} 140 ${X + 16} 178 ${X} 182C${X - 16} 178 ${X - w - 6} 140 ${X - w + 1} 92Z"/>`, goatee: `<path d="M${X - 11} 122C${X - 6} 126 ${X + 6} 126 ${X + 11} 122C${X + 10} 140 ${X + 4} 148 ${X} 150C${X - 4} 148 ${X - 10} 140 ${X - 11} 122Z"/><path d="M${X - 15} 110q8-6 15-1q7-5 15 1q-8 2-15 1q-7 1-15-1z"/>` }[p.beard];
  if (bd) o.push(`<g fill="${p.hair}">${bd}</g>`);
  // face
  const y = 86, up = mood > 0, dn = mood < 0, e = 14, r = p.big ? 1.250 : 1;
  o.push(`<g class="eyes"><ellipse cx="${X - e}" cy="${y}" rx="${6.500 * r}" ry="${(dn ? 4 : 5.200) * r}" fill="#fff"/><ellipse cx="${X + e}" cy="${y}" rx="${6.500 * r}" ry="${(dn ? 4 : 5.200) * r}" fill="#fff"/><circle cx="${X - e + 1}" cy="${y}" r="${3.500 * r}" fill="#23151c"/><circle cx="${X + e + 1}" cy="${y}" r="${3.500 * r}" fill="#23151c"/><circle cx="${X - e}" cy="${y - 1.300}" r="1.200" fill="#fff"/><circle cx="${X + e}" cy="${y - 1.300}" r="1.200" fill="#fff"/></g>`);
  const bi = dn ? 4 : up ? -1 : 0, bo = dn ? -2 : up ? -4 : 0;
  o.push(`<path d="M${X - 23} ${74 + bo}Q${X - 15} ${70 + bo + bi / 2} ${X - 6} ${75 + bi}M${X + 23} ${74 + bo}Q${X + 15} ${70 + bo + bi / 2} ${X + 6} ${75 + bi}" stroke="${p.brow}" stroke-width="4" stroke-linecap="round" fill="none"/>`);
  const n = p.nose || 1; o.push(`<path d="M${X + 1} 86C${X + 2} 94 ${X + 5 * n} ${98 + n * 2} ${X + 6 * n} ${101 + n * 2}C${X + 4} ${105 + n * 2} ${X - 4} ${105 + n * 2} ${X - 5 * n} ${101 + n * 2}" fill="${p.sh}" opacity=".9"/>`);
  const my = p.beard ? 116 : 117; o.push(p.beard ? `<path d="M${X - 10} ${my + (dn ? 3 : 0)}Q${X} ${my + (up ? 9 : dn ? -3 : 2)} ${X + 10} ${my + (dn ? 3 : 0)}${up ? 'Z' : ''}" fill="${up ? '#7a1f28' : 'none'}" stroke="#7a1f28" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${X - 10} ${my + (dn ? 3 : -1)}Q${X} ${my + (up ? 10 : dn ? -3 : 3)} ${X + 10} ${my + (dn ? 3 : -1)}${up ? 'Z' : ''}" fill="${up ? '#fff' : 'none'}" stroke="#a33a3a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
  if (p.scar) o.push(`<path d="M${X + 20} 68l-6 32" stroke="#b5566a" stroke-width="2.500" stroke-linecap="round"/>`);
  if (p.specs) o.push(`<g fill="#dff2ff" fill-opacity=".25" stroke="#3a2a1a" stroke-width="2.500"><circle cx="${X - e}" cy="${y}" r="11"/><circle cx="${X + e}" cy="${y}" r="11"/><path d="M${X - 3} ${y}q3-3 6 0" fill="none"/></g>`);
  // hair in front and hats
  const hf = { swept: `<path d="M${X - w - 2} 78C${X - w - 6} 30 ${X + w + 6} 24 ${X + w + 2} 78C${X + w - 4} 58 ${X + 6} 58 ${X - 8} 50C${X - 20} 56 ${X - w + 2} 62 ${X - w - 2} 78Z"/>`, part: `<path d="M${X - w - 3} 86C${X - w - 8} 28 ${X + w + 8} 28 ${X + w + 3} 86C${X + w - 1} 66 ${X + 14} 58 ${X} 47C${X - 14} 58 ${X - w + 1} 66 ${X - w - 3} 86Z"/>`, curls: [[-24, 54, 11], [-10, 46, 12], [6, 45, 12], [21, 52, 11]].map(c => `<circle cx="${X + c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join(''), mop: `<path d="M${X - w - 5} 80C${X - w - 10} 26 ${X + w + 10} 24 ${X + w + 5} 80L${X + w - 6} 64L${X + 16} 72L${X + 8} 60L${X - 4} 72L${X - 12} 60L${X - 20} 72L${X - w + 4} 64Z"/>`, crop: `<path d="M${X - w - 2} 76C${X - w - 4} 32 ${X + w + 4} 32 ${X + w + 2} 76C${X + w - 5} 56 ${X - w + 5} 56 ${X - w - 2} 76Z"/>`, tonsure: `<path d="M${X - w - 4} 92C${X - w - 8} 60 ${X - w} 54 ${X - w + 8} 54C${X - 16} 62 ${X + 16} 62 ${X + w - 8} 54C${X + w} 54 ${X + w + 8} 60 ${X + w + 4} 92C${X + w} 74 ${X + 16} 70 ${X} 70C${X - 16} 70 ${X - w} 74 ${X - w - 4} 92Z"/>`, wisps: `<path d="M${X - w - 6} 96C${X - w - 12} 76 ${X - w - 2} 64 ${X - w + 4} 62L${X - w + 4} 84ZM${X + w + 6} 96C${X + w + 12} 76 ${X + w + 2} 64 ${X + w - 4} 62L${X + w - 4} 84Z"/>` }[p.front];
  if (hf) o.push(`<g fill="${p.hair}">${hf}</g>`);
  const L = X - w - 4, R = X + w + 4;
  const hat = {
    circlet: `<path d="M${L} 62Q${X} 48 ${R} 62V70Q${X} 56 ${L} 70Z" fill="#ffc52e"/><path d="M${X + 8} 54Q${X + 26} 56 ${R} 62V70Q${X + 26} 62 ${X + 8} 60Z" fill="#c98a10"/><circle cx="${X}" cy="57" r="4.500" fill="#6c2bb8"/>`,
    straw: `<ellipse cx="${X}" cy="54" rx="62" ry="13" fill="#f2cf6b"/><path d="M${X} 41C${X + 34} 41 ${X + 62} 48 ${X + 62} 54S${X + 34} 67 ${X} 67Z" fill="#cf9d33"/><path d="M${X - 30} 52C${X - 28} 18 ${X + 28} 18 ${X + 30} 52Q${X} 60 ${X - 30} 52Z" fill="#ffdf85"/><path d="M${X + 6} 26C${X + 24} 28 ${X + 29} 40 ${X + 30} 52Q${X + 18} 56 ${X + 6} 56Z" fill="#dcae45"/><path d="M${X - 30} 46Q${X} 56 ${X + 30} 46V53Q${X} 61 ${X - 30} 53Z" fill="#e02c3f"/>`,
    feather: `<path d="M${L - 8} 58C${X - 40} 16 ${X + 30} 14 ${R + 10} 54Q${X} 40 ${L - 8} 58Z" fill="#c01a4a"/><path d="M${X + 4} 22C${X + 28} 24 ${X + 36} 38 ${R + 10} 54Q${X + 24} 46 ${X + 4} 46Z" fill="#8b0d31"/><path d="M${X + 20} 34C${X + 34} -2 ${X + 66} 0 ${X + 76} 14C${X + 60} 14 ${X + 44} 20 ${X + 28} 42Z" fill="#fff3d6"/><path d="M${X + 24} 38C${X + 38} 16 ${X + 56} 8 ${X + 74} 13" stroke="#d9c08a" stroke-width="2" fill="none"/>`,
    hood: `<path d="M${X - 43} 96C${X - 52} 30 ${X - 20} 16 ${X} 14C${X + 20} 16 ${X + 52} 30 ${X + 43} 96C${X + 38} 56 ${X + 18} 40 ${X} 38C${X - 18} 40 ${X - 38} 56 ${X - 43} 96Z" fill="${p.robe}"/><path d="M${X} 14C${X + 20} 16 ${X + 52} 30 ${X + 43} 96C${X + 38} 56 ${X + 18} 40 ${X} 38Z" fill="#000" opacity=".22"/>`,
    scarf: `<path d="M${L - 2} 86C${L - 8} 22 ${R + 8} 22 ${R + 2} 86C${R - 8} 60 ${X + 16} 56 ${X} 56C${X - 16} 56 ${L + 8} 60 ${L - 2} 86Z" fill="#ffd24a"/><path d="M${X + 8} 31C${R + 4} 34 ${R + 6} 60 ${R + 2} 86C${R - 8} 60 ${X + 16} 56 ${X + 4} 56Z" fill="#d9921a"/><path d="M${L - 2} 74q-16 4-18 22q12-2 20-10z" fill="#ffd24a"/>` + [[-20, 48], [-6, 40], [10, 46], [24, 56]].map(q => `<circle cx="${X + q[0]}" cy="${q[1]}" r="3" fill="#e02c3f"/>`).join(''),
    cap: `<path d="M${L} 66C${L} 30 ${X - 6} 22 ${X + 6} 22C${X + 34} 22 ${R + 26} 42 ${R + 22} 66C${R + 8} 52 ${R} 58 ${R} 66Q${X} 54 ${L} 66Z" fill="#2546c8"/><path d="M${X + 8} 22C${X + 34} 22 ${R + 26} 42 ${R + 22} 66C${R + 8} 52 ${R} 58 ${R} 66Q${X + 24} 60 ${X + 10} 59Z" fill="#182f92"/><circle cx="${R + 20}" cy="68" r="6" fill="#ffd24a"/>`,
    doctor: `<ellipse cx="${X}" cy="58" rx="54" ry="9" fill="#1c1829"/><path d="M${X - 30} 57C${X - 28} 10 ${X + 28} 10 ${X + 30} 57Z" fill="#332d47"/><path d="M${X + 8} 22C${X + 28} 24 ${X + 29} 44 ${X + 30} 57H${X + 8}Z" fill="#1c1829"/><path d="M${X - 30} 48h60v7h-60z" fill="#3fc3a0"/>`,
    helm: `<path d="M${L - 3} 76C${L - 6} 18 ${R + 6} 18 ${R + 3} 76Q${X} 56 ${L - 3} 76Z" fill="#c5d3e6"/><path d="M${X + 8} 31C${R + 2} 36 ${R + 4} 56 ${R + 3} 76Q${X + 26} 65 ${X + 8} 66Z" fill="#8296b3"/><path d="M${X - 5} 62h10v30l-5 4-5-4z" fill="#a9bad1"/><path d="M${L - 3} 76Q${X} 56 ${R + 3} 76V68Q${X} 48 ${L - 3} 68Z" fill="#ffc52e"/>`,
    iron: `<path d="M${L} 66L${L - 6} 26L${X - 16} 46L${X} 12L${X + 16} 46L${R + 6} 26L${R} 66Q${X} 52 ${L} 66Z" fill="#8b9bb5"/><path d="M${X} 12L${X + 16} 46L${R + 6} 26L${R} 66Q${X + 20} 59 ${X} 59Z" fill="#5a6a86"/><circle cx="${X}" cy="46" r="5" fill="#9fe3ff"/>`,
    bells: `<path d="M${L} 70C${L - 4} 40 ${X - 50} 34 ${X - 56} 54C${X - 50} 18 ${X - 16} 18 ${X} 34C${X + 16} 18 ${X + 50} 18 ${X + 56} 54C${X + 50} 34 ${R + 4} 40 ${R} 70Q${X} 52 ${L} 70Z" fill="#2546c8"/><path d="M${X} 34C${X + 16} 18 ${X + 50} 18 ${X + 56} 54C${X + 50} 34 ${R + 4} 40 ${R} 70Q${X + 20} 60 ${X} 61Z" fill="#ffd24a"/><circle cx="${X - 56}" cy="56" r="6" fill="#ffd24a"/><circle cx="${X + 56}" cy="56" r="6" fill="#e02c3f"/>`,
    crown: `<path d="M${L} 64L${L - 5} 26L${X - 15} 44L${X} 14L${X + 15} 44L${R + 5} 26L${R} 64Q${X} 52 ${L} 64Z" fill="#ffc52e"/><path d="M${X} 14L${X + 15} 44L${R + 5} 26L${R} 64Q${X + 20} 58 ${X} 58Z" fill="#d9921a"/><circle cx="${X}" cy="46" r="5" fill="#1f7ae0"/><circle cx="${X - 21}" cy="50" r="3.500" fill="#e02c3f"/><circle cx="${X + 21}" cy="50" r="3.500" fill="#e02c3f"/><circle cx="${X}" cy="13" r="4" fill="#fff3d6"/><circle cx="${L - 5}" cy="25" r="4" fill="#fff3d6"/><circle cx="${R + 5}" cy="25" r="4" fill="#fff3d6"/>` }[p.hat];
  if (hat) o.push(hat);
  return `<g class="bust">${o.join('')}</g>`;
};
K.head = (k, mood, s = 64) => `<svg class="hd" viewBox="34 4 132 150" width="${s}" height="${s * 150 / 132}" aria-hidden="true">${K.bust(k, mood)}</svg>`;

// ---- the throne hall. The light in the windows is the season.
const SKY = [['#8fe0c0', '#ffe9a8'], ['#5cc6f2', '#fff2a0'], ['#ff9f45', '#ffe08a'], ['#7fa8e8', '#e8f2ff']];
// a low scene (small phones, long letters) steps back until the whole face shows, and leaves room for the name on the left
K.fitHall = () => { for (const e of document.querySelectorAll('.scene .hall')) { const w = e.clientWidth, h = e.clientHeight; if (!h) continue; const low = h / w < .44, H = 168, W = H * w / h, x = 200 - W * .57; e.setAttribute('viewBox', low ? `${x} 14 ${W} ${H}` : '0 0 400 230'); const a = e.querySelector('.hart'); if (a) a.setAttribute('transform', low ? `translate(${x + W - 92} 92) scale(1.150)` : 'translate(298 152) scale(1.150)'); } };
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => K.fitHall());
K.hall = (who, mood, art, t) => {
  const s = SKY[t % 4], id = 'h' + (++uid), col = C[who] || C.you, win = x => `<g transform="translate(${x} 0)"><path d="M0 150V56C0 34 14 18 26 8c12 10 26 26 26 48v94z" fill="#3a0716"/><path d="M5 146V57c0-18 11-31 21-40 10 9 21 22 21 40v89z" fill="url(#${id})"/><path d="M26 16v130M5 60h42M5 92h42M5 122h42" stroke="#3a0716" stroke-width="3"/><path d="M26 34l8 13-8 13-8-13z" fill="#e02c3f"/><path d="M8 76l16-12v26zM44 76L28 64v26z" fill="#2546c8" opacity=".55"/></g>`;
  const ban = (x, f) => `<g transform="translate(${x} 0)"><path d="M0 -4h50v104l-25 20-25-20z" fill="${col[0]}"/><path d="M25 -4h25v104l-25 20z" fill="#000" opacity=".16"/><g transform="translate(5 26) scale(.92)" style="--f:${col[0]};--c:${col[1]}" fill="${col[1]}">${CH[C[who] ? who : 'you'] || CH.you}</g></g>`;
  return `<svg class="hall" viewBox="0 0 400 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s[0]}"/><stop offset="1" stop-color="${s[1]}"/></linearGradient></defs>
  <path d="M-300 0H700v230H-300z" fill="#8f1230"/>${[0, 1, 2, 3].map(r => [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(c => `<path d="M${c * 66 - (r % 2 ? 33 : 0)} ${r * 44 + 12}h52v26h-52z" fill="#9d1836" opacity=".7"/>`).join('')).join('')}
  ${win(76)}${win(272)}<path d="M81 146L20 230H120L123 146z" fill="${s[1]}" opacity=".13"/><path d="M277 146L250 230H360L319 146z" fill="${s[1]}" opacity=".13"/>${ban(8)}${ban(342)}
  <path d="M-300 0H700v10H-300z" fill="#5c0720"/><path d="M140 0v230M260 0v230" stroke="#5c0720" stroke-width="12"/><path d="M137 0v230M257 0v230" stroke="#b72a4a" stroke-width="3"/>
  <g transform="translate(96 24)"><ellipse cx="104" cy="206" rx="104" ry="16" fill="#3a0716" opacity=".5"/>${K.bust(who, mood)}</g>
  ${art ? `<g class="hart" transform="translate(298 152) scale(1.150)"><circle cx="32" cy="32" r="33" fill="#fff4dc" stroke="#ffc52e" stroke-width="4"/>${M[art] ? `<g transform="translate(9 9) scale(.72)">${M[art]}</g>` : ''}</g>` : ''}</svg>`;
};

// ---- the map. Borders are bent the same way from both sides so they always meet.
const V = { a: [34, 104], b: [122, 88], c: [212, 98], d: [298, 82], e: [334, 128], f: [26, 190], g: [130, 182], h: [222, 176], i: [336, 196], j: [44, 284], k: [140, 276], l: [232, 268], m: [328, 278], n: [82, 368], o: [170, 384], p: [262, 366] };
const R = K.REG = { alaric: ['abgf', [76, 142]], sunniva: ['bchg', [172, 136]], redwater: ['cdeih', [280, 142]], crispin: ['fgkj', [84, 232]], agnes: ['ghlk', [181, 226]], dario: ['himl', [282, 230]], maren: ['jklmpon', [182, 324]] };
const FILL = { alaric: '#8fbf4a', sunniva: '#2f8f5a', redwater: '#b9a878', crispin: '#c6d65a', agnes: '#e3c26a', dario: '#7fce8a', maren: '#f2cf4a' };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
function edge(x, y) { const flip = x > y, p = flip ? V[y] : V[x], q = flip ? V[x] : V[y], n = 5, out = [], key = flip ? y + x : x + y, L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L; for (let i = 1; i < n; i++) { const d = (hash(key + i) - .5) * 20; out.push([p[0] + (q[0] - p[0]) * i / n + nx * d, p[1] + (q[1] - p[1]) * i / n + ny * d]); } return flip ? out.reverse() : out; }
const ring = s => { const pts = []; for (let i = 0; i < s.length; i++) { pts.push(V[s[i]]); pts.push(...edge(s[i], s[(i + 1) % s.length])); } return pts; };
const smooth = p => { const n = p.length; let d = ''; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += i ? `Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}` : `M${m[0].toFixed(1)} ${m[1].toFixed(1)}`; } const a = p[0], b = p[1]; return d + `Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}Z`; };
const straight = p => 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
const tree = (x, y, s = 1, c = '#17603a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-16l7 13h-14z" fill="${c}"/><path d="M0-16l7 13H0z" fill="#000" opacity=".2"/><path d="M-1.500-3h3v4h-3z" fill="#5e3517"/></g>`;
const peak = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-26l19 27h-38z" fill="#b7bccb"/><path d="M0-26l19 27H2l-4-14z" fill="#7f879d"/><path d="M0-26l7 10-5-1-3 4-6-3z" fill="#fff"/></g>`;
const house = (x, y, c = '#d1432b') => `<g transform="translate(${x} ${y})"><path d="M-5-6h10v7h-10z" fill="#fff0cf"/><path d="M-7-6l7-6 7 6z" fill="${c}"/></g>`;
const keep = (x, y, s = 1, c = '#efe0c0') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-13 2v-18h4v3h4v-3h4v-7h2v7h4v3h4v-3h4v18z" fill="${c}"/><path d="M1 2v-18h4v3h4v-3h4v18z" fill="#000" opacity=".18"/><path d="M-3 2v-6a3 3 0 0 1 6 0v6z" fill="#5c2f1c"/></g>`;
const decor = () => peak(52, 128, .8) + peak(106, 116, .7) + tree(48, 168) + tree(58, 176, .8) + tree(110, 160, .8)
  + [[144, 112], [156, 106], [196, 112], [206, 124], [142, 160], [152, 166], [208, 156], [198, 164], [186, 108], [136, 128]].map(q => tree(q[0], q[1], .9)).join('') + peak(244, 118, .7) + peak(312, 126, .75) + tree(256, 162, .7, '#7a6a35') + tree(306, 168, .7, '#7a6a35')
  + house(56, 262) + house(112, 256) + tree(48, 218, .8, '#5b8a2a') + tree(120, 212, .8, '#5b8a2a') + house(150, 252) + house(160, 260, '#2546c8') + house(210, 250) + house(218, 242, '#2546c8') + house(204, 260, '#6c2bb8') + house(252, 256) + house(306, 212, '#2546c8') + tree(250, 206, .8)
  + [[86, 316], [112, 344], [232, 306], [262, 330], [140, 360], [222, 358]].map(q => `<g transform="translate(${q[0]} ${q[1]})"><path d="M-15 0l7-9h22l-7 9z" fill="#dba51f"/><path d="M-10-1l6-7M-4-1l6-7M2-1l6-7" stroke="#fff0a0" stroke-width="1.500"/></g>`).join('') + house(138, 304) + house(250, 292);
const boat = (x, y, c) => `<g class="boat" transform="translate(${x} ${y})"><path d="M-9 0h18l-3 6h-12z" fill="#7a3f1a"/><path d="M1-14v13h9c0-6-3-11-9-13z" fill="#fff"/><path d="M-1-11v10h-7c0-5 3-8 7-10z" fill="${c}"/></g>`;
let landCache; const clampY = y => Math.max(0, Math.min(200, y));
K.map = (g, sel, pv, tgt) => {
  if (!landCache) { const out = smooth(ring('abcdeimponjf')); landCache = { out, reg: Object.keys(R).map(k => [k, straight(ring(R[k][0]))]), dec: decor() }; }
  const own = g.red && g.red !== 'crown' ? (g.red === 'ragna' ? 'foe' : g.red) : null, id = 'm' + (++uid);
  const pin = (k, x, y) => { const v = pv ? pv.loy[k] : g.loy[k], rev = g.rev[k]; return `<g transform="translate(${x} ${y})"><g transform="translate(-15 -26) scale(.68)">${K.shieldG(k)}</g><g transform="translate(15 -20) scale(.86)">${K.face(v)}</g>${rev ? '<g transform="translate(-30 -34) scale(.42)">' + M.fire + '</g>' : ''}<text y="21" class="ml">${K.LORDS[k].land}</text>${g.plot && !g.plot.off && K.PLOTS[g.plot.id].k === k ? '<g class="bob"><g transform="translate(-44 -36) scale(.46)">' + M[K.PLOTS[g.plot.id].art] + "</g></g>" : ""}</g>`; };
  const works = Object.keys(R).filter(k => g.built[k]).map(k => keep(R[k][1][0] + 32, R[k][1][1] + 6, .75, '#ffd24a')).join('') + (g.works || []).map((w, i) => { const k = K.HOUSE[K.DECK[w.id].h], q = (g.works || []).slice(0, i).filter(z => K.DECK[z.id].h === K.DECK[w.id].h).length; return K.workG(w.id, R[k][1][0] + 24 - q * 30, R[k][1][1] + 24, .44); }).join('') + g.proj.map(p => `<g transform="translate(${R[p.k][1][0] + 32} ${R[p.k][1][1] + 6})"><path d="M-9 2v-14M9 2v-14M-9-12h18M-9 2L9-12" stroke="#7a3f1a" stroke-width="2.500"/></g>`).join('');
  const clue = g.t >= 2 && K.knows(g, 'clues') && g.t < 9 && g.clues.length < 4 && !g.flags.caught ? g.clueAt.map(k => `<g class="bob"><g transform="translate(${R[k][1][0] - 38} ${R[k][1][1] - 24})"><circle cx="0" cy="0" r="11" fill="#fff4dc" stroke="#b3122d" stroke-width="2"/><g transform="translate(-7 -7) scale(.6)">${IC.clue}</g></g></g>`).join('') : '';
  return `<svg class="map" viewBox="${sel ? `0 ${sel === 'foe' ? 0 : clampY(R[sel][1][1] - 105)} 360 200` : '0 4 360 392'}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Map of the kingdom"><defs><clipPath id="${id}"><path d="${landCache.out}"/></clipPath></defs>
  <path d="M-200-200h800v900h-800z" fill="#1f8fd6"/>${[[20, 330], [338, 330], [40, 390], [320, 390], [12, 250], [348, 238]].map(q => `<path d="M${q[0] - 12} ${q[1]}q6-5 12 0t12 0" stroke="#7fd0ff" stroke-width="2.500" fill="none"/>`).join('')}
  <path d="M-200-200h800V74c-60 14-120-6-180 6-70 14-110-8-170 2-60 10-120-8-180 4-60 6-120 0-270 0z" fill="#dfe9f7"/><path d="M-200-200h800V56c-60 14-120-6-180 6-70 14-110-8-170 2-60 10-120-8-180 4-60 6-120 0-270 0z" fill="#f4f8ff"/>
  ${peak(24, 44, .9)}${peak(62, 34, .7)}${peak(300, 40, .9)}${peak(338, 52, .7)}${tree(92, 58, .8, '#4a6a86')}${tree(262, 56, .8, '#4a6a86')}${tree(104, 50, .7, '#4a6a86')}
  <path d="${landCache.out}" fill="#0f5f94" transform="translate(4 9)"/><path d="${landCache.out}" fill="#fff0c0" stroke="#fff0c0" stroke-width="7"/>
  <g clip-path="url(#${id})">${landCache.reg.map(([k, d]) => `<path d="${d}" fill="${FILL[k]}" stroke="#fff6d8" stroke-width="2.500" class="rg${sel === k ? ' on' : ''}"/>`).join('')}${own ? `<path d="${landCache.reg.find(r => r[0] === 'redwater')[1]}" fill="${C[own][0]}" opacity=".35"/>` : ''}
  <path d="M246 88C236 130 214 150 226 184S196 238 206 262 238 320 214 392" stroke="#37a5e6" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M246 88C236 130 214 150 226 184S196 238 206 262 238 320 214 392" stroke="#8fd8ff" stroke-width="2" fill="none"/>${landCache.dec}</g>
  ${keep(181, 206, 1.250)}${keep(76, 126, .8)}${keep(280, 124, .95, '#e6b3a4')}${boat(346, 262, '#e02c3f')}${boat(18, 306, '#2546c8')}${works}
  ${Object.keys(R).filter(k => k !== 'redwater').map(k => pin(k, R[k][1][0], R[k][1][1] + 8)).join('')}
  <g transform="translate(280 150)">${own || g.red === 'crown' ? `<g transform="translate(-13 -22) scale(.6)">${K.shieldG(g.red === 'crown' ? 'you' : own)}</g>` : '<circle cy="-10" r="12" fill="#fff4dc" stroke="#b3122d" stroke-width="2.500"/><text y="-4" class="ml q">?</text>'}<text y="21" class="ml">Redwater</text></g>
  <g transform="translate(180 44)"><g transform="translate(-66 -24) scale(.78)">${K.shieldG('foe')}</g><text x="16" y="-3" class="ml foe">Vorland</text>${K.knows(g, 'war') && !g.lesson ? `<text x="16" y="13" class="ml foe2">${K.foeForce(g).toLocaleString('en-US')} soldiers</text>` : ''}</g>${clue}
  ${Object.keys(R).map(k => `<path d="${landCache.reg.find(r => r[0] === k)[1]}" fill="transparent" class="hit" data-act="land" data-v="${k}" role="button" tabindex="0" aria-label="${k === 'redwater' ? 'Redwater' : K.LORDS[k].land}"/>`).join('')}${K.knows(g, 'foe') && !tgt ? '<path d="M-200-200h800V78h-800z" fill="transparent" class="hit" data-act="land" data-v="foe" role="button" tabindex="0" aria-label="Vorland"/>' : ''}${sel && landCache.reg.find(r => r[0] === sel) ? `<path d="${landCache.reg.find(r => r[0] === sel)[1]}" class="selr"/>` : ''}</svg>`;
};

// ---- the tapestry: one stitched square for every season of the reign
const CLOTH = ['#2f9e44', '#f0b323', '#e8542f', '#2f6fd6'];
K.stitch = (x, big) => `<div class="tp${big ? ' big' : ''}" style="--k:${CLOTH[x.t % 4]}"><div class="tpi">${K.motif(x.art, big ? 64 : 46)}</div><p>${x.text}</p></div>`;
})();
