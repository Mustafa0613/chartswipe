// @ts-nocheck
/* Port of design/_logic.js (original TAPE export). */
import { buzzNative } from "../native/haptics";
import { warehouseChart, dayKey, mixSeed } from "../data/session";
import { dailyToPk, fetchTapeDay, fetchTapeNext, markPlayedLocal, playedLocal, playerId, postTapePlayed } from "../data/daily";
import { saveSession, updateNick } from "../native/auth";

const TAPE_WAIT = [
  { k: 'WHY TAPE', l: 'Stock prices used to print on a paper ribbon as they traded. Traders called it the tape. You still read it — without the paper.', by: '' },
  { k: 'WHY TAPE', l: 'Ticker tape was the live feed of the 19th century. TAPE is named for that ribbon, not the adhesive.', by: '' },
  { k: 'THE TICKER', l: '“I never argue with the tape.”', by: 'Jesse Livermore' },
  { k: 'THE TICKER', l: '“Markets are never wrong — opinions often are.”', by: 'Jesse Livermore' },
  { k: 'THE TICKER', l: '“Price is what you pay. Value is what you get.”', by: 'Warren Buffett' },
  { k: 'THE TICKER', l: '“Be fearful when others are greedy, and greedy when others are fearful.”', by: 'Warren Buffett' },
];


export class TapeEngine {
  constructor(props, onChange) {
    this.props = props || {};
    this.onChange = onChange || (() => {});
    this.W = 390; this.H = 844;
    this.L = 6; this.R = 44;
    this.SLOTS = 58; this.PIN = 52;
    this.VIS = 90; this.FUT = 24;
    this.MAXPULL = 235; this.HTH = 66; this.VTH = 86;
    this.START = (this.props && this.props.startingBank) || 10000;
    const cfg = {
      diff: 'Trader', horizon: 3, tf: '1H',
      sectors: ['All sectors'], caps: ['Any'], type: 'Both',
      autoWager: true, autoSize: 0.2, sound: true, haptics: true
    };
    this.applyCfg(cfg);
    this.state = {
      view: 'intro', tab: 'play', phase: 'observe',
      round: 0, bank: this.START, results: [], reveal: 0,
      dx: 0, dy: 0, dragging: false, fly: null,
      direction: null, wager: 0, wagerPct: 0, correct: null, delta: 0,
      busted: false, streakDays: 4, freezes: 1, runStreak: 0, showStats: false,
      cfg: cfg, tLeft: 0, timedOut: false, cardPg: 0, cards: 14,
      handleSet: false, handle: 'KESTREL_88', handleDraft: 'KESTREL_88',
      gcOn: false, gcSheet: false, backedUp: false, saveDeclined: false,
      askIn: 0, delConfirm: false, toast: '', plays: 0, coach: false, tapeLoading: false, tapeReady: false,
      signedIn: false, email: '', displayName: '', authChecked: false, renamingHandle: false, authMode: 'signup', isGuest: false,
      tapeDate: '', lotsTotal: 0, lotsPlayed: 0, lotsLeft: null, bookDone: false, tapeLotId: null
    };
    this.sp = { x: 0, y: 0 }; this.busy = false; this.tapeGen = 0;
    this.guestId = '';
    this.skipLots = new Set();
    this.waitCopy = { k: 'WHY TAPE', l: 'Stock prices used to print on a paper ribbon as they traded. Traders called it the tape.', by: '' };
  }
  componentWillUnmount() { clearTimeout(this.t); clearInterval(this.iv); clearTimeout(this.tt); clearTimeout(this.ct); }
  suggestHandle() {
    const A = ['KESTREL', 'VIPER', 'MARLIN', 'JACKAL', 'OSPREY', 'RONIN', 'LYNX', 'MAGPIE'];
    return A[Math.floor(Math.random() * A.length)] + '_' + String(Math.floor(Math.random() * 90) + 10);
  }
  setState(patch) {
    this.state = Object.assign({}, this.state, patch);
    this.onChange();
  }
  flash(msg) {
    clearTimeout(this.tt);
    this.setState({ toast: msg });
    this.tt = setTimeout(() => this.setState({ toast: '' }), 2400);
  }
  enterSession(rec) {
    this.setState({
      signedIn: true, isGuest: !!rec.isGuest, email: rec.email || '', displayName: rec.name,
      handle: rec.nick, handleDraft: rec.nick, handleSet: true,
      view: 'ready', tab: 'play', authChecked: true, renamingHandle: false
    });
    this.refreshBook();
  }
  async continueGuest() {
    const nick = this.state.handleSet ? this.state.handle : this.suggestHandle();
    const rec = { email: '', name: 'Guest', nick, isGuest: true };
    await saveSession(rec);
    this.enterSession(rec);
  }
  async signOut() {
    await saveSession(null);
    this.setState({ signedIn: false, isGuest: false, email: '', displayName: '', view: 'intro', tab: 'play', renamingHandle: false });
    this.refreshBook();
  }

  /* ---------- configuration ---------- */
  applyCfg(cfg) {
    this.cfgNow = cfg;
    this.FUT = cfg.horizon;
    this.VOLK = { Rookie: 0.8, Trader: 1, Desk: 1.35 }[cfg.diff];
    this.PAYK = { Rookie: 1, Trader: 1.15, Desk: 1.35 }[cfg.diff];
    this.rc = null;
    this.charts = this.buildSession(mixSeed(dayKey(), cfg.diff, cfg.tf, cfg.horizon));
  }
  setCfg(patch) {
    const cfg = Object.assign({}, this.state.cfg, patch);
    this.applyCfg(cfg);
    this.setState({ cfg: cfg, round: 0, results: [], bank: this.START, reveal: 0 });
    this.refreshBook();
  }
  toggleList(key, val, allVal) {
    const cur = this.state.cfg[key]; let arr = cur.slice();
    if (val === allVal) arr = [allVal];
    else {
      arr = arr.filter(x => x !== allVal);
      const i = arr.indexOf(val);
      if (i >= 0) arr.splice(i, 1); else arr.push(val);
      if (!arr.length) arr = [allVal];
    }
    const p = {}; p[key] = arr; this.setCfg(p);
  }
  timerSecs() { return { Rookie: 30, Trader: 20, Desk: 10 }[this.state.cfg.diff]; }
  startClock() {
    clearInterval(this.iv);
    this.setState({ tLeft: this.timerSecs() });
    this.iv = setInterval(() => {
      if (this.state.phase !== 'observe' || this.busy) { clearInterval(this.iv); return; }
      const n = this.state.tLeft - 1;
      if (n <= 0) { clearInterval(this.iv); this.setState({ tLeft: 0 }); this.commit('NoTrade', 0, true); }
      else this.setState({ tLeft: n });
    }, 1000);
  }
  stopClock() { clearInterval(this.iv); }
  buzz(ms) { if (this.state.cfg.haptics) { buzzNative(ms); if (navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } } }
  blip(freq) {
    if (!this.state.cfg.sound) return;
    try {
      this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = this.ac.currentTime, o = this.ac.createOscillator(), g = this.ac.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(this.ac.destination); o.start(t); o.stop(t + 0.22);
    } catch (e) {}
  }

  /* ---------- tape series (stands in for the AlgoBrute datamart feed) ---------- */
  mkRng(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 4294967296; }; }
  emaArr(cl, p) { const k = 2 / (p + 1); let e = cl[0]; const o = []; for (let i = 0; i < cl.length; i++) { e = cl[i] * k + e * (1 - k); o.push(e); } return o; }
  rsiArr(cl, p) {
    const o = new Array(cl.length).fill(50); let g = 0, l = 0;
    for (let i = 1; i <= p; i++) { const d = cl[i] - cl[i - 1]; if (d >= 0) g += d; else l -= d; }
    g /= p; l /= p; o[p] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
    for (let i = p + 1; i < cl.length; i++) {
      const d = cl[i] - cl[i - 1];
      g = (g * (p - 1) + (d > 0 ? d : 0)) / p; l = (l * (p - 1) + (d < 0 ? -d : 0)) / p;
      o[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
    } return o;
  }
  macdArr(cl) {
    const a = this.emaArr(cl, 12), b = this.emaArr(cl, 26);
    const m = cl.map((_, i) => a[i] - b[i]); const s = this.emaArr(m, 9);
    return { hist: m.map((v, i) => v - s[i]), signal: s };
  }
  bollArr(cl) {
    const u = [], lo = [];
    for (let i = 0; i < cl.length; i++) {
      const sl = cl.slice(Math.max(0, i - 19), i + 1);
      const av = sl.reduce((x, y) => x + y, 0) / sl.length;
      const va = sl.reduce((x, y) => x + (y - av) * (y - av), 0) / sl.length;
      const sd = Math.sqrt(va); u.push(av + 2 * sd); lo.push(av - 2 * sd);
    } return { u: u, lo: lo };
  }
  /* every round gets an overlay package + a momentum panel; volume is always on */
  indFor(id) {
    const ov = [{ ema: true, bb: false }, { ema: false, bb: true }, { ema: true, bb: true }][id % 3];
    return { ema: ov.ema, bb: ov.bb, mom: Math.floor(id / 3) % 2 === 0 ? 'rsi' : 'macd' };
  }

  cardNameFor(pk) {
    if (pk.arch === 'Momentum run') return pk.outcome === 'Long' ? 'Bull Flag' : 'Bear Flag';
    if (pk.arch === 'Range squeeze') return 'Coil Break';
    if (pk.arch === 'Shakeout reversal') return pk.outcome === 'Long' ? 'Spring Trap' : 'Bull Trap';
    return pk.outcome === 'Long' ? 'Capitulation Low' : 'Blow-Off Top';
  }
  auditFor(pk, correct) {
    const P = {
      'Momentum run': [1, 1, 1], 'Range squeeze': [0, 0, 1],
      'Shakeout reversal': [0, 1, 1], 'Trend exhaustion': [1, 0, 0]
    }[pk.arch] || [1, 1, 0];
    const momL = pk.ind.mom === 'rsi' ? 'RSI 14' : 'MACD';
    const structL = pk.ind.ema && pk.ind.bb ? 'EMA + BB' : pk.ind.ema ? 'EMA 20/50' : 'BB 20';
    const rows = [
      { l: structL, ok: !!P[0], t: P[0] ? 'Structure held into the cut' : 'Structure was already breaking' },
      { l: momL, ok: !!P[1], t: P[1] ? 'Still expanding at the cut' : 'Faded before price did' },
      { l: 'VOLUME', ok: !!P[2], t: P[2] ? 'Confirmed the move' : 'Dried up — no conviction' }
    ];
    const miss = rows.filter(r => !r.ok), hit = rows.filter(r => r.ok);
    return {
      rows: rows, score: hit.length + '/3',
      tell: miss.length === 0
        ? (correct === true ? 'Every signal lined up. Easy money.'
          : correct === null ? 'Every signal lined up — and you passed.'
            : 'Every signal lined up. You took the other side.')
        : 'The tell was ' + (hit[0] ? hit[0].l : 'the volume') + ' — ' + (miss[0] ? miss[0].l + ' was the decoy.' : 'nothing else agreed.')
    };
  }

  insightFor(trend, outcome, ind) {
    const aligned = (trend === 'up' && outcome === 'Long') || (trend === 'down' && outcome === 'Short');
    const key = trend === 'sideways' ? 'r' : (aligned ? 'a' : 'c');
    const T = {
      rsi: {
        a: 'RSI never lost 50 through the pullback and volume stayed with the trend bars — the dip was a pause, not a top.',
        c: 'RSI printed a lower high while price pushed higher, and volume thinned with it. That divergence was the tell.',
        r: 'RSI oscillated around 50 and volume stayed flat. No momentum edge either way — this is where sitting out pays.'
      },
      macd: {
        a: 'The MACD histogram was still expanding into the cut with volume behind it. Momentum was building, not fading.',
        c: 'MACD bars shrank for six straight prints before the cut while volume dried up — the trend was out of fuel.',
        r: 'MACD hovered on the zero line and volume gave no signal. Flat momentum in a range is close to a coin flip.'
      }
    };
    const pre = ind.ema && ind.bb ? 'Price rode the upper band while the EMAs stayed stacked. '
      : ind.ema ? (aligned ? 'Price held the right side of both EMAs. ' : 'The EMAs were converging into the cut — a flattening trend, not a healthy one. ')
        : 'Bands had squeezed tight, so an expansion was overdue. ';
    return pre + T[ind.mom][key];
  }

  gen(seed, trend, vol0, idx) {
    const vol = vol0 * this.VOLK;
    const rng = this.mkRng(seed), N = this.VIS + this.FUT, cs = [];
    let p = 100 + rng() * 60;
    const bias = trend === 'up' ? 0.055 : trend === 'down' ? -0.055 : 0;
    for (let i = 0; i < N; i++) {
      const mv = (rng() - 0.5 + bias) * vol * p * 0.022;
      const o = p, c = p + mv, rg = Math.abs(mv) * (1 + rng() * 1.4);
      cs.push({
        o: o, c: c, h: Math.max(o, c) + rng() * rg * 0.6, l: Math.min(o, c) - rng() * rg * 0.6,
        v: (0.45 + rng() * 1.6) * 1e6 * (1 + Math.abs(mv) / (p * 0.01) * 0.25)
      });
      p = c;
    }
    const cl = cs.map(k => k.c);
    const anchor = cs[this.VIS - 1].c, ret = ((cs[N - 1].c - anchor) / anchor) * 100;
    const dir = ret >= 0 ? 1 : -1;
    let ri = this.VIS, best = -1e9, flip = -1;
    for (let i = this.VIS; i < N; i++) {
      const d = (cs[i].c - cs[i].o) * dir; if (d > best) { best = d; ri = i; }
      if ((cs[i].c - anchor) * dir < 0) flip = i;
    }
    let reach = ri; const targ = Math.abs(ret) * 0.6;
    for (let i = this.VIS; i < N; i++) {
      if ((cs[i].c - anchor) * dir > 0 && Math.abs(((cs[i].c - anchor) / anchor) * 100) >= targ) { reach = i; break; }
    }
    ri = (flip >= 0 && flip + 1 > reach && flip < N - 1) ? flip + 1 : reach;
    const diff = vol > 1.4 ? 'Deceptive' : vol > 1.1 ? 'Hard' : vol > 0.8 ? 'Medium' : 'Easy';
    const ind = this.indFor(seed);
    const oc = ret >= 0 ? 'Long' : 'Short';
    const lined = (trend === 'up' && oc === 'Long') || (trend === 'down' && oc === 'Short');
    const IDS = [
      ['TAP1', 'Practice tape', 'Industrials', 'Mid cap', 'Equity', 'Simulated'],
      ['TAP2', 'Practice tape', 'Materials', 'Small cap', 'Equity', 'Simulated'],
      ['TAP3', 'Practice tape', 'Technology', 'Sector basket', 'ETF', 'Simulated'],
      ['TAP4', 'Practice tape', 'Consumer', 'Mid cap', 'Equity', 'Simulated'],
      ['TAP5', 'Practice tape', 'Energy', 'Large cap', 'Equity', 'Simulated'],
      ['TAP6', 'Practice tape', 'Transport', 'Small cap', 'Equity', 'Simulated'],
      ['TAP7', 'Practice tape', 'Financials', 'Sector basket', 'ETF', 'Simulated'],
      ['TAP8', 'Practice tape', 'Health', 'Mega cap', 'Equity', 'Simulated'],
      ['TAP9', 'Practice tape', 'Materials', 'Small cap', 'Equity', 'Simulated'],
      ['TAP0', 'Practice tape', 'Technology', 'Large cap', 'Equity', 'Simulated']
    ][(idx || 0) % 10];
    return {
      id: seed, candles: cs, anchor: anchor, ret: ret, outcome: ret >= 0 ? 'Long' : 'Short',
      resolveIdx: ri, resolveMove: ((cs[ri].c - cs[ri].o) / cs[ri].o) * 100,
      ema20: this.emaArr(cl, 20), ema50: this.emaArr(cl, 50), rsi: this.rsiArr(cl, 14),
      macd: this.macdArr(cl), boll: this.bollArr(cl),
      difficulty: diff, payout: Math.round({ Easy: 1.5, Medium: 1.8, Hard: 2.2, Deceptive: 2.5 }[diff] * this.PAYK * 100) / 100,
      crowd: Math.round(30 + rng() * 42), ind: ind, insight: this.insightFor(trend, oc, ind),
      ticker: IDS[0], name: IDS[1], sector: IDS[2], cap: IDS[3], type: IDS[4], period: IDS[5],
      tf: this.cfgNow.tf + ' bars',
      live: false,
      arch: trend === 'sideways' ? 'Range squeeze' : lined ? 'Momentum run'
        : (diff === 'Deceptive' || diff === 'Hard') ? 'Shakeout reversal' : 'Trend exhaustion'
    };
  }
  buildSession(seed) {
    const base = seed || 1;
    const trends = ['up', 'down', 'sideways'];
    return Array.from({ length: 10 }, (_, i) => {
      const s = (base + i * 7919) >>> 0;
      const r = this.mkRng(s);
      const trend = trends[Math.floor(r() * 3)];
      const vol = 0.6 + r() * 1.1;
      return this.gen(s, trend, vol, i);
    });
  }
  playerKey() {
    return playerId(this.state.email || '', !!this.state.isGuest, this.guestId || '');
  }
  skipFor(date) {
    const p = (date || '') + ':';
    return Array.from(this.skipLots).filter((x) => x.startsWith(p)).map((x) => x.slice(p.length));
  }
  async refreshBook() {
    try {
      const probe = await fetchTapeDay(this.playerKey(), []);
      const date = probe.date || '';
      const skip = Array.from(new Set([...(date ? await playedLocal(date) : []), ...this.skipFor(date)]));
      const day = date ? await fetchTapeDay(this.playerKey(), skip) : probe;
      const ready = day.ok && day.reason === 'ready' && day.lotsTotal > 0;
      this.setState({
        tapeDate: day.date || '',
        lotsTotal: day.lotsTotal || 0,
        lotsPlayed: day.lotsPlayed || 0,
        lotsLeft: ready ? day.lotsLeft : null,
        bookDone: ready && day.lotsLeft <= 0
      });
    } catch {
      this.setState({ lotsLeft: null, bookDone: false });
    }
  }
  async markLotPlayed() {
    const date = this.state.tapeDate;
    const lotId = this.state.tapeLotId;
    if (!date || !lotId) return;
    this.skipLots.add(date + ':' + lotId);
    try {
      await markPlayedLocal(date, lotId);
      await postTapePlayed(this.playerKey(), lotId);
    } catch {}
    this.refreshBook();
  }
  async loadTape() {
    const gen = ++this.tapeGen;
    const seed = mixSeed(dayKey(), this.cfgNow.tf, this.cfgNow.horizon, this.state.plays, Date.now());
    this.waitCopy = TAPE_WAIT[Math.floor(Math.random() * TAPE_WAIT.length)];
    this.setState({ tapeLoading: true, tapeReady: false, tapeLotId: null });
    const fallback = this.buildSession(seed);
    this.charts = fallback;
    const skip = Array.from(new Set([...(this.state.tapeDate ? await playedLocal(this.state.tapeDate) : []), ...this.skipFor(this.state.tapeDate)]));
    try {
      const next = await fetchTapeNext(this.playerKey(), skip);
      if (gen !== this.tapeGen) return;
      if (next.reason === 'done') {
        this.setState({ view: 'ready', tapeLoading: false, tapeReady: false, bookDone: true, lotsLeft: 0 });
        this.flash("Today's book is done");
        return;
      }
      if (next.ok && next.charts && next.charts.length >= 10 && next.lot) {
        const lotId = next.lot.id;
        this.charts = next.charts.slice(0, 10).map((c) => dailyToPk(c, this, lotId));
        const vis = next.charts[0].vis || 90;
        const fut = next.charts[0].horizon || this.cfgNow.horizon;
        this.VIS = vis;
        this.FUT = fut;
        this.setState({
          tapeLoading: false, tapeReady: true, tapeLotId: lotId,
          tapeDate: next.date || this.state.tapeDate, bookDone: false
        });
        return;
      }
    } catch {}
    if (this.state.bookDone) {
      this.setState({ tapeLoading: false, tapeReady: false });
      return;
    }
    this.VIS = 90;
    this.FUT = this.cfgNow.horizon;
    try {
      const live = await warehouseChart(this.cfgNow, this.VIS, this.FUT, this, seed);
      if (gen !== this.tapeGen) return;
      this.charts = fallback.map((fb, i) => live[i] || fb);
      const n = live.filter(Boolean).length;
      this.setState({ tapeLoading: false, tapeReady: n > 0, tapeLotId: null });
      if (n < 10) this.flash(n ? ('Loaded ' + n + '/10 live tapes') : 'Live tape failed — using backup');
    } catch (e) {
      if (gen !== this.tapeGen) return;
      this.charts = fallback;
      this.setState({ tapeLoading: false, tapeReady: false, tapeLotId: null });
      this.flash('Live tape failed — using backup');
    }
  }

  /* ---------- ladder ---------- */
  range(round) { const lo = 0.05 + round * 0.022; return { lo: lo, hi: Math.min(0.6, lo + 0.25) }; }
  pctFor(dist, th, round) {
    const r = this.range(round);
    const t = Math.min(1, Math.max(0, (dist - th) / (this.MAXPULL - th)));
    return r.lo + t * (r.hi - r.lo);
  }
  fmt(n) { return Math.round(n).toLocaleString(); }
  money(n) { return '$' + Math.round(n).toLocaleString(); }
  signed(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString(); }

  /* ---------- flow ---------- */
  commit(dir, pct, timedOut) {
    if (this.busy) return;
    this.busy = true; this.stopClock();
    if (!timedOut) { this.buzz(16); this.blip(dir === 'Long' ? 620 : dir === 'Short' ? 380 : 480); }
    const wager = dir === 'NoTrade' ? 0 : Math.max(1, Math.round(this.state.bank * pct));
    this.setState({ direction: dir, wager: wager, wagerPct: pct, dragging: false, fly: dir, timedOut: !!timedOut });
    clearTimeout(this.t);
    this.t = setTimeout(() => { this.setState({ phase: 'reveal', reveal: 0, dx: 0, dy: 0, fly: null }); this.tick(); }, 340);
  }
  revMs() {
    const base = { 1: 760, 3: 380, 5: 250 }[this.FUT] || 380;
    return Math.round(base * ((this.props.revealMs || 62) / 62));
  }
  tick() {
    clearTimeout(this.t);
    const ms = this.revMs();
    this.t = setTimeout(() => {
      const n = this.state.reveal + 1;
      if (n >= this.FUT) { this.setState({ reveal: this.FUT }); this.t = setTimeout(() => this.settle(), 520); }
      else { this.setState({ reveal: n }); this.tick(); }
    }, ms);
  }
  settle() {
    const s = this.state, pk = this.charts[s.round];
    let delta = 0, correct = null;
    if (s.direction !== 'NoTrade') {
      correct = s.direction === pk.outcome;
      delta = correct ? Math.round(s.wager * (pk.payout - 1)) : -s.wager;
    }
    const bank = s.bank + delta;
    this.busy = false;
    this.buzz(correct === true ? [14, 50, 22] : correct === false ? 34 : 10);
    this.blip(correct === true ? 780 : correct === false ? 260 : 460);
    this.setState({
      phase: 'result', correct: correct, delta: delta, bank: bank,
      runStreak: correct === true ? s.runStreak + 1 : correct === false ? 0 : s.runStreak,
      busted: bank < this.START * 0.1,
      cardPg: 0, cards: s.cards + (correct === true ? 1 : 0),
      results: s.results.concat([{
        n: s.round + 1, dir: s.direction, outcome: pk.outcome, correct: correct,
        wager: s.wager, pct: s.wagerPct, delta: delta, bank: bank, diff: pk.difficulty
      }])
    });
  }
  next() {
    const s = this.state;
    if (s.busted || s.round + 1 >= 10) { this.stopClock(); this.setState({ view: 'recap', askIn: s.askIn - 1 }); this.markLotPlayed(); return; }
    this.setState({ round: s.round + 1, phase: 'observe', reveal: 0, direction: null, wager: 0, wagerPct: 0, correct: null, delta: 0, dx: 0, dy: 0, fly: null, timedOut: false, cardPg: 0 });
    this.startClock();
  }
  reset(view) {
    clearTimeout(this.t); this.stopClock(); this.busy = false; this.rc = null;
    this.setState({
      view: view, phase: 'observe', round: 0, bank: this.START, results: [], reveal: 0,
      dx: 0, dy: 0, dragging: false, fly: null, direction: null, wager: 0, wagerPct: 0,
      correct: null, delta: 0, busted: false, runStreak: 0, timedOut: false, cardPg: 0
    });
    if (view === 'run') {
      if (this.state.bookDone) {
        this.setState({ view: 'ready' });
        this.flash("Today's book is done");
        return;
      }
      const plays = this.state.plays + 1;
      const coach = plays === 1;
      this.setState({ plays: plays, coach: coach });
      clearTimeout(this.ct);
      this.loadTape().then(() => {
        if (this.state.view !== 'run') return;
        if (this.state.coach) {
          this.setState({ tLeft: this.timerSecs() });
          this.ct = setTimeout(() => this.endCoach(), 9400);
          return;
        }
        this.startClock();
      });
      return;
    }
  }
  endCoach() {
    clearTimeout(this.ct);
    if (!this.state.coach) return;
    this.setState({ coach: false });
    this.startClock();
  }

  /* ---------- geometry: full-screen tape ---------- */
  bands() {
    return this.state.phase === 'result'
      ? { p0: 145, p1: 352, v0: 372, v1: 398, m0: 420, m1: 456 }
      : { p0: 200, p1: 522, v0: 538, v1: 592, m0: 606, m1: 664 };
  }
  futW() { return { 1: 58, 3: 112, 5: 152 }[this.FUT] || 112; }
  geo() {
    const s = this.state, pk = this.charts[s.round], B = this.bands();
    const CUT = 316, FUTW = this.futW();
    const gap = (CUT - this.L) / (this.PIN + 1);
    const fGap = FUTW / this.FUT;
    const bw = Math.max(3.4, gap * 0.62), bwF = Math.max(6, Math.min(34, fGap * 0.6));
    const base = this.VIS - 1 - this.PIN;
    const X = i => i < this.VIS ? this.L + (i - base) * gap + gap / 2 : CUT + (i - this.VIS) * fGap + fGap / 2;
    const BW = i => i < this.VIS ? bw : bwF;
    const ws = Math.max(0, base + Math.round((s.reveal * fGap) / gap)), lastIdx = this.VIS - 1 + s.reveal;
    let mn = Infinity, mx = -Infinity, vmax = 0;
    for (let i = ws; i <= lastIdx; i++) {
      const c = pk.candles[i]; if (!c) continue;
      if (c.h > mx) mx = c.h; if (c.l < mn) mn = c.l;
      if (c.v > vmax) vmax = c.v;
      if (pk.ind.ema) { mx = Math.max(mx, pk.ema20[i], pk.ema50[i]); mn = Math.min(mn, pk.ema20[i], pk.ema50[i]); }
      if (pk.ind.bb) { mx = Math.max(mx, pk.boll.u[i]); mn = Math.min(mn, pk.boll.lo[i]); }
    }
    const pd = (mx - mn) * 0.1; mn -= pd; mx += pd;
    /* scale expands only — bars leaving the window never rescale the tape */
    if (!this.rc || this.rc.round !== s.round) this.rc = { round: s.round, mn: mn, mx: mx };
    else { mn = Math.min(mn, this.rc.mn); mx = Math.max(mx, this.rc.mx); this.rc.mn = mn; this.rc.mx = mx; }
    const Y = v => B.p0 + ((mx - v) / (mx - mn)) * (B.p1 - B.p0);
    const VY = v => B.v1 - (v / (vmax || 1)) * (B.v1 - B.v0);
    return { pk: pk, B: B, gap: gap, fGap: fGap, CUT: CUT, FUTW: FUTW, bw: bw, bwF: bwF, BW: BW, X: X, Y: Y, VY: VY, ws: ws, lastIdx: lastIdx, mn: mn, mx: mx, right: this.W - this.R };
  }
  path(vals, X, Y, from, to) {
    let d = '';
    for (let i = from; i <= to; i++) { if (vals[i] == null) continue; d += (d ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(vals[i]).toFixed(1); }
    return d;
  }

  renderVals() {
    const s = this.state, C = {
      bull: '#35E39B', bear: '#FF5C7A', amber: '#FDBA4D', brand: '#8A9CFF',
      violet: '#B6A2FF', dim: '#9AA6BD', faint: '#66728A', text: '#F0F4FF'
    };
    const g = this.geo(), pk = g.pk, B = g.B;
    const isRun = s.tab === 'play' && s.view === 'run';

    /* drag → lean + wager (the tape itself never moves) */
    const ax = Math.abs(s.dx), ay = Math.abs(s.dy);
    let lean = null, dist = 0;
    if (ay >= ax) { if (s.dy < -6) { lean = 'Long'; dist = ay; } else if (s.dy > 6) { lean = 'Short'; dist = ay; } }
    else if (ax > 6) { lean = 'NoTrade'; dist = ax; }
    const th = lean === 'NoTrade' ? this.VTH : this.HTH;
    const armed = lean != null && dist >= th;
    const rng = this.range(s.round);
    const livePct = lean && lean !== 'NoTrade' ? this.pctFor(dist, th, s.round) : rng.lo;
    const prog = lean ? Math.min(1, dist / th) : 0;
    const leanColor = lean === 'Long' ? C.bull : lean === 'Short' ? C.bear : lean === 'NoTrade' ? C.amber : C.faint;
    const leanRGB = lean === 'Long' ? '53,227,155' : lean === 'Short' ? '255,92,122' : '253,186,77';
    const leanGlow = 'rgba(' + leanRGB + ',.55)';
    const edgePos = lean === 'Long' ? '50% 0%' : lean === 'Short' ? '50% 100%' : (s.dx >= 0 ? '100% 50%' : '0% 50%');

    /* candles + volume in one pass */
    const candles = [];
    for (let i = g.ws; i <= g.lastIdx; i++) {
      const c = pk.candles[i]; if (!c) continue;
      const up = c.c >= c.o, top = g.Y(Math.max(c.o, c.c)), vy = g.VY(c.v), cbw = g.BW(i);
      candles.push({
        x: +g.X(i).toFixed(1), bx: +(g.X(i) - cbw / 2).toFixed(1), w: +cbw.toFixed(1),
        wy1: +g.Y(c.h).toFixed(1), wy2: +g.Y(c.l).toFixed(1),
        by: +top.toFixed(1), bh: +Math.max(1.6, g.Y(Math.min(c.o, c.c)) - top).toFixed(1),
        vy: +vy.toFixed(1), vh: +Math.max(1, B.v1 - vy).toFixed(1),
        fill: up ? C.bull : C.bear, op: i >= this.VIS ? 1 : 0.92,
        cls: i === g.lastIdx && s.reveal > 0 ? 'cin' : ''
      });
    }

    /* price grid + axis */
    const grid = [], axis = [];
    for (let i = 0; i < 5; i++) {
      const v = g.mn + ((g.mx - g.mn) / 4) * i, y = +g.Y(v).toFixed(1);
      const p = ((v - pk.anchor) / pk.anchor) * 100;
      grid.push({ y: y });
      /* edge ticks get no label — they collide with the HUD legend row and the band labels */
      if (i > 0 && i < 4) axis.push({ y: +(y + 3).toFixed(1), top: (y / 844 * 100).toFixed(2) + '%', label: (p >= 0 ? '+' : '') + p.toFixed(1) + '%' });
    }

    /* momentum panel */
    const mom = pk.ind.mom, momBars = [], momRefs = [];
    let momPath = '', momSignal = '', momReadout = '', momColor = C.dim, momLabel = '';
    if (mom === 'rsi') {
      const MY = v => B.m0 + ((78 - Math.max(22, Math.min(78, v))) / 56) * (B.m1 - B.m0);
      momPath = this.path(pk.rsi, g.X, MY, g.ws, g.lastIdx);
      [30, 70].forEach(l => momRefs.push({ y: +MY(l).toFixed(1), ty: +(MY(l) + 3).toFixed(1), top: (MY(l) / 844 * 100).toFixed(2) + '%', label: String(l) }));
      const last = pk.rsi[g.lastIdx];
      momColor = last >= 70 ? C.bear : last <= 30 ? C.bull : C.dim;
      momReadout = last.toFixed(1) + ' · ' + (last >= 70 ? 'Overbought' : last <= 30 ? 'Oversold' : 'Neutral');
      momLabel = 'RSI 14';
    } else {
      let m = 0;
      for (let i = g.ws; i <= g.lastIdx; i++) m = Math.max(m, Math.abs(pk.macd.hist[i]), Math.abs(pk.macd.signal[i]));
      m = m || 1;
      const MY = v => B.m0 + ((m - v) / (2 * m)) * (B.m1 - B.m0);
      momRefs.push({ y: +MY(0).toFixed(1), ty: +(MY(0) + 3).toFixed(1), top: (MY(0) / 844 * 100).toFixed(2) + '%', label: '0' });
      for (let i = g.ws; i <= g.lastIdx; i++) {
        const v = pk.macd.hist[i], y0 = MY(0), y1 = MY(v);
        momBars.push({ x: +(g.X(i) - g.BW(i) / 2).toFixed(1), y: +Math.min(y0, y1).toFixed(1), w: +g.BW(i).toFixed(1), h: +Math.max(1, Math.abs(y1 - y0)).toFixed(1), fill: v >= 0 ? C.bull : C.bear });
      }
      momSignal = this.path(pk.macd.signal, g.X, MY, g.ws, g.lastIdx);
      const last = pk.macd.hist[g.lastIdx];
      momColor = last >= 0 ? C.bull : C.bear;
      momReadout = (last >= 0 ? '+' : '') + last.toFixed(2) + ' hist';
      momLabel = 'MACD 12·26·9';
    }

    /* volume readout */
    let vsum = 0, vn = 0;
    for (let i = g.ws; i <= g.lastIdx; i++) { vsum += pk.candles[i].v; vn++; }
    const vr = vsum ? pk.candles[g.lastIdx].v / (vsum / vn) : 1;
    const volColor = vr >= 1.2 ? C.bull : vr <= 0.8 ? C.faint : C.dim;

    /* veil pinned to the right, tape scrolls under it */
    const gapW = g.fGap;
    const pinX = g.CUT;
    const scrollX = s.phase === 'result' ? 22 - g.FUTW : -(s.reveal * g.fGap);
    const showVeil = s.phase !== 'result';
    const cutX = g.CUT;

    /* resolution bar */
    const rc = pk.candles[pk.resolveIdx];
    const resTop = g.Y(rc.h) - 5, resBot = g.Y(rc.l) + 5;
    const resX = g.X(pk.resolveIdx), resBW = g.BW(pk.resolveIdx);
    const chipAbove = resTop - 26, chipBelow = resBot + 12;
    const chipY = chipAbove >= B.p0 + 44 ? chipAbove : Math.min(chipBelow, B.p1 - 16);
    const chipX = Math.min(Math.max(resX - 38, 8 - scrollX), g.right - 76 - scrollX);
    const showRes = s.phase === 'result' && (this.props.showAnnotation !== false);

    /* legend */
    const legend = [];
    if (pk.ind.ema) { legend.push({ label: 'EMA 20', color: C.amber, dash: 'solid' }); legend.push({ label: 'EMA 50', color: C.brand, dash: 'solid' }); }
    if (pk.ind.bb) legend.push({ label: 'BB 20·2σ', color: C.brand, dash: 'dashed' });

    /* reveal running */
    const cur = s.reveal > 0 ? pk.candles[this.VIS + s.reveal - 1].c : pk.anchor;
    const runPct = ((cur - pk.anchor) / pk.anchor) * 100;
    const runGain = runPct >= 0;
    const projRight = s.direction === 'Long' ? runGain : s.direction === 'Short' ? !runGain : null;
    const projBank = s.direction === 'NoTrade' ? s.bank : s.bank + (projRight ? Math.round(s.wager * (pk.payout - 1)) : -s.wager);
    const tapeCells = [];
    for (let i = 0; i < this.FUT; i++) tapeCells.push({ bg: i < s.reveal ? (runGain ? C.bull : C.bear) : 'rgba(26,33,48,.9)' });

    const earnedCard = s.correct === true;
    const RAR = { Easy: ['COMMON', 2], Medium: ['UNCOMMON', 3], Hard: ['RARE', 4], Deceptive: ['ELITE', 5] }[pk.difficulty] || ['COMMON', 2];
    const rarityLabel = RAR[0], rarityN = RAR[1];
    const cardRgb = earnedCard ? '253,186,77' : s.correct === null ? '154,166,189' : '255,92,122';
    const cardAccent = earnedCard ? C.amber : s.correct === null ? '#9AA6BD' : C.bear;
    const audit = this.auditFor(pk, s.correct);
    const TIERS = [
      ['Signal Master', '2400+'], ['Pattern Hunter', '1900+'],
      ['Tape Reader', '1400+'], ['Tape Watcher', '900+'], ['Chart Novice', '0+']
    ];
    const myT = 'Tape Reader';
    const tiers = TIERS.map((t, i) => {
      const on = t[0] === myT;
      return {
        l: t[0], r: t[1], i: (5 - i) + '',
        bg: on ? 'rgba(182,162,255,.12)' : 'transparent',
        bd: on ? 'rgba(182,162,255,.4)' : 'rgba(221,231,255,.07)',
        fg: on ? '#C9BCFF' : '#8892A6', sub: on ? '#B6A2FF' : '#4E586D'
      };
    });
    const verdict = s.timedOut ? { l: 'CLOCK RAN OUT', c: C.amber, soft: 'rgba(253,186,77,.09)' }
      : s.correct === null ? { l: 'STEPPED ASIDE', c: C.amber, soft: 'rgba(253,186,77,.09)' }
      : s.correct ? { l: 'NAILED IT', c: C.bull, soft: 'rgba(53,227,155,.09)' }
        : { l: 'MISREAD', c: C.bear, soft: 'rgba(255,92,122,.09)' };

    const rungs = [];
    for (let i = 0; i < 10; i++) {
      const r = s.results[i];
      rungs.push({
        bg: r ? (r.correct === null ? C.amber : r.correct ? C.bull : C.bear) : i === s.round ? C.brand : 'rgba(26,33,48,.95)',
        shadow: i === s.round && !r ? '0 0 8px ' + C.brand : 'none'
      });
    }
    const rungPreview = [];
    for (let i = 0; i < 10; i++) {
      const pct = this.range(i).lo;
      rungPreview.push({
        h: Math.round(14 + pct * 130) + 'px', n: i + 1, delay: (i * 40) + 'ms',
        bg: i < 4 ? 'rgba(138,156,255,.35)' : i < 7 ? 'rgba(182,162,255,.5)' : 'rgba(253,186,77,.6)'
      });
    }

    /* recap */
    const rs = s.results, attempted = rs.filter(r => r.dir !== 'NoTrade');
    const won = attempted.filter(r => r.correct).length;
    const acc = attempted.length ? Math.round((won / attempted.length) * 100) : 0;
    const peak = rs.reduce((m, r) => Math.max(m, r.bank), this.START);
    const cW = 320, cH = 84;
    const banks = [this.START].concat(rs.map(r => r.bank));
    const bmax = Math.max.apply(null, banks) * 1.06, bmin = Math.min.apply(null, banks) * 0.94;
    const cx = i => (banks.length > 1 ? (i / (banks.length - 1)) * (cW - 8) + 4 : 4);
    const cy = v => 8 + ((bmax - v) / (bmax - bmin || 1)) * (cH - 20);
    let curvePath = ''; const curveDots = [];
    banks.forEach((v, i) => { curvePath += (i ? 'L' : 'M') + cx(i).toFixed(1) + ',' + cy(v).toFixed(1); });
    banks.forEach((v, i) => {
      const r = rs[i - 1];
      curveDots.push({ x: +cx(i).toFixed(1), y: +cy(v).toFixed(1), r: i === banks.length - 1 ? 4 : 2.6, fill: !r ? C.faint : r.correct === null ? C.amber : r.correct ? C.bull : C.bear });
    });
    const up = s.bank >= this.START;
    const curveArea = banks.length > 1 ? curvePath + 'L' + cx(banks.length - 1).toFixed(1) + ',' + cH + 'L4,' + cH + 'Z' : '';
    const rightW = attempted.filter(r => r.correct), wrongW = attempted.filter(r => !r.correct);
    const avg = a => a.length ? Math.round((a.reduce((x, r) => x + r.pct, 0) / a.length) * 100) + '%' : '—';
    const ar = rightW.length ? rightW.reduce((x, r) => x + r.pct, 0) / rightW.length : 0;
    const aw = wrongW.length ? wrongW.reduce((x, r) => x + r.pct, 0) / wrongW.length : 0;
    const calibVerdict = !attempted.length ? 'No calls placed — every round skipped.' : ar > aw * 1.15 ? 'Well calibrated — you sized up on your best reads.' : aw > ar * 1.15 ? 'Overconfident — your biggest wagers were your worst reads.' : 'Flat sizing — conviction did not move with the read.';
    let grossWin = 0, grossLoss = 0, peakRun = this.START, maxDD = 0;
    rs.forEach(r => {
      if (r.delta > 0) grossWin += r.delta; else if (r.delta < 0) grossLoss += -r.delta;
      peakRun = Math.max(peakRun, r.bank);
      maxDD = Math.max(maxDD, (peakRun - r.bank) / peakRun);
    });
    const pf = grossLoss ? grossWin / grossLoss : (grossWin ? 99 : 0);
    const avgWin = rightW.length ? grossWin / rightW.length : 0;
    const avgLoss = wrongW.length ? grossLoss / wrongW.length : 0;
    const expect = attempted.length ? (s.bank - this.START) / attempted.length : 0;
    const buckets = [
      { l: 'LIGHT', r: 'under 15%', lo: 0, hi: 0.15 },
      { l: 'MID', r: '15–30%', lo: 0.15, hi: 0.30 },
      { l: 'HEAVY', r: 'over 30%', lo: 0.30, hi: 9 }
    ].map(b => {
      const set = attempted.filter(r => r.pct >= b.lo && r.pct < b.hi);
      const w = set.filter(r => r.correct).length;
      const net = set.reduce((x, r) => x + r.delta, 0);
      const wr = set.length ? Math.round((w / set.length) * 100) : 0;
      return {
        l: b.l, r: b.r, n: set.length ? w + ' / ' + set.length : 'none',
        wr: set.length ? wr + '%' : '—', barW: (set.length ? Math.max(3, wr) : 0) + '%',
        barBg: wr >= 60 ? C.bull : wr >= 40 ? C.amber : C.bear,
        net: set.length ? this.signed(net) : '—',
        netColor: net > 0 ? C.bull : net < 0 ? C.bear : C.faint,
        op: set.length ? 1 : 0.45
      };
    });
    const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
    const edge = attempted.length ? clamp(((won / attempted.length) - 0.35) / 0.35 * 100) : 0;
    const sizing = attempted.length ? clamp(50 + ((ar - aw) / 0.15) * 50) : 50;
    let disc = 50;
    rs.filter(r => r.dir === 'NoTrade').forEach(r => { disc += (r.diff === 'Hard' || r.diff === 'Deceptive') ? 11 : -13; });
    if (rs.length - attempted.length > 5) disc -= 15;
    disc = clamp(disc);
    const risk = s.busted ? 0 : clamp(100 - maxDD * 260);
    const tss = Math.round(0.35 * edge + 0.25 * sizing + 0.2 * disc + 0.2 * risk);
    const tier = tss >= 85 ? 'Signal Master' : tss >= 70 ? 'Pattern Hunter' : tss >= 55 ? 'Tape Reader' : tss >= 40 ? 'Tape Watcher' : 'Chart Novice';
    const meters = [
      { l: 'EDGE', s: 'win rate above a coin flip', v: edge },
      { l: 'SIZING', s: 'conviction tracked the read', v: sizing },
      { l: 'DISCIPLINE', s: 'sat out the unreadable ones', v: disc },
      { l: 'RISK', s: 'drawdown control', v: risk }
    ].map(m => ({ l: m.l, s: m.s, w: m.v + '%', v: String(m.v), c: m.v >= 70 ? C.bull : m.v >= 45 ? C.brand : m.v >= 25 ? C.amber : C.bear }));
    const ratingDelta = Math.max(-90, Math.min(140, Math.round((tss - 50) * 1.6)));
    let best = null, run = 0, maxRun = 0;
    rs.forEach(r => {
      if (r.delta > 0 && (!best || r.delta > best.delta)) best = r;
      if (r.correct === true) { run++; maxRun = Math.max(maxRun, run); } else if (r.correct === false) run = 0;
    });
    const pctile = Math.max(4, Math.min(96, 28 + Math.round(tss * 0.62)));
    const chips = rs.map(r => ({
      n: r.n, sym: r.correct === null ? '–' : r.correct ? '✓' : '✕',
      bg: r.correct === null ? 'rgba(253,186,77,.13)' : r.correct ? 'rgba(53,227,155,.13)' : 'rgba(255,92,122,.13)',
      bd: r.correct === null ? 'rgba(253,186,77,.4)' : r.correct ? 'rgba(53,227,155,.4)' : 'rgba(255,92,122,.4)',
      fg: r.correct === null ? C.amber : r.correct ? C.bull : C.bear
    }));

    const streakCells = [];
    for (let i = 0; i < 14; i++) {
      const done = i >= 14 - 1 - s.streakDays && i < 13, today = i === 13;
      streakCells.push({
        label: today ? '·' : done ? '✓' : '',
        bg: today ? 'rgba(138,156,255,.2)' : done ? 'rgba(253,186,77,.16)' : '#141A26',
        bd: today ? 'rgba(138,156,255,.55)' : done ? 'rgba(253,186,77,.34)' : 'rgba(221,231,255,.06)',
        fg: today ? C.brand : done ? C.amber : C.faint
      });
    }

    const players = [
      { rank: 1, name: 'QuantEdge', rating: '2,341', sub: '74% accuracy · 9 day streak', delta: '+42', me: false },
      { rank: 2, name: 'TrendRider', rating: '2,187', sub: '68% accuracy · 4 day streak', delta: '+18', me: false },
      { rank: 3, name: s.gcOn ? 'tapehand_7' : (s.handle || 'you'), rating: this.fmt(1680 + (s.view === 'recap' ? ratingDelta : 0)), sub: acc ? acc + '% today · ' + this.money(s.bank) + ' banked' : '61% accuracy · 3 day streak', delta: (ratingDelta >= 0 ? '+' : '') + (s.view === 'recap' ? ratingDelta : 0), me: true },
      { rank: 4, name: 'AlphaSector', rating: '1,623', sub: '59% accuracy · 2 day streak', delta: '−7', me: false },
      { rank: 5, name: 'MomoTrader', rating: '1,589', sub: '57% accuracy · 6 day streak', delta: '+11', me: false },
      { rank: 6, name: 'RSIHunter', rating: '1,542', sub: '55% accuracy · 1 day streak', delta: '−22', me: false },
      { rank: 7, name: 'BandWalker', rating: '1,498', sub: '54% accuracy · 3 day streak', delta: '+4', me: false },
      { rank: 8, name: 'VeilBreaker', rating: '1,445', sub: '52% accuracy · 12 day streak', delta: '+29', me: false }
    ].map(p => ({
      rank: p.rank, name: p.name, sub: p.sub, rating: p.rating, delta: p.delta, initial: p.name[0].toUpperCase(),
      bg: p.me ? 'rgba(138,156,255,.12)' : '#0D1119', bd: p.me ? 'rgba(138,156,255,.42)' : 'rgba(221,231,255,.07)',
      nameColor: p.me ? '#A9B6FF' : C.text, rankColor: p.rank <= 3 ? ['#FDBA4D', '#C7CCD6', '#D89B6A'][p.rank - 1] : C.faint,
      avBg: p.me ? 'linear-gradient(140deg,#A9B6FF,#B6A2FF)' : '#1A2130', avFg: p.me ? '#080A0F' : '#8892A6',
      deltaColor: p.delta.indexOf('−') === 0 ? C.bear : C.bull
    }));

    /* ---------- setup / config ---------- */
    const cfg = s.cfg;
    const TFM = { '5m': 5, '1H': 60, '4H': 240, '1D': 1440 };
    const winLabel = (h, tf) => {
      const m = TFM[tf] * h;
      if (m < 60) return m + ' min';
      if (m < 1440) return (m / 60) + ' hr';
      return (m / 1440) + (m / 1440 === 1 ? ' day' : ' days');
    };
    const pill = (on) => ({
      bg: on ? 'rgba(138,156,255,.16)' : '#0D1119',
      bd: on ? 'rgba(138,156,255,.55)' : 'rgba(221,231,255,.08)',
      fg: on ? '#A9B6FF' : '#9AA6BD',
      sub: on ? '#8A9CFF' : '#4E586D'
    });
    const diffOpts = [
      { k: 'Rookie', s: '30s · liquid' }, { k: 'Trader', s: '20s · mixed' }, { k: 'Desk', s: '10s · thin' }
    ].map(d => Object.assign({ l: d.k.toUpperCase(), s: d.s, on: () => this.setCfg({ diff: d.k }) }, pill(cfg.diff === d.k)));
    const DR = {
      Rookie: { t: '30s', u: 'Mega and large caps only', p: '1.00×' },
      Trader: { t: '20s', u: 'Mixed liquidity, all buckets', p: '1.15×' },
      Desk: { t: '10s', u: 'Thin, low-float, choppy names', p: '1.35×' }
    }[cfg.diff];
    const diffRows = [
      { l: 'CLOCK', s: 'Seconds to make the call', v: DR.t, c: C.amber },
      { l: 'TAPE', s: DR.u, v: '', c: C.dim },
      { l: 'PAYOUT', s: 'Multiplier on every win', v: DR.p, c: C.bull }
    ];
    const horizonOpts = [1, 3, 5].map(h => Object.assign(
      { l: h + (h === 1 ? ' bar' : ' bars'), s: winLabel(h, cfg.tf), on: () => this.setCfg({ horizon: h }) }, pill(cfg.horizon === h)));
    const tfOpts = [['5m', 'intraday'], ['1H', 'session'], ['4H', 'swing'], ['1D', 'daily']].map(t => Object.assign(
      { l: t[0], s: t[1], on: () => this.setCfg({ tf: t[0] }) }, pill(cfg.tf === t[0])));
    const SECT = ['All sectors', 'Technology', 'Health', 'Energy', 'Financials', 'Industrials', 'Consumer', 'Materials'];
    const sectorOpts = SECT.map(x => Object.assign({ l: x, on: () => this.toggleList('sectors', x, 'All sectors') }, pill(cfg.sectors.indexOf(x) >= 0)));
    const CAPS = ['Any', 'Small', 'Mid', 'Large', 'Mega'];
    const capOpts = CAPS.map(x => Object.assign({ l: x, on: () => this.toggleList('caps', x, 'Any') }, pill(cfg.caps.indexOf(x) >= 0)));
    const typeOpts = ['Equity', 'ETF', 'Both'].map(x => Object.assign({ l: x, on: () => this.setCfg({ type: x }) }, pill(cfg.type === x)));
    const sizeOpts = [0.1, 0.2, 0.3].map(v => Object.assign(
      { l: Math.round(v * 100) + '%', s: 'of bank', on: () => this.setCfg({ autoSize: v }) }, pill(cfg.autoSize === v)));
    let matchN = 4820;
    if (cfg.sectors.indexOf('All sectors') < 0) matchN = Math.round(matchN * (cfg.sectors.length / 7) * 0.9);
    if (cfg.caps.indexOf('Any') < 0) matchN = Math.round(matchN * (cfg.caps.length / 4) * 0.92);
    if (cfg.type !== 'Both') matchN = Math.round(matchN * (cfg.type === 'ETF' ? 0.17 : 0.83));
    const sw = (on) => ({
      bg: on ? 'rgba(138,156,255,.55)' : '#1A2130',
      bd: on ? 'rgba(138,156,255,.7)' : 'rgba(221,231,255,.1)',
      x: on ? '18px' : '2px',
      knob: on ? '#F0F4FF' : '#66728A'
    });
    const swAuto = sw(cfg.autoWager), swSound = sw(cfg.sound), swHap = sw(cfg.haptics);
    const tapPct = cfg.autoWager ? Math.max(rng.lo, Math.min(rng.hi, cfg.autoSize)) : rng.lo + (rng.hi - rng.lo) * 0.35;

    /* ---------- clock ---------- */
    const tmax = { Rookie: 30, Trader: 20, Desk: 10 }[cfg.diff];
    const low = s.tLeft <= Math.max(3, Math.round(tmax * 0.25));
    const clockColor = low ? C.bear : s.tLeft <= tmax * 0.55 ? C.amber : C.brand;

    /* ---------- anonymized context ---------- */
    const chip = (label, rgb) => ({
      l: label.toUpperCase(),
      bg: 'rgba(' + rgb + ',.12)', bd: 'rgba(' + rgb + ',.3)', fg: 'rgb(' + rgb + ')'
    });
    const ctxChips = [
      chip(pk.sector, '198,207,224'),
      chip(pk.cap, '154,166,189'),
      chip(pk.type, '182,162,255')
    ];

    return {
      isIntro: s.tab === 'play' && s.view === 'intro',
      isHowto: s.tab === 'play' && s.view === 'howto',
      isSetup: s.tab === 'play' && s.view === 'setup',
      isReady: s.tab === 'play' && s.view === 'ready',
      isRun: isRun, isRecap: s.tab === 'play' && s.view === 'recap',
      tapeWait: isRun && s.tapeLoading,
      tapeWaitKicker: this.waitCopy.k,
      tapeWaitLine: this.waitCopy.l,
      tapeWaitBy: this.waitCopy.by,
      isRanks: s.tab === 'ranks', isYou: s.tab === 'you',

      /* accounts */
      needHandle: !!s.renamingHandle,
      handle: s.handle, handleDraft: s.handleDraft,
      handleInitial: (s.handle || 'Y').charAt(0),
      handleLeft: (14 - (s.handleDraft || '').length) + '',
      displayName: s.displayName || s.handle,
      accountEmail: s.isGuest ? 'Guest · saved on this device' : (s.email || ''),
      goGuest: () => this.continueGuest(),
      onHandleInput: e => this.setState({ handleDraft: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 14) }),
      shuffleHandle: () => this.setState({ handleDraft: this.suggestHandle() }),
      acceptHandle: () => {
        const nick = (s.handleDraft || 'KESTREL_88');
        this.setState({ handle: nick, handleSet: true, renamingHandle: false });
        if (s.email) updateNick(s.email, nick);
      },
      useGCName: () => this.setState({ gcOn: true, handle: 'tapehand_7', handleSet: true, gcSheet: false, renamingHandle: false }),
      renameHandle: () => this.setState({ renamingHandle: true, handleDraft: s.handle }),
      signOut: () => this.signOut(),
      ranksLocked: !s.gcOn,
      ranksBlur: s.gcOn ? 'none' : 'blur(7px) saturate(.7)',
      ranksCap: s.gcOn ? 'none' : '300px',
      ranksPE: s.gcOn ? 'auto' : 'none',
      tiers: tiers, myTier: myT,
      gcSheetOn: s.gcSheet, showGC: () => this.setState({ gcSheet: true }),
      hideGC: () => this.setState({ gcSheet: false }),
      enableGC: () => { this.setState({ gcOn: true, gcSheet: false }); this.flash('Game Center on — you are ranked from today'); },
      gcToggle: () => s.gcOn ? this.setState({ gcOn: false }) : this.setState({ gcSheet: true }),
      gcBtnLabel: s.gcOn ? 'Turn off' : 'Turn on',
      gcBtnBg: s.gcOn ? '#111622' : 'rgba(138,156,255,.16)',
      gcBtnBd: s.gcOn ? 'rgba(221,231,255,.12)' : 'rgba(138,156,255,.45)',
      gcBtnFg: s.gcOn ? '#9AA6BD' : '#A9B6FF',
      gcSub: s.gcOn ? 'Connected · ranked as tapehand_7' : 'Off — you are not on the global board',
      gcSubColor: s.gcOn ? C.bull : '#66728A',
      cloudSub: s.backedUp ? 'On · last synced 2 min ago' : 'Off — progress lives on this phone only',
      cloudSubColor: s.backedUp ? C.bull : C.amber,
      cloudBtnLabel: s.backedUp ? 'Turn off' : 'Turn on',
      cloudBtnBg: s.backedUp ? '#111622' : 'rgba(53,227,155,.14)',
      cloudBtnBd: s.backedUp ? 'rgba(221,231,255,.12)' : 'rgba(53,227,155,.45)',
      cloudBtnFg: s.backedUp ? '#9AA6BD' : '#35E39B',
      cloudToggle: () => { const on = !s.backedUp; this.setState({ backedUp: on }); this.flash(on ? 'Backing up to iCloud — your iPad sees it next launch' : 'iCloud backup off'); },
      onRestore: () => this.flash('No previous purchase found on this Apple ID'),
      saveOn: s.tab === 'play' && s.view === 'recap' && !s.backedUp && !s.saveDeclined && s.streakDays >= 3 && s.askIn <= 0,
      acceptSave: () => { this.setState({ backedUp: true }); this.flash('Backed up. Same Apple ID, same collection.'); },
      laterSave: () => this.setState({ askIn: 3 }),
      neverSave: () => this.setState({ saveDeclined: true }),
      askDelete: () => this.setState({ delConfirm: true }),
      cancelDelete: () => this.setState({ delConfirm: false }),
      delOn: s.delConfirm,
      doDelete: () => { this.setState({ delConfirm: false, cards: 0, streakDays: 0, backedUp: false }); this.flash('Everything deleted. Starting from scratch.'); },
      toastOn: !!s.toast, toast: s.toast,
      cards: s.cards,
      navOn: !isRun && s.view !== 'auth' && !(s.tab === 'play' && (s.view === 'intro' || s.view === 'howto' || s.view === 'setup')),
      isObserve: s.phase === 'observe', isReveal: s.phase === 'reveal', isResult: s.phase === 'result',
      showRail: s.phase !== 'result',
      navPlay: s.tab === 'play' ? C.brand : C.faint, navRanks: s.tab === 'ranks' ? C.brand : C.faint, navYou: s.tab === 'you' ? C.brand : C.faint,
      navPlayBg: s.tab === 'play' ? 'rgba(138,156,255,.14)' : 'transparent',
      navRanksBg: s.tab === 'ranks' ? 'rgba(138,156,255,.14)' : 'transparent',
      navYouBg: s.tab === 'you' ? 'rgba(138,156,255,.14)' : 'transparent',
      goPlay: () => this.setState({ tab: 'play' }), goRanks: () => this.setState({ tab: 'ranks' }), goYou: () => this.setState({ tab: 'you' }),
      onPlay: () => this.setState({ view: s.signedIn ? 'ready' : 'intro' }),
      goSignIn: () => this.setState({ view: 'auth', authMode: 'signup', tab: 'play' }),
      goLogin: () => this.setState({ view: 'auth', authMode: 'login', tab: 'play' }),
      closeAuth: () => this.setState({ view: 'intro', tab: 'play' }),
      goHowto: () => this.setState({ view: 'howto' }),
      goSetup: () => this.setState({ tab: 'play', view: 'setup' }),
      savePlay: () => this.setState({ view: 'ready' }),
      toggleAuto: () => this.setCfg({ autoWager: !cfg.autoWager }),
      toggleSound: () => this.setCfg({ sound: !cfg.sound }),
      toggleHaptics: () => this.setCfg({ haptics: !cfg.haptics }),
      diffOpts: diffOpts, diffRows: diffRows, horizonOpts: horizonOpts, tfOpts: tfOpts,
      sectorOpts: sectorOpts, capOpts: capOpts, typeOpts: typeOpts, sizeOpts: sizeOpts,
      autoBg: swAuto.bg, autoBd: swAuto.bd, autoX: swAuto.x, autoKnob: swAuto.knob,
      soundBg: swSound.bg, soundBd: swSound.bd, soundX: swSound.x, soundKnob: swSound.knob,
      hapBg: swHap.bg, hapBd: swHap.bd, hapX: swHap.x, hapKnob: swHap.knob,
      sizeOp: cfg.autoWager ? 1 : 0.4,
      matchLabel: matchN.toLocaleString() + ' charts match',
      windowLine: 'Calling ' + cfg.horizon + (cfg.horizon === 1 ? ' bar' : ' bars') + ' past the cut on ' + cfg.tf + ' — a ' + winLabel(cfg.horizon, cfg.tf) + ' window.',
      cfgSummary: cfg.diff.toUpperCase() + ' · +' + cfg.horizon + (cfg.horizon === 1 ? ' BAR' : ' BARS') + ' · ' + cfg.tf,
      bookDone: !!s.bookDone,
      lotsLine: s.lotsLeft == null ? '' : (s.bookDone ? "Today's book is done" : s.lotsLeft + ' of ' + s.lotsTotal + ' lots left'),
      startLabel: s.bookDone ? 'Come back tomorrow' : "Start today's ladder",
      startDisabled: !!s.bookDone,
      clockOn: s.phase === 'observe' && !s.coach && !s.tapeLoading,
      clockLabel: '0:' + String(s.tLeft).padStart(2, '0'),
      clockColor: clockColor,
      clockW: Math.max(0, Math.round((s.tLeft / tmax) * 100)) + '%',
      clockBg: low ? 'rgba(255,92,122,.14)' : 'rgba(13,17,25,.85)',
      clockBd: low ? 'rgba(255,92,122,.45)' : 'rgba(221,231,255,.12)',
      ctxChips: ctxChips,
      tfLabel: cfg.tf + ' · +' + cfg.horizon + 'b',
      revPeriod: pk.period,
      horizonLabel: this.FUT + (this.FUT === 1 ? ' bar' : ' bars') + ' · ' + winLabel(this.FUT, cfg.tf),
      backSplash: () => this.setState({ view: s.signedIn ? 'ready' : 'intro' }), onStart: () => { if (this.state.bookDone) return; this.reset('run'); },
      onExit: () => this.reset('ready'), onNext: () => this.next(), onReplay: () => this.reset('run'),

      roundLabel: String(s.round + 1).padStart(2, '0'),
      bankLabel: this.money(s.bank), bankStartLabel: this.money(this.START),
      bankColor: s.bank >= this.START ? C.text : C.bear,
      bankGlow: s.bank >= this.START ? 'rgba(138,156,255,.35)' : 'rgba(255,92,122,.3)',
      streakOn: s.runStreak > 1, runStreak: s.runStreak, streakDays: s.streakDays, freezes: s.freezes,
      rungs: rungs, rungPreview: rungPreview, streakCells: streakCells,
      synthId: s.phase === 'result' ? pk.ticker + ' · ' + pk.name.toUpperCase() : 'ANON · LOT-' + String(pk.id).padStart(4, '0'),
      /* setup card */
      cardX: s.cardPg ? 'translateX(-50%)' : 'translateX(0)',
      cardPg0: () => this.setState({ cardPg: 0 }),
      cardPg1: () => this.setState({ cardPg: 1 }),
      cardFlip: () => this.setState({ cardPg: s.cardPg ? 0 : 1 }),
      dot0Bg: s.cardPg ? '#2A3348' : cardAccent, dot1Bg: s.cardPg ? cardAccent : '#2A3348',
      dot0W: s.cardPg ? '6px' : '16px', dot1W: s.cardPg ? '16px' : '6px',
      cardNav: s.cardPg ? '‹  The card' : 'Why it moved  ›',
      cardBd: 'rgba(' + cardRgb + ',.5)', cardGlow: '0 0 40px -16px rgba(' + cardRgb + ',.5)',
      cardHdrBg: 'linear-gradient(90deg,rgba(' + cardRgb + ',.2),rgba(' + cardRgb + ',.04))',
      cardHdrBd: 'rgba(' + cardRgb + ',.32)',
      cardAccent: cardAccent, cardSoft: 'rgba(' + cardRgb + ',.1)', cardLine: 'rgba(' + cardRgb + ',.45)',
      cardKicker: earnedCard ? 'SETUP CARD EARNED' : s.correct === null ? 'STOOD ASIDE · NO CARD' : 'MISSED · NO CARD',
      rarityOn: earnedCard, rarityFill: '◆'.repeat(rarityN), rarityDim: '◆'.repeat(5 - rarityN), rarityLabel: rarityLabel,
      cardName: this.cardNameFor(pk),
      cardNameColor: earnedCard ? C.text : '#8892A6',
      cardMeta: pk.live ? pk.name + ' · ' + pk.period : 'Simulated tape · not market history',
      auditRows: audit.rows.map(r => ({
        l: r.l, t: r.t, g: r.ok ? '✓' : '✕',
        fg: r.ok ? C.bull : C.bear,
        bg: r.ok ? 'rgba(53,227,155,.16)' : 'rgba(255,92,122,.14)',
        bd: r.ok ? 'rgba(53,227,155,.5)' : 'rgba(255,92,122,.5)',
        tc: r.ok ? '#C6CFE0' : '#8892A6'
      })),
      auditScore: audit.score, tellLine: audit.tell, diffChip: pk.difficulty.toUpperCase(),
      cardsLabel: s.cards + ' / 60 collected', cardsW: Math.round((s.cards / 60) * 100) + '%',
      roomLine: pk.crowd + '% of the room called it right.',
      roomTail: earnedCard ? 'The rest paid for your card.' : s.correct === null ? 'You sat this one out.' : 'You were on the wrong side of them.',
      revTicker: pk.ticker, revName: pk.name,
      revMeta: pk.sector + ' · ' + pk.tf + ' · ' + pk.arch,
      difficultyLabel: pk.difficulty.toUpperCase() + ' · ' + pk.payout.toFixed(1) + '×',
      sigLine: (pk.ind.ema && pk.ind.bb ? 'EMA + Bollinger' : pk.ind.ema ? 'EMA trend' : 'Bollinger range') + ' · ' + (mom === 'rsi' ? 'RSI' : 'MACD') + ' · volume',
      legend: legend,

      /* tape */
      scrollX: +scrollX.toFixed(2),
      scrollTrans: s.reveal > 0 ? 'transform ' + (this.revMs() + 14) + 'ms cubic-bezier(.32,0,.28,1)' : 'none',
      candles: candles, grid: grid, axis: axis,
      axisHintTop: ((B.p0 + 6) / 844 * 100).toFixed(2) + '%',
      showEma: pk.ind.ema, showBoll: pk.ind.bb,
      ema20: pk.ind.ema ? this.path(pk.ema20, g.X, g.Y, g.ws, g.lastIdx) : '',
      ema50: pk.ind.ema ? this.path(pk.ema50, g.X, g.Y, g.ws, g.lastIdx) : '',
      bollUp: pk.ind.bb ? this.path(pk.boll.u, g.X, g.Y, g.ws, g.lastIdx) : '',
      bollLo: pk.ind.bb ? this.path(pk.boll.lo, g.X, g.Y, g.ws, g.lastIdx) : '',
      bollFill: pk.ind.bb ? this.path(pk.boll.u, g.X, g.Y, g.ws, g.lastIdx) + this.path(pk.boll.lo, g.X, g.Y, g.lastIdx, g.lastIdx).replace('M', 'L') + this.path(pk.boll.lo, g.X, g.Y, g.ws, g.lastIdx).replace('M', 'L') + 'Z' : '',
      isRsi: mom === 'rsi', isMacd: mom === 'macd',
      momPath: momPath, momSignal: momSignal, momBars: momBars, momRefs: momRefs,
      momLabel: momLabel, momReadout: momReadout, momColor: momColor,
      momRowTop: ((B.m0 - 3) / 844 * 100).toFixed(2) + '%', volRowTop: ((B.v0 - 3) / 844 * 100).toFixed(2) + '%',
      volReadout: vr.toFixed(2) + '× avg', volColor: volColor,

      showVeil: showVeil, veilX: +pinX.toFixed(1), veilW: +Math.max(0, this.W - pinX).toFixed(1),
      veilY: B.p0 - 14, veilH: B.m1 - B.p0 + 24, veilBotY: B.m1 + 10,
      veilTextX: +((pinX + 348) / 2).toFixed(1), veilTextY: Math.round((B.p0 + B.p1) / 2),
      veilTextRot: 'rotate(-90 ' + ((pinX + 348) / 2).toFixed(1) + ' ' + Math.round((B.p0 + B.p1) / 2) + ')',
      veilHatch: s.phase === 'observe' ? 1 : 0.35,
      veilTextOp: s.phase === 'observe' ? 1 : s.phase === 'reveal' ? 0.3 : 0,
      cutX: +cutX.toFixed(1), cutChipX: +(cutX - 20).toFixed(1), cutChipY: s.phase === 'result' ? B.p0 + 26 : B.p0 + 34, cutTextY: (s.phase === 'result' ? B.p0 + 26 : B.p0 + 34) + 11,
      cutY1: B.p0 - 8, cutY2: B.m1 + 10,
      anchorY: +g.Y(pk.anchor).toFixed(1), anchorX1: +cutX.toFixed(1),
      anchorX2: +Math.min(cutX + g.FUTW + 22, 346 - scrollX).toFixed(1),
      showTint: s.phase === 'result', tintX: +cutX.toFixed(1), tintW: +g.FUTW.toFixed(1),
      tintY: B.p0 - 8, tintH: B.p1 - B.p0 + 16,
      tintFill: pk.ret >= 0 ? 'rgba(53,227,155,.05)' : 'rgba(255,92,122,.05)',
      sealCX: +(chipX + 38).toFixed(1), sealCY: +(chipY + 8).toFixed(1),
      sealIX: +(chipX + 21).toFixed(1), sealIY: +(chipY - 9).toFixed(1),
      sealTY: +(chipY + 34).toFixed(1),
      sealBull: pk.ret >= 0, sealBear: pk.ret < 0,
      wentLong: s.direction !== 'Short', wentShort: s.direction === 'Short',
      sealL: (((chipX + 38 + scrollX) / 390) * 100).toFixed(2) + '%',
      sealT: (((chipY + 8) / 844) * 100).toFixed(2) + '%',
      sealStroke: pk.ret >= 0 ? C.bull : C.bear,
      sealBg: pk.ret >= 0 ? '#0A1912' : '#1A0A10',
      coachOn: s.coach && s.phase === 'observe' && s.round === 0,
      endCoach: () => this.endCoach(),
      coachLabel: 'First ladder · tap anywhere when you are ready',
      bigWin: s.phase === 'result' && s.correct === true && s.wagerPct >= 0.3,
      bigLoss: s.phase === 'result' && s.correct === false && s.wagerPct >= 0.3,
      showResolve: showRes, resX: +resX.toFixed(1), resLineY: +resBot.toFixed(1), resLineBot: B.m1 + 8,
      resRingX: +(resX - resBW / 2 - 4).toFixed(1), resRingY: +resTop.toFixed(1),
      resRingW: +(resBW + 8).toFixed(1), resRingH: +(resBot - resTop).toFixed(1),
      resChipX: +chipX.toFixed(1), resChipY: +chipY.toFixed(1),
      resTextX: +(chipX + 38).toFixed(1), resTextY: +chipY.toFixed(1) + 11,
      resBarLabel: 'RESOLVED AT BAR ' + (pk.resolveIdx - this.VIS + 1) + ' / ' + this.FUT,

      /* drag feedback — no card movement */
      stageCursor: s.phase === 'observe' ? (s.dragging ? 'grabbing' : 'grab') : 'default',
      edgeGlow: 'radial-gradient(72% 86% at ' + edgePos + ',rgba(' + leanRGB + ',.34),transparent 68%)',
      edgeOpacity: lean ? Math.min(1, prog * 1.05) : 0,
      glowTrans: s.dragging ? 'none' : 'opacity .34s ease',
      armRing: armed ? 'inset 0 0 0 2px rgba(' + leanRGB + ',.7),inset 0 0 70px rgba(' + leanRGB + ',.24)' : 'inset 0 0 0 0 rgba(0,0,0,0)',
      onDown: e => { if (s.coach || s.tapeLoading || s.phase !== 'observe' || this.busy) return; this.sp = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); this.setState({ dragging: true }); },
      onMove: e => { if (!s.dragging || this.busy) return; this.setState({ dx: e.clientX - this.sp.x, dy: e.clientY - this.sp.y }); },
      onUp: () => {
        if (s.coach) { this.endCoach(); return; }
        if (this.busy) return;
        if (armed && lean) this.commit(lean, cfg.autoWager && prog < 0.4 ? tapPct : livePct);
        else this.setState({ dragging: false, dx: 0, dy: 0 });
      },

      stampOn: (!!lean && prog > 0.14 && s.phase === 'observe') || !!s.fly,
      stampCls: s.fly ? 'punch' : armed ? 'si' : '',
      stampLabel: s.fly ? (s.fly === 'Long' ? 'LONG' : s.fly === 'Short' ? 'SHORT' : 'SKIP') : lean === 'Long' ? 'LONG' : lean === 'Short' ? 'SHORT' : 'SKIP',
      stampColor: s.fly ? (s.fly === 'Long' ? C.bull : s.fly === 'Short' ? C.bear : C.amber) : leanColor,
      stampOpacity: s.fly ? 1 : armed ? 1 : prog * 0.85,
      stampShadow: armed || s.fly ? '0 0 40px ' + leanGlow : 'none', armed: armed && !s.fly,
      stampWager: lean === 'NoTrade' ? 'BANK SAFE' : this.money(s.bank * livePct) + ' · ' + Math.round(livePct * 100) + '%',

      wagerLabel: lean === 'NoTrade' ? 'NOTHING · SKIP' : (s.phase === 'observe' ? (lean ? this.money(s.bank * livePct) + ' · ' + Math.round(livePct * 100) + '%' : 'PULL TO SIZE') : this.money(s.wager) + ' · ' + Math.round(s.wagerPct * 100) + '%'),
      wagerColor: lean ? leanColor : C.faint,
      wagerW: (lean && lean !== 'NoTrade' ? Math.round((livePct / rng.hi) * 100) : 0) + '%',
      floorW: Math.round((rng.lo / rng.hi) * 100) + '%',
      wagerFill: lean ? leanColor : 'rgba(26,33,48,.9)',
      wagerShadow: armed ? '0 0 12px ' + leanGlow : 'none',
      wagerTrans: s.dragging ? 'none' : 'width .4s cubic-bezier(.2,1,.3,1),background .2s',
      floorLabel: Math.round(rng.lo * 100) + '%', maxLabel: Math.round(rng.hi * 100) + '%',

      revealPct: (runGain ? '+' : '') + runPct.toFixed(2) + '%',
      revealColor: runGain ? C.bull : C.bear,
      revealGlow: runGain ? 'rgba(53,227,155,.5)' : 'rgba(255,92,122,.5)',
      revealBank: s.direction === 'NoTrade' ? 'bank held · ' + this.money(s.bank) : 'bank → ' + this.money(projBank),
      tapeCells: tapeCells,
      callLabel: s.direction === 'NoTrade' ? 'SKIP' : String(s.direction || '').toUpperCase(),
      callColor: s.direction === 'Long' ? C.bull : s.direction === 'Short' ? C.bear : C.amber,

      verdictLabel: verdict.l, verdictColor: verdict.c, verdictSoft: verdict.soft,
      wasBull: pk.outcome === 'Long', wasBear: pk.outcome === 'Short',
      moveLabel: (pk.ret >= 0 ? '+' : '') + pk.ret.toFixed(2) + '%',
      deltaLabel: this.signed(s.delta),
      deltaColor: s.delta > 0 ? C.bull : s.delta < 0 ? C.bear : C.amber,
      wagerOnly: s.direction === 'NoTrade' ? '—' : this.money(s.wager),
      multLabel: s.direction === 'NoTrade' ? 'no wager' : pk.payout.toFixed(1) + '× wager',
      crowdLabel: pk.crowd + '% got it', insight: pk.insight,
      nextLabel: s.busted ? 'See the damage' : s.round + 1 >= 10 ? 'See session recap' : 'Next chart',

      recapKicker: s.busted ? 'BANK BLOWN · RUN ENDED' : 'SESSION COMPLETE',
      recapAccent: s.busted ? C.bear : C.violet,
      pnlLabel: this.signed(s.bank - this.START) + ' from ' + this.money(this.START),
      pnlColor: up ? C.bull : C.bear,
      peakLabel: this.money(peak), curveBaseY: +cy(this.START).toFixed(1),
      curvePath: curvePath, curveArea: curveArea, curveDots: curveDots,
      curveStroke: up ? C.bull : C.bear, curveFill: up ? 'rgba(53,227,155,.1)' : 'rgba(255,92,122,.1)',
      accLabel: acc + '%', accColor: acc >= 60 ? C.bull : acc >= 40 ? C.amber : C.bear,
      calledLabel: won + '/' + attempted.length, skipLabel: String(rs.length - attempted.length),
      calibVerdict: calibVerdict, calibRight: avg(rightW), calibWrong: avg(wrongW),
      tss: String(tss), tier: tier, tssColor: tss >= 70 ? C.bull : tss >= 55 ? C.brand : tss >= 40 ? C.amber : C.bear,
      meters: meters, buckets: buckets,
      pfLabel: grossLoss ? (pf >= 99 ? '∞' : pf.toFixed(2)) : (grossWin ? '∞' : '—'),
      pfColor: pf >= 1.5 ? C.bull : pf >= 1 ? C.amber : C.bear,
      avgWinLabel: rightW.length ? this.money(avgWin) : '—',
      avgLossLabel: wrongW.length ? '−' + this.money(avgLoss) : '—',
      maxDDLabel: Math.round(maxDD * 100) + '%',
      maxDDColor: maxDD <= 0.15 ? C.bull : maxDD <= 0.3 ? C.amber : C.bear,
      expLabel: attempted.length ? this.signed(expect) : '—',
      expColor: expect > 0 ? C.bull : expect < 0 ? C.bear : C.faint,
      chips: chips, newRating: this.fmt(1680 + ratingDelta),
      bestCall: best ? this.signed(best.delta) : '—',
      bestCallSub: best ? 'round ' + String(best.n).padStart(2, '0') : 'no winners',
      maxRunLabel: String(maxRun), pctileLabel: 'You read better than ' + pctile + '% of players today',
      showStats: s.showStats === true, statsLabel: s.showStats ? 'Hide trader stats' : 'Show trader stats',
      statsCaret: s.showStats ? '▲' : '▼',
      toggleStats: () => this.setState({ showStats: !this.state.showStats }),
      ratingDelta: (ratingDelta >= 0 ? '+' : '') + ratingDelta, ratingColor: ratingDelta >= 0 ? C.bull : C.bear,
      newStreak: s.streakDays + 1,

      players: players,
      youStats: [
        { l: 'Rating', v: '1,680', s: '+128 this week', c: C.brand },
        { l: 'Best bank', v: '$24,120', s: 'Day 9 run', c: C.bull },
        { l: 'Accuracy', v: '61%', s: 'vs 54% average', c: C.text },
        { l: 'Skip rate', v: '18%', s: 'Healthy discipline', c: C.amber }
      ],
      milestones: [
        { t: 'Tape Reader', s: 'Bank $20,000 in one run', tag: 'DONE', icon: '✓', done: true },
        { t: 'Iron Hand', s: '5 correct calls in a row', tag: 'DONE', icon: '✓', done: true },
        { t: 'No-Trade Master', s: '10 correct skips', tag: '7/10', icon: '~', done: false },
        { t: 'Deceptive Slayer', s: 'Win 3 Deceptive charts risking 40%+', tag: '1/3', icon: '~', done: false }
      ].map(m => ({
        t: m.t, s: m.s, tag: m.tag, icon: m.icon,
        bg: m.done ? 'rgba(53,227,155,.07)' : '#0D1119',
        bd: m.done ? 'rgba(53,227,155,.26)' : 'rgba(221,231,255,.07)',
        iconBg: m.done ? 'rgba(53,227,155,.18)' : '#1A2130', iconFg: m.done ? C.bull : C.faint,
        titleColor: m.done ? C.text : '#C6CFE0', tagColor: m.done ? C.bull : C.faint
      }))
    };
  }
}
