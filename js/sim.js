// Simulação do jogo. Roda no navegador (solo) ou no servidor (co-op).
import { COOK, EVENTS, MARKET, VERSION, DAY, FISH, TREASURE, INGS, ANIMALS, UP, CAP, STAFF, SPECIAL, COS, GOLD, PC, free, wage, DEF_EQ, RIVALS, WEATHER, TIER, HOLES, ISLAND, seatPos, doorPos, stations, xpNeed, bills, ranking } from './data.js';
const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wpick = ws => { let t = R() * ws.reduce((a, b) => a + b, 0); for (let i = 0; i < ws.length; i++) if ((t -= ws[i]) < 0) return i; return 0; };
const sum = a => a.reduce((x, y) => x + y, 0), r2 = v => Math.round(v * 100) / 100;

export function newSave(name = 'Mercearia Polar') {
  return { v: VERSION, name, day: 1, money: 40, pearls: 6, xp: 0, lvl: 1, rep: 2.5, happy: 70, fame: 0, debt: 0, late: 0, tut: 0, served: 0,
    up: { rod: 0, knife: 0, bucket: 0, freezer: 0, vitrine: 0, boots: 0, igloo: 0, sign: 0, stove: 0, pantry: 0, sled: 0 }, ing: [10, 10, 10, 10], rec: {}, mk: [1, 1, 1, 1], staff: { fisher: 0, cutter: 0, server: 0 },
    sp: {}, own: {}, acc: {}, lulas: 0, raw: [0, 0, 0, 0, 0, 0, 0], fil: [0, 0, 0, 0, 0, 0, 0], dex: {}, rivals: RIVALS.map(r => ({ fame: r.fame })), weather: 'calm', goals: null };
}
const SAVE_KEYS = Object.keys(newSave());

export class Sim {
  constructor(save) {
    const nw = newSave(), old = save && save.v === VERSION ? JSON.parse(JSON.stringify(save)) : {}, s = this.s = { ...nw, ...old, up: { ...nw.up, ...old.up }, staff: { ...nw.staff, ...old.staff } };
    Object.assign(s, { phase: 'prep', t: 0, cust: [], npc: [], boards: [{ t: -1, p: 0 }, { t: -1, p: 0 }], pl: {}, today: this.blank(), sum: null, sleds: [this.sledHome(0)], ck: { g: null, s: null }, evn: null });
    this.acc = s.acc || {}; delete s.acc; this.pk = {}; this.T = 0; this.hc = {}; s.sq = null; // contas ficam fora do que vai para os convidados
    if (Object.keys(s.own).length) { const a = this.acct('dono'); a.own = { ...a.own, ...s.own }; s.own = {}; } // antes as roupas eram da loja
    if (!s.goals) s.goals = this.mkGoals();
    this.ev = []; this.id = 1; this.next = 3; this.nextR = 8; this.nextE = 45; this.restaff(); this.st = stations(s); this.dirty = false;
  }
  sledHome(i) { const d = doorPos(this.s.up.igloo, 1, 2.3); return { x: d.x, z: d.z + i * 1.9, r: Math.PI / 2, by: null }; }
  blank() { return { served: 0, lost: 0, gain: 0, tips: 0, ing: 0, caught: 0, sat: 0, fame: 0 }; }
  // ---------- conta de cada pinguim: carteira, roupas e trabalho do dia ----------
  acct(k) { return this.acc[k] || (this.acc[k] = { n: '', w: 0, wk: 0, own: { avental: 1 } }); }
  sync(id) { const p = this.s.pl[id], a = this.acc[this.pk[id]]; if (p && a) { p.w = a.w; p.wk = a.wk; p.own = a.own; } }
  earn(id, n) { const a = this.acc[this.pk[id]]; if (a) { a.wk += n; this.sync(id); } }
  has(id, c, it) { const a = this.acc[this.pk[id]]; return free(c, it) || !!(a && a.own[it]); }
  save() { const o = {}; for (const k of SAVE_KEYS) o[k] = this.s[k]; o.acc = Object.fromEntries(Object.entries(this.acc).filter(([k]) => k[0] !== '_').slice(-80)); return JSON.parse(JSON.stringify(o)); }
  emit(k, o = {}) { this.ev.push({ k, ...o }); }
  get n() { return Math.max(1, Object.keys(this.s.pl).length); }
  join(id, name, eq, who) { // who: { u: código do navegador, own: roupas que a pessoa já tem }
    let key = id === 'p1' ? 'dono' : who && /^[a-z0-9]{12,24}$/.test(who.u) ? 'u' + who.u : '_' + id; if (Object.entries(this.pk).some(([q, k]) => k === key && this.s.pl[q])) key = '_' + id;
    this.pk[id] = key; const A = this.acct(key); A.n = String(name || 'Pinguim').slice(0, 14); if (who && who.own && typeof who.own === 'object') for (const c in COS) for (const it of COS[c].items) if (Object.hasOwn(who.own, it.id) && who.own[it.id]) A.own[it.id] = 1;
    const i = Object.keys(this.s.pl).length, d = doorPos(this.s.up.igloo, -1, 1.4);
    this.s.pl[id] = { name: String(name || 'Pinguim').slice(0, 14), x: d.x - i * .9, z: d.z + .6 + i * .5, r: 0, m: 0, h: false, hold: null, f: null, sl: null, su: 0, eq: { ...DEF_EQ, ...(eq || {}) }, slot: i, em: null };
    { const q = this.s.pl[id]; for (const c in COS) if (!this.has(id, c, q.eq[c])) q.eq[c] = DEF_EQ[c]; q.bag = null; this.sync(id); }
    if (i >= 2 && this.s.sleds.length < 2) this.s.sleds.push(this.sledHome(1));
    this.emit('join', { n: this.s.pl[id].name });
  }
  leave(id) { const p = this.s.pl[id]; if (p) { this.unride(p); this.emit('bye', { n: p.name }); delete this.s.pl[id]; if (this.pk[id][0] === '_') delete this.acc[this.pk[id]]; delete this.pk[id]; } }
  unride(p) { if (p.sl !== null) { const q = this.s.sleds[p.sl]; if (q) q.by = null; p.sl = null; } }
  mkGoals() {
    const s = this.s, a = [], maxF = [1, 3, 4, 5, 6][s.up.rod], ft = Math.floor(rnd(0, maxF + 1)), k = Math.min(10, Math.floor(s.day / 2));
    const pool = [
      { t: 'serve', q: 6 + k, d: 'Sirva {q} clientes' }, { t: 'catch', q: 6 + k, d: 'Pesque {q} peixes' }, { t: 'fish', f: ft, q: 2 + (ft < 2 ? 2 : 0), d: `Pesque {q} de ${FISH[ft].n}` },
      { t: 'tips', q: 12 + k * 6, d: 'Junte ${q} em gorjetas' }, { t: 'happy', q: 4 + Math.floor(k / 2), d: 'Deixe {q} clientes radiantes' }, { t: 'chop', q: 6 + k, d: 'Fatie {q} peixes' }, { t: 'ing', q: 6 + k, d: 'Use {q} acompanhamentos' }];
    while (a.length < 3) { const g = pool.splice(Math.floor(R() * pool.length), 1)[0]; a.push({ ...g, d: g.d.replace('{q}', g.q), c: 0, p: 2 + (g.t === 'happy' || g.t === 'fish' ? 1 : 0) }); }
    return a;
  }
  goal(t, v = 1, f) { for (const g of this.s.goals) if (g.t === t && g.c < g.q && (g.f === undefined || g.f === f)) { g.c = Math.min(g.q, g.c + v); if (g.c >= g.q) { this.s.pearls += g.p; this.emit('goal', { d: g.d, p: g.p }); } } }
  xp(v) { const s = this.s; s.xp += v; while (s.xp >= xpNeed(s.lvl)) { s.xp -= xpNeed(s.lvl); s.lvl++; s.pearls += 2; this.st = stations(s); this.emit('level', { l: s.lvl }); } }
  tut(n) { if (this.s.tut === n) { this.s.tut++; this.emit('tut'); } }
  restaff() {
    const s = this.s, T = s.up.igloo; const home = { fisher: { x: HOLES[3].x + 1, z: HOLES[3].z }, cutter: { x: -1.6, z: -1.7 }, server: { x: 2, z: 1.4 } };
    s.npc = Object.keys(STAFF).filter(k => s.staff[k]).map(k => s.npc.find(n => n.k === k) || { k, x: home[k].x, z: home[k].z, r: 0, m: 0, hold: null, st: 0, w: 0, act: 0, path: [] });
  }
  dayMult() { const s = this.s; return (.72 + s.rep * .11 + s.lvl * .05 + s.up.sign * .1 + Math.min(.55, s.day * .025)) * (1 + .6 * (this.n - 1)) * WEATHER[s.weather].m; }

  // ---------- ações dos jogadores ----------
  act(id, a) {
    const s = this.s, p = s.pl[id]; if (!p || !a) return;
    const no = m => this.emit('no', { p: id, m });
    switch (a.k) {
      case 'mv': if ([a.x, a.z, a.r].every(Number.isFinite)) { p.x = clamp(a.x, -25, 45); p.z = clamp(a.z, -20, 22); p.r = a.r; p.m = a.m ? 1 : 0; p.h = !!a.h; if (p.f && p.m && p.f.st !== 'reel') p.f = null; if (p.sl !== null) { const q = s.sleds[p.sl]; q.x = p.x; q.z = p.z; q.r = p.r; } } break;
      case 'ride': if (p.sl !== null) this.unride(p); else { const q = s.sleds[a.i]; if (q && !q.by && !p.f && Math.hypot(q.x - p.x, q.z - p.z) < 2.6) { q.by = id; p.sl = a.i | 0; this.emit('ride', { p: id }); } } break;
      case 'mkt': { const g = Number.isInteger(a.i) && INGS[a.i]; if (!g || Math.hypot(p.x - MARKET.sx, p.z - MARKET.sz) > 5) return no('Vá até o Iglu Mercado para comprar'); if (s.lvl < g.lvl) return no('Precisa do nível ' + g.lvl); const n = Math.min(clamp(a.n | 0, 0, 50), CAP.pantry[s.up.pantry] - s.ing[a.i]); if (n < 1) return no('Despensa cheia'); const c = this.cost(a.i, n); if (s.money < c) return no('Falta dinheiro'); s.money -= c; s.today.ing += c; s.ing[a.i] += n; this.dirty = true; this.emit('stock', { i: a.i, n }); break; }
      case 'rec': { const c = Object.hasOwn(COOK, a.id) && COOK[a.id]; if (!c || s.rec[a.id]) break; if (Math.hypot(p.x - MARKET.sx, p.z - MARKET.sz) > 5) return no('Vá até o Iglu Mercado para comprar'); if (s.lvl < c.lvl) return no('Precisa do nível ' + c.lvl); if (s.money < c.cost) return no('Falta dinheiro'); s.money -= c.cost; s.rec[a.id] = 1; this.st = stations(s); this.dirty = true; this.emit('rec', { id: a.id }); break; }
      case 'use': this.use(id, p, a, no); break;
      case 'hook': if (p.f && p.f.st === 'bite') this.hook(id, p); break;
      case 'reel': if (p.f && p.f.st === 'reel') { const f = p.f; p.f = null; if (a.ok) this.land(id, p, f); else this.emit('lost', { p: id }); } break;
      case 'stopfish': p.f = null; break;
      case 'open': if (s.phase === 'prep') { s.phase = 'open'; s.t = 0; this.next = 1.5; this.emit('open'); this.tut(3); } else if (s.phase === 'open') { this.closing(); } break;
      case 'next': if (s.phase === 'summary') this.nextDay(); break;
      case 'buy': { const u = UP[a.id]; if (!u) break; const l = s.up[a.id], c = u.cost[l]; if (c === undefined) break;
        if (a.id === 'igloo' && s.phase !== 'prep') return no('Reforma só com a loja fechada, antes de abrir.');
        if (s.lvl < u.lvl[l]) return no('Precisa do nível ' + u.lvl[l]); if (s.money < c) return no('Falta dinheiro');
        s.money -= c; s.up[a.id]++; this.st = stations(s); if (a.id === 'igloo') this.rebuild(); this.dirty = true; this.emit('buy', { id: a.id, n: u.n }); break; }
      case 'hire': { const u = STAFF[a.id]; if (!u) break; const l = s.staff[a.id], c = u.cost[l]; if (c === undefined) break;
        if (s.lvl < u.lvl[l]) return no('Precisa do nível ' + u.lvl[l]); if (s.money < c) return no('Falta dinheiro');
        s.money -= c; s.staff[a.id]++; this.restaff(); this.dirty = true; this.emit('buy', { id: a.id, n: u.n, hire: !l }); break; }
      case 'fire': if (STAFF[a.id] && s.staff[a.id]) { s.staff[a.id] = 0; for (const b of s.boards) if (b.n) b.n = 0; for (const c of s.cust) c.cl = 0; this.restaff(); this.dirty = true; } break;
      case 'special': { const u = SPECIAL[a.id]; if (!u || s.sp[a.id]) break; if (s.pearls < u.pearls) return no('Faltam pérolas'); s.pearls -= u.pearls; s.sp[a.id] = 1; this.dirty = true; this.emit('buy', { id: a.id, n: u.n }); break; }
      case 'cos': { const c = COS[a.c], it = c && c.items.find(i => i.id === a.id); if (!it) break;
        const A = this.acc[this.pk[id]]; if (it.q && !A.own[it.id]) return no(`Atenda ${it.q.toLocaleString('pt-BR')} clientes para ganhar`);
        if (it.p && !A.own[it.id]) { const c = it.p * PC; if (A.w < c) return no(`Faltam ${c - A.w} na sua carteira`); A.w -= c; A.own[it.id] = 1; this.sync(id); this.dirty = true; this.emit('buy', { p: id, id: it.id, n: it.n }); }
        p.eq = { ...p.eq, [a.c]: it.id }; break; }
      case 'sellp': if (s.pearls < 5) return no('Faltam pérolas'); s.pearls -= 5; s.money += 30; this.dirty = true; this.emit('paidp'); break;
      case 'hit': this.hit(id, p); break;
      case 'pay': { const v = Math.min(s.debt, s.money); if (v > 0) { s.money -= v; s.debt -= v; if (!s.debt) s.late = 0; this.emit('paid', { v }); } break; }
      case 'name': s.name = String(a.n || '').replace(/[<>&]/g, '').trim().slice(0, 22) || s.name; this.dirty = true; break;
      case 'go': if (id === 'p1') s.lobby = false; break;
      case 'em': p.em = { i: clamp(a.i | 0, 0, 3), t: 2.2 }; break;
    }
  }
  cost(i, n) { const s = this.s; return Math.max(1, Math.ceil(INGS[i].cost * s.mk[i] * n * (s.evn && s.evn.k === 'promo' ? .5 : 1))); }
  rebuild() { const s = this.s; for (const id in s.pl) { const p = s.pl[id], d = doorPos(s.up.igloo, -1, 1.5); this.unride(p); p.x = d.x; p.z = d.z + p.slot * .8; this.emit('tp', { p: id, x: p.x, z: p.z }); } for (const n of s.npc) { n.path = []; n.st = 0; n.hold = null; } for (const b of s.boards) b.n = 0; s.sleds.forEach((q, i) => Object.assign(q, this.sledHome(i))); }
  use(id, p, a, no) {
    const s = this.s, q = this.st.find(q => q.id === a.st); if (!q || p.sl !== null) return; const h = p.hold;
    if (Math.hypot((q.kind === 'counter' ? p.x : q.x) - p.x, q.z - p.z) > 2.6) return;
    switch (q.kind) {
      case 'hole': {
        if (p.f) { if (p.f.st === 'bite') this.hook(id, p); return; }
        if (h && h.k !== 'fish') return no('Esvazie as mãos para pescar');
        if (h && h.l.length >= CAP.bucket[s.up.bucket]) return no('Balde cheio! Leve para a caixa de gelo');
        const q1 = rnd(1.4, 4.2) * (1 - s.up.rod * .12) * (s.weather === 'snow' ? .6 : 1) * (s.evn && s.evn.k === 'aurora' ? .45 : 1);
        p.f = { st: 'wait', t: q1, h: q.h }; this.emit('cast', { p: id, h: q.h }); break; }
      case 'freezer':
        if (h && h.k === 'fish') { const cap = CAP.freezer[s.up.freezer]; let n = 0; while (h.l.length && sum(s.raw) < cap) { s.raw[h.l.pop()]++; n++; } if (!n) return no('Caixa de gelo cheia'); if (!h.l.length) p.hold = null; this.emit('drop', { p: id }); this.tut(1); }
        else if (!h) { const t = this.choice(s.raw, a.t, true); if (t < 0) return no('Caixa de gelo vazia. Vá pescar!'); s.raw[t]--; p.hold = { k: 'fish', l: [t] }; this.emit('grab', { p: id }); }
        else no('Mãos ocupadas'); break;
      case 'board': { const b = s.boards[q.b];
        if (b.t >= 0) return; if (b.n) return no('O cortador está usando');
        if (h && h.k === 'fish') { const l = h.l, i = a.t >= 0 && l.includes(a.t) ? l.indexOf(a.t) : l.length - 1; b.t = l.splice(i, 1)[0]; b.p = 0; if (!l.length) p.hold = null; this.emit('drop', { p: id }); }
        else no('Traga um peixe para fatiar'); break; }
      case 'plates': if (!h) { p.hold = { k: 'plate', f: -1, i: [] }; this.emit('grab', { p: id }); this.tut(4); } else if (h.k === 'plate' && h.f < 0 && !h.i.length) p.hold = null; else no('Mãos ocupadas'); break;
      case 'vitrine':
        if (h && h.k === 'plate') { if (h.f >= 0) return no('O prato já tem peixe'); const t = this.choice(s.fil, a.t, false); if (t < 0) return no('Vitrine vazia. Fatie um peixe!'); s.fil[t]--; h.f = t; this.emit('put', { p: id }); }
        else no(h ? 'Fatie o peixe na tábua primeiro' : 'Pegue um prato ao lado'); break;
      case 'ing': if (q.locked) return no(`${INGS[q.i].n}: libera no nível ${INGS[q.i].lvl}`); if (h && h.k === 'plate') { if (h.i.includes(q.i)) return no('Já colocou esse'); if (h.c) return no('O prato já está pronto'); if (s.ing[q.i] < 1) return no(`${INGS[q.i].n}: acabou. Compre no Iglu Mercado`); s.ing[q.i]--; if (s.ing[q.i] === 2) this.emit('low', { i: q.i }); h.i.push(q.i); h.i.sort(); this.goal('ing'); this.emit('put', { p: id }); } else no('Pegue um prato primeiro'); break;
      case 'cook': { if (q.c === 'u') { if (!h || h.k !== 'plate' || h.f < 0) no('Traga um prato com peixe'); else if (h.c) no('O prato já está pronto'); break; } const C = COOK[q.c], k = s.ck[q.c];
        if (!k) { if (!h || h.k !== 'plate' || h.f < 0) return no('Traga um prato com peixe'); if (h.c) return no('O prato já está pronto'); s.ck[q.c] = { f: h.f, i: h.i, t: 0 }; p.hold = null; this.emit('sizz', { p: id, c: q.c }); }
        else { if (h) return no('Esvazie as mãos para pegar o prato'); if (k.t < C.need) return no('Ainda não está pronto'); s.ck[q.c] = null; if (C.burn && k.t > C.need + C.burn) { this.emit('burn', { p: id }); return; } p.hold = { k: 'plate', f: k.f, i: k.i, c: q.c }; this.emit('put', { p: id }); } break; }
      case 'rack': if (h && h.k === 'sword') this.rest(p); else { p.bag = h; p.hold = { k: 'sword' }; this.emit('sword', { p: id }); } break;
      case 'trash': if (h && h.k === 'sword') this.rest(p); else if (h) { p.hold = null; this.emit('trash', { p: id }); } break;
      case 'counter': if (!h || h.k !== 'plate') return no('Traga um prato pronto'); this.deliver(p, id, no); break;
      case 'sign': this.act(id, { k: 'open' }); break;
    }
  }
  choice(stock, t, raw) { // sem escolha explícita, pega o que os clientes estão pedindo
    const s = this.s; if (t >= 0) return stock[t] > 0 ? t : -1;
    for (const c of s.cust.filter(c => c.st === 'wait').sort((a, b) => a.p - b.p)) if (c.o.f >= 0 && stock[c.o.f] > 0 && (!raw || !s.fil[c.o.f])) return c.o.f;
    let b = -1; stock.forEach((n, i) => { if (n > 0 && (b < 0 || (raw ? s.fil[i] < s.fil[b] : n > stock[b]))) b = i; }); return b;
  }
  hook(id, p) {
    const s = this.s, ev = s.evn && s.evn.k, ch = (.09 * (s.sp.charm ? 2 : 1) + s.up.rod * .01) * (ev === 'aurora' ? 2.5 : 1);
    if (R() < ch && s.tut > 0) p.f = { st: 'reel', tr: wpick(TREASURE.map(t => t.w)), t: 25, h: p.f.h, d: 1.2 };
    else { const t = ev === 'cardume' ? s.evn.f : wpick(FISH.map(f => f.w[s.up.rod])); p.f = { st: 'reel', c: t, t: 25, h: p.f.h, d: s.tut === 0 ? .5 : FISH[t].diff }; }
    this.emit('hook', { p: id });
  }
  land(id, p, f) {
    const s = this.s;
    if (f.tr !== undefined) { const t = TREASURE[f.tr]; s.money += t.money || 0; s.pearls += t.pearls || 0; if (t.xp) this.xp(t.xp); this.emit('tres', { p: id, i: f.tr }); return; }
    if (!p.hold) p.hold = { k: 'fish', l: [] }; if (p.hold.k !== 'fish') return;
    p.hold.l.push(f.c); if (s.evn && s.evn.k === 'cardume' && f.c === s.evn.f && p.hold.l.length < CAP.bucket[s.up.bucket]) p.hold.l.push(f.c); s.today.caught++; const nw = !s.dex[f.c]; s.dex[f.c] = (s.dex[f.c] || 0) + 1; if (nw) s.pearls++; this.earn(id, 1);
    this.xp(2 + f.c); this.goal('catch'); this.goal('fish', 1, f.c); this.emit('catch', { p: id, f: f.c, nw }); this.tut(0);
  }
  match(o, h) { return h.f >= 0 && (o.c || '') === (h.c || '') && (o.f < 0 || o.f === h.f) && o.i.length === h.i.length && o.i.every(x => h.i.includes(x)); }
  deliver(p, id, no) {
    const s = this.s, w = s.cust.filter(c => c.st === 'wait'); if (!w.length) return no('Nenhum cliente esperando');
    if (p.hold.f < 0) return no('Falta o peixe no prato');
    const dx = c => Math.abs(seatPos(s.up.igloo, c.seat).x - p.x), ok = w.filter(c => this.match(c.o, p.hold)).sort((a, b) => dx(a) - dx(b))[0];
    if (!ok) { const c = w.sort((a, b) => dx(a) - dx(b))[0]; c.p = Math.max(.02, c.p - .1); this.emit('wrong', { c: c.id }); return no('Ninguém pediu esse prato'); }
    this.serve(ok, p.hold, id); p.hold = null; this.tut(5);
  }
  serve(c, plate, id) {
    const s = this.s, A = ANIMALS[c.a], fest = s.weather === 'fest' ? 1.5 : 1, sat = clamp(35 + c.p * 80, 0, 100);
    const price = Math.round((FISH[plate.f].price * (plate.c ? 1.2 : 1) + (plate.c ? COOK[plate.c].price : 0) + sum(plate.i.map(i => INGS[i].price))) * (1 + s.rep * .05) * (c.vip ? 1.6 : 1)), tip = Math.round(price * .3 * clamp(c.p * 1.2, 0, 1) * A.tip * fest);
    s.money += price + tip; const d = s.today; d.served++; s.served++; this.earn(id, 2); if (s.served >= GOLD) for (const q in s.pl) { const A = this.acc[this.pk[q]]; if (A && !A.own.ouro) { A.own.ouro = 1; this.sync(q); this.dirty = true; this.emit('gold', { p: q }); } } d.gain += price; d.tips += tip; d.sat += sat;
    s.happy = clamp(s.happy + (sat - s.happy) * .13, 0, 100); s.rep = clamp(s.rep + (sat > 50 ? (sat - 50) / 50 * .055 * (1.05 - s.rep / 5) : (sat - 50) / 50 * .08) * (c.vip ? 3 : 1), 0, 5);
    const fm = Math.round((1 + sat / 30) * (c.vip ? 3 : 1) * (s.sp.statue ? 1.1 : 1)); s.fame += fm; d.fame += fm;
    this.xp(6 + plate.f * 3 + plate.i.length * 2 + (plate.c ? 5 : 0)); this.goal('serve'); this.goal('tips', tip); if (sat > 80) this.goal('happy');
    c.st = 'leave'; c.mood = sat > 80 ? 2 : sat > 50 ? 1 : 0; c.hold = { ...plate }; c.path = this.exit(c); c.seat = -1;
    this.emit('serve', { c: c.id, v: price, tip, sat, p: id });
  }
  exit(c) { const z = TIER[this.s.up.igloo].cz; return [{ x: c.x, z: z + 2.4 }, { x: c.side * 7, z: z + 5.5 }, { x: c.side * 10, z: 23 }]; }

  // ---------- passo ----------
  step(dt) {
    const s = this.s; this.T += dt; if (s.sq) this.squid(dt); for (const k in s.ck) { const c = s.ck[k]; if (c) { const b = c.t; c.t += dt; if (b < COOK[k].need && c.t >= COOK[k].need) this.emit('ready', { c: k }); } } this.events(dt);
    if (s.phase === 'open') {
      s.t += dt; if (s.t >= DAY) this.closing();
      if ((this.next -= dt) <= 0) { this.next = rnd(.75, 1.25) * (s.day === 1 ? 17 : 14.5) / this.dayMult() * (s.tut < 6 ? 1.4 : 1); this.spawn(); }
      if ((this.nextR -= dt) <= 0) { this.nextR = rnd(9, 17); this.spawn(true); }
    }
    for (const id in s.pl) {
      const p = s.pl[id]; if (p.em && (p.em.t -= dt) <= 0) p.em = null;
      if (p.f) { p.f.t -= dt; if (p.f.t <= 0) { if (p.f.st === 'wait') { p.f = { st: 'bite', t: s.tut === 0 ? 4 : 1.7, h: p.f.h }; this.emit('bite', { p: id }); } else { p.f = null; this.emit('lost', { p: id }); } } }
      const su = p.h && p.hold && p.hold.k === 'plate' && p.hold.f >= 0 && !p.hold.c && s.rec.u && this.st.find(q => q.id === 'cook_u'); if (su && Math.hypot(su.x - p.x, su.z - p.z) < 1.7) { if ((p.su += dt / COOK.u.need) >= 1) { p.su = 0; p.hold = { ...p.hold, c: 'u' }; this.emit('put', { p: id }); this.emit('sushi', { p: id }); } } else p.su = 0;
      if (p.h) { const q = this.st.find(q => q.kind === 'board' && s.boards[q.b].t >= 0 && Math.hypot(q.x - p.x, q.z - p.z) < 1.6); if (q) this.chop(s.boards[q.b], dt / CAP.chop[s.up.knife], q.b, id); }
    }
    for (const c of s.cust) this.stepCust(c, dt);
    s.cust = s.cust.filter(c => !c.gone);
    for (const n of s.npc) if (s.phase === 'summary' || (n.k === 'server' && s.phase === 'prep')) { n.m = 0; n.act = 0; n.s = s.phase === 'prep' ? 'Esperando a loja abrir' : ''; } else { n.s = ''; this[n.k](n, dt); }
    if (s.phase === 'closing' && !s.cust.some(c => c.st !== 'leave' && c.st !== 'riv')) this.endDay();
  }
  chop(b, d, i, by) {
    const s = this.s, F = FISH[b.t], room = CAP.vitrine[s.up.vitrine] - sum(s.fil);
    if (b.p >= 1 || (b.p += d) >= 1) { if (room < 1) { b.p = 1; if (!b.full) { b.full = 1; this.emit('no', { p: by, m: 'Vitrine cheia' }); } return false; }
      s.fil[b.t] += Math.min(room, F.cuts); this.emit('chopped', { b: i, f: b.t, n: F.cuts }); b.t = -1; b.p = 0; b.full = 0; this.goal('chop'); this.earn(by, 1); this.xp(2); this.tut(2); return true; }
    return false;
  }
  spawn(rival) {
    const s = this.s, T = TIER[s.up.igloo], side = R() < .5 ? -1 : 1, av = ANIMALS.map((a, i) => i).filter(i => ANIMALS[i].lvl <= s.lvl);
    const c = { id: this.id++, a: pick(av), x: side * rnd(8, 12), z: 22.5, r: Math.PI, m: 1, side: R() < .5 ? -1 : 1, st: 'walk', p: 1, seat: -1, o: null, mood: 1, hold: null, path: [], v: Math.floor(R() * 3) };
    if (rival) { if (s.cust.filter(c => c.st === 'riv').length > 2) return; const i = wpick(s.rivals.map(r => r.fame)), q = RIVALS[i]; c.a = Math.floor(R() * ANIMALS.length); c.st = 'riv'; c.x = q.x + (q.x > 0 ? -6 : 7); c.side = Math.sign(q.x); c.path = [{ x: q.x * .72, z: 14 }, { x: q.x + rnd(-.8, .8), z: q.z + 4.1 }]; c.w = rnd(4, 8); s.cust.push(c); return; }
    const used = s.cust.map(c => c.seat); let seat = -1; for (let i = 0; i < T.seats; i++) if (!used.includes(i)) { seat = i; if (R() < .5) break; }
    if (seat < 0) { const q = s.cust.filter(c => c.st === 'queue').length; if (q >= 3 + this.n) { this.emit('full'); return; } c.st = 'queue'; c.path = [this.qpos(q)]; }
    else { c.seat = seat; const p = seatPos(s.up.igloo, seat); c.path = [{ x: p.x, z: p.z + 3 }, p]; }
    c.vip = s.day > 2 && R() < .07; if (c.vip) this.emit('vip'); s.cust.push(c);
  }
  qpos(i) { const T = TIER[this.s.up.igloo]; return { x: T.hw + 1.6 + i * 1.15, z: T.cz + 2.2 + i * .5 }; }
  order(c) {
    const s = this.s, st = s.raw.map((n, i) => n * FISH[i].cuts + s.fil[i]); for (const b of s.boards) if (b.t >= 0) st[b.t] += 2;
    for (const id in s.pl) { const h = s.pl[id].hold; if (h && h.k === 'fish') h.l.forEach(f => st[f] += 2); }
    for (const o of s.cust) if (o !== c && o.st === 'wait' && o.o.f >= 0) st[o.o.f]--;
    const av = st.map((n, i) => n > 0 ? 1 + FISH[i].price * (c.vip ? .4 : .08) : 0), f = sum(av) > 0 && R() < .92 ? wpick(av) : -1;
    const rs = s.ing.slice(); for (const o of s.cust) if (o !== c && o.st === 'wait') o.o.i.forEach(i => rs[i]--); const rec = Object.keys(COOK).filter(k => s.rec[k]);
    const ing = INGS.map((g, i) => i).filter(i => INGS[i].lvl <= s.lvl && rs[i] > 0), max = Math.min(3, 1 + Math.floor(s.lvl / 3)), n = s.tut < 6 ? 1 : c.vip ? max : Math.floor(rnd(R() < .75 ? 1 : 0, max + .999)), i = [];
    while (i.length < Math.min(n, ing.length)) { const g = pick(ing); if (!i.includes(g)) i.push(g); }
    c.o = { f, i: i.sort(), c: s.tut >= 6 && rec.length && R() < .55 ? pick(rec) : '' };
  }
  stepCust(c, dt) {
    const s = this.s, A = ANIMALS[c.a], arrived = this.walk(c, dt, A.sp * (c.st === 'leave' ? 1.15 : 1));
    if (c.st === 'walk' && arrived) { c.st = 'wait'; c.r = Math.PI; this.order(c); this.emit('order', { c: c.id }); }
    else if (c.st === 'wait') {
      c.r = Math.PI; const len = 50 * A.pat * (1 + s.up.stove * .22) * (1 - Math.min(.34, s.day * .017)) * (1 - .05 * (this.n - 1)) * (s.tut < 6 ? 3 : 1); c.p -= dt / len;
      if (c.p <= 0) { c.st = 'leave'; c.mood = 0; c.path = this.exit(c); c.seat = -1; s.today.lost++; s.rep = clamp(s.rep - (c.vip ? .3 : .13), 0, 5); s.happy = clamp(s.happy - 9, 0, 100); s.fame = Math.max(0, s.fame - 3); this.emit('angry', { c: c.id }); }
    } else if (c.st === 'queue') {
      if (arrived) c.r = Math.PI * .85; c.p -= dt / 90; const q = s.cust.filter(c => c.st === 'queue'), i = q.indexOf(c), used = s.cust.map(c => c.seat);
      if (i === 0) for (let k = 0; k < TIER[s.up.igloo].seats; k++) if (!used.includes(k)) { c.seat = k; c.st = 'walk'; const p = seatPos(s.up.igloo, k); c.path = [{ x: p.x, z: p.z + 1.2 }, p]; c.p = clamp(c.p + .25, 0, 1); break; }
      if (c.st === 'queue') { const p = this.qpos(i); if (Math.hypot(p.x - c.x, p.z - c.z) > .3 && !c.path.length) c.path = [p]; if (c.p <= 0) { c.st = 'leave'; c.mood = 0; c.path = this.exit(c); s.today.lost++; s.rep = clamp(s.rep - .06, 0, 5); this.emit('angry', { c: c.id }); } }
    } else if (c.st === 'riv' && arrived) { c.r = Math.PI; if ((c.w -= dt) <= 0) { c.st = 'leave'; c.mood = 1; c.path = [{ x: c.x * .75, z: 16 }, { x: c.x * .6, z: 23 }]; } }
    else if (c.st === 'leave' && arrived) c.gone = true;
  }
  walk(o, dt, sp) {
    if (!o.path.length) { o.m = 0; return true; }
    const t = o.path[0], dx = t.x - o.x, dz = t.z - o.z, d = Math.hypot(dx, dz), st = sp * dt;
    if (d <= st) { o.x = t.x; o.z = t.z; o.path.shift(); if (!o.path.length) { o.m = 0; return true; } } else { o.x += dx / d * st; o.z += dz / d * st; o.r = Math.atan2(dx, dz); }
    o.m = 1; return false;
  }
  events(dt) {
    const s = this.s, e = s.evn; if (e) { e.t -= dt; if (e.k === 'gaivota') { for (const id in s.pl) { const p = s.pl[id]; if (e.t < 10.5 && Math.hypot(p.x + .5, p.z - .2) < 1.75) { s.pearls++; s.evn = null; this.emit('gull', { ok: 1 }); return; } } } if (e.k === 'lula') e.t = s.sq ? Math.max(.2, e.t) : 0; if (e.t <= 0) { if (e.k === 'gaivota') { let n = 0; for (let k = 0; k < 2; k++) { const t = this.choice(s.fil.map(x => x), -1, false); if (t >= 0 && s.fil[t] > 0) { s.fil[t]--; n++; } } this.emit('gull', { n }); } s.evn = null; } }
    if (s.phase !== 'open') { if (s.evn && s.phase === 'summary') s.evn = null; return; } if (s.tut < 6 || s.evn || (this.nextE -= dt) > 0) return; this.nextE = rnd(32, 55); this.startEvent();
  }
  startEvent(k) {
    const s = this.s; k = k || (s.day > 1 && !s.lulas ? 'lula' : 0) || pick([...(s.day > 1 ? ['lula'] : []), 'cardume', 'aurora', 'excursao', 'promo', ...(sum(s.fil) > 2 ? ['gaivota', 'gaivota'] : [])]); s.evn = { k, t: EVENTS[k].t, T: EVENTS[k].t }; if (k === 'lula') { const H = HOLES[1]; s.lulas++; s.sq = { x: H.x + 1.2, z: H.z, r: Math.PI / 2, m: 0, path: [], st: 'up', t: 3.5, hp: 2 + this.n, mh: 2 + this.n, stun: 0, loot: null }; } if (k === 'cardume') s.evn.f = wpick(FISH.map(f => f.w[s.up.rod]));
    if (k === 'excursao') { const a = pick(ANIMALS.map((a, i) => i).filter(i => ANIMALS[i].lvl <= s.lvl)); for (let i = 0; i < 2 + Math.min(2, this.n); i++) { const n = s.cust.length; this.spawn(); if (s.cust.length > n) { const c = s.cust[n]; c.a = a; c.x = 8 + i * 1.1; c.z = 22 + i * .6; } } } this.emit('evn', { e: k, f: s.evn.f });
  }
  // ---------- lula ladra ----------
  rest(p) { p.hold = p.bag || null; p.bag = null; }
  lend() { const s = this.s; s.sq = null; if (s.evn && s.evn.k === 'lula') s.evn = null; for (const id in s.pl) if (s.pl[id].hold && s.pl[id].hold.k === 'sword') this.rest(s.pl[id]); }
  back() { const s = this.s, L = s.sq && s.sq.loot; if (!L) return; s.money += L.m; for (const f of L.f) if (sum(s.fil) < CAP.vitrine[s.up.vitrine]) s.fil[f]++; s.sq.loot = null; }
  aim(q) { if (q.st === 'in') { const f = this.front('vitrine'); this.go(q, f.x, f.z); } else if (q.st === 'out') this.go(q, HOLES[1].x + 1.1, HOLES[1].z); }
  squid(dt) {
    const s = this.s, q = s.sq; if (q.stun > 0) { q.stun -= dt; q.m = 0; return; }
    if (q.st === 'up') { if ((q.t -= dt) <= 0) { q.st = 'in'; this.aim(q); } }
    else if (q.st === 'in') { if (this.walk(q, dt, 1.75)) { q.st = 'grab'; q.t = 4; q.r = 0; this.emit('lgrab'); } }
    else if (q.st === 'grab') { if ((q.t -= dt) <= 0) { const m = Math.min(Math.round(s.money * .2), 30 + s.lvl * 15), f = []; for (let i = 0; i < 3; i++) { const t = this.choice(s.fil, -1, false); if (t < 0) break; s.fil[t]--; f.push(t); } s.money -= m; q.loot = { m, f }; q.st = 'out'; this.aim(q); this.emit('lsteal', { m, n: f.length }); } }
    else if (q.st === 'out') { if (this.walk(q, dt, 2.3)) { const L = q.loot || { m: 0, f: [] }; this.emit('lout', { m: L.m, n: L.f.length }); this.lend(); this.dirty = true; } }
    else if ((q.t -= dt) <= 0) this.lend();
  }
  hit(id, p) {
    const s = this.s, q = s.sq; if (!p.hold || p.hold.k !== 'sword' || p.sl !== null || this.T < (this.hc[id] || 0)) return; this.hc[id] = this.T + .38; this.emit('swing', { p: id });
    if (!q || q.st === 'ko') return; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1; if (d > 2.4) return;
    q.hp--; q.stun = .8; this.earn(id, 1); const x = q.x + dx / d * .9, z = q.z + dz / d * .9, T = TIER[s.up.igloo], r0 = Math.hypot(q.x, q.z), r1 = Math.hypot(x, z);
    if (r0 < T.R ? r1 < T.R - .9 && z < T.cz - .9 : r1 > T.R + .7) { q.x = x; q.z = z; }
    if (q.hp > 0) { if (q.st === 'grab') q.st = 'in'; this.aim(q); this.emit('lhit', { p: id }); return; }
    const L = q.loot; this.back(); q.st = 'ko'; q.t = 2.2; q.stun = 0; q.m = 0; const v = 10 + s.lvl * 5; s.money += v; s.pearls += 2; this.earn(id, 4); this.xp(12); this.dirty = true; this.emit('lko', { p: id, v, l: L ? L.m : 0 });
  }
  closing() { const s = this.s; if (s.phase !== 'open') return; s.phase = 'closing'; for (const c of s.cust) if (c.st === 'queue' || c.st === 'walk') { c.st = 'leave'; c.mood = 1; c.seat = -1; c.path = this.exit(c); } this.emit('closing'); }
  endDay() {
    this.back(); this.lend(); const s = this.s, b = bills(s, this.n), tot = sum(b.map(x => x[1])), d = s.today; let short = 0;
    s.money -= tot; if (s.money < 0) { short = -s.money; s.debt += short; s.money = 0; s.late++; s.rep = clamp(s.rep - .2 * s.late, 0, 5); } else if (!s.debt) s.late = 0;
    const on = new Set(Object.values(this.pk)), W = Object.entries(this.acc).filter(([k, a]) => on.has(k) || a.wk > 0).map(([k, a]) => [k, a, wage(s.lvl, a.wk)]), need = sum(W.map(w => w[2])), kf = need ? Math.min(1, s.money * .5 / need) : 0, pays = []; let payT = 0; // o salário nunca passa de metade do que sobrou
    for (const [, a, v0] of W) { const v = Math.floor(v0 * kf); a.w += v; a.wk = 0; payT += v; pays.push({ n: a.n, v }); } s.money -= payT; for (const id in s.pl) this.sync(id);
    const before = ranking(s).findIndex(r => r.me); s.rivals.forEach((r, i) => r.fame += Math.round(RIVALS[i].g * (1 + s.day * .07) * rnd(.6, 1.35) + d.lost * 1.5)); const pos = ranking(s).findIndex(r => r.me);
    let prize = 0; if (s.day % 5 === 0) { prize = [15, 9, 5, 2][pos]; s.pearls += prize; }
    s.sum = { ...d, bills: b, tot, short, sat: d.served ? Math.round(d.sat / d.served) : 0, pos, before, prize, pays, payT, net: d.gain + d.tips - d.ing - tot - payT }; s.phase = 'summary';
    for (const n of s.npc) { n.path = []; n.act = 0; n.m = 0; if (n.k !== 'fisher') { if (n.hold && n.hold.k === 'fish') s.raw[n.hold.l[0]]++; n.hold = null; n.st = 0; } } for (const b of s.boards) b.n = 0; this.emit('end'); this.dirty = true;
  }
  nextDay() { const s = this.s; s.day++; s.phase = 'prep'; s.t = 0; s.sum = null; s.today = this.blank(); this.nextE = rnd(30, 50); s.mk = INGS.map(() => r2(rnd(.8, 1.35))); s.sleds.forEach((q, i) => { if (!q.by) Object.assign(q, this.sledHome(i)); }); s.weather = s.day % 5 === 0 ? 'fest' : R() < .2 ? 'snow' : 'calm'; s.goals = this.mkGoals(); this.emit('day', { d: s.day }); this.dirty = true; }

  // ---------- funcionários ----------
  go(n, x, z) {
    const s = this.s, T = TIER[s.up.igloo], P = [], out = q => Math.hypot(q.x, q.z) > T.R; let a = { x: n.x, z: n.z };
    const b = { x, z }; if (out(a) !== out(b)) { const o = doorPos(s.up.igloo, -1, 1), i = doorPos(s.up.igloo, -1, -1); P.push(...(out(a) ? [o, i] : [i, o])); }
    const from = P.length && out(a) ? P[P.length - 1] : a, to = P.length && !out(a) ? P[0] : b, zf = ISLAND.z, hit = (from.z - zf) * (to.z - zf) < 0 && Math.abs(from.x + (to.x - from.x) * (zf - from.z) / (to.z - from.z)) < ISLAND.hx + .5;
    if (hit) { const sx = (from.x + to.x < 0 && s.up.igloo === 0 ? -1 : 1) * (ISLAND.hx + .6), w = [{ x: sx, z: zf + (from.z > zf ? .8 : -.8) }, { x: sx, z: zf + (from.z > zf ? -.8 : .8) }]; if (out(a)) P.push(...w); else P.unshift(...w); }
    P.push(b); n.path = P;
  }
  front(id, d = 1.05) { const q = this.st.find(q => q.id === id), l = Math.hypot(q.x, q.z) || 1; return id === 'vitrine' || id === 'plates' ? { x: q.x, z: q.z - .95, q } : id === 'board1' ? { x: q.x, z: q.z - d, q } : { x: q.x - q.x / l * d, z: q.z - q.z / l * d, q }; }
  face(n, q) { n.r = Math.atan2(q.x - n.x, q.z - n.z); }
  fisher(n, dt) {
    const s = this.s, l = s.staff.fisher, sp = 2.6 + l * .4, H = HOLES[3];
    if (!this.walk(n, dt, sp)) { n.act = 0; return; }
    if (n.st === 0) { this.go(n, H.x + 1.05, H.z); n.st = 1; n.w = 0; n.c = n.c || []; }
    else if (n.st === 1) { this.face(n, H); n.act = 1; n.w += dt; if (n.w > [9, 6.5, 4.6][l - 1]) { n.w = 0; n.c.push(wpick(FISH.map(f => f.w[Math.max(0, s.up.rod - (l < 3 ? 1 : 0))]))); n.hold = { k: 'fish', l: n.c.slice() }; this.emit('nfish', { h: 3 }); if (n.c.length >= 2 + l) { const f = this.front('freezer'); this.go(n, f.x, f.z); n.st = 2; n.act = 0; } } }
    else if (n.st === 2) { const cap = CAP.freezer[s.up.freezer]; while (n.c.length && sum(s.raw) < cap) s.raw[n.c.pop()]++; if (n.c.length) n.s = 'Caixa de gelo cheia'; n.hold = n.c.length ? { k: 'fish', l: n.c.slice() } : null; if (!n.c.length) n.st = 0; }
  }
  cutter(n, dt) {
    const s = this.s, l = s.staff.cutter, bi = 1, b = s.boards[bi];
    if (!this.walk(n, dt, 2.6 + l * .3)) { n.act = 0; return; }
    if (n.st === 0) { n.act = 0; if (sum(s.raw) && sum(s.fil) < CAP.vitrine[s.up.vitrine] - 1) { const f = this.front('freezer'); this.go(n, f.x, f.z); n.st = 1; } else n.s = sum(s.raw) ? 'Vitrine cheia' : 'Sem peixe para cortar'; }
    else if (n.st === 1) { const t = this.choice(s.raw, -1, true); if (t < 0) { n.st = 0; return; } s.raw[t]--; n.hold = { k: 'fish', l: [t] }; const f = this.front('board' + bi); this.go(n, f.x, f.z); n.st = 2; }
    else if (n.st === 2) { this.face(n, this.front('board' + bi).q); if (b.t < 0) { b.t = n.hold.l[0]; b.p = 0; b.n = 1; n.hold = null; n.st = 3; } }
    else { if (b.t < 0) { b.n = 0; n.st = 0; n.act = 0; return; } n.act = 2; if (this.chop(b, dt / [4.4, 3, 1.9][l - 1], bi)) { b.n = 0; n.st = 0; n.act = 0; } }
  }
  server(n, dt) {
    const s = this.s, l = s.staff.server; if (!this.walk(n, dt, 2.5 + l * .5)) return; if ((n.w -= dt) > 0) return;
    const c = s.cust.find(c => c.id === n.cid && c.st === 'wait');
    if (n.st > 0 && !c) { n.st = 0; n.hold = null; }
    if (n.st === 0) { const c = s.cust.filter(c => c.st === 'wait' && c.p < .93 && (c.o.f < 0 ? sum(s.fil) : s.fil[c.o.f])).sort((a, b) => a.p - b.p)[0]; if (c) { n.cid = c.id; const f = this.front('plates'); this.go(n, f.x, f.z); n.st = 1; } else n.w = .4; }
    else if (n.st === 1) { n.ck = 0; n.act = 0; n.hold = { k: 'plate', f: -1, i: [] }; const f = this.front('vitrine'); this.go(n, f.x, f.z); n.st = 2; n.w = .3; }
    else if (n.st === 2) { const t = this.choice(s.fil, c.o.f, false); if (t < 0) { n.st = 0; n.hold = null; return; } s.fil[t]--; n.hold.f = t; n.st = 3; n.w = .35; }
    else if (n.st === 3) { const g = c.o.i.find(i => !n.hold.i.includes(i)); if (g !== undefined) { const f = this.front('ing' + g); if (Math.hypot(f.x - n.x, f.z - n.z) > .1) { this.go(n, f.x, f.z); return; } this.face(n, f.q); if (s.ing[g] < 1) { n.s = 'Falta ' + INGS[g].n.toLowerCase(); n.w = .5; n.st = 3; return; } s.ing[g]--; if (s.ing[g] === 2) this.emit('low', { i: g }); n.hold.i.push(g); n.hold.i.sort(); n.w = .45; }
      else if (c.o.c && !n.hold.c) { const f = this.front('cook_' + c.o.c); if (Math.hypot(f.x - n.x, f.z - n.z) > .1) { this.go(n, f.x, f.z); return; } this.face(n, f.q); if (!n.ck) { n.ck = 1; n.act = 2; n.w = COOK[c.o.c].need * .7; return; } n.ck = 0; n.act = 0; n.hold.c = c.o.c; } else { this.go(n, seatPos(s.up.igloo, c.seat).x, TIER[s.up.igloo].cz - .95); n.st = 4; } }
    else { n.r = 0; if (this.match(c.o, n.hold)) this.serve(c, n.hold, 'npc'); n.hold = null; n.st = 0; n.w = .8 - l * .2; }
  }
  snapshot() { return this.s; }
}
