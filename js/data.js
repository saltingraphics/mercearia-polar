// Dados do jogo, usados pelo navegador e pelo servidor. Nada de three.js aqui.
export const VERSION = 1;
export const DAY = 170; // segundos de loja aberta

export const FISH = [
  { id: 'sardinha', col: '#2f86e0', n: 'Sardinha', price: 8, cuts: 2, diff: .8, w: [60, 46, 30, 22, 14], fil: 0xe9c3b4 },
  { id: 'arenque', col: '#0f9d86', n: 'Arenque', price: 11, cuts: 2, diff: .95, w: [34, 34, 28, 20, 14], fil: 0xf0a99a },
  { id: 'linguado', col: '#a9713a', n: 'Linguado', price: 16, cuts: 2, diff: 1.1, w: [0, 24, 24, 20, 16], fil: 0xf6ead8 },
  { id: 'bacalhau', col: '#6d9a1f', n: 'Bacalhau', price: 20, cuts: 3, diff: 1.2, w: [0, 14, 22, 22, 18], fil: 0xfaf3e6 },
  { id: 'salmao', col: '#f4603c', n: 'Salmão', price: 29, cuts: 3, diff: 1.4, w: [0, 0, 16, 22, 22], fil: 0xff8a5c },
  { id: 'atum', col: '#4a4bc8', n: 'Atum', price: 44, cuts: 4, diff: 1.65, w: [0, 0, 0, 12, 18], fil: 0xc7354a },
  { id: 'lanterna', col: '#b445cf', n: 'Peixe-Lanterna', price: 85, cuts: 3, diff: 1.95, w: [0, 0, 0, 0, 8], fil: 0x5fe3d0 },
];
export const TREASURE = [
  { id: 'bota', n: 'Bota velha', w: 26, money: 2, txt: 'O ferro-velho pagou uns trocados.' },
  { id: 'perola', n: 'Pérola marinha', w: 30, pearls: 2, txt: 'Brilha até no escuro.' },
  { id: 'concha', n: 'Concha dourada', w: 18, pearls: 4, txt: 'Tinha uma fileira de pérolas dentro.' },
  { id: 'garrafa', n: 'Garrafa com mensagem', w: 14, xp: 45, txt: 'Uma receita antiga. A loja ganhou experiência.' },
  { id: 'bau', n: 'Baú naufragado', w: 10, money: 90, pearls: 5, txt: 'Moedas e pérolas de um navio perdido.' },
  { id: 'coroa', n: 'Coroa do rei morsa', w: 3, pearls: 12, money: 60, txt: 'O rei procurava essa coroa há anos.' },
];
export const INGS = [
  { id: 'alface', n: 'Alface', price: 4, cost: 1, lvl: 1 },
  { id: 'tomate', n: 'Tomate', price: 4, cost: 1, lvl: 1 },
  { id: 'limao', n: 'Limão', price: 6, cost: 2, lvl: 3 },
  { id: 'alga', n: 'Alga', price: 9, cost: 3, lvl: 5 },
];
// paciência, gorjeta, nível mínimo, velocidade
export const ANIMALS = [
  { id: 'foca', n: 'Foca', pat: 1.15, tip: 1, lvl: 1, sp: 2.1 },
  { id: 'lebre', n: 'Lebre-ártica', pat: .85, tip: 1.4, lvl: 1, sp: 3.2 },
  { id: 'raposa', n: 'Raposa-do-ártico', pat: 1, tip: 1.15, lvl: 2, sp: 2.8 },
  { id: 'coruja', n: 'Coruja-das-neves', pat: .95, tip: 1.3, lvl: 3, sp: 2.3 },
  { id: 'rena', n: 'Rena', pat: 1.05, tip: 1.2, lvl: 4, sp: 2.6 },
  { id: 'morsa', n: 'Morsa', pat: 1.3, tip: 1.7, lvl: 5, sp: 1.7 },
  { id: 'urso', n: 'Urso-polar', pat: .9, tip: 2, lvl: 6, sp: 2.1 },
];

// Modos de preparo: receitas compradas no Iglu Mercado
export const COOK = {
  g: { n: 'Grelhado', of: f => `${f} grelhado`, d: 'Deixe na grelha por 5 segundos e tire antes de queimar.', price: 7, need: 5, burn: 10, cost: 120, lvl: 2, st: 'Grelha' },
  s: { n: 'Sopa', of: f => `Sopa de ${f.toLowerCase()}`, d: 'Leva 8 segundos no caldeirão. Não queima.', price: 13, need: 8, cost: 340, lvl: 4, st: 'Caldeirão' },
  u: { n: 'Sushi', of: f => `Sushi de ${f.toLowerCase()}`, d: 'Enrole na hora, segurando E na bancada.', price: 21, need: 2.2, cost: 800, lvl: 6, st: 'Bancada de sushi' },
};
export const dish = o => { const f = o.f < 0 ? 'Qualquer peixe' : FISH[o.f].n; return o.c ? COOK[o.c].of(o.f < 0 ? 'peixe' : f).replace(/^./, c => c.toUpperCase()) : f; };
export const EVENTS = {
  cardume: { n: 'Cardume!', d: f => `Só ${FISH[f].n.toLowerCase()} mordendo, e vem em dobro`, t: 28 },
  aurora: { n: 'Aurora forte', d: () => 'Peixes mordem rápido e há mais tesouros', t: 28 },
  gaivota: { n: 'Gaivota ladra!', d: () => 'Chegue perto da vitrine para espantar', t: 13 },
  excursao: { n: 'Excursão!', d: () => 'Uma turma inteira a caminho', t: 8 },
  lula: { n: 'Lula ladra!', d: () => 'Pegue o peixe-espada ao lado do iglu e bata nela', t: 30 },
  promo: { n: 'Queima no mercado', d: () => 'Tudo pela metade no Iglu Mercado', t: 50 },
};

export const UP = {
  sled: { n: 'Motor da moto', d: ['Motor de fábrica', 'Carburador novo', 'Turbo polar'], cost: [140, 520], lvl: [2, 5] },
  pantry: { n: 'Despensa', d: ['Guarda 12 de cada', 'Guarda 20 de cada', 'Guarda 32 de cada', 'Guarda 50 de cada'], cost: [70, 240, 680], lvl: [2, 4, 7] },
  rod: { n: 'Vara de pescar', d: ['Bambu com barbante', 'Fibra: linguado e bacalhau', 'Carretel: salmão', 'Oceânica: atum', 'Abissal: peixe-lanterna'], cost: [110, 340, 900, 2400], lvl: [2, 4, 7, 10] },
  knife: { n: 'Faca', d: ['Cega, mas honesta', 'Afiada', 'De aço', 'De cristal de gelo'], cost: [80, 260, 800], lvl: [1, 3, 6] },
  bucket: { n: 'Balde', d: ['Leva 2 peixes', 'Leva 4 peixes', 'Leva 6 peixes', 'Leva 9 peixes'], cost: [70, 220, 600], lvl: [1, 3, 6] },
  freezer: { n: 'Caixa de gelo', d: ['Guarda 10 peixes', 'Guarda 18', 'Guarda 30', 'Guarda 50'], cost: [90, 280, 760], lvl: [2, 4, 7] },
  vitrine: { n: 'Vitrine', d: ['Exibe 12 filés', 'Exibe 22', 'Exibe 36', 'Exibe 60'], cost: [90, 280, 760], lvl: [2, 4, 7] },
  boots: { n: 'Patins', d: ['Pés descalços', 'Passo firme', 'Deslize', 'Foguete no gelo'], cost: [100, 320, 850], lvl: [2, 4, 7] },
  igloo: { n: 'Iglu', d: ['Iglu aconchegante, 3 lugares', 'Iglu médio, 4 lugares e aquário', 'Iglu grande, 5 lugares', 'Palácio de gelo, 6 lugares'], cost: [260, 950, 3200], lvl: [3, 6, 10] },
  sign: { n: 'Letreiro', d: ['Placa de madeira', 'Pintado à mão', 'Iluminado', 'Famoso na região'], cost: [120, 380, 1100], lvl: [2, 4, 7] },
  stove: { n: 'Aquecedor', d: ['Clientes no frio', 'Braseiro: mais paciência', 'Lareira: muita paciência'], cost: [180, 620], lvl: [3, 6] },
};
export const CAP = { bucket: [2, 4, 6, 9], freezer: [10, 18, 30, 50], vitrine: [12, 22, 36, 60], chop: [2.4, 1.75, 1.2, .8], speed: [4.3, 4.9, 5.5, 6.2], pantry: [12, 20, 32, 50], sled: [11, 13.5, 16.5] };

export const STAFF = {
  fisher: { n: 'Pescador', nm: 'Nico', d: 'Pesca e leva para a caixa de gelo.', cost: [220, 520, 1300], pay: [14, 24, 40], lvl: [3, 5, 8] },
  cutter: { n: 'Cortador', nm: 'Zeca', d: 'Fatia o que estiver na caixa de gelo.', cost: [260, 560, 1400], pay: [15, 26, 42], lvl: [4, 6, 9] },
  server: { n: 'Atendente', nm: 'Lila', d: 'Monta os pratos e entrega no balcão.', cost: [380, 780, 1800], pay: [20, 34, 54], lvl: [5, 7, 10] },
};

export const SPECIAL = {
  charm: { n: 'Amuleto da maré', d: 'Dobra a chance de tesouros.', pearls: 14 },
  lights: { n: 'Varal de luzes', d: 'Lâmpadas coloridas em volta do iglu.', pearls: 8 },
  crystal: { n: 'Jardim de cristais', d: 'Cristais de gelo brilhantes na neve.', pearls: 16 },
  glitter: { n: 'Neve cintilante', d: 'A neve da região inteira passa a brilhar.', pearls: 20 },
  statue: { n: 'Estátua do pinguim', d: 'Escultura de gelo na entrada. Fama +10% por cliente.', pearls: 28 },
};

export const COS = {
  color: { n: 'Plumagem', items: [
    { id: 'c0', n: 'Clássico', p: 0, c: 0x26344a }, { id: 'c1', n: 'Oceano', p: 3, c: 0x1f6fb5 }, { id: 'c2', n: 'Pinho', p: 3, c: 0x2c7a5b },
    { id: 'c3', n: 'Framboesa', p: 4, c: 0xc23b5e }, { id: 'c4', n: 'Tangerina', p: 4, c: 0xe8762c }, { id: 'c5', n: 'Cacau', p: 4, c: 0x6d4433 },
    { id: 'c6', n: 'Glacial', p: 7, c: 0x9fd4ea }, { id: 'c7', n: 'Dourado', p: 18, c: 0xd9a22b },
    { id: 'c8', n: 'Lilás', p: 5, c: 0x8468d6 }, { id: 'c9', n: 'Menta', p: 5, c: 0x4fbf9f }, { id: 'c10', n: 'Rosa', p: 5, c: 0xea6aa4 }, { id: 'c11', n: 'Aurora', p: 14, c: 0x2fd6a6, c2: 0x6a3fd8 }, { id: 'c12', n: 'Vulcão', p: 14, c: 0x2a1c22, c2: 0xff5a1f }, { id: 'c13', n: 'Galáxia', p: 16, c: 0x7a3fd0, c2: 0x101a4a }] },
  hat: { n: 'Chapéu', items: [
    { id: 'h0', n: 'Nenhum', p: 0 }, { id: 'gorro', n: 'Gorro com pompom', p: 0 }, { id: 'chef', n: 'Chapéu de chef', p: 5 }, { id: 'natal', n: 'Gorro de Natal', p: 5 },
    { id: 'fone', n: 'Abafador', p: 6 }, { id: 'palha', n: 'Chapéu de palha', p: 6 }, { id: 'cartola', n: 'Cartola', p: 9 }, { id: 'viking', n: 'Viking', p: 12 },
    { id: 'pirata', n: 'Pirata', p: 12 }, { id: 'helice', n: 'Boné de hélice', p: 14 }, { id: 'coroa', n: 'Coroa real', p: 25 },
    { id: 'cowboy', n: 'Chapéu de vaqueiro', p: 8 }, { id: 'flores', n: 'Coroa de flores', p: 8 }, { id: 'capitao', n: 'Quepe de capitão', p: 9 }, { id: 'rena', n: 'Chifres de rena', p: 10 }, { id: 'mago', n: 'Chapéu de mago', p: 13 }, { id: 'polvo', n: 'Polvo de estimação', p: 15 }, { id: 'aureola', n: 'Auréola', p: 18 }, { id: 'astro', n: 'Capacete espacial', p: 20 }] },
  neck: { n: 'Pescoço', items: [
    { id: 'n0', n: 'Nenhum', p: 0 }, { id: 'cachecol', n: 'Cachecol coral', p: 0 }, { id: 'cachecol2', n: 'Cachecol listrado', p: 4 }, { id: 'gravata', n: 'Gravata-borboleta', p: 5 },
    { id: 'avental', n: 'Avental de peixaria', p: 7 }, { id: 'sino', n: 'Guizo', p: 6 },
    { id: 'cachecol3', n: 'Cachecol natalino', p: 5 }, { id: 'bandana', n: 'Bandana', p: 5 }, { id: 'perolas', n: 'Colar de pérolas', p: 9 }, { id: 'colete', n: 'Colete salva-vidas', p: 9 }, { id: 'medalha', n: 'Medalha de ouro', p: 12 }] },
  face: { n: 'Rosto', items: [
    { id: 'f0', n: 'Nenhum', p: 0 }, { id: 'redondo', n: 'Óculos redondos', p: 4 }, { id: 'escuro', n: 'Óculos escuros', p: 6 }, { id: 'ski', n: 'Máscara de esqui', p: 8 }, { id: 'bigode', n: 'Bigodão', p: 7 },
    { id: 'palhaco', n: 'Nariz de palhaço', p: 4 }, { id: 'tapaolho', n: 'Tapa-olho', p: 6 }, { id: 'coracao', n: 'Óculos de coração', p: 8 }, { id: 'barba', n: 'Barba de Noel', p: 9 }, { id: 'monoculo', n: 'Monóculo', p: 10 }] },
  back: { n: 'Costas', items: [
    { id: 'b0', n: 'Nada', p: 0 }, { id: 'mochila', n: 'Mochila', p: 6 }, { id: 'capa', n: 'Capa de herói', p: 10 }, { id: 'peixe', n: 'Peixe amarrado', p: 8 }, { id: 'jato', n: 'Jato a vapor', p: 20 },
    { id: 'prancha', n: 'Prancha de surfe', p: 9 }, { id: 'violao', n: 'Violão', p: 10 }, { id: 'baloes', n: 'Balões', p: 11 }, { id: 'casco', n: 'Casco de tartaruga', p: 12 }, { id: 'asas', n: 'Asas de anjo', p: 20 }, { id: 'manto', n: 'Manto do rei', p: 30 }] },
  set: { n: 'Trajes', items: [
    { id: 'ouro', n: 'Cozinheiro dourado', p: 0, q: 10000 }, { id: 's0', n: 'Nenhum', p: 0 }, { id: 'chefbranco', n: 'Cozinheiro', p: 16 }, { id: 'noel', n: 'Traje de Noel', p: 18 }, { id: 'smoking', n: 'Smoking', p: 22 }] },
};
export const PC = 6; // roupas: moedas da carteira por ponto de preço
export const free = (c, id) => { const i = COS[c] && COS[c].items.find(i => i.id === id); return !!i && !i.p && !i.q; };
export const wage = (lvl, wk) => 6 + 2 * lvl + Math.min(wk, 10 + 3 * lvl); // salário do dia de cada pinguim: fixo + trabalho
export const DEF_EQ = { color: 'c0', hat: 'gorro', neck: 'cachecol', face: 'f0', back: 'b0', set: 's0' };
export const GOLD = 10000; // clientes atendidos para ganhar o cozinheiro dourado

export const RIVALS = [
  { n: 'Iglu do Tonho', x: 17.5, z: -8.5, c: 0x3f8f6b, fame: 60, g: 16 },
  { n: 'Frutos da Geleira', x: 19.5, z: 8.5, c: 0x7a5bb0, fame: 150, g: 27 },
  { n: 'Peixaria Real', x: -16.5, z: 17, c: 0xb8862b, fame: 280, g: 38 },
];
export const WEATHER = {
  calm: { n: 'Dia limpo', d: 'Movimento normal.', m: 1 },
  snow: { n: 'Nevasca', d: 'Menos clientes, mas os peixes mordem rápido.', m: .75 },
  fest: { n: 'Festival do Gelo', d: 'Muito mais clientes, com gorjetas gordas.', m: 1.45 },
};
export const TITLES = ['Barraca desconhecida', 'Peixaria do bairro', 'Mercearia querida', 'Ponto obrigatório', 'Lenda do Ártico'];

// ---------- Planta ----------
export const TIER = [{ R: 5.7, hw: 3.3, seats: 3 }, { R: 6.6, hw: 3.8, seats: 4 }, { R: 7.6, hw: 4.5, seats: 5 }, { R: 8.6, hw: 5.2, seats: 6 }]
  .map(t => ({ ...t, cz: Math.sqrt(t.R * t.R - t.hw * t.hw) }));
export const DOOR_A = 16 * Math.PI / 180; // as portas ficam um pouco à frente do eixo leste-oeste
export const LAKE = { x: -16, z: 1, r: 6.5 };
export const HOLES = [{ x: -12.3, z: .6 }, { x: -13.6, z: 4.1 }, { x: -13.9, z: -2.9 }, { x: -17.2, z: .8 }];
export const ISLAND = { x: 0, z: .2, hx: 1.3, hz: .48 };
export const MARKET = { x: 36, z: -4, R: 5.2, sx: 36, sz: 1.7 };
// Árvore de Natal na praça, de dezembro ao Dia de Reis
export const XMAS = (d => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() < 7))(new Date()), TREE = { x: 9.3, z: -6.8 };
export const PROPS = [ // árvores e pedras com colisão: x, z, raio, tipo
  [9.5, -11, .7, 't'], [12, -13.5, .8, 't'], [6, -13, .7, 't'], [-7, -12.5, .8, 't'], [-10, -10.5, .7, 't'], [-4, -15, .8, 't'], [1.5, -14, .7, 't'], [-13.5, -13, .9, 't'],
  [28.5, -11, .8, 't'], [29, 9.5, .8, 't'], [42.5, 5.5, .7, 't'], [13.5, 14.5, .7, 't'], [22, 15.5, .8, 't'], [-22.5, 9.5, .8, 't'], [-10.8, 14.2, .7, 't'], [-22, -8, .9, 't'], [-18, -10.8, .7, 't'],
  [10.8, -4.6, .8, 'r'], [-10.4, -6.4, .9, 'r'], [13.8, 2.6, .6, 'r'], [-9.6, 9.6, .6, 'r'], [22, -13, 1, 'r'],
  ...[[5.9, 14.7], [6.7, 15.75], [7.5, 16.8], [8.2, 17.75], [-5.9, 14.7], [-6.7, 15.75], [-7.5, 16.8], [-8.2, 17.75], [15.9, 4.7], [17.3, 5], [18.7, 5.2], [20.1, 5.25], [21.5, 5.15], [22.9, 4.95]].map(p => [...p, .5, 'x']), [-7.4, 11.4, .75, 'x'], [-8.7, 5.6, .25, 'x'], [10.4, 6, .25, 'x'],
];
const P4 = (a, s = 1) => a.map(p => [p[0] * s, p[1]]);
export const DECO = { SNOWMAN: [-7.4, 11.4], SIGNS: [[-8.7, 5.6, '⬅ Lago', .1, '#2b6f8f'], [10.4, 6, 'Mercado ➡', -.1, '#2f8a56']], FENCES: [P4([[5.9, 14.7], [6.7, 15.75], [7.5, 16.8], [8.2, 17.75]]), P4([[5.9, 14.7], [6.7, 15.75], [7.5, 16.8], [8.2, 17.75]], -1), P4([[15.9, 4.7], [17.3, 5], [18.7, 5.2], [20.1, 5.25], [21.5, 5.15], [22.9, 4.95]])] };
export function seatPos(tier, i) { const T = TIER[tier]; return { x: (i - (T.seats - 1) / 2) * 1.4 - .3, z: T.cz + 1.15 }; }
export function doorPos(tier, side, off = 0) { const r = TIER[tier].R + off; return { x: side * Math.cos(DOOR_A) * r, z: Math.sin(DOOR_A) * r }; }
export function stations(s) {
  const tier = s.up.igloo, T = TIER[tier], rr = T.R - 1.05, L = [];
  const arc = (id, kind, deg, r, e = {}) => { const a = deg * Math.PI / 180; L.push({ id, kind, x: Math.sin(a) * rr, z: -Math.cos(a) * rr, rot: -a, r, ...e }); };
  arc('freezer', 'freezer', -66, .62); arc('board0', 'board', -39, .6, { b: 0 });
  L.push({ id: 'board1', kind: 'board', b: 1, x: -2.75 - tier * .2, z: .2, rot: 0, r: .6 });
  INGS.forEach((g, i) => arc('ing' + i, 'ing', (-13 + i * 14.5) * (tier ? .92 : 1), .42, { i, locked: s.lvl < g.lvl }));
  arc('wardrobe', 'wardrobe', 57, .62); arc('trash', 'trash', -87, .36); if (s.rec.g) arc('cook_g', 'cook', -127, .6, { c: 'g' }); if (s.rec.s) arc('cook_s', 'cook', 127, .6, { c: 's' }); if (s.rec.u) arc('cook_u', 'cook', 81, .6, { c: 'u' });
  if (tier >= 1) L.push({ id: 'aqua', kind: 'deco', x: 3.1 + tier * .3, z: .1, r: .62, rot: 0 });
  L.push({ id: 'rack', kind: 'rack', x: -(T.R + 2.2) * Math.SQRT1_2, z: (T.R + 2.2) * Math.SQRT1_2, r: .5, rot: -.45 });
  L.push({ id: 'market', kind: 'market', x: MARKET.sx, z: MARKET.sz, r: 1.7, rot: 0, solid: false });
  L.push({ id: 'vitrine', kind: 'vitrine', x: -.55, z: .2, r: .55, rot: 0, solid: false }, { id: 'plates', kind: 'plates', x: .85, z: .2, r: .45, rot: 0, solid: false });
  L.push({ id: 'counter', kind: 'counter', x: 0, z: T.cz, r: .32, rot: 0, solid: false }, { id: 'sign', kind: 'sign', x: T.hw - .28, z: T.cz, r: .5, rot: 0, solid: false });
  HOLES.forEach((h, i) => { if (i < 3) L.push({ id: 'hole' + i, kind: 'hole', h: i, x: h.x, z: h.z, r: .62, rot: 0 }); });
  return L;
}
export function near(st, x, z, r) { // estação mais próxima, com preferência pela que está na frente
  let best = null, bs = 1e9;
  for (const q of st) {
    if (q.kind === 'deco') continue; let qx = q.x; if (q.kind === 'counter') qx = Math.max(-TIERhw(st) + .5, Math.min(TIERhw(st) - 1.2, x));
    const dx = qx - x, dz = q.z - z, d = Math.hypot(dx, dz) || .001;
    if (d - q.r > (q.kind === 'hole' ? 1 : .82)) continue;
    const sc = d - q.r - .45 * (dx * Math.sin(r) + dz * Math.cos(r)) / d;
    if (sc < bs) { bs = sc; best = q; }
  }
  return best;
}
const TIERhw = st => st.find(q => q.kind === 'sign').x + .28;

export function collide(p, rad, s, st, sled) {
  const T = TIER[s.up.igloo];
  for (let k = 0; k < 2; k++) {
    let d = Math.hypot(p.x, p.z); if (sled) { circ(p, rad, 0, 0, T.R + .3); box(p, rad, 0, T.cz + .4, T.hw, .8); }
    const th = .34 + rad;
    if (Math.abs(d - T.R) < th && d > .1) {
      const a = Math.atan2(p.z, Math.abs(p.x)); // 0 = lateral, +90° = frente
      const inDoor = Math.abs(a - DOOR_A) * T.R < 1.05 - rad * .45, front = a > Math.atan2(T.cz, T.hw) - .03;
      if (!inDoor && !front) { const t = d < T.R ? T.R - th : T.R + th; p.x *= t / d; p.z *= t / d; }
    }
    box(p, rad, 0, T.cz, T.hw, .36);
    box(p, rad, ISLAND.x, ISLAND.z, ISLAND.hx, ISLAND.hz);
    for (const q of st) if (q.solid !== false) circ(p, rad, q.x, q.z, q.r);
    circ(p, rad, HOLES[3].x, HOLES[3].z, .6);
    for (const q of PROPS) circ(p, rad, q[0], q[1], q[2]); circ(p, rad, TREE.x, TREE.z, 1);
    for (const q of RIVALS) circ(p, rad, q.x, q.z, 3);
    circ(p, rad, MARKET.x, MARKET.z, MARKET.R + .2); box(p, rad, MARKET.sx, MARKET.sz - .35, 2.8, .5);
  }
  p.x = Math.max(-23.5, Math.min(43.5, p.x)); p.z = Math.max(-17, Math.min(20.5, p.z));
}
function circ(p, rad, x, z, r) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz) || .001, m = r + rad; if (d < m) { p.x = x + dx / d * m; p.z = z + dz / d * m; } }
function box(p, rad, x, z, hx, hz) {
  const dx = p.x - x, dz = p.z - z, ox = hx + rad - Math.abs(dx), oz = hz + rad - Math.abs(dz);
  if (ox > 0 && oz > 0) { if (ox < oz) p.x += Math.sign(dx || 1) * ox; else p.z += Math.sign(dz || 1) * oz; }
}
export const xpNeed = l => Math.round(60 * Math.pow(l, 1.45));
export function bills(s, n = 1) {
  const t = s.up.igloo, o = [['Aluguel do gelo', 14 + t * 34 + Math.min(90, s.day * 4)], ['Lenha e luz', 5 + (s.up.freezer + s.up.vitrine + s.up.stove + s.up.sign) * 6]];
  let pay = 0; for (const k in STAFF) if (s.staff[k]) pay += STAFF[k].pay[s.staff[k] - 1];
  if (pay) o.push(['Equipe contratada', pay]);
  if (n > 1) o.push(['Rancho da equipe', (n - 1) * (12 + t * 6)]);
  if (s.debt > 0) o.push(['Juros da dívida', Math.ceil(s.debt * .12)]);
  return o;
}
export function ranking(s) { return [{ n: s.name, fame: s.fame, me: true }, ...s.rivals.map((r, i) => ({ n: RIVALS[i].n, fame: r.fame, i }))].sort((a, b) => b.fame - a.fame); }
export function title(s) { return TITLES[s.fame < 40 ? 0 : s.fame < 160 ? 1 : s.fame < 420 ? 2 : s.fame < 900 ? 3 : 4]; }
