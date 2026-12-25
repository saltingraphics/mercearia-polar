import { Sim } from './sim.js';
const KEY = 'merceariaPolar.save'; export const loadSave = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }; const store = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { } }; export const clearSave = () => localStorage.removeItem(KEY);
export const PUBLIC = 'https://saltingraphics.github.io/mercearia-polar/';
export class Solo { // simulação no próprio navegador
  constructor(name, eq, save, who) { this.me = 'p1'; this.sim = new Sim(save); this.sim.join('p1', name, eq, who); this.s = this.sim.s; this.host = true; this.solo = true; this.acc = 0; this.sv = 0; }
  act(a) { this.sim.act(this.me, a); }
  run(dt) { this.acc = Math.min(this.acc + dt, 1.2); while (this.acc >= 1 / 60) { this.sim.step(1 / 60); this.acc -= 1 / 60; } if ((this.sv += dt) > 4 || this.sim.dirty) { this.sv = 0; this.sim.dirty = false; this.save(); } }
  poll(dt, paused) { if (!paused) this.run(dt); const e = this.sim.ev; this.sim.ev = []; return e; }
  save() { store(this.sim.save()); } close() { this.save(); }
}

// ---------- salas pela internet: WebRTC direto entre os navegadores ----------
// Dois serviços públicos de mensagens (MQTT) só apresentam os jogadores, com o aviso cifrado pelo código da sala.
// A partida em si não passa por eles.
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }, BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[b % 24]).join(''), enc = new TextEncoder(), dec = new TextDecoder();
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; }, mstr = s => { const b = enc.encode(s); return cat([b.length >> 8, b.length & 255], b); }, pkt = (h, ...b) => { const d = cat(...b), l = []; let n = d.length; do { let x = n % 128; n = n >> 7; if (n) x |= 128; l.push(x); } while (n); return cat([h], l, d); };
class Signal { // role: 'h' (dono) ou 'g' (convidado)
  constructor(code, role) { this.code = code; this.me = role + rid(10); this.role = role; this.ws = []; this.seen = new Set(); }
  async open() {
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('mercearia-polar-v2'), iterations: 200000 }, await crypto.subtle.importKey('raw', enc.encode(this.code), 'PBKDF2', false, ['deriveBits']), 512));
    this.key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); this.base = 'mpolar2/' + Array.from(bits.slice(32, 48), b => b.toString(16).padStart(2, '0')).join('') + '/';
    try { await Promise.any(BROKERS.map((u, i) => this.link(u, i))); } catch { this.close(); throw Error('Sem conexão com o serviço de salas. Confira a internet.'); } return this;
  }
  link(url, i) {
    return new Promise((ok, no) => {
      if (this.bye) return no(); const w = this.ws[i] = new WebSocket(url, 'mqtt'); let buf = new Uint8Array(0), hb; w.binaryType = 'arraybuffer'; const t = setTimeout(() => { no(); w.close(); }, 16000);
      w.onopen = () => w.send(pkt(0x10, mstr('MQTT'), [4, 2, 0, 60], mstr('mp' + rid(16)))); w.onerror = () => no();
      w.onclose = () => { clearTimeout(t); clearInterval(hb); w.up = false; no(); if (!this.bye) setTimeout(() => this.link(url, i).catch(() => { }), 4000); };
      w.onmessage = e => { buf = cat(buf, new Uint8Array(e.data)); for (;;) { let n = 0, m = 1, k = 1, b; do { if (k >= buf.length) return; b = buf[k++]; n += (b & 127) * m; m *= 128; } while (b & 128 && k < 5); if (n > 60000) return w.close(); if (buf.length < k + n) return; const h = buf[0] >> 4, d = buf.slice(k, k + n); buf = buf.slice(k + n);
        if (h === 2) { if (d[1]) return w.close(); w.send(pkt(0x82, [0, 1], mstr(this.base + (this.role === 'h' ? 'h' : this.me)), [0])); hb = setInterval(() => w.readyState === 1 && w.send(new Uint8Array([0xc0, 0])), 25000); } else if (h === 9) { clearTimeout(t); w.up = true; ok(); } else if (h === 3) this.read(d.slice(2 + d[0] * 256 + d[1])); } };
    });
  }
  async read(d) { try { const m = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, this.key, d.slice(12)))); if (this.seen.has(m.id)) return; if (this.seen.size > 500) this.seen.clear(); this.seen.add(m.id); this.on && this.on(m); } catch { } }
  async send(type, dst, sdp) { const iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, enc.encode(JSON.stringify({ id: rid(12), type, src: this.me, sdp })))), p = pkt(0x30, mstr(this.base + dst), iv, d); for (const w of this.ws) if (w && w.up && w.readyState === 1) w.send(p); }
  close() { this.bye = true; for (const w of this.ws) if (w) w.close(); }
}

// ---------- quem está online ----------
// Cada jogo avisa a cada 30 s o apelido e o modo, cifrado com a chave pública do painel. Só quem tem a chave privada (no Mac do João) consegue ler.
const PUB = { kty: 'RSA', e: 'AQAB', alg: 'RSA-OAEP-256', ext: true, n: 'ys9ibwSL5eHKrLJZnRPlqnhSRYegtAu8BjDH3eBbQr4-j9MTiIfVGrTt4Q3UntQjNJA573sOEJorBlHnHkFBoDyLen0B4iv4VWcPSDMGcnXZ9uBEYhfs_4BzxqU0HgXtwLVulwlm8fkLftBcetgryCR1BUxEB-rGCNc7ydEn3AoJp9lRtKiVibxeKCrwmhToE9wdG0Y8Ir-kux-WBhiLpK8JaFoPH-OltI43uGgzLJQH3KDLN_joZdIQJg2I9gwD2qKN0gimZCJCJQhRNI6JsKiDBSs89XyeZm_xfhdYXuHobTwdjLffatQxFsgW6lCpWMa4qLroKO0_NAOMz0mKTQ' }, OA = { name: 'RSA-OAEP', hash: 'SHA-256' }, short = async s => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('grupo' + s))).slice(0, 3), b => b.toString(16).padStart(2, '0')).join('');
export class Presence extends Signal {
  constructor(info) { super('', 'g'); this.info = info; this.n = 0; this.base = 'mpolar2/on1/'; }
  async open() { this.key = await crypto.subtle.importKey('jwk', PUB, OA, false, ['encrypt']); await Promise.any(BROKERS.map((u, i) => this.link(u, i))); let last = '', t = 0; const beat = async () => { const a = this.info(), k = a.slice(0, 4).join(); if (k === last && Date.now() - t < 29000) return; last = k; t = Date.now(); const g = a[2] ? await short(a[2]) : ''; const m = [this.me, ++this.n, a[0], a[1], g, ...a.slice(3)]; this.put(await this.seal(m)); this.end = await this.seal([this.me, ++this.n, a[0], 9, '']); }; beat(); setInterval(() => beat().catch(() => { }), 4000); addEventListener('pagehide', () => this.end && this.put(this.end)); return this; }
  async seal(m) { return pkt(0x30, mstr(this.base + 'h'), new Uint8Array(await crypto.subtle.encrypt(OA, this.key, enc.encode(JSON.stringify(m))))); }
  put(p) { for (const w of this.ws) if (w && w.up && w.readyState === 1) w.send(p); } async read() { }
}
export class Panel extends Signal {
  constructor(jwk, on) { super('', 'h'); this.jwk = jwk; this.cb = on; this.base = 'mpolar2/on1/'; this.last = new Map(); }
  async open() { this.key = await crypto.subtle.importKey('jwk', this.jwk, OA, false, ['decrypt']); await Promise.any(BROKERS.map((u, i) => this.link(u, i))); return this; }
  async read(d) { try { const m = JSON.parse(dec.decode(await crypto.subtle.decrypt(OA, this.key, d))); if (!Array.isArray(m) || typeof m[0] !== 'string' || !(m[1] > (this.last.get(m[0]) || 0))) return; if (this.last.size > 5000) this.last.clear(); this.last.set(m[0], m[1]); this.cb(m); } catch { } }
}
const gathered = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 2000); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
const ticker = (f, ms) => { const u = URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`])), w = new Worker(u); w.onmessage = f; return () => { w.terminate(); URL.revokeObjectURL(u); }; }; // segue rodando com a aba escondida

export class Host extends Solo {
  constructor(name, eq, save, who) { super(name, eq, save, who); this.solo = false; this.s.lobby = true; this.peers = new Map(); this.seq = 1; this.q = []; this.out = []; this.lt = performance.now(); }
  async start(saved) { // o código da loja é sempre o mesmo, a não ser que outra aba já esteja com ele
    const own = await new Promise(r => navigator.locks ? navigator.locks.request('mercearia-sala', { ifAvailable: true }, l => { r(!!l); return l ? new Promise(z => this.free = z) : 0; }).catch(() => r(true)) : r(true)); this.code = own && /^[A-Z]{6}$/.test(saved || '') ? saved : rid(6); this.own = own;
    this.sig = await new Signal(this.code, 'h').open(); this.sig.on = m => this.signal(m).catch(() => { }); this.lt = performance.now(); this.stop = ticker(() => this.tick(), 33); return this;
  }
  async signal(m) {
    if (m.type !== 'OFFER' || typeof m.src !== 'string' || !/^g[A-Z]{10}$/.test(m.src)) return; let p = this.peers.get(m.src); if (p) { if (p.ans) this.sig.send('ANSWER', m.src, p.ans); return; } if (this.peers.size > 8) return;
    const pc = new RTCPeerConnection(ICE); p = { pc, n: 0, win: 0 }; this.peers.set(m.src, p); pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) this.drop(m.src); };
    pc.ondatachannel = e => { const d = p.dc = e.channel; d.onmessage = e => this.msg(p, e.data); d.onclose = () => this.drop(m.src); }; setTimeout(() => { if (!p.id) this.drop(m.src); }, 25000);
    await pc.setRemoteDescription(m.sdp); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc); p.ans = pc.localDescription; this.sig.send('ANSWER', m.src, p.ans);
  }
  msg(p, data) {
    if (typeof data !== 'string' || data.length > 4000) return; const n = Date.now(); if (n - p.win > 1000) { p.win = n; p.n = 0; } if (++p.n > 90) return; let m; try { m = JSON.parse(data); } catch { return; }
    if (!p.id) { if (m.k !== 'join') return; if (Object.keys(this.s.pl).length >= 4) { p.dc.send(JSON.stringify({ k: 'err', m: 'A sala já tem 4 pinguins' })); return; } p.id = 'p' + (++this.seq); this.sim.join(p.id, m.name, cleanEq(m.eq), { u: m.u, own: m.own }); p.dc.send(JSON.stringify({ k: 'hi', id: p.id, s: this.s })); }
    else if (m.k === 'bye') this.drop([...this.peers].find(([, q]) => q === p)?.[0]); else if (m.k === 'a') { try { this.sim.act(p.id, m.a); } catch { } }
  }
  drop(src) { const p = this.peers.get(src); if (!p) return; this.peers.delete(src); if (p.id) this.sim.leave(p.id); try { p.pc.close(); } catch { } }
  tick() { const n = performance.now(), dt = Math.min(1.2, (n - this.lt) / 1000); this.lt = n; this.run(dt); const e = this.sim.ev; if (e.length) { this.q.push(...e); this.out.push(...e); this.sim.ev = []; if (this.q.length > 200) this.q.splice(0, 100); } if ((this.bt = (this.bt || 0) + dt) < .062) return; this.bt = 0; const m = JSON.stringify({ k: 's', s: this.s, ev: this.out }); this.out = []; for (const p of this.peers.values()) if (p.id && p.dc.readyState === 'open' && (p.dc.bufferedAmount < 1e5 || m.length < 200)) p.dc.send(m); }
  poll() { const e = this.q; this.q = []; return e; }
  close() { this.save(); this.stop && this.stop(); this.free && this.free(); for (const p of this.peers.values()) { try { p.dc?.send('{"k":"end"}'); } catch { } setTimeout(() => p.pc.close(), 300); } this.sig && this.sig.close(); }
}
const cleanEq = e => { const o = {}; if (e && typeof e === 'object') for (const k of ['color', 'hat', 'neck', 'face', 'back', 'set']) if (/^[a-z]+\d{0,2}$/.test(e[k])) o[k] = e[k]; return o; };
const safe = t => JSON.parse(t, (k, v) => typeof v === 'string' ? v.replace(/[<>&"'`]/g, '') : v); // o que vem de fora nunca vira HTML
export class Guest {
  constructor() { this.ev = []; this.solo = false; this.host = false; }
  async connect(code, name, eq, who = {}) {
    this.code = code; const sig = this.sig = await new Signal(code, 'g').open(), pc = this.pc = new RTCPeerConnection(ICE), dc = this.dc = pc.createDataChannel('jogo', { ordered: true });
    return new Promise((ok, no) => {
      let up = false, ans = false, rep; const fail = m => { clearTimeout(t); clearInterval(rep); if (up) { if (!this.bye) { this.bye = true; this.onlost && this.onlost(m); } } else { no(Error(m)); this.close(); } }, t = setTimeout(() => fail(ans ? 'Achei a sala, mas uma das redes bloqueou a ligação direta. Tente outra rede.' : 'Sala não encontrada. Confira o código e se o dono está com o jogo aberto.'), 18000);
      sig.on = m => { if (m.type === 'ANSWER' && !ans) { ans = true; clearInterval(rep); pc.setRemoteDescription(m.sdp).catch(() => fail('A resposta da sala veio errada. Tente de novo.')); } };
      pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') fail(up ? 'A conexão com a sala caiu.' : 'Achei a sala, mas uma das redes bloqueou a ligação direta. Tente outra rede.'); }; dc.onopen = () => dc.send(JSON.stringify({ k: 'join', name, eq, ...who })); dc.onclose = () => fail('A conexão com a sala caiu.');
      dc.onmessage = e => { const m = safe(e.data); if (m.k === 'hi') { clearTimeout(t); up = true; this.me = m.id; this.s = m.s; sig.close(); ok(this); } else if (m.k === 's') { this.s = m.s; this.ev.push(...m.ev); } else if (m.k === 'err') fail(m.m); else if (m.k === 'end') fail('O dono da loja encerrou a partida.'); };
      pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => gathered(pc)).then(() => { const f = () => sig.send('OFFER', 'h', pc.localDescription); f(); rep = setInterval(f, 4000); }).catch(() => fail('Este navegador não aceita a conexão direta.'));
    });
  }
  act(a) { if (this.dc.readyState === 'open') this.dc.send(JSON.stringify({ k: 'a', a })); }
  poll() { const e = this.ev; this.ev = []; return e; }
  close() { this.bye = true; try { this.dc.send('{"k":"bye"}'); } catch { } setTimeout(() => this.pc && this.pc.close(), 200); this.sig && this.sig.close(); }
}
