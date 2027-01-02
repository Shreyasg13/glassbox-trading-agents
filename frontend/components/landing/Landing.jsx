"use client";
// Generated once from the owner's design export ("GlassBox website preview v2"); edit here from now on.
import { Component, Fragment } from "react";
import { apiFetch } from "@/lib/api";
import { mosaicFight, glassSound, MOS_DATA as MOS } from "./effects";
import "./landing.css";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const CPI = [2.79,3.22,3.76,3.01,3.13,3.73,3.6,3.35,3.46,3.45,3.44,3.44,3.72,3.53,2.98,3.22,3.56,3.19,2.72,2.72,2.59,2.13,1.89,1.6,1.2,1.14,1.36,1.64,1.24,1.07,1.47,1.75,1.52,2.03,2.25,2.48,2.76,3.15,3.03,2.18,1.89,1.95,2.06,2.22,2.38,2.04,1.93,2.04,2.03,1.69,1.74,2.29,2.9,3.17,2.94,2.55,2.54,3.19,3.62,3.34,2.84,3.05,3.21,3.36,2.87,2.54,3.07,3.65,4.74,4.35,3.34,3.34,4.02,3.64,3.42,3.61,3.98,4.18,4.1,3.93,2.01,1.41,1.97,2.52,2.08,2.42,2.8,2.59,2.71,2.69,2.32,1.9,2.83,3.61,4.37,4.11,4.29,4.14,3.97,3.9,4.09,4.94,5.5,5.31,4.95,3.73,1.1,-0.02,-0.11,0.01,-0.45,-0.58,-1.02,-1.23,-1.96,-1.48,-1.38,-0.22,1.91,2.81,2.62,2.15,2.29,2.21,2.0,1.12,1.34,1.15,1.12,1.17,1.08,1.44,1.7,2.12,2.62,3.08,3.46,3.5,3.58,3.75,3.81,3.52,3.45,3.06,3.01,2.9,2.58,2.27,1.74,1.65,1.42,1.69,1.95,2.16,1.8,1.76,1.68,2.02,1.52,1.14,1.39,1.72,1.89,1.54,1.09,0.88,1.23,1.51,1.56,1.12,1.61,2.02,2.17,2.06,1.97,1.72,1.68,1.61,1.23,0.65,-0.23,-0.09,-0.02,-0.1,0.04,0.18,0.23,0.24,0.01,0.13,0.44,0.64,1.24,0.85,0.89,1.17,1.08,1.08,0.87,1.06,1.55,1.69,1.68,2.05,2.51,2.81,2.44,2.18,1.86,1.64,1.73,1.93,2.18,2.02,2.17,2.13,2.15,2.26,2.33,2.47,2.78,2.81,2.85,2.64,2.33,2.49,2.15,2.0,1.49,1.52,1.88,2.0,1.8,1.67,1.83,1.74,1.68,1.73,2.09,2.32,2.6,2.34,1.49,0.31,0.2,0.72,1.0,1.28,1.39,1.23,1.18,1.32,1.37,1.67,2.67,4.13,4.92,5.3,5.25,5.15,5.35,6.24,6.9,7.17,7.56,7.94,8.57,8.23,8.54,8.98,8.46,8.22,8.19,7.76,7.12,6.4,6.33,5.96,4.92,4.95,4.13,3.07,3.29,3.72,3.69,3.25,3.13,3.32,3.09,3.16,3.49,3.36,3.24,2.97,2.94,2.61,2.43,2.58,2.72,2.87,2.99,2.8,2.38,2.33,2.38,2.68,2.74,2.94,3.02,2.7,2.65,2.39,2.43,3.29,3.78,4.17,3.46,3.3,3.35,3.72];
const COM = [100.0,100.8,103.1,104.7,100.1,103.4,102.7,108.3,108.2,106.5,108.5,110.5,112.5,114.6,115.0,115.3,117.2,118.6,116.0,115.5,118.9,125.1,125.5,121.4,122.3,127.0,120.1,120.0,118.3,116.1,116.1,123.1,117.4,113.5,106.6,108.8,99.9,102.1,102.3,106.9,111.2,108.4,104.9,100.1,99.1,96.6,94.0,100.2,101.5,97.2,96.3,100.0,110.7,107.9,108.2,108.6,112.8,113.5,114.2,115.2,120.9,124.7,125.0,129.1,130.7,126.6,125.9,128.7,124.6,125.8,122.7,127.1,132.4,132.7,137.5,135.4,139.4,141.5,142.3,145.0,147.0,147.9,144.0,145.7,152.7,152.5,157.3,158.6,163.7,158.2,159.0,162.7,161.7,166.4,166.6,166.7,174.9,175.8,180.4,179.7,182.9,184.8,186.6,184.4,173.3,170.2,158.8,160.6,173.9,181.8,183.3,184.5,189.6,191.8,194.3,199.1,199.6,207.1,209.3,210.2,215.5,215.1,212.4,215.8,219.3,218.5,219.0,218.9,216.3,216.5,208.3,214.6,224.6,228.9,230.5,232.6,228.6,232.1,231.0,235.9,237.7,239.9,239.2,240.2,242.2,242.0,239.2,229.3,224.4,234.1];
const SPY = [100.0,102.0,102.7,105.7,102.7,106.9,107.0,112.6,112.7,112.5,113.4,114.8,115.8,118.0,118.9,119.9,121.4,122.1,119.0,118.2,123.0,126.9,127.7,123.2,125.4,130.3,124.5,123.5,121.7,119.4,118.8,125.5,121.3,117.0,109.9,113.6,102.6,104.6,104.1,110.2,115.4,113.6,110.0,103.3,103.0,100.9,102.4,108.7,110.2,105.4,106.4,107.7,115.5,113.1,112.0,108.5,113.9,115.1,115.6,114.9,116.9,121.6,122.3,125.5,127.6,124.4,122.9,125.2,121.1,121.1,117.8,122.1,127.3,128.0,133.6,131.7,136.1,138.5,139.7,142.7,145.5,146.6,141.2,141.2,149.5,147.5,153.1,154.1,159.0,153.4,153.5,159.0,157.0,161.9,163.9,164.2,167.8,167.7,172.2,166.5,169.6,172.7,172.7,170.9,164.1,161.2,144.4,146.8,161.1,169.9,170.3,170.7,177.8,180.0,181.2,184.9,184.9,189.4,190.8,190.6,197.0,195.9,192.2,196.3,196.8,197.3,197.2,197.6,195.2,193.7,187.3,193.9,203.9,210.4,212.6,217.1,214.7,216.0,213.4,217.9,222.2,220.6,217.8,219.8,221.8,222.6,219.0,206.6,202.8,213.4];
const LENSES = [
  {"name": "The Value Lens", "who": "Inspired by Buffett and Munger", "text": "Looks for durable businesses at a sensible price, then holds them for a very long time.", "growth": 70, "risk": 18, "g": "Value", "img": BASE + "/landing/e15b4d6fe2.webp", "mood": "Patient", "pitch": 0.8, "rate": 0.86, "drop": "If the business is the same, the price just got better. I read the filings again before anything else.", "crowd": "Popular is not the same as cheap. I would rather wait than pay for excitement."},
  {"name": "The GARP Lens", "who": "Inspired by Peter Lynch", "text": "Looks for companies growing faster than their price suggests, often ones you already know as a customer.", "growth": 86, "risk": 34, "g": "Value", "img": BASE + "/landing/2cd8d06e67.webp", "mood": "Curious", "pitch": 1.1, "rate": 1.04, "drop": "Did growth slow, or just the mood? If sales are still climbing, this deserves a second look.", "crowd": "Then the easy part may be over. I check whether the price has run ahead of the growth."},
  {"name": "The Multi-Strat Lens", "who": "Inspired by Ken Griffin", "text": "Runs several independent approaches side by side and moves toward what is working.", "growth": 82, "risk": 40, "g": "Multi", "img": BASE + "/landing/7c79ac5c25.webp", "mood": "Pragmatic", "pitch": 0.95, "rate": 1.08, "drop": "One view is not enough here. I check which approaches still agree, and lean away from those that don’t.", "crowd": "Too much agreement makes me nervous. I spread the risk before the crowd changes its mind."},
  {"name": "The Quant Lens", "who": "Inspired by Jim Simons", "text": "Ignores the story and looks for repeating patterns in prices.", "growth": 90, "risk": 28, "g": "Quant", "img": BASE + "/landing/27d28eee82.webp", "mood": "Detached", "pitch": 0.7, "rate": 0.98, "drop": "I have no opinion about the story. I check how similar drops behaved, and how often.", "crowd": "Crowding is a number. I measure it, then look at what usually follows."},
  {"name": "The Macro Lens", "who": "Inspired by Ray Dalio", "text": "Starts with rates, inflation and growth, then asks how a holding behaves in each climate.", "growth": 74, "risk": 44, "g": "Macro", "img": BASE + "/landing/ad6d27cbc9.webp", "mood": "Watchful", "pitch": 1.15, "rate": 0.9, "drop": "First I ask what moved: rates, inflation or growth. A falling tide is not a leaking boat.", "crowd": "I ask what climate they are all counting on, and what happens if it turns."},
  {"name": "The Allocation Lens", "who": "Inspired by Izzy Englander", "text": "Puts risk limits first. Many small positions, each cut quickly when it goes wrong.", "growth": 68, "risk": 22, "g": "Multi", "img": BASE + "/landing/a9039e6ab8.webp", "mood": "Strict", "pitch": 1.05, "rate": 1.12, "drop": "The limit was set before the trade. If it is hit, the position gets cut. No debate.", "crowd": "Size is my answer. However good it looks, one position never gets to hurt the whole."},
  {"name": "The Algo Lens", "who": "Inspired by David Shaw", "text": "Combines computing with fundamentals to find small mispricings.", "growth": 80, "risk": 30, "g": "Quant", "img": BASE + "/landing/d78aaf3737.webp", "mood": "Exacting", "pitch": 1.25, "rate": 1.02, "drop": "I compare the new price with what the fundamentals support. If the gap is small, I pass.", "crowd": "Busy stocks are hard to find wrong. I look where fewer people are looking."},
  {"name": "The Reflexive Lens", "who": "Inspired by George Soros", "text": "Watches how belief moves prices, and how prices then change belief.", "growth": 78, "risk": 58, "g": "Macro", "img": BASE + "/landing/e37e34b224.webp", "mood": "Contrarian", "pitch": 0.85, "rate": 0.94, "drop": "Falling prices can damage the business itself. I watch for fear that is starting to come true.", "crowd": "That is when belief is moving the price. I ask what would make them stop believing."}
];

export default class Landing extends Component {
  constructor(p) { super(p); this.state = { theme: null, metric: 0, lens: 0, group: 'All', order: [0, 1, 2, 3, 4, 5, 6, 7], play: true, deal: false, talking: false, word: 0, win: 1, stat: 0, at: null, ask: 0, offer: 0, mail: "", bad: false, sent: false }; }
  still() { return this.mq && this.mq.matches; }
  componentWillUnmount() { clearTimeout(this.mosT); if (this.mos) this.mos.stop(); if (this.snd) this.snd.stop(); document.removeEventListener('click', this.sndGo); document.removeEventListener('keydown', this.sndGo); clearInterval(this.timer); clearInterval(this.wordT); clearTimeout(this.dealT); if (this.mq) this.mq.removeEventListener('change', this.onMq); try { speechSynthesis.cancel(); } catch (e) {} }
  startDeck() {
    this.mq = matchMedia('(prefers-reduced-motion: reduce)');
    this.onMq = () => this.setState({ play: !this.mq.matches });
    this.mq.addEventListener('change', this.onMq);
    if (this.mq.matches) this.setState({ play: false });
    this.timer = setInterval(() => { if (this.state.play && !this.held && !this.state.talking && !this.still()) this.step(1); }, 4500);
    this.wordT = setInterval(() => { if (this.state.play && !this.still()) this.setState({ word: this.state.word + 1 }); }, 3600);
  }
  deck() { return this.state.order.filter((i) => this.state.group === 'All' || LENSES[i].g === this.state.group); }
  step(n) { const d = this.deck(), at = Math.max(0, d.indexOf(this.state.lens)); this.quiet(); this.setState({ lens: d[(at + n + d.length) % d.length] }); }
  clash(dir, big) {
    this.say(big ? 'shuffle' : 'strike', 1);
  }
  quiet() { if (this.state.talking) { try { speechSynthesis.cancel(); } catch (e) {} this.setState({ talking: false }); } }
  fight(n) {
    const cv = document.querySelector('.mos-c');
    if (!cv || !cv.clientWidth) { if (n) this.mosT = setTimeout(() => this.fight(n - 1), 300); return; }
    try { this.mos = mosaicFight(cv, MOS, BASE + '/landing/mosaic-bg.webp', (k, v) => this.say(k, v)); } catch (e) { this.mos = null; cv.style.visibility = 'hidden'; }
    if (this.mos) { const on = !matchMedia('(prefers-reduced-motion: reduce)').matches; this.mos.play(on); this.setState({ mosOk: true, mosOn: on }); }
  }
  say(k, v) { if (this.snd && this.state.snd) this.snd.play(k, v); }
  sound(on, keep) {
    if (on && !this.snd) { this.snd = glassSound(() => this.state.talking); if (this.snd) this.snd.onMuted(() => this.sound(false, true)); }
    if (!this.snd) return;
    this.snd.set(on); this.setState({ snd: on });
    if (!keep) try { localStorage.setItem('gb-sound', on ? '1' : '0'); } catch (e) {}
  }
  soundInit() {
    // a returning visitor who chose sound gets it back on their first click or key press; browsers block it before that
    let want = null; try { want = localStorage.getItem('gb-sound'); } catch (e) {}
    this.sndGo = (e) => { document.removeEventListener('click', this.sndGo); document.removeEventListener('keydown', this.sndGo); if (!this.snd && !(e.target.closest && e.target.closest('[data-snd]'))) this.sound(true, true); };
    if (want === '1') { document.addEventListener('click', this.sndGo); document.addEventListener('keydown', this.sndGo); }
  }
  mosVals() {
    const on = this.state.mosOn, go = (v) => { this.mos.play(v); this.setState({ mosOn: v }); }, snd = !!this.state.snd;
    return { sndOn: snd ? 'true' : 'false', sndLabel: snd ? 'Sound on' : 'Play with sound', sndFlip: () => { this.sound(!snd); if (!snd) setTimeout(() => this.say('shield', 0.8), 250); },
      mosOk: !!this.state.mosOk, mosLabel: on ? 'Pause animation' : 'Play animation', mosIcon: on ? 'mos-p' : 'mos-g', mosFlip: () => go(!on), mosHit: () => { if (!this.mos) return; if (!on) go(true); this.mos.strike(); } };
  }
  componentDidMount() { apiFetch('/api/public/error-rate').then((err) => this.setState({ err })).catch(() => {}); this.fight(20); this.soundInit(); this.startDeck(); const th = document.documentElement.dataset.theme; if (th) this.setState({ theme: th }); }
  renderVals() {
    const E = this.state.err, worst = E ? Math.max(1e-9, ...E.days.map((d) => d.failed / d.checked)) : 1;
    const theme = this.state.theme || 'light';
    const M = [
      { value: '1.78', name: 'Debt to equity', plain: 'Borrows $1.78 for every $1 its shareholders own.', formula: 'Total debt ÷ shareholders’ equity', source: 'SEC EDGAR, latest balance sheet' },
      { value: '6.24', name: 'Altman Z-score', plain: 'Well above 3, the zone least linked to bankruptcy.', formula: '1.2 × working capital + 1.4 × retained earnings + 3.3 × EBIT + 1.0 × sales, each ÷ total assets, plus 0.6 × market value ÷ liabilities', source: 'SEC EDGAR, latest filings' },
      { value: '1.22', name: 'Beta vs S&P 500', plain: 'Has tended to move about 22% more than the market, both up and down.', formula: 'Covariance with the S&P 500 ÷ variance of the S&P 500', source: 'Yahoo Finance, daily prices' }
    ];
    const S = this.state, deck = this.deck(), at = Math.max(0, deck.indexOf(S.lens)), half = Math.floor(deck.length / 2), cur = LENSES[S.lens];
    const cards = LENSES.map((l, i) => {
      const p = deck.indexOf(i), out = p < 0;
      const d = out ? 0 : S.deal ? 0 : ((p - at + half + deck.length) % deck.length) - half, k = Math.abs(d), hide = out || k > 1;
      return { ...l, gw: l.growth + '%', rw: l.risk + '%', on: i === S.lens ? 'true' : 'false', hid: hide ? 'true' : 'false', tab: hide ? -1 : 0, pe: hide ? 'none' : 'auto', op: hide ? 0 : k ? 0.5 : 1, z: 20 - k,
        fl: k ? 'brightness(' + (1 - k * 0.07) + ')' : 'none',
        tf: 'translateX(calc(' + d + ' * var(--step))) translateZ(' + (-150 * k) + 'px) rotateY(' + (-24 * d) + 'deg)' + (S.deal ? ' rotate(' + ((i * 37) % 13 - 6) + 'deg)' : ''),
        pick: () => { if (this.dragged) { this.dragged = false; return; } this.quiet(); if (i !== S.lens) this.clash(((deck.indexOf(i) - at + deck.length) % deck.length) <= deck.length / 2 ? 1 : -1); this.setState({ lens: i }); } };
    });
    const WORDS = ['score.', 'signal.', 'verdict.', 'rating.'], say = WORDS[S.word % 4];
    const chars = (t, base) => [...t].map((l, i) => ({ l, t: (base + i * 0.035).toFixed(3) + 's' }));
    const line = [{ c: chars('See inside ', 0.1), cls: 'ra', disp: 'inline-block' }, { c: chars('every stock ', 0.45), cls: 'ra', disp: 'block' }, { c: chars(say, S.word ? 0 : 0.9), cls: S.word % 2 ? 'rb' : 'ra', disp: 'block' }];
    const place = (i) => { const d = (i - S.win + 4) % 3 - 1; return { tf: 'translateX(calc(' + d + ' * var(--dx))) scale(' + (d ? 0.86 : 1) + ')', z: d ? 1 : 3, op: 1 }; };
    const W = [['Track record', 'See how every strategy has done against the market, random signals and doing nothing.', BASE + '/track-record', 'Open the track record'], ['Today', 'Start with the one thing that needs a look. Everything quiet stays out of the way.', BASE + '/dashboard', 'Open Today'], ['Ask', 'Ask in plain English and get an answer with the records it used.', BASE + '/ask', 'Open Ask']];
    const ST = [
      ['$234', 'What $100 became with GlassBox, mostly in a backtest. The market made $213.', 'Source: Track record', BASE + '/track-record', 'Open the track record'],
      [E ? (E.error_rate * 100).toFixed(2) + '%' : '…', E ? `Figures that failed their check: ${E.claims_failed.toLocaleString('en-US')} of ${E.claims_checked.toLocaleString('en-US')}.` : 'Figures that failed their check.', 'Source: live error rate', BASE + '/error-rate', 'Open the error rate'],
      ['3.7%', 'Consumer price inflation, down from a 9.0% peak in 2022.', 'Source: FRED, September 2026', BASE + '/macro', 'Open the economy page']
    ];
    const f = S.at, k = f === null ? 0 : Math.round(f * (S.stat ? CPI.length - 1 : COM.length - 1));
    const read = S.stat === 1 ? 'Share of figures that failed their check, one bar per day.' : f === null ? (S.stat ? 'Each line marks a quarter point of inflation.' : 'Each line marks another $5 gained.') : S.stat ? 'Around ' + (2000 + Math.floor(f * 26.7)) + ': ' + CPI[k].toFixed(1).replace('-', '−') + '%' : (f >= 0.96 ? 'Live' : 'Backtest') + ': GlassBox $' + Math.round(COM[k]) + ', the market $' + Math.round(SPY[k]);
    const early = S.offer === 1, answer = [cur.text, cur.drop, cur.crowd][S.ask];
    return { ...this.mosVals(),
      m_track_record: BASE + '/landing/shot-track-record-m.webp', m_today: BASE + '/landing/shot-today-m.webp', m_ask: BASE + '/landing/shot-ask-m.webp',
      errBars: E ? [...E.days].reverse().map((d) => ({ h: d.failed ? Math.max(8, (d.failed / d.checked / worst) * 100) + '%' : '6%', bg: d.failed ? '#FF9A9C' : '#82CBD0', title: `${d.date}: ${d.failed} of ${d.checked} failed` })) : [],
      errFrom: E ? E.from : '', errTo: E ? E.to : '', errLabel: E ? `${E.claims_failed} of ${E.claims_checked} figures failed their check, ${E.from} to ${E.to}.` : 'Error rate loading',
      answer, asks: ['Its style', 'Price drops 20%', 'Everyone is buying'].map((t, i) => ({ t, on: i === S.ask ? 'true' : 'false', pick: () => { this.quiet(); this.setState({ ask: i }); } })),
      stats: ST.map((x, i) => ({ n: x[0], t: x[1], src: x[2], on: i === S.stat ? 'true' : 'false', pick: () => this.setState({ stat: i, at: null }) })),
      statHref: ST[S.stat][3], statCta: ST[S.stat][4], isG: S.stat === 0, isC: S.stat === 1, isI: S.stat === 2, read, sx: (f || 0) * 100 + '%', so: f === null ? 0 : 0.8,
      scan: (e) => { const r = e.currentTarget.getBoundingClientRect(); this.setState({ at: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) }); }, unscan: () => this.setState({ at: null }),
      offers: [['1 month free', 'For anyone who wants to try it.'], ['1 year free', 'For early users with a GlassBox account.']].map(([n, t], i) => ({ n, t, sel: i === S.offer, on: i === S.offer ? 'true' : 'false', pick: () => this.setState({ offer: i }) })),
      mail: S.mail, typeMail: (e) => this.setState({ mail: e.target.value, bad: false }), nlForm: !S.sent, nlDone: S.sent, nlEarly: early, nlTerm: early ? 'free year' : 'free month', nlBtn: early ? 'Start my free year' : 'Start my free month',
      nlNote: S.bad ? 'Enter an email address like name@example.com.' : 'No card needed. Every email has an unsubscribe link.', nlColor: S.bad ? 'var(--loss)' : 'var(--ink2)',
      nlSend: (e) => { e.preventDefault(); const ok = /^\S+@\S+\.\S+$/.test(S.mail.trim()); this.setState(ok ? { sent: true, bad: false } : { bad: true }); if (ok) this.say('coin', 1); }, nlBack: () => this.setState({ sent: false }),
      line, mq: S.play ? 'running' : 'paused', w0: place(0), w1: place(1), w2: place(2), winText: W[S.win][1], winHref: W[S.win][2], winCta: W[S.win][3],
      tabs: W.map((w, i) => ({ t: w[0], on: i === S.win ? 'true' : 'false', pick: () => this.setState({ win: i }) })),
      theme,
      toggleTheme: () => { const n = theme === 'dark' ? 'light' : 'dark'; this.setState({ theme: n }); document.documentElement.dataset.theme = n; try { localStorage.setItem('gb-theme', n); } catch (e) {} },
      metrics: M.map((m, i) => ({ ...m, on: i === this.state.metric ? 'true' : 'false', pick: () => this.setState({ metric: i }) })),
      open: M[this.state.metric],
      cards, lens: cur, live: S.play ? 'off' : 'polite',
      groups: [['All', 'All 8'], ['Value', 'Value'], ['Quant', 'Quant'], ['Macro', 'Macro'], ['Multi', 'Multi-strategy']].map(([k, t]) => ({ t, on: k === S.group ? 'true' : 'false', pick: () => { this.quiet(); this.setState({ group: k, lens: k === 'All' || cur.g === k ? S.lens : S.order.find((i) => LENSES[i].g === k) }); } })),
      prev: () => { this.step(-1); this.clash(-1); }, next: () => { this.step(1); this.clash(1); }, sndShow: !!S.snd,
      togglePlay: () => this.setState({ play: !S.play }), playLabel: S.play ? 'Pause' : 'Play',
      hold: () => { this.held = true; }, release: () => { this.held = false; },
      down: (e) => { this.x0 = e.clientX; this.dragged = false; },
      up: (e) => { const dx = e.clientX - (this.x0 ?? e.clientX); if (Math.abs(dx) > 40) { this.dragged = true; this.step(dx < 0 ? 1 : -1); this.clash(dx < 0 ? 1 : -1); setTimeout(() => { this.dragged = false; }, 60); } },
      shuffle: () => {
        const o = [...S.order]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
        const first = o[0] === S.lens ? o[1] : o[0]; this.quiet();
        if (this.still()) { this.setState({ order: o, group: 'All', lens: first }); return; }
        this.clash(1, true); this.setState({ deal: true, group: 'All' }); clearTimeout(this.dealT);
        this.dealT = setTimeout(() => this.setState({ order: o, lens: first, deal: false }), 520);
      },
      speakLabel: S.talking ? 'Stop' : 'Hear this agent',
      speak: () => { if (S.talking) { this.quiet(); return; } try { const u = new SpeechSynthesisUtterance(cur.name + '. ' + answer); u.pitch = cur.pitch; u.rate = cur.rate; u.onend = u.onerror = () => this.setState({ talking: false }); speechSynthesis.cancel(); speechSynthesis.speak(u); this.setState({ talking: true }); } catch (e) {} }
    };
  }
  render() {
    const { answer, asks, cards, down, errBars, errFrom, errLabel, errTo, groups, hold, isC, isG, isI, line, live, m_ask, m_today, m_track_record, metrics, mosFlip, mosHit, mosIcon, mosLabel, mosOk, mq, next, open, playLabel, prev, read, release, scan, shuffle, sndFlip, sndLabel, sndOn, sndShow, so, speak, speakLabel, statCta, statHref, stats, sx, tabs, theme, togglePlay, toggleTheme, unscan, up, w0, w1, w2, winCta, winHref, winText } = this.renderVals();
    return (
<>
<div className={"gb"} data-theme={theme}>
<div className="gb landing-nav" data-theme="dark">
<div className="wrap">
<header className={"topbar"}>
<a className={"mark"} href={BASE + "/"}>
<svg width={"36"} height={"36"} viewBox={"4 4 56 56"} fill={"none"} stroke={"currentColor"} strokeWidth={"7.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"} style={{color: "var(--brand)", flex: "none"}}>
<path d={"M50 18.4 32 8 11.2 20V44L32 56 52.8 44V31L34 41.8"}>
</path>
</svg>{"GlassBox"}</a>
<nav className={"links"} aria-label={"Main"}>
<a href={"#lenses"}>{"Agents"}</a>
<a href={"#product"}>{"Product"}</a>
<a href={"#how"}>{"How it works"}</a>
<a href={"#technology"}>{"Technology"}</a>
<a href={"#developers"}>{"Developers"}</a>
<a href={BASE + "/blog"}>{"Casebook"}</a>
<a href={BASE + "/api-docs"}>{"API"}</a>
</nav>
<button className={"icon-btn"} onClick={toggleTheme} aria-label={"Switch between light and dark"}>
<svg width={"20"} height={"20"} viewBox={"0 0 20 20"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} aria-hidden={"true"}>
<circle cx={"10"} cy={"10"} r={"7"}>
</circle>
<path d={"M10 3a7 7 0 0 1 0 14z"} fill={"currentColor"}>
</path>
</svg>
</button>
<a className={"btn quiet"} href={BASE + "/login"}>{"Sign in"}</a>
<a className={"btn"} href={BASE + "/signup"}>{"Create account"}</a>
</header>
</div>
</div>
<div className={"gb heroband"} data-theme={"dark"}>
<img className={"tower"} src={BASE + "/landing/4c245b6749.jpg"} alt={""} />
<div className={"shade"}>
</div>
<div className={"wrap"} style={{position: "relative"}}>

<section className={"hero"}>
<div style={{display: "flex", flexDirection: "column", gap: "26px", alignItems: "flex-start"}}>
<h1 aria-label={"See inside every stock score."}>
<span aria-hidden={"true"}>{line.map((w, i_w) => (<Fragment key={i_w}>
<span className={"w"} style={{display: w.disp}}>{w.c.map((c, i_c) => (<Fragment key={i_c}>
<span className={w.cls} style={{animationDelay: c.t}}>{c.l}</span>
</Fragment>))}</span>
</Fragment>))}</span>
</h1>
<div style={{maxWidth: "32em"}}>
<p style={{fontSize: "25px", lineHeight: "1.3", fontWeight: "600", color: "#fff"}}>{"Seven AI agents vote. An eighth, the decision maker, settles it. You check the numbers."}</p>
<p style={{fontSize: "19px", color: "#D3DEDF", marginTop: "12px"}}>{"The decision maker is a fixed, confidence-weighted vote, not another AI. Every call is paper traded in public, so the record shows whether the committee works, and you can build your own committee."}</p>
</div>
<div style={{display: "flex", flexWrap: "wrap", gap: "12px"}}>
<a className={"btn"} href={BASE + "/signup"}>{"Create a free account "}<svg width={"16"} height={"16"} viewBox={"0 0 20 20"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M7.5 4.5 13 10l-5.5 5.5"}>
</path>
</svg>
</a>
<a className={"btn quiet"} href={"#open-a-score"}>{"Open a sample score"}</a>
</div>
<p className={"small"} style={{color: "#B9C8CA"}}>{"Free research preview. No card needed. Simulated research, not investment advice."}</p>
<div style={{display: "flex", flexWrap: "wrap", gap: "8px 24px", alignItems: "center", marginTop: "-10px"}}>
<button type={"button"} data-snd="" className={"pill sndp"} aria-pressed={sndOn} onClick={sndFlip}>
<svg width={"20"} height={"20"} viewBox={"0 0 20 20"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M3 8v4h3l4 3.300V4.700L6 8z"}>
</path>
<path className={"s-on"} d={"M13 7.500a3.500 3.500 0 0 1 0 5M15.300 5.200a6.700 6.700 0 0 1 0 9.600"}>
</path>
<path className={"s-off"} d={"M13.500 8l4 4M17.500 8l-4 4"}>
</path>
</svg>{sndLabel}</button>
<a href={BASE + "/error-rate"} style={{color: "#82CBD0", padding: "10px 0"}}>{"See how often a number is wrong"}</a>
</div>
</div>
<div id={"lenses"} style={{minWidth: "0"}}>
<div className={"deck"} role={"group"} aria-roledescription={"carousel"} aria-label={"Investing lenses"} onMouseEnter={hold} onMouseLeave={release} onFocus={hold} onBlur={release} onPointerDown={down} onPointerUp={up}>{cards.map((c, i_c) => (<Fragment key={i_c}>
<button className={"lc"} style={{transform: c.tf, opacity: c.op, zIndex: c.z, pointerEvents: c.pe, filter: c.fl}} tabIndex={c.tab} aria-hidden={c.hid} aria-current={c.on} onClick={c.pick}>
<span className={"lp"}>
<img src={c.img} alt={""} draggable={"false"} />
<span className={"mood"}>{c.mood}</span>
</span>
<span className={"ln"}>{c.name}</span>
<span className={"muted lw"}>{c.who}</span>
<span className={"lm"}>
<span >{"Growth"}</span>
<strong >{c.growth}</strong>
<i >
<b style={{width: c.gw, background: "var(--brand)"}}>
</b>
</i>
<span >{"Risk"}</span>
<strong >{c.risk}</strong>
<i >
<b style={{width: c.rw, background: "var(--attn)"}}>
</b>
</i>
</span>
</button>
</Fragment>))}</div>
<div style={{display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center", alignItems: "center"}}>
<button className={"icon-btn"} onClick={prev} aria-label={"Previous agent"}>
<svg width={"20"} height={"20"} viewBox={"0 0 20 20"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M12.500 4.500 7 10l5.500 5.500"}>
</path>
</svg>
</button>
<button className={"pill"} style={{minWidth: "104px", justifyContent: "center"}} onClick={togglePlay}>{playLabel}</button>
<button className={"icon-btn"} onClick={next} aria-label={"Next agent"}>
<svg width={"20"} height={"20"} viewBox={"0 0 20 20"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M7.500 4.500 13 10l-5.500 5.500"}>
</path>
</svg>
</button>
<button className={"pill"} onClick={speak}>
<svg width={"20"} height={"20"} viewBox={"0 0 20 20"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M3 8v4h3l4 3.300V4.700L6 8zM13 7.500a3.500 3.500 0 0 1 0 5M15.300 5.200a6.700 6.700 0 0 1 0 9.600"}>
</path>
</svg>{speakLabel}</button>
<button className={"btn"} style={{background: "#82CBD0", color: "#0A1517"}} onClick={shuffle}>
<svg width={"20"} height={"20"} viewBox={"0 0 20 20"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M2.500 5.500h2.800c4.500 0 5 9 9.500 9h2.500M2.500 14.500h2.800c1.700 0 2.900-1.300 3.800-2.900M11 8.400c.9-1.600 2-2.900 3.800-2.900h2.500M15.200 3.200l2.300 2.300-2.300 2.300M15.200 12.200l2.300 2.300-2.300 2.300"}>
</path>
</svg>{"Shuffle"}</button>
</div>
<div style={{display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center", marginTop: "12px"}}>{groups.map((g, i_g) => (<Fragment key={i_g}>
<button className={"pill"} aria-pressed={g.on} onClick={g.pick}>{g.t}</button>
</Fragment>))}</div>
<div className={"reply"}>
<div role={"group"} aria-label={"Ask every agent the same thing"} className={"asks"}>{asks.map((a, i_a) => (<Fragment key={i_a}>
<button className={"ask"} aria-pressed={a.on} onClick={a.pick}>{a.t}</button>
</Fragment>))}</div>
<p aria-live={live}>{answer}</p>
</div>
</div>
</section>
</div>
<div className={"strip"} aria-label={"Built with"}>
<p >{"Built with"}</p>
<div className={"belt"}>
<ul style={{animationPlayState: mq}}>
<li >
<img src={BASE + "/landing/5e7e345428.svg"} alt={""} />{"Google Gemini"}</li>
<li >
<img src={BASE + "/landing/90da64cc19.svg"} alt={""} />{"Next.js"}</li>
<li >
<img src={BASE + "/landing/f1366c7f33.svg"} alt={""} />{"OpenRouter"}</li>
<li >
<img src={BASE + "/landing/f27bb97c07.svg"} alt={""} />{"Neon"}</li>
<li >
<img src={BASE + "/landing/5ebe5c962c.svg"} alt={""} />{"React"}</li>
<li >
<img src={BASE + "/landing/a579a97565.svg"} alt={""} />{"Groq"}</li>
<li >
<img src={BASE + "/landing/cfae6a0545.svg"} alt={""} />{"Google Cloud"}</li>
<li >
<img src={BASE + "/landing/46dc45b28f.svg"} alt={""} />{"Python"}</li>
<li >
<img src={BASE + "/landing/75663ed0be.svg"} alt={""} />{"ElevenLabs"}</li>
<li >
<img src={BASE + "/landing/30eea4fa29.svg"} alt={""} />{"GitHub"}</li>
<li >
<img src={BASE + "/landing/3141927231.svg"} alt={""} />{"FastAPI"}</li>
<li >
<img src={BASE + "/landing/1b9d84b69b.svg"} alt={""} />{"Docker"}</li>
<li >
<img src={BASE + "/landing/9fca9f261c.svg"} alt={""} />{"LangGraph"}</li>
<li >
<img src={BASE + "/landing/1cafb36ae6.svg"} alt={""} />{"Tailwind CSS"}</li>
<li >
<img src={BASE + "/landing/f7f5928b6c.svg"} alt={""} />{"Caddy"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/5e7e345428.svg"} alt={""} />{"Google Gemini"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/90da64cc19.svg"} alt={""} />{"Next.js"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/f1366c7f33.svg"} alt={""} />{"OpenRouter"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/f27bb97c07.svg"} alt={""} />{"Neon"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/5ebe5c962c.svg"} alt={""} />{"React"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/a579a97565.svg"} alt={""} />{"Groq"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/cfae6a0545.svg"} alt={""} />{"Google Cloud"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/46dc45b28f.svg"} alt={""} />{"Python"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/75663ed0be.svg"} alt={""} />{"ElevenLabs"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/30eea4fa29.svg"} alt={""} />{"GitHub"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/3141927231.svg"} alt={""} />{"FastAPI"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/1b9d84b69b.svg"} alt={""} />{"Docker"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/9fca9f261c.svg"} alt={""} />{"LangGraph"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/1cafb36ae6.svg"} alt={""} />{"Tailwind CSS"}</li>
<li aria-hidden={"true"}>
<img src={BASE + "/landing/f7f5928b6c.svg"} alt={""} />{"Caddy"}</li>
</ul>
</div>
</div>
</div>
<div className={"wrap"}>
<main >
<section className={"sec"} id={"product"} style={{borderTop: "0", overflow: "hidden"}}>
<div style={{display: "flex", flexDirection: "column", gap: "14px", alignItems: "center", textAlign: "center"}}>
<h2 style={{maxWidth: "18em"}}>{"Three places to check the thinking"}</h2>
<p className={"muted"} style={{fontSize: "19px", maxWidth: "36em"}}>{winText}</p>
<div style={{display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center", marginTop: "8px"}} role={"group"} aria-label={"Product screens"}>{tabs.map((t, i_t) => (<Fragment key={i_t}>
<button className={"pill"} aria-pressed={t.on} onClick={t.pick}>{t.t}</button>
</Fragment>))}</div>
</div>
<div className={"stage"}>
<div className={"win"} style={{transform: w0.tf, zIndex: w0.z, opacity: w0.op}} aria-hidden={"true"} {...{ inert: "" }}>
<div className={"bar"}>
<i >
</i>
<i >
</i>
<i >
</i>
</div>
<div className={"view"}>
<div className={"page"}>
<picture >
<source media={"(max-width: 760px)"} srcSet={m_track_record} />
<img className={"shot"} src={BASE + "/landing/shot-track-record.webp"} alt={""} />
</picture>
</div>
</div>
</div>
<div className={"win"} style={{transform: w1.tf, zIndex: w1.z, opacity: w1.op}} aria-hidden={"true"} {...{ inert: "" }}>
<div className={"bar"}>
<i >
</i>
<i >
</i>
<i >
</i>
</div>
<div className={"view"}>
<div className={"page"}>
<picture >
<source media={"(max-width: 760px)"} srcSet={m_today} />
<img className={"shot"} src={BASE + "/landing/shot-today.webp"} alt={""} />
</picture>
</div>
</div>
</div>
<div className={"win"} style={{transform: w2.tf, zIndex: w2.z, opacity: w2.op}} aria-hidden={"true"} {...{ inert: "" }}>
<div className={"bar"}>
<i >
</i>
<i >
</i>
<i >
</i>
</div>
<div className={"view"}>
<div className={"page"}>
<picture >
<source media={"(max-width: 760px)"} srcSet={m_ask} />
<img className={"shot"} src={BASE + "/landing/shot-ask.webp"} alt={""} />
</picture>
</div>
</div>
</div>
</div>
<div style={{display: "flex", justifyContent: "center", marginTop: "30px"}}>
<a className={"btn quiet"} href={winHref}>{winCta}{" "}<svg width={"16"} height={"16"} viewBox={"0 0 20 20"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M7.5 4.5 13 10l-5.5 5.5"}>
</path>
</svg>
</a>
</div>
</section>
<section className={"sec"} id={"open-a-score"}>
<p className="small"><a href="https://www.sec.gov/edgar/browse/?CIK=320193" target="_blank" rel="noopener noreferrer">Browse Apple filings on SEC EDGAR</a></p>
<div className={"opengrid"}>
<div style={{display: "flex", flexDirection: "column", gap: "18px"}}>
<h2 >{"Then open any number and check it"}</h2>
<p style={{fontSize: "19px", maxWidth: "32em"}}>{"Every score breaks down into the figures behind it. Pick one to read what it means, how it was worked out and where the data came from."}</p>
</div>
<div style={{position: "relative", overflow: "hidden", borderRadius: "32px", background: "var(--sea)", color: "var(--on-sea)"}} className={"herobox"}>
<svg viewBox={"0 0 640 260"} preserveAspectRatio={"none"} aria-hidden={"true"} style={{position: "absolute", left: "0", right: "0", bottom: "0", width: "100%", height: "58%"}}>
<path d={"M0 92C90 40 150 44 236 86S410 150 500 92 600 50 640 62V260H0z"} fill={"#1F4B50"} opacity={".55"}>
</path>
<path d={"M0 150C80 112 170 118 262 152S440 200 528 150 612 122 640 128V260H0z"} fill={"#2F7379"} opacity={".38"}>
</path>
<path d={"M0 206C110 176 190 182 290 208S480 238 560 208 622 192 640 194V260H0z"} fill={"#82CBD0"} opacity={".32"}>
</path>
</svg>
<div className={"pane"} style={{position: "relative", borderRadius: "22px", border: "1px solid rgba(234,246,243,.42)", background: "rgba(12,18,20,.72)", display: "flex", flexDirection: "column", gap: "22px", boxShadow: "inset 0 1px 0 rgba(255,255,255,.35)"}}>
<div style={{display: "flex", justifyContent: "space-between", gap: "16px", alignItems: "flex-start"}}>
<div >
<h2 style={{fontSize: "25px"}}>{"Apple"}</h2>
<p className={"small"} style={{color: "var(--on-sea2)"}}>{"AAPL, example reading"}</p>
</div>
<div style={{textAlign: "right"}}>
<div className={"num"} style={{fontSize: "56px"}}>{"8.4"}</div>
<p className={"small"} style={{color: "var(--on-sea2)"}}>{"Risk score"}</p>
</div>
</div>
<div >
<p className={"small"} style={{color: "var(--on-sea2)", marginBottom: "10px"}}>{"Pick a number to open it"}</p>
<div style={{display: "flex", flexWrap: "wrap", gap: "10px"}}>{metrics.map((m, i_m) => (<Fragment key={i_m}>
<button className={"metric"} aria-pressed={m.on} onClick={m.pick}>
<span className={"num"} style={{display: "block", fontSize: "28px"}}>{m.value}</span>
<span style={{fontSize: "15px", lineHeight: "1.3", display: "block", marginTop: "6px"}}>{m.name}</span>
</button>
</Fragment>))}</div>
</div>
<dl className={"trace"} aria-live={"polite"} style={{margin: "0", display: "flex", flexDirection: "column", gap: "14px", minHeight: "190px"}}>
<div >
<dt >{"In plain words"}</dt>
<dd style={{fontSize: "19px", lineHeight: "1.4"}}>{open.plain}</dd>
</div>
<div >
<dt >{"Formula"}</dt>
<dd >{open.formula}</dd>
</div>
<div >
<dt >{"Raw data from"}</dt>
<dd >{open.source}</dd>
</div>
</dl>
</div>
</div>
</div>
</section>
<section className={"sec"}>
<div className={"split"} style={{gap: "56px"}}>
<div style={{display: "flex", flexDirection: "column", gap: "22px", alignItems: "flex-start"}}>
<a className={"btn quiet"} href={BASE + "/blog"}>{"Open the Casebook"}</a>
</div>
<div style={{display: "flex", flexDirection: "column", gap: "22px"}}>
<p >{"Every trading day, seven AI analysts and three quant models give their view on the same 15 stocks and funds. Their calls are published before anyone knows how they turn out, and the wrong ones stay up."}</p>
<div >
<div role={"img"} aria-label={"105 analyst opinions: 2 buy, 5 sell, 98 hold"} style={{display: "flex", gap: "2px", height: "22px", borderRadius: "7px", overflow: "hidden"}}>
<span style={{flex: "2", background: "var(--brand)"}}>
</span>
<span style={{flex: "5", background: "var(--loss)"}}>
</span>
<span style={{flex: "98", background: "var(--edge)"}}>
</span>
</div>
<div style={{display: "flex", flexWrap: "wrap", gap: "8px 24px", marginTop: "12px"}}>
<span className={"up"} style={{fontWeight: "600"}}>{"▲ 2 buy"}</span>
<span className={"down"} style={{fontWeight: "600"}}>{"▼ 5 sell"}</span>
<span className={"muted"}>{"98 hold, out of 105 opinions"}</span>
</div>
</div>
</div>
</div>
</section>
<div className={"gb databand"} data-theme={"dark"} id={"record"}>
<section className={"wrap"} aria-label={"The record in numbers"}>
<h2 >{"The whole record, misses included"}</h2>
<div className={"tiles"} role={"group"} aria-label={"Choose a chart"}>{stats.map((s, i_s) => (<Fragment key={i_s}>
<button className={"tile"} aria-pressed={s.on} onClick={s.pick}>
<span className={"num big"}>{s.n}</span>
<span className={"cap"}>{s.t}</span>
<span className={"src"}>{s.src}</span>
</button>
</Fragment>))}</div>
<p className={"read"} aria-live={"off"}>{read}</p>{isG ? (<>
<div className={"rung"}>
<div className={"rplot"} role={"img"} aria-label={"Growth of $100. GlassBox reached $234 and the market $213. All but the last 68 trading days are a backtest."} onPointerMove={scan} onPointerLeave={unscan}>
<svg viewBox={"0 0 1000 300"} preserveAspectRatio={"none"} aria-hidden={"true"}>
<path d={"M0 281.8H1000M0 190.9H1000M0 100.0H1000M0 9.1H1000"} fill={"none"} stroke={"#EEF4F4"} strokeWidth={"1"} strokeOpacity={"0.13"} vectorEffect={"non-scaling-stroke"}>
</path>
<path d={"M0.0 281.8H241.5M241.9 281.8H289.3M315.2 281.8H324.5M342.3 281.8H960.0M43.0 272.7H237.8M259.0 272.7H281.7M345.4 272.7H960.0M72.1 263.6H224.9M266.6 263.6H271.3M348.6 263.6H350.7M371.4 263.6H960.0M94.0 254.5H218.9M394.6 254.5H960.0M135.4 245.5H181.2M205.1 245.5H211.7M401.6 245.5H960.0M140.8 236.4H148.5M164.9 236.4H169.7M416.1 236.4H455.7M458.6 236.4H464.8M473.3 236.4H960.0M426.6 227.3H430.7M480.2 227.3H960.0M493.1 218.2H960.0M512.0 209.1H960.0M530.2 200.0H548.6M554.3 200.0H960.0M561.2 190.9H960.0M574.0 181.8H960.0M585.7 172.7H595.1M605.8 172.7H710.7M715.9 172.7H960.0M622.2 163.6H707.8M720.3 163.6H960.0M640.3 154.5H704.8M722.9 154.5H960.0M645.0 145.5H697.0M725.8 145.5H960.0M657.1 136.4H661.6M665.1 136.4H693.9M730.0 136.4H960.0M678.6 127.3H689.4M745.6 127.3H960.0M752.9 118.2H960.0M766.1 109.1H960.0M778.9 100.0H960.0M783.4 90.9H960.0M797.2 81.8H871.1M874.3 81.8H960.0M804.7 72.7H812.3M823.9 72.7H867.0M879.5 72.7H960.0M882.8 63.6H960.0M886.5 54.5H960.0M897.2 45.5H910.4M915.4 45.5H960.0M931.7 36.4H960.0M958.4 27.3H960.0"} fill={"none"} stroke={"#82CBD0"} strokeWidth={"2"} strokeOpacity={"1"} vectorEffect={"non-scaling-stroke"}>
</path>
<path d={"M960.0 281.8H1000.0M960.0 272.7H1000.0M960.0 263.6H1000.0M960.0 254.5H1000.0M960.0 245.5H1000.0M960.0 236.4H1000.0M960.0 227.3H1000.0M960.0 218.2H1000.0M960.0 209.1H1000.0M960.0 200.0H1000.0M960.0 190.9H1000.0M960.0 181.8H1000.0M960.0 172.7H1000.0M960.0 163.6H1000.0M960.0 154.5H1000.0M960.0 145.5H1000.0M960.0 136.4H1000.0M960.0 127.3H1000.0M960.0 118.2H1000.0M960.0 109.1H1000.0M960.0 100.0H1000.0M960.0 90.9H1000.0M960.0 81.8H1000.0M960.0 72.7H1000.0M960.0 63.6H1000.0M960.0 54.5H992.5M993.7 54.5H1000.0M960.0 45.5H986.1M997.2 45.5H1000.0M960.0 36.4H982.7M960.0 27.3H977.9"} fill={"none"} stroke={"#FFC56B"} strokeWidth={"3"} strokeOpacity={"1"} vectorEffect={"non-scaling-stroke"}>
</path>
<path d={"M0.0 281.8L6.7 278.2L13.4 276.9L20.1 271.5L26.8 276.9L33.6 269.3L40.3 269.1L47.0 258.9L53.7 258.7L60.4 259.1L67.1 257.5L73.8 254.9L80.5 253.1L87.2 249.1L94.0 247.5L100.7 245.6L107.4 242.9L114.1 241.6L120.8 247.3L127.5 248.7L134.2 240.0L140.9 232.9L147.7 231.5L154.4 239.6L161.1 235.6L167.8 226.7L174.5 237.3L181.2 239.1L187.9 242.4L194.6 246.5L201.3 247.6L208.1 235.5L214.8 243.1L221.5 250.9L228.2 263.8L234.9 257.1L241.6 277.1L248.3 273.5L255.0 274.4L261.7 263.3L268.5 253.8L275.2 257.1L281.9 263.6L288.6 275.8L295.3 276.4L302.0 280.2L308.7 277.5L315.4 266.0L322.1 263.3L328.9 272.0L335.6 270.2L342.3 267.8L349.0 253.6L355.7 258.0L362.4 260.0L369.1 266.4L375.8 256.5L382.6 254.4L389.3 253.5L396.0 254.7L402.7 251.1L409.4 242.5L416.1 241.3L422.8 235.5L429.5 231.6L436.2 237.5L443.0 240.2L449.7 236.0L456.4 243.5L463.1 243.5L469.8 249.5L476.5 241.6L483.2 232.2L489.9 230.9L496.6 220.7L503.4 224.2L510.1 216.2L516.8 211.8L523.5 209.6L530.2 204.2L536.9 199.1L543.6 197.1L550.3 206.9L557.0 206.9L563.8 191.8L570.5 195.5L577.2 185.3L583.9 183.5L590.6 174.5L597.3 184.7L604.0 184.5L610.7 174.5L617.4 178.2L624.2 169.3L630.9 165.6L637.6 165.1L644.3 158.5L651.0 158.7L657.7 150.5L664.4 160.9L671.1 155.3L677.9 149.6L684.6 149.6L691.3 152.9L698.0 165.3L704.7 170.5L711.4 201.1L718.1 196.7L724.8 170.7L731.5 154.7L738.3 154.0L745.0 153.3L751.7 140.4L758.4 136.4L765.1 134.2L771.8 127.5L778.5 127.5L785.2 119.3L791.9 116.7L798.7 117.1L805.4 105.5L812.1 107.5L818.8 114.2L825.5 106.7L832.2 105.8L838.9 104.9L845.6 105.1L852.3 104.4L859.1 108.7L865.8 111.5L872.5 123.1L879.2 111.1L885.9 92.9L892.6 81.1L899.3 77.1L906.0 68.9L912.8 73.3L919.5 70.9L926.2 75.6L932.9 67.5L939.6 59.6L946.3 62.5L953.0 67.6L959.7 64.0L966.4 60.4L973.2 58.9L979.9 65.5L986.6 88.0L993.3 94.9L1000.0 75.6"} fill={"none"} stroke={"#EEF4F4"} strokeWidth={"2"} strokeOpacity={"1"} vectorEffect={"non-scaling-stroke"}>
</path>
</svg>
<span className={"yl"} style={{top: "93.9%"}}>{"$100"}</span>
<span className={"yl"} style={{top: "63.6%"}}>{"$150"}</span>
<span className={"yl"} style={{top: "33.3%"}}>{"$200"}</span>
<span className={"yl"} style={{top: "3.0%"}}>{"$250"}</span>
<span className={"scan"} style={{left: sx, opacity: so}}>
</span>
<span className={"flag"} style={{left: "96%", top: "0"}}>
</span>
</div>
<div className={"rx"}>
<span >{"Backtest"}</span>
<span >{"Live, 68 days"}</span>
</div>
<div className={"rleg"}>
<span >
<i style={{background: "#82CBD0"}}>
</i>{"GlassBox, backtest"}</span>
<span >
<i style={{background: "#FFC56B"}}>
</i>{"GlassBox, live"}</span>
<span >
<i style={{background: "#EEF4F4"}}>
</i>{"The market (SPY)"}</span>
</div>
</div>
</>) : null}{isC ? (<>
<div className={"rung"}>
<div className={"rplot"} role={"img"} aria-label={errLabel} style={{display: "flex", alignItems: "flex-end", gap: "3px"}}>{errBars.map((b, i_b) => (<Fragment key={i_b}>
<span title={b.title} style={{flex: "1", borderRadius: "2px 2px 0 0", height: b.h, background: b.bg}}>
</span>
</Fragment>))}</div>
<div className={"rx"}>
<span >{errFrom}</span>
<span >{errTo}</span>
</div>
<div className={"rleg"}>
<span >
<i style={{background: "#82CBD0"}}>
</i>{"No failed figure that day"}</span>
<span >
<i style={{background: "#FF9A9C"}}>
</i>{"Some figures failed (taller is worse)"}</span>
</div>
</div>
</>) : null}{isI ? (<>
<div className={"rung"}>
<div className={"rplot"} role={"img"} aria-label={"Consumer price inflation, year on year, 2000 to September 2026. It peaked at 9.0% in 2022 and is now 3.7%."} onPointerMove={scan} onPointerLeave={unscan}>
<svg viewBox={"0 0 1000 300"} preserveAspectRatio={"none"} aria-hidden={"true"}>
<path d={"M0 163.6H1000M0 89.3H1000M0 14.9H1000"} fill={"none"} stroke={"#EEF4F4"} strokeWidth={"1"} strokeOpacity={"0.13"} vectorEffect={"non-scaling-stroke"}>
</path>
<path d={"M0 238.0H1000"} fill={"none"} stroke={"#EEF4F4"} strokeWidth={"1"} strokeOpacity={"0.5"} vectorEffect={"non-scaling-stroke"}>
</path>
<path d={"M0.0 231.8H334.7M367.5 231.8H562.6M593.7 231.8H763.5M765.2 231.8H1000.0M0.0 225.6H334.0M367.8 225.6H561.7M596.6 225.6H761.3M766.7 225.6H1000.0M0.0 219.4H333.3M368.2 219.4H560.6M599.3 219.4H760.6M768.4 219.4H1000.0M0.0 213.2H332.6M368.6 213.2H515.5M518.3 213.2H559.2M600.6 213.2H603.8M609.4 213.2H618.7M622.8 213.2H759.9M771.2 213.2H1000.0M0.0 207.0H74.8M79.9 207.0H87.7M92.3 207.0H332.1M368.9 207.0H391.4M393.7 207.0H396.5M409.0 207.0H497.5M499.8 207.0H513.0M520.6 207.0H528.9M530.6 207.0H557.8M625.0 207.0H759.3M774.0 207.0H780.2M785.3 207.0H1000.0M0.0 200.8H72.9M83.1 200.8H85.7M94.4 200.8H253.4M254.4 200.8H331.8M369.3 200.8H390.5M411.4 200.8H469.1M471.1 200.8H495.5M502.6 200.8H511.3M523.4 200.8H527.1M532.2 200.8H555.8M626.6 200.8H714.7M715.8 200.8H758.6M791.3 200.8H1000.0M0.0 194.6H70.5M101.7 194.6H153.1M156.8 194.6H252.1M255.8 194.6H331.5M369.7 194.6H389.6M414.2 194.6H463.9M474.1 194.6H486.3M489.7 194.6H493.9M505.3 194.6H509.1M534.0 194.6H548.2M633.8 194.6H653.6M658.6 194.6H713.1M719.9 194.6H728.5M732.0 194.6H736.3M743.1 194.6H757.7M793.4 194.6H1000.0M0.0 188.4H67.5M103.3 188.4H124.2M130.0 188.4H142.2M146.2 188.4H150.7M158.2 188.4H250.8M257.2 188.4H284.5M285.6 188.4H331.2M370.2 188.4H388.7M416.0 188.4H462.4M477.2 188.4H481.0M535.9 188.4H544.4M635.9 188.4H650.7M662.3 188.4H711.6M745.3 188.4H756.7M794.1 188.4H1000.0M0.0 182.2H65.0M106.6 182.2H122.0M135.4 182.2H139.1M159.6 182.2H250.4M258.6 182.2H262.1M264.9 182.2H282.7M286.4 182.2H330.9M371.1 182.2H378.6M381.5 182.2H384.0M417.7 182.2H460.9M637.7 182.2H648.1M680.0 182.2H707.5M748.3 182.2H755.8M794.9 182.2H1000.0M0.0 176.0H63.3M109.9 176.0H121.1M161.0 176.0H250.0M267.1 176.0H280.6M287.3 176.0H330.6M372.0 176.0H377.0M419.3 176.0H458.5M639.4 176.0H645.3M686.8 176.0H700.5M751.2 176.0H753.6M795.7 176.0H926.7M929.4 176.0H945.8M954.2 176.0H973.6M978.3 176.0H1000.0M0.0 169.8H56.2M112.7 169.8H120.2M162.2 169.8H170.8M176.6 169.8H201.8M205.0 169.8H249.6M269.2 169.8H270.3M288.1 169.8H330.3M372.8 169.8H374.0M420.9 169.8H456.0M642.0 169.8H643.1M689.4 169.8H697.4M796.4 169.8H923.4M934.8 169.8H943.9M959.4 169.8H968.2M979.2 169.8H1000.0M1.5 163.6H43.8M44.1 163.6H54.6M114.8 163.6H119.2M164.2 163.6H168.5M177.8 163.6H187.1M190.5 163.6H199.8M206.5 163.6H249.2M289.1 163.6H330.0M422.7 163.6H451.7M796.9 163.6H918.1M964.7 163.6H965.7M980.1 163.6H1000.0M3.3 157.4H8.4M13.2 157.4H42.3M47.3 157.4H52.8M179.1 157.4H185.5M195.2 157.4H198.2M207.9 157.4H248.8M290.1 157.4H329.7M424.6 157.4H446.7M797.5 157.4H880.3M883.4 157.4H893.4M898.5 157.4H900.6M906.8 157.4H915.1M981.0 157.4H1000.0M4.8 151.2H7.4M14.5 151.2H20.1M35.2 151.2H40.9M49.6 151.2H50.7M180.9 151.2H183.2M209.2 151.2H218.9M223.3 151.2H230.8M233.3 151.2H248.4M291.1 151.2H329.4M429.5 151.2H442.9M798.0 151.2H879.6M885.5 151.2H891.6M982.5 151.2H990.4M998.1 151.2H1000.0M210.3 145.0H218.2M224.5 145.0H227.9M236.3 145.0H247.9M292.1 145.0H329.1M435.7 145.0H439.5M798.6 145.0H878.9M984.1 145.0H989.3M211.0 138.8H217.4M238.6 138.8H246.4M293.1 138.8H306.7M312.0 138.8H328.5M799.1 138.8H878.1M986.1 138.8H988.2M211.8 132.6H216.6M294.2 132.6H296.1M300.2 132.6H301.8M314.1 132.6H327.8M799.8 132.6H877.3M212.5 126.4H215.1M315.0 126.4H327.2M800.8 126.4H876.3M315.9 120.2H326.5M801.8 120.2H875.4M317.0 114.0H325.6M803.2 114.0H871.2M318.3 107.9H323.4M805.2 107.9H808.8M813.5 107.9H870.5M815.6 101.7H869.7M816.5 95.5H869.0M817.3 89.3H868.0M818.2 83.1H865.9M819.4 76.9H861.6M820.6 70.7H860.5M822.5 64.5H859.5M825.1 58.3H858.3M827.1 52.1H857.1M829.2 45.9H855.8M831.0 39.7H854.0M832.3 33.5H836.8M837.2 33.5H849.1M833.5 27.3H834.5M839.7 27.3H846.2M841.6 21.1H844.6"} fill={"none"} stroke={"#82CBD0"} strokeWidth={"2"} strokeOpacity={"1"} vectorEffect={"non-scaling-stroke"}>
</path>
<path d={"M343.5 244.2H366.7M346.0 250.4H366.0M349.2 256.6H365.3M351.0 262.8H364.7M354.3 269.0H364.0M355.4 275.2H360.4M356.5 281.4H358.7"} fill={"none"} stroke={"#FF9A9C"} strokeWidth={"2"} strokeOpacity={"1"} vectorEffect={"non-scaling-stroke"}>
</path>
</svg>
<span className={"yl"} style={{top: "79.3%"}}>{"0%"}</span>
<span className={"yl"} style={{top: "54.5%"}}>{"3%"}</span>
<span className={"yl"} style={{top: "29.8%"}}>{"6%"}</span>
<span className={"yl"} style={{top: "5.0%"}}>{"9%"}</span>
<span className={"scan"} style={{left: sx, opacity: so}}>
</span>
<span className={"flag"} style={{left: "84.3%", top: "5.1%"}}>
</span>
</div>
<div className={"rx"}>
<span >{"2000"}</span>
<span >{"September 2026"}</span>
</div>
<div className={"rleg"}>
<span >
<i style={{background: "#82CBD0"}}>
</i>{"Prices rising"}</span>
<span >
<i style={{background: "#FF9A9C"}}>
</i>{"Prices falling"}</span>
</div>
</div>
</>) : null}<a className={"btn quiet"} href={statHref}>{statCta}</a>
</section>
</div>
<section className={"sec"} id={"how"}>
<h2 style={{maxWidth: "16em"}}>{"From raw filing to plain English, with every step on show"}</h2>
<ol className={"g3"} style={{listStyle: "none", padding: "0", margin: "40px 0 0"}}>
<li style={{borderTop: "3px solid var(--brand)", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "10px"}}>
<h3 style={{fontSize: "24px"}}>{"1. Fetch the data"}</h3>
<p >Company figures come from <a href="https://www.sec.gov/edgar/search/" target="_blank" rel="noopener noreferrer">public SEC filings on EDGAR</a>. Prices come from Yahoo Finance, and economic data from FRED, the US Treasury and BLS.</p>
</li>
<li style={{borderTop: "3px solid var(--brand)", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "10px"}}>
<h3 style={{fontSize: "24px"}}>{"2. Explain the math"}</h3>
<p >{"Fixed formulas work out the risk numbers. AI only writes the summary, and each figure it uses links back to its source."}</p>
</li>
<li style={{borderTop: "3px dashed var(--edge)", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "10px"}}>
<h3 style={{fontSize: "24px"}}>{"3. Check the numbers"}</h3>
<p >{"Each figure is checked against a saved copy of its source, and the "}<a href={BASE + "/error-rate"}>{"error rate is public"}</a>{"."}</p>
<p >
{"Numbers in the written sentences are checked too, and the misses are counted there. What a sentence means is not checked."}
</p>
</li>
</ol>
</section>
<section className={"sec"} id={"technology"} style={{paddingTop: "56px"}}>
<div style={{display: "flex", flexDirection: "column", gap: "12px", maxWidth: "44em"}}>
<h2 >{"The technology behind GlassBox"}</h2>
<p >{"The AI, voice, hosting and database services GlassBox runs on or can connect to."}</p>
</div>
<div style={{marginTop: "32px"}}>
<div className={"tgroup"}>
<h3 style={{fontSize: "20px"}}>{"AI and voice"}</h3>
<div className={"twall"}>
<div className={"tw"}>
<span className={"tlogo"}>
<img src={BASE + "/landing/e07a9b1939.svg"} alt={""} style={{width: "32px", height: "32px", objectFit: "contain", display: "block"}} />
</span>
<p style={{fontWeight: "600", lineHeight: "1.25", minWidth: "0"}}>{"Google Gemini"}</p>
</div>
<div className={"tw"}>
<span className={"tlogo"}>
<img src={BASE + "/landing/2fb0fa15e0.svg"} alt={""} style={{width: "32px", height: "32px", objectFit: "contain", display: "block"}} />
</span>
<p style={{fontWeight: "600", lineHeight: "1.25", minWidth: "0"}}>{"OpenRouter"}</p>
</div>
<div className={"tw"}>
<span className={"tlogo"}>
<img src={BASE + "/landing/67f38cb495.svg"} alt={""} style={{width: "32px", height: "32px", objectFit: "contain", display: "block"}} />
</span>
<p style={{fontWeight: "600", lineHeight: "1.25", minWidth: "0"}}>{"Groq"}</p>
</div>
<div className={"tw"}>
<span className={"tlogo"}>
<img src={BASE + "/landing/b813481386.svg"} alt={""} style={{width: "32px", height: "32px", objectFit: "contain", display: "block"}} />
</span>
<p style={{fontWeight: "600", lineHeight: "1.25", minWidth: "0"}}>{"ElevenLabs"}</p>
</div>
</div>
</div>
<div className={"tgroup"}>
<h3 style={{fontSize: "20px"}}>{"Hosting and database"}</h3>
<div className={"twall"}>
<div className={"tw"}>
<span className={"tlogo"}>
<img src={BASE + "/landing/85e21b7eca.svg"} alt={""} style={{width: "32px", height: "32px", objectFit: "contain", display: "block"}} />
</span>
<p style={{fontWeight: "600", lineHeight: "1.25", minWidth: "0"}}>{"Neon"}</p>
</div>
<div className={"tw"}>
<span className={"tlogo"}>
<img src={BASE + "/landing/5cf4ebd0c1.svg"} alt={""} style={{width: "32px", height: "32px", objectFit: "contain", display: "block"}} />
</span>
<p style={{fontWeight: "600", lineHeight: "1.25", minWidth: "0"}}>{"Google Cloud"}</p>
</div>
<div className={"tw"}>
<span className={"tlogo"}>
<img src={BASE + "/landing/59634ad6f5.svg"} alt={""} style={{width: "32px", height: "32px", objectFit: "contain", display: "block"}} />
</span>
<p style={{fontWeight: "600", lineHeight: "1.25", minWidth: "0"}}>{"GitHub"}</p>
</div>
<div className={"tw"}>
<span className={"tlogo"}>
<img src={BASE + "/landing/5f17d2ea2e.svg"} alt={""} style={{width: "32px", height: "32px", objectFit: "contain", display: "block"}} />
</span>
<p style={{fontWeight: "600", lineHeight: "1.25", minWidth: "0"}}>{"Caddy"}</p>
</div>
<div className={"tw"}>
<span className={"tlogo"}>
<img src={BASE + "/landing/163a3dc32f.svg"} alt={""} style={{width: "32px", height: "32px", objectFit: "contain", display: "block"}} />
</span>
<p style={{fontWeight: "600", lineHeight: "1.25", minWidth: "0"}}>{"Docker"}</p>
</div>
</div>
</div>
</div>
<p className={"small muted"} style={{marginTop: "18px"}}>{"Model providers GlassBox supports: Google Gemini, OpenRouter, Groq, Cerebras, GitHub Models, Qwen, DeepSeek, xAI Grok, Anthropic Claude, Ollama, vLLM, and any OpenAI-compatible gateway such as OmniRoute or LiteLLM. Not all are switched on; each needs its own key or server."}</p>
<p className={"small muted"} style={{marginTop: "18px"}}>{"Independent use of their public services and open-source software. No partnership or endorsement is implied. Names and logos belong to their owners."}</p>
</section>
<section className={"sec"} id={"developers"} style={{paddingTop: "56px"}}>
<div style={{display: "flex", flexDirection: "column", gap: "12px", maxWidth: "44em"}}>
<h2 >{"For developers"}</h2>
<p >{"Use GlassBox from your own code or AI assistant."}</p>
</div>
<div className={"twall"} style={{marginTop: "32px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))"}}>
<div className={"tw"} style={{flexDirection: "column", alignItems: "flex-start", gap: "8px"}}>
<h3 style={{fontSize: "18px"}}>{"1. Create a key"}</h3>
<p>{"Sign up with your email, then make a key on the Developers page. It reads only your own data."}</p>
<a className={"btn quiet"} href={BASE + "/signup"}>{"Create account"}</a>
</div>
<div className={"tw"} style={{flexDirection: "column", alignItems: "flex-start", gap: "8px"}}>
<h3 style={{fontSize: "18px"}}>{"2. REST API"}</h3>
<p>{"Swap the key for a 15-minute read-only token. The docs are open to everyone; keys are made on the Developers page."}</p>
<a className={"btn quiet"} href={BASE + "/api-docs"}>{"Read the API docs"}</a>
</div>
<div className={"tw"} style={{flexDirection: "column", alignItems: "flex-start", gap: "8px"}}>
<h3 style={{fontSize: "18px"}}>{"3. MCP server"}</h3>
<p>{"Read the casebook and error rate from your AI assistant. Read-only, no key needed."}</p>
<a className={"btn quiet"} href={BASE + "/glassbox_mcp.py"}>{"Get the MCP file"}</a>
</div>
</div>
</section>
<section className={"sec"} id={"creator"}>
<div className={"who"}>
<img src={BASE + "/landing/c4674e51fc.webp"} alt={"Portrait of Shreyash Gondane"} width={"148"} height={"148"} />
<div style={{display: "flex", flexDirection: "column", gap: "14px", alignItems: "flex-start"}}>
<h2 >{"Who built this"}</h2>
<p style={{fontSize: "19px", maxWidth: "36em"}}>{"I'm Shreyash Gondane, a software engineer and independent researcher in the New York area. I built GlassBox so anyone can see how an AI reaches a stock call, including the ones it gets wrong."}</p>
<nav aria-label={"Shreyash Gondane"} style={{display: "flex", flexWrap: "wrap", gap: "4px 28px"}}>
<a href={"https://shreyashgondane.com/"} target={"_blank"} rel={"noopener"} style={{padding: "10px 0"}}>{"Website"}</a>
<a href={"https://www.linkedin.com/in/shreyash130197"} target={"_blank"} rel={"noopener"} style={{padding: "10px 0"}}>{"LinkedIn"}</a>
<a href={"https://github.com/Shreyasg13"} target={"_blank"} rel={"noopener"} style={{padding: "10px 0"}}>{"GitHub"}</a>
</nav>
</div>
</div>
</section>
<section className={"sec"} id={"free"}>
<h2 >{"What you get today, and what is still coming"}</h2>
<div className={"g2"} style={{marginTop: "36px", gap: "56px"}}>
<div >
<h3 style={{fontSize: "22px", paddingBottom: "12px"}}>{"Ready now, free"}</h3>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"5 stock checks per account, with the raw data on show"}</p>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"Daily committee research on 15 stocks and funds"}</p>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"A paper-trading record you can compare with the market"}</p>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"Your own committee: choose the members, write up to 3 agents of your own, and see its paper record"}</p>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"A public error rate for the numbers"}</p>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"A Monte Carlo range for your committee’s paper portfolio: possible paths drawn from its past days, not a forecast"}</p>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"Paper results for a taxable and a tax-sheltered account (IRA, 401k, Roth)"}</p>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"Economy charts: inflation, S&P 500 momentum (RSI) and the index after inflation"}</p>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"Each committee call is added to a tamper-evident log"}</p>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"Read-only API keys and an MCP server"}</p>
</div>
<div >
<h3 style={{fontSize: "22px", paddingBottom: "12px"}}>{"In development"}</h3>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"Independent audit badge on every summary"}</p>
<p style={{borderTop: "1px solid var(--line)", padding: "14px 0"}}>{"A daily history for agents you write yourself"}</p>
</div>
</div>
</section>
<section style={{borderRadius: "32px", background: "var(--sea)", color: "var(--on-sea)", display: "flex", flexWrap: "wrap", overflow: "hidden", alignItems: "stretch"}}>
<div style={{flex: "1 1 320px", padding: "56px 40px", display: "flex", flexDirection: "column", gap: "22px", alignItems: "flex-start", justifyContent: "center"}}>
<h2 style={{fontSize: "42px"}}>{"Check a stock you know well."}</h2>
<p style={{color: "var(--on-sea2)", fontSize: "19px", maxWidth: "30em"}}>{"GlassBox covers 15 stocks and funds today. Start with one you follow, so you can judge whether the explanation holds up."}</p>
<a className={"btn"} style={{background: "#82CBD0", color: "#0A1517"}} href={BASE + "/signup"}>{"Create a free account"}</a>
</div>
<div className={"ctaart"} style={{flex: "1 1 320px", minWidth: "0", position: "relative"}}>
<img src={BASE + "/landing/1fb1afe81a.webp"} alt={"Roman-style mosaic: Mars, the Roman god of war, steps out of a glass box with a glowing sword and a shield marked AI. He fights Risk, a red five-headed Hydra, to guard a treasure chest marked Stocks that overflows with gold and gems"} style={{position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 50%"}} />
<canvas className={"mos-c"} aria-hidden={"true"} onClick={mosHit}>
</canvas>{mosOk ? (<>
<button type={"button"} className={"mos-b"} onClick={mosFlip} aria-label={mosLabel}>
<span className={mosIcon} aria-hidden={"true"}>
</span>
</button>
</>) : null}<button type={"button"} data-snd="" className={"mos-b mos-s"} onClick={sndFlip} aria-pressed={sndOn} aria-label={"Sound"}>
<svg width={"22"} height={"22"} viewBox={"0 0 20 20"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M3 8v4h3l4 3.300V4.700L6 8z"}>
</path>
<path className={"s-on"} d={"M13 7.500a3.500 3.500 0 0 1 0 5M15.300 5.200a6.700 6.700 0 0 1 0 9.600"}>
</path>
<path className={"s-off"} d={"M13.500 8l4 4M17.500 8l-4 4"}>
</path>
</svg>
</button>
</div>
</section>
</main>{sndShow ? (<>
<button type={"button"} data-snd="" className={"sndf"} aria-label={"Turn sound off"} onClick={sndFlip}>
<svg width={"22"} height={"22"} viewBox={"0 0 20 20"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M3 8v4h3l4 3.300V4.700L6 8zM13 7.500a3.500 3.500 0 0 1 0 5M15.300 5.200a6.700 6.700 0 0 1 0 9.600"}>
</path>
</svg>
</button>
</>) : null}<footer style={{padding: "44px 0 56px", display: "flex", flexDirection: "column", gap: "18px"}}>
<nav aria-label={"Footer"} style={{display: "flex", flexWrap: "wrap", gap: "4px 28px"}}>
<a href={BASE + "/blog"} style={{padding: "10px 0"}}>{"Casebook"}</a>
<a href={BASE + "/privacy"} style={{padding: "10px 0"}}>
{"Privacy"}
</a>
<a href={BASE + "/error-rate"} style={{padding: "10px 0"}}>{"Error rate"}</a>
<a href={"https://github.com/Shreyasg13/glassbox-trading-agents"} target={"_blank"} rel={"noopener"} style={{padding: "10px 0"}}>{"GitHub"}</a>
<a href={"https://shreyashgondane.com/"} style={{padding: "10px 0"}}>{"Contact"}</a>
</nav>
<p className={"small muted"} style={{maxWidth: "62em"}}>{"Lens readings are samples out of 100, and the replies are written examples of each style, not advice. Portraits are ancient marbles from The Metropolitan Museum of Art (public domain), not the investors named. No investor or firm named here is affiliated with GlassBox or endorses it."}</p>
<p className={"small muted"} style={{maxWidth: "62em"}}>{"Created by "}<a href={"https://shreyashgondane.com/"} target={"_blank"} rel={"noopener"}>{"Shreyash Gondane"}</a>{". GlassBox is a free, non-commercial research preview: simulated paper trading on a fixed list of stocks and funds. It is not investment advice. It is an independent, unpaid project and is not affiliated with or endorsed by any employer."}</p>
</footer>
</div>
</div>
</>
    );
  }
}
