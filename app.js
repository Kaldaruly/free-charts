{
  const LW = window.LightweightCharts, D = window.Drawings;
  const HL = "https://api.hyperliquid.xyz/info";
  const LIST_MS = 5 * 60 * 1000, LIVE_MS = 15 * 1000, TZ = -new Date().getTimezoneOffset() * 60;
  const IV = { "1m": 6e4, "3m": 18e4, "5m": 3e5, "15m": 9e5, "30m": 18e5, "1h": 36e5, "2h": 72e5, "4h": 144e5, "8h": 288e5, "12h": 432e5, "1d": 864e5, "3d": 2592e5, "1w": 6048e5, "1M": 2592e6 };
  const IV_RU = { "1m": "1м", "3m": "3м", "5m": "5м", "15m": "15м", "30m": "30м", "1h": "1ч", "2h": "2ч", "4h": "4ч", "8h": "8ч", "12h": "12ч", "1d": "1Д", "3d": "3Д", "1w": "1Н", "1M": "1М" };
  const IV_FAV = ["1m", "5m", "15m", "1h", "4h", "1d", "1w"];
  const IV_TV = { "1m": "1", "3m": "3", "5m": "5", "15m": "15", "30m": "30", "1h": "60", "2h": "120", "4h": "240", "8h": "480", "12h": "720", "1d": "D", "3d": "3D", "1w": "W", "1M": "M" };
  const RANGES = [["1Д", 864e2, "1m"], ["5Д", 5 * 864e2, "5m"], ["1М", 30 * 864e2, "30m"], ["3М", 90 * 864e2, "1h"], ["6М", 180 * 864e2, "4h"],
                  ["YTD", null, "1d"], ["1Г", 365 * 864e2, "1d"], ["5Л", 5 * 365 * 864e2, "1w"], ["Все", Infinity, "1w"]];
  const CTYPES = [["candles", "Японские свечи", "M5 6v12M5 9h-1.5v6H5M13 3v15M11.5 6h3v8h-3z"], ["hollow", "Пустые свечи", "M5 6v12M3.5 9h3v6h-3zM13 3v15M11.5 6h3v8h-3z"],
                  ["ha", "Heikin Ashi", "M4 5v10M3 7h2v5H3zM9 3v13M8 5h2v8H8zM14 6v10M13 8h2v6h-2z"], ["bars", "Бары", "M5 4v11M3 6h2M5 12h2M12 3v12M10 5h2M12 10h2"],
                  ["line", "Линия", "M2 14l4-5 4 3 6-8"], ["area", "С областями", "M2 14l4-5 4 3 6-8v12H2z"]];
  const COLORS = ["#2962ff", "#ff9800", "#e91e63", "#00bcd4", "#9c27b0", "#ffeb3b", "#4caf50", "#ff5722"];
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const ICO = {
    eye: '<svg viewBox="0 0 18 18"><path d="M1.5 9S4 4 9 4s7.5 5 7.5 5S14 14 9 14 1.5 9 1.5 9zM9 7a2 2 0 110 4 2 2 0 010-4z"/></svg>',
    eyeOff: '<svg viewBox="0 0 18 18"><path d="M1.5 9S4 4 9 4s7.5 5 7.5 5S14 14 9 14 1.5 9 1.5 9zM3 3l12 12"/></svg>',
    gear: '<svg viewBox="0 0 18 18"><path d="M9 6.5a2.5 2.5 0 110 5 2.5 2.5 0 010-5zM9 2v2M9 14v2M2 9h2M14 9h2M4 4l1.4 1.4M12.6 12.6L14 14M4 14l1.4-1.4M12.6 5.4L14 4"/></svg>',
    x: '<svg viewBox="0 0 18 18"><path d="M4 4l10 10M14 4L4 14"/></svg>',
    lock: '<svg viewBox="0 0 18 18" class="s"><path d="M4 8h10v8H4zM6 8V5.5a3 3 0 016 0V8"/></svg>',
    unlock: '<svg viewBox="0 0 18 18" class="s"><path d="M4 8h10v8H4zM6 8V5.5a3 3 0 015.6-1.5"/></svg>',
    clone: '<svg viewBox="0 0 18 18" class="s"><path d="M6 6h9v9H6zM3 12V3h9"/></svg>',
    trash: '<svg viewBox="0 0 18 18" class="s"><path d="M3 5h12M7 5V3h4v2M5 5l1 10h6l1-10"/></svg>',
    text: '<svg viewBox="0 0 18 18" class="s"><path d="M4 4h10M9 4v11"/></svg>',
    more: '<svg viewBox="0 0 18 18" class="s"><path d="M4 9h.01M9 9h.01M14 9h.01" stroke-width="3"/></svg>',
    magnet: '<path d="M8 6v8a6 6 0 0012 0V6h-4v8a2 2 0 01-4 0V6zM8 10h4M16 10h4"/>',
    lockAll: '<path d="M8 13h12v10H8zM10.5 13v-3a3.5 3.5 0 017 0v3"/>',
    eyeAll: '<path d="M4 14s4-6 10-6 10 6 10 6-4 6-10 6S4 14 4 14z"/><circle cx="14" cy="14" r="3"/>',
    trashAll: '<path d="M7 9h14M11 9V6h6v3M9 9l1.5 14h7L19 9"/>',
    ruler: '<path d="M4 18L18 4l6 6L10 24zM9 13l2 2M12 10l2 2M15 7l2 2"/>',
  };

  // ---------- состояние ----------
  let custom = store.get("fc_custom", []);
  const defCell = s => ({ symbol: s, mode: "own", inds: [], vol: true });
  let state = store.get("fc_state2", {
    layout: 1, active: 0, interval: "15m",
    cells: [defCell("NASDAQ:NVDA"), defCell("BINANCE:BTCUSDT.P"), defCell("NASDAQ:SNDK"), defCell("BINANCE:ETHUSDT.P")]
  });
  if (!IV[state.interval]) state.interval = "15m";
  state.ctype = state.ctype || "candles";
  state.scale = state.scale ?? (state.log ? 1 : 0);
  state.settings = { up: "#089981", down: "#f23645", bg: "#0f0f0f", grid: true, ...(state.settings || {}) };
  state.lastTool = state.lastTool || {};
  state.cells.forEach(c => {
    if (c.vol == null) c.vol = true;
    c.inds.forEach(x => {
      if (!x.id) x.id = Math.random().toString(36).slice(2, 10);
      if (!state.v12) { // раньше по умолчанию было 20 и Stoch 14/3/3 — сохраняем то, что у тебя уже стоит
        if (["SMA", "EMA", "WMA", "SMMA", "HMA", "DEMA", "TEMA"].includes(x.type) && x.params.period == null) x.params.period = 20;
        if (x.type === "STOCH" && x.params.smooth == null) x.params.smooth = 3;
        if (x.type === "KC" && x.params.atrLength == null) x.params.atrLength = 10;
      }
    });
  });
  state.v12 = true;
  window.FC_TZ = TZ;
  let drawStore = store.get("fc_draw", {});
  let tab = "Все", query = "", prices = {}, nextAt = 0, tool = "cursor", magnet = !!state.magnet, lockAll = false, hideAll = false;
  let drawStyle = { color: "#2962ff", width: 2 };
  const cells = [];

  const all = () => [...window.TICKERS, ...custom.map(t => ({ ...t, custom: true }))];
  const groups = () => [...new Set(all().map(t => t.group || "Другое"))];
  const save = () => store.set("fc_state2", state);
  const tick = sym => all().find(t => t.tv === sym) || {};
  const coinFor = sym => tick(sym).hl;
  const short = sym => sym.split(":").pop();
  const activeCell = () => cells[state.active];
  const acfg = () => state.cells[state.active];
  const toast = t => { const el = $("toast"); el.textContent = t; el.style.display = "block"; clearTimeout(toast.h); toast.h = setTimeout(() => el.style.display = "none", 2200); };

  // запросы с повтором: биржи иногда отвечают 429 (слишком часто) или 5xx
  async function fetchRetry(url, opt, tries = 4) {
    for (let k = 0; ; k++) {
      try {
        const r = await fetch(url, opt);
        if (r.ok) return r;
        if (k >= tries - 1 || !(r.status === 429 || r.status === 418 || r.status >= 500)) throw new Error(url.split("?")[0] + " " + r.status);
      } catch (e) { if (k >= tries - 1) throw e; }
      await new Promise(res => setTimeout(res, 500 * 2 ** k + Math.random() * 300));
    }
  }
  async function hl(body) {
    const r = await fetchRetry(HL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return r.json();
  }
  async function candles(coin, iv, startTime) {
    const raw = await hl({ type: "candleSnapshot", req: { coin, interval: iv, startTime: Math.max(0, startTime), endTime: Date.now() } });
    const splits = (all().find(t => t.hl === coin)?.splits || []).map(s => ({ at: Date.parse(s.at), k: s.ratio }));
    return raw.map(c => {
      let o = +c.o, h = +c.h, l = +c.l, cl = +c.c, v = +c.v;
      for (const s of splits) {
        if (c.t + IV[iv] <= s.at) { o /= s.k; h /= s.k; l /= s.k; cl /= s.k; v *= s.k; }
        else if (c.t < s.at) {
          const m = Math.min(o, h, l, cl) * s.k / 2, f = x => x > m ? x / s.k : x;
          o = f(o); h = f(h); l = f(l); cl = f(cl); h = Math.max(h, o, cl); l = Math.min(l, o, cl);
        }
      }
      return { time: c.t / 1000 + TZ, open: o, high: h, low: l, close: cl, volume: v };
    });
  }
  function heikin(b) {
    const out = [];
    b.forEach((x, i) => {
      const close = (x.open + x.high + x.low + x.close) / 4, open = i ? (out[i - 1].open + out[i - 1].close) / 2 : (x.open + x.close) / 2;
      out.push({ ...x, open, close, high: Math.max(x.high, open, close), low: Math.min(x.low, open, close) });
    });
    return out;
  }

  // ---------- длинная история (data/*.json, обновляет GitHub Actions) ----------
  const histCache = {};
  function loadHist(sym) {
    const id = sym.replace(":", "_");
    if (!(id in histCache)) histCache[id] = fetch(`data/${id}.json?h=${new Date().toISOString().slice(0, 13)}`).then(r => r.ok ? r.json() : null).catch(() => null);
    return histCache[id];
  }
  function histBars(json, iv, anchor) {
    const ms = IV[iv], src = ms >= 864e5 ? json.d : ms >= 36e5 ? json.h : null;
    if (!src || !src.length) return [];
    const P = ms / 1000, out = [];
    for (const [t, o, h, l, c, v] of src) {
      let key;
      if (iv === "1M") { const d = new Date(t * 1000); key = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 1000; }
      else key = anchor + Math.floor((t - anchor) / P) * P;
      const last = out[out.length - 1];
      if (last && last.key === key) { last.high = Math.max(last.high, h); last.low = Math.min(last.low, l); last.close = c; last.volume += v; }
      else out.push({ key, open: o, high: h, low: l, close: c, volume: v });
    }
    return out.map(b => ({ time: b.key + TZ, open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume }));
  }
  const median = a => { const s = a.filter(v => v > 0).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
  function mergeHistory(hb, hlBars) {
    if (!hb.length) return hlBars;
    if (!hlBars.length) return hb;
    const old = hb.filter(b => b.time < hlBars[0].time);
    if (!old.length) return hlBars;
    const mo = median(old.slice(-30).map(b => b.volume)), mn = median(hlBars.slice(0, 30).map(b => b.volume));
    if (mo && mn) old.forEach(b => b.volume *= mn / mo);
    return old.concat(hlBars);
  }

  // ---------- крипта: данные прямо с биржи из символа (BINANCE:…USDT.P, BYBIT:…), как в TradingView ----------
  const BY_IV = { "1m": "1", "3m": "3", "5m": "5", "15m": "15", "30m": "30", "1h": "60", "2h": "120", "4h": "240", "12h": "720", "1d": "D", "1w": "W", "1M": "M" };
  function exOf(sym) {
    const [ex, raw = ""] = sym.split(":"), perp = raw.endsWith(".P"), base = raw.replace(/\.P$/, "");
    return ex === "BINANCE" ? { kind: "binance", sym: base, perp, name: "Binance" } : ex === "BYBIT" ? { kind: "bybit", sym: base, perp, name: "Bybit" } : null;
  }
  const toBar = (t, o, h, l, c, v) => ({ time: t / 1000 + TZ, open: +o, high: +h, low: +l, close: +c, volume: +v });
  async function exKlines(x, iv, count) {
    if (x.kind === "bybit" && !BY_IV[iv]) { // у Bybit нет 8ч и 3Д — собираем из 4ч / 1Д, бары с 00:00 UTC
      const base = iv === "8h" ? "4h" : "1d", k = IV[iv] / IV[base], P = IV[iv] / 1000;
      const src = await exKlines(x, base, count * k);
      return toBarsAgg(src, P);
    }
    let out = [], end = Date.now();
    while (out.length < count) {
      const need = count - out.length;
      let rows;
      if (x.kind === "binance") {
        const lim = Math.min(need, x.perp ? 1500 : 1000);
        const url = (x.perp ? "https://fapi.binance.com/fapi/v1/klines" : "https://api.binance.com/api/v3/klines") + `?symbol=${x.sym}&interval=${iv}&limit=${lim}&endTime=${end}`;
        const r = await fetchRetry(url);
        rows = (await r.json()).map(k => [k[0], k[1], k[2], k[3], k[4], k[5]]);
        if (!rows.length) break;
        out = rows.concat(out); end = rows[0][0] - 1;
        if (rows.length < lim) break;
      } else {
        const lim = Math.min(need, 1000);
        const url = `https://api.bybit.com/v5/market/kline?category=${x.perp ? "linear" : "spot"}&symbol=${x.sym}&interval=${BY_IV[iv]}&limit=${lim}&end=${end}`;
        const r = await fetchRetry(url);
        const j = await r.json(); rows = (j.result?.list || []).map(k => [+k[0], k[1], k[2], k[3], k[4], k[5]]).reverse();
        if (!rows.length) break;
        out = rows.concat(out); end = rows[0][0] - 1;
        if (rows.length < lim) break;
      }
    }
    const seen = new Set();
    return out.filter(k => !seen.has(k[0]) && seen.add(k[0])).sort((a, b) => a[0] - b[0]).map(k => toBar(...k));
  }
  // шаг цены инструмента — как на бирже (TradingView берёт его оттуда же)
  const tickCache = store.get("fc_ticks", {});
  let binanceInfo = {};
  const decOfTick = ts => { const v = +ts, s = String(v); return s.includes("e-") ? +s.split("e-")[1] : s.includes(".") ? s.split(".")[1].length : 0; };
  async function tickDec(sym) {
    if (isStock(sym)) return 2;
    const x = exOf(sym); if (!x) return null;
    const hit = tickCache[sym]; if (hit && Date.now() - hit.at < 864e5) return hit.d;
    let ts;
    if (x.kind === "binance") {
      const url = x.perp ? "https://fapi.binance.com/fapi/v1/exchangeInfo" : `https://api.binance.com/api/v3/exchangeInfo?symbol=${x.sym}`;
      binanceInfo[url] = binanceInfo[url] || fetch(url).then(r => r.json());
      const info = await binanceInfo[url];
      ts = info.symbols?.find(q => q.symbol === x.sym)?.filters.find(f => f.filterType === "PRICE_FILTER")?.tickSize;
    } else {
      const j = await fetch(`https://api.bybit.com/v5/market/instruments-info?category=${x.perp ? "linear" : "spot"}&symbol=${x.sym}`).then(r => r.json());
      ts = j.result?.list?.[0]?.priceFilter?.tickSize;
    }
    if (ts == null) return null;
    const d = decOfTick(ts); tickCache[sym] = { d, at: Date.now() }; store.set("fc_ticks", tickCache);
    return d;
  }

  function toBarsAgg(bars, P) {
    const out = [];
    for (const b of bars) {
      const t = b.time - TZ, key = Math.floor(t / P) * P + TZ, last = out[out.length - 1];
      if (last && last.time === key) { last.high = Math.max(last.high, b.high); last.low = Math.min(last.low, b.low); last.close = b.close; last.volume += b.volume; }
      else out.push({ ...b, time: key });
    }
    return out;
  }

  // ---------- акции: только основная сессия NASDAQ/NYSE (9:30–16:00 Нью-Йорк), как на TradingView ----------
  const STOCK_EX = new Set(["NASDAQ", "NYSE", "AMEX", "ARCA", "NYSEARCA", "BATS"]);
  const isStock = sym => STOCK_EX.has(sym.split(":")[0]);
  const nthSun = (y, m, n) => 1 + (7 - new Date(Date.UTC(y, m, 1)).getUTCDay()) % 7 + (n - 1) * 7;
  function nyOff(ms) { // смещение Нью-Йорка от UTC в часах (учёт летнего времени)
    const y = new Date(ms).getUTCFullYear();
    return ms >= Date.UTC(y, 2, nthSun(y, 2, 2), 7) && ms < Date.UTC(y, 10, nthSun(y, 10, 1), 6) ? -4 : -5;
  }
  // бакет сессии: для бара с началом t (UTC сек) -> начало бакета (UTC сек) или null вне сессии
  function sessKey(t, ivMin) {
    const off = nyOff(t * 1000), L = new Date(t * 1000 + off * 36e5), wd = L.getUTCDay();
    if (wd === 0 || wd === 6) return null;
    const min = L.getUTCHours() * 60 + L.getUTCMinutes();
    if (min < 570 || min >= 960) return null;
    const day = Date.UTC(L.getUTCFullYear(), L.getUTCMonth(), L.getUTCDate());
    if (ivMin >= 1440) return day / 1000; // дневные бары подписаны датой 00:00 UTC, как в истории
    return (day + (570 + Math.floor((min - 570) / ivMin) * ivMin) * 6e4 - off * 36e5) / 1000;
  }
  function bucketize(list, keyFn) { // list: [{t,o,h,l,c,v}] по возрастанию
    const out = [];
    for (const b of list) {
      const key = keyFn(b.t); if (key == null) continue;
      const last = out[out.length - 1];
      if (last && last.t === key) { last.h = Math.max(last.h, b.h); last.l = Math.min(last.l, b.l); last.c = b.c; last.v += b.v; }
      else out.push({ t: key, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v });
    }
    return out;
  }
  const fromHL = bars => bars.map(b => ({ t: b.time - TZ, o: b.open, h: b.high, l: b.low, c: b.close, v: b.volume }));
  const fromRows = rows => rows.map(r => ({ t: r[0], o: r[1], h: r[2], l: r[3], c: r[4], v: r[5] }));
  const toBars = list => list.map(b => ({ time: b.t + TZ, open: b.o, high: b.h, low: b.l, close: b.c, volume: b.v }));
  function aggDaily(daily, iv) {
    if (iv === "1d") return daily;
    const key = iv === "1w" ? t => t - ((new Date(t * 1000).getUTCDay() + 6) % 7) * 86400
      : iv === "1M" ? t => { const d = new Date(t * 1000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 1000; }
      : t => Math.floor(t / 259200) * 259200;
    return bucketize(daily, key);
  }
  function upsert(base, add, protectUntil = -Infinity) { // добавляет/заменяет бары по времени, не трогая base до protectUntil
    const m = new Map(base.map(b => [b.t, b]));
    for (const b of add) if (b.t > protectUntil) m.set(b.t, b);
    return [...m.values()].sort((x, y) => x.t - y.t);
  }
  function volScale(hist, hl) { // приводим объём перпа к объёму биржи по пересекающимся дням
    const hm = new Map(hist.map(b => [b.t, b.v])), r = [];
    for (const b of hl) if (hm.has(b.t) && b.v > 0) r.push(hm.get(b.t) / b.v);
    return r.length ? median(r) : 1;
  }
  async function stockData(c, coin, iv, hist) {
    const ivMin = IV[iv] / 6e4;
    if (ivMin <= 30) {
      const raw = coin ? await candles(coin, iv, Date.now() - IV[iv] * 4500).catch(() => []) : [];
      c.mode = "native";
      return toBars(bucketize(fromHL(raw), t => sessKey(t, ivMin)));
    }
    const hl15 = coin ? fromHL(await candles(coin, "15m", Date.now() - 52 * 864e5).catch(() => [])) : [];
    if (ivMin >= 1440) {
      let yd = hist ? fromRows(hist.d) : [];
      if (hist && hist.h && hist.h.length) { // если дневки Yahoo отстали, достраиваем дни из часовых
        const lastD = yd.length ? yd[yd.length - 1].t : -Infinity;
        yd = yd.concat(bucketize(fromRows(hist.h), t => sessKey(t, 1440)).filter(b => b.t > lastD));
      }
      const hd = bucketize(hl15, t => sessKey(t, 1440));
      c.volK = volScale(yd, hd); hd.forEach(b => b.v *= c.volK);
      c.lastHist = yd.length ? yd[yd.length - 1].t : -Infinity;
      c.daily = upsert(yd, hd, c.lastHist); c.mode = "daily";
      return toBars(aggDaily(c.daily, iv));
    }
    const yh = hist && hist.h ? bucketize(fromRows(hist.h), t => sessKey(t, ivMin)) : [], hh = bucketize(hl15, t => sessKey(t, ivMin));
    c.volK = volScale(yh, hh); hh.forEach(b => b.v *= c.volK);
    c.lastHist = yh.length ? yh[yh.length - 1].t : -Infinity; c.mode = "intra";
    return toBars(upsert(yh, hh, c.lastHist));
  }
  async function stockLive(c) {
    const iv = state.interval, ivMin = IV[iv] / 6e4;
    if (c.mode === "native") {
      const add = bucketize(fromHL(await candles(c.coin, iv, Date.now() - IV[iv] * 3)), t => sessKey(t, ivMin));
      return toBars(upsert(fromHL(c.bars), add));
    }
    const hl15 = fromHL(await candles(c.coin, "15m", Date.now() - (c.mode === "daily" ? 3 : 1) * 864e5));
    if (c.mode === "daily") {
      const hd = bucketize(hl15, t => sessKey(t, 1440)); hd.forEach(b => b.v *= c.volK || 1);
      c.daily = upsert(c.daily, hd, c.lastHist);
      return toBars(aggDaily(c.daily, iv));
    }
    const hh = bucketize(hl15, t => sessKey(t, ivMin)); hh.forEach(b => b.v *= c.volK || 1);
    return toBars(upsert(fromHL(c.bars), hh, c.lastHist));
  }

  // ---------- меню ----------
  const menuEl = $("menu");
  function openMenu(items, x, y) {
    menuEl.innerHTML = items.map((it, i) => it.sep ? "<hr>" : it.header ? `<div class="mh">${esc(it.header)}</div>` :
      `<div class="mi ${it.on ? "on" : ""} ${it.danger ? "danger" : ""}" data-i="${i}">${it.icon || ""}<span>${esc(it.label)}</span>${it.key ? `<span class="k">${esc(it.key)}</span>` : ""}</div>`).join("");
    menuEl.classList.add("open");
    const r = menuEl.getBoundingClientRect();
    menuEl.style.left = Math.min(x, innerWidth - r.width - 8) + "px";
    menuEl.style.top = Math.max(8, Math.min(y, innerHeight - r.height - 8)) + "px";
    menuEl.onclick = e => { const mi = e.target.closest(".mi"); if (!mi) return; closeMenu(); items[+mi.dataset.i].action(); };
  }
  function closeMenu() { menuEl.classList.remove("open"); }
  document.addEventListener("pointerdown", e => { if (!menuEl.contains(e.target)) closeMenu(); }, true);

  // ---------- диалоги ----------
  document.querySelectorAll(".modal").forEach(m => m.addEventListener("click", e => { if (e.target === m || e.target.closest("[data-close]")) m.classList.remove("open"); }));
  function formDialog(title, fields, onOk) {
    $("formTitle").textContent = title;
    $("formBody").innerHTML = fields.map((f, i) => `<label><span>${esc(f.label)}</span>${
      f.type === "color" ? `<input type="color" data-i="${i}" value="${esc(f.value)}">` :
      f.type === "check" ? `<input type="checkbox" data-i="${i}" ${f.value ? "checked" : ""}>` :
      f.type === "text" ? `<input type="text" data-i="${i}" value="${esc(f.value)}" style="flex:1;background:var(--bg);border:1px solid var(--line);border-radius:4px;padding:6px 8px">` :
      `<input type="number" step="any" data-i="${i}" value="${esc(f.value)}">`}</label>`).join("") || `<div style="color:var(--mute)">Нет параметров</div>`;
    $("formModal").classList.add("open");
    $("formOk").onclick = () => {
      const vals = fields.map((f, i) => { const el = $("formBody").querySelector(`[data-i="${i}"]`);
        return f.type === "check" ? el.checked : f.type === "number" || f.type == null ? +el.value : el.value; });
      $("formModal").classList.remove("open"); onOk(vals);
    };
  }

  // ---------- ячейка графика ----------
  function makeCell(i) {
    const el = document.createElement("div");
    el.className = "cell"; el.dataset.i = i;
    el.innerHTML = `<div class="box"></div><div class="legend"></div><div class="props"></div>`;
    el.addEventListener("pointerdown", () => setActive(i), true);
    $("charts").appendChild(el);
    const c = { i, el, box: el.querySelector(".box"), legend: el.querySelector(".legend"), props: el.querySelector(".props"), chart: null, bars: [], token: 0, ind: [] };
    c.legend.addEventListener("click", e => legendAction(c, e));
    c.props.addEventListener("click", e => propsAction(c, e));
    c.props.addEventListener("input", e => { if (e.target.type === "color" && c.draw) { c.draw.set({ color: e.target.value }); drawStyle.color = e.target.value; } });
    return c;
  }

  function destroy(c) {
    if (c.draw) { c.draw.destroy(); c.draw = null; }
    c.draws = []; c.paneCtrls = false; c.ex = null; c.mode = null; c.coin = null;
    if (c.chart) { c.chart.remove(); c.chart = null; }
    c.box.innerHTML = ""; c.legend.innerHTML = ""; c.legendKey = null; c.props.classList.remove("open"); c.bars = []; c.ind = []; c.token++;
    c.box.style.cursor = "";
  }

  function buildTV(c, cfg) {
    c.box.innerHTML = `<div id="tvw${c.i}" style="position:absolute;inset:0"></div>`;
    new TradingView.widget({
      container_id: "tvw" + c.i, autosize: true, symbol: cfg.symbol, interval: IV_TV[state.interval],
      timezone: "Asia/Almaty", theme: "dark", style: "1", locale: "ru", toolbar_bg: "#0f0f0f",
      allow_symbol_change: true, hide_side_toolbar: false, withdateranges: true
    });
  }

  function mainSeries(chart) {
    const t = state.ctype, { up, down } = state.settings;
    if (t === "bars") return chart.addSeries(LW.BarSeries, { upColor: up, downColor: down, thinBars: false });
    if (t === "line") return chart.addSeries(LW.LineSeries, { color: "#2962ff", lineWidth: 2 });
    if (t === "area") return chart.addSeries(LW.AreaSeries, { lineColor: "#2962ff", topColor: "rgba(41,98,255,.35)", bottomColor: "rgba(41,98,255,0)", lineWidth: 2 });
    if (t === "hollow") return chart.addSeries(LW.CandlestickSeries, { upColor: "rgba(0,0,0,0)", downColor: down, borderUpColor: up, borderDownColor: down, wickUpColor: up, wickDownColor: down });
    return chart.addSeries(LW.CandlestickSeries, { upColor: up, downColor: down, borderVisible: false, wickUpColor: up, wickDownColor: down });
  }

  function chartOptions() {
    const s = state.settings, g = s.grid ? "rgba(242,242,242,.06)" : "rgba(0,0,0,0)";
    return {
      layout: { background: { color: s.bg }, textColor: "#b2b5be", fontSize: 12, fontFamily: "-apple-system, BlinkMacSystemFont, 'Trebuchet MS', Roboto, sans-serif",
                panes: { separatorColor: "#2e2e2e", separatorHoverColor: "rgba(41,98,255,.3)", enableResize: true }, attributionLogo: true },
      grid: { vertLines: { color: g }, horzLines: { color: g } },
      crosshair: { mode: 0, vertLine: { color: "#9598a1", labelBackgroundColor: "#2a2e39" }, horzLine: { color: "#9598a1", labelBackgroundColor: "#2a2e39" } },
      rightPriceScale: { borderColor: "#2e2e2e", autoScale: true },
      timeScale: { borderColor: "#2e2e2e", timeVisible: true, rightOffset: 12, secondsVisible: false },
      localization: { locale: "ru-RU" },
    };
  }

  async function build(c) {
    destroy(c);
    const cfg = state.cells[c.i], coin = coinFor(cfg.symbol);
    if (c.i === state.active) updateHeader();
    if (cfg.mode === "tv") return buildTV(c, cfg);

    const chart = LW.createChart(c.box, { autoSize: true, ...chartOptions() });
    c.chart = chart; c.coin = coin;
    c.main = mainSeries(chart);
    c.vol = chart.addSeries(LW.HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false, visible: cfg.vol });
    chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
    chart.priceScale("right", 0).applyOptions({ mode: state.scale });

    c.ind = cfg.inds.map((inst, k) => {
      const def = window.INDICATORS[inst.type]; if (!def) return null;
      const pane = def.pane ? chart.addPane(true) : null;
      return { inst, def, pane, series: [], color: inst.color || COLORS[k % COLORS.length], k };
    }).filter(Boolean);
    const extra = c.ind.filter(x => x.pane).length;
    chart.panes()[0].setStretchFactor(extra ? Math.max(2, extra * 1.3) : 1);

    c.draws = []; c.paneCtrls = false;
    addCtrl(c, 0, c.main, cfg.symbol);
    c.draw = facade(c);
    chart.subscribeCrosshairMove(param => legend(c, param.time));

    c.legendKey = null; c.legend.innerHTML = `<div class="t"><b>${esc(short(cfg.symbol))}</b><span class="lbl">· ${IV_RU[state.interval]} · загрузка…</span></div>`;
    const token = c.token;
    try {
      const want = c.range && isFinite(c.range) ? Math.max(c.range * 1000 * 1.3, IV[state.interval] * 600) : IV[state.interval] * 4500;
      let bars;
      if (isStock(cfg.symbol)) {
        const hist = await loadHist(cfg.symbol);
        bars = await stockData(c, coin, state.interval, hist);
        if (token !== c.token) return;
        const useHist = hist && c.mode !== "native";
        c.src = (coin ? "Hyperliquid" : "") + (coin && useHist ? " + " : "") + (useHist ? "Yahoo" : "") + " · сессия США";
      } else if (exOf(cfg.symbol)) {
        const x = exOf(cfg.symbol), ivMs = IV[state.interval];
        const count = c.range && isFinite(c.range) ? Math.max(600, Math.ceil(c.range * 1000 / ivMs * 1.3))
          : ivMs >= 864e5 ? 20000 : 5000;
        bars = await exKlines(x, state.interval, count).catch(e => { console.warn(e); return []; });
        if (token !== c.token) return;
        c.mode = null; c.ex = x;
        c.src = x.name + (x.perp ? " · бессрочный фьючерс" : "");
        if (!bars.length && coin) { bars = await candles(coin, state.interval, Date.now() - want).catch(() => []); c.ex = null; c.src = "Hyperliquid"; }
      } else {
        const [hlBars, hist] = await Promise.all([coin ? candles(coin, state.interval, Date.now() - want).catch(() => []) : [], loadHist(cfg.symbol)]);
        if (token !== c.token) return;
        const anchor = hlBars.length ? hlBars[0].time - TZ : state.interval === "1w" ? 345600 : 0;
        const hb = hist ? histBars(hist, state.interval, anchor) : [];
        bars = mergeHistory(hb, hlBars); c.mode = null;
        c.src = hlBars.length && bars.length > hlBars.length ? "Hyperliquid + Yahoo" : hlBars.length ? "Hyperliquid" : "Yahoo (без онлайна)";
      }
      if (!bars.length) throw new Error("empty");
      c.dec = (await tickDec(cfg.symbol).catch(() => null)) ?? decimalsOf(bars);
      if (token !== c.token) return;
      const pf = { type: "price", precision: c.dec, minMove: +(10 ** -c.dec).toFixed(c.dec) };
      c.main.applyOptions({ priceFormat: pf });
      c.bars = bars; c.legendKey = null; render(c, true);
    } catch (e) {
      if (token !== c.token) return;
      destroy(c);
      const why = !coin && isStock(cfg.symbol) && IV[state.interval] < 36e5
        ? `У ${esc(short(cfg.symbol))} нет онлайн-источника — доступны таймфреймы от 1 часа (история биржи)`
        : `Не удалось загрузить ${esc(short(cfg.symbol))} на этом таймфрейме`;
      c.box.innerHTML = `<div class="msg">${why}<div style="display:flex;gap:8px;justify-content:center"><button class="btn pri" data-retry="${c.i}">Повторить</button><button class="btn" data-tv="${c.i}">Открыть в TradingView</button></div></div>`;
    }
    updateUndo();
  }

  function ser(bars, data, iv) {
    const out = [], n = bars.length;
    for (let i = 0; i < data.length; i++) {
      const v = data[i]; if (v == null || !isFinite(v)) continue;
      out.push({ time: i < n ? bars[i].time : bars[n - 1].time + (i - n + 1) * iv, value: v });
    }
    return out;
  }

  function render(c, fit) {
    const b = c.bars; if (!c.chart || !b.length) return;
    const iv = IV[state.interval] / 1000, { up, down } = state.settings;
    const shown = state.ctype === "ha" ? heikin(b) : b;
    c.shown = shown;
    if (state.ctype === "line" || state.ctype === "area") c.main.setData(shown.map(x => ({ time: x.time, value: x.close })));
    else c.main.setData(shown.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })));
    const ua = up + "73", da = down + "73";
    c.vol.setData(b.map(x => ({ time: x.time, value: x.volume, color: x.close >= x.open ? ua : da })));
    for (const x of c.ind) {
      let outs;
      try { outs = x.def.calc(shown, { ...x.def.params, ...x.inst.params }); } catch (e) { console.warn(x.inst.type, e); continue; }
      x.outs = outs;
      outs.forEach((o, k) => {
        if (!x.series[k]) {
          const color = k === 0 ? (x.inst.color || o.color || x.color) : (o.color || COLORS[(x.k + k) % COLORS.length]);
          if (k === 0) x.color = color;
          const opts = { color, lineWidth: 1.5, priceLineVisible: false, lastValueVisible: true, lineStyle: o.dashed ? 2 : 0, visible: !x.inst.hidden };
          if (!x.pane) opts.priceFormat = { type: "price", precision: c.dec ?? 2, minMove: +(10 ** -(c.dec ?? 2)).toFixed(c.dec ?? 2) };
          if (o.dots) Object.assign(opts, { lineVisible: false, pointMarkersVisible: true, pointMarkersRadius: 1.5, lastValueVisible: false });
          if (o.step) opts.lineType = 1;
          const type = o.hist ? LW.HistogramSeries : LW.LineSeries;
          const s = x.pane ? x.pane.addSeries(type, opts) : c.chart.addSeries(type, opts);
          if (k === 0 && x.def.levels) x.def.levels.forEach(v => s.createPriceLine({ price: v, color: "#787b86", lineWidth: 1, lineStyle: 2, axisLabelVisible: false }));
          x.series[k] = s;
        }
        let d = ser(b, o.data, iv);
        if (o.hist) d = d.map((p, i) => ({ ...p, color: o.colorBy === "candle"
          ? (b[i] && b[i].close >= b[i].open ? ua : da) : p.value >= 0 ? "rgba(8,153,129,.65)" : "rgba(242,54,69,.65)" }));
        x.series[k].setData(d);
      });
    }
    if (!c.paneCtrls) {
      c.paneCtrls = true;
      const cfg = state.cells[c.i];
      c.ind.forEach(x => { if (x.pane && x.series[0]) addCtrl(c, x.pane.paneIndex(), x.series[0], cfg.symbol + "::" + x.inst.id); });
    }
    if (fit) {
      const ts = c.chart.timeScale();
      if (c.range != null) {
        const last = b[b.length - 1].time;
        let from = c.range === Infinity ? b[0].time : c.range === "ytd" ? Date.UTC(new Date().getFullYear(), 0, 1) / 1000 + TZ : last - c.range;
        ts.setVisibleRange({ from: Math.max(b[0].time, from), to: last });
        c.range = null;
      } else ts.setVisibleLogicalRange({ from: b.length - 160, to: b.length + 10 });
    }
    c.draw && c.draw.redraw();
    legend(c);
  }

  // ---------- рисунки: свой контроллер на каждой панели (цена, RSI, MACD…) ----------
  function addCtrl(c, pane, series, key) {
    let ctrl;
    ctrl = D.create({
      chart: c.chart, series, box: c.box, pane,
      bars: () => c.bars, ivSec: () => IV[state.interval] / 1000,
      tool: () => tool, toolDone: () => setTool("cursor"),
      load: () => drawStore[key] || [],
      save: list => { if (list.length) drawStore[key] = list; else delete drawStore[key]; store.set("fc_draw", drawStore); },
      style: () => drawStyle, magnet: () => magnet, hideAll: () => hideAll, lockAll: () => lockAll,
      onSelect: d => {
        if (d) { c.draws.forEach(q => q !== ctrl && q.deselect()); c.lastCtrl = ctrl; renderProps(c, d); }
        else if (!c.draws.some(q => q.selected())) renderProps(c, null);
      },
      onContext: (d, x, y, pt) => { c.lastCtrl = ctrl; chartContext(c, d, x, y, pane === 0 ? pt : null); },
      onChange: () => { c.lastCtrl = ctrl; },
      onNotice: toast,
    });
    c.draws.push(ctrl);
    return ctrl;
  }
  function facade(c) {
    const cur = () => c.draws.find(q => q.selected()) || c.lastCtrl || c.draws[0];
    const each = f => c.draws.forEach(f);
    return {
      selected: () => cur()?.selected() || null,
      set: p => cur()?.set(p), clone: () => cur()?.clone(), deleteSelected: () => !!cur()?.deleteSelected(),
      toFront: () => cur()?.toFront(), toBack: () => cur()?.toBack(),
      undo: () => (c.lastCtrl || c.draws[0])?.undo(), redo: () => (c.lastCtrl || c.draws[0])?.redo(),
      cancel: () => each(q => q.cancel()), clear: () => each(q => q.clear()), redraw: () => each(q => q.redraw()),
      count: () => c.draws.reduce((s, q) => s + q.count(), 0), destroy: () => { each(q => q.destroy()); c.draws = []; },
    };
  }

  // ---------- легенда ----------
  // объём — с сокращениями K/M/B; цена — с точностью инструмента; индикаторы — как в TradingView
  const fvol = v => v == null || !isFinite(v) ? "—" : Math.abs(v) >= 1e9 ? (v / 1e9).toFixed(2) + "B" : Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2) + "M" : Math.abs(v) >= 1e3 ? (v / 1e3).toFixed(2) + "K" : v.toFixed(2);
  const fv = v => v == null || !isFinite(v) ? "—" : Math.abs(v) >= 1e9 ? (v / 1e9).toFixed(2) + "B" : Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2) + "M" : Math.abs(v) >= 1 ? v.toFixed(2) : v.toPrecision(4);
  const fpx = (c, v) => v == null || !isFinite(v) ? "—" : v.toFixed(c.dec ?? 2);
  function decimalsOf(bars) { // точность цены по самим данным (как шаг цены на бирже)
    let d = 0;
    for (const b of bars.slice(-300)) for (const v of [b.open, b.high, b.low, b.close]) {
      const s = String(+v.toFixed(8)), k = s.includes(".") ? s.length - s.indexOf(".") - 1 : 0;
      if (k > d) d = k;
    }
    return Math.max(2, Math.min(8, d));
  }
  function legend(c, time) {
    const b = c.bars; if (!b.length) return;
    let i = b.length - 1;
    if (time != null) { const j = b.findIndex(x => x.time === time); if (j >= 0) i = j; }
    const cfg = state.cells[c.i], t = tick(cfg.symbol);
    const key = JSON.stringify([cfg.symbol, state.interval, cfg.vol, c.ind.map(d => [d.inst.type, d.inst.hidden, d.inst.params, d.color, (d.outs || []).length])]);
    if (c.legendKey !== key) {
      c.legendKey = key;
      const acts = (k, hidden) => `<span class="acts"><button data-act="eye" data-k="${k}" title="${hidden ? "Показать" : "Скрыть"}">${hidden ? ICO.eyeOff : ICO.eye}</button>${k === "vol" ? "" : `<button data-act="gear" data-k="${k}" title="Настройки">${ICO.gear}</button>`}<button data-act="del" data-k="${k}" title="Удалить">${ICO.x}</button></span>`;
      const params = inst => { const v = Object.values({ ...window.INDICATORS[inst.type].params, ...inst.params }); return v.length ? " " + v.join(" ") : ""; };
      c.legend.innerHTML = `<div class="t"><b>${esc(t.name || short(cfg.symbol))}</b><span class="lbl">· ${IV_RU[state.interval]} · ${esc(c.src || "Hyperliquid")}</span><span data-ohlc></span></div>` +
        `<div class="row ${cfg.vol ? "" : "off"}"><span class="nm">Объём</span><span class="vals" data-vol></span>${acts("vol", !cfg.vol)}</div>` +
        c.ind.map((d, n) => `<div class="row ${d.inst.hidden ? "off" : ""}"><span class="nm">${esc(d.def.name.replace(/\s*\(.*\)$/, ""))}${esc(params(d.inst))}</span>
          <span class="vals">${(d.outs || []).map((o, k) => `<span data-v="${n}-${k}" style="color:${esc(k === 0 ? d.color : (d.series[k] && d.series[k].options().color) || "#999")}"></span>`).join(" ")}</span>${acts(n, d.inst.hidden)}</div>`).join("");
      c.legendEls = { ohlc: c.legend.querySelector("[data-ohlc]"), vol: c.legend.querySelector("[data-vol]"), v: [...c.legend.querySelectorAll("[data-v]")] };
    }
    const sb = c.shown && c.shown.length === b.length ? c.shown : b;
    const x = sb[i], prev = i ? sb[i - 1].close : x.open, ch = x.close - prev, pc = ch / prev * 100, cls = x.close >= x.open ? "up" : "down";
    const E = c.legendEls;
    E.ohlc.className = cls;
    const P = v => fpx(c, v);
    E.ohlc.innerHTML = `<span class="lbl">О</span>${P(x.open)} <span class="lbl">М</span>${P(x.high)} <span class="lbl">Н</span>${P(x.low)} <span class="lbl">З</span>${P(x.close)} ${ch >= 0 ? "+" : ""}${P(ch)} (${pc >= 0 ? "+" : ""}${pc.toFixed(2)}%)`;
    E.vol.className = "vals " + cls; E.vol.textContent = fvol(x.volume);
    E.v.forEach(el => { const [n, k] = el.dataset.v.split("-").map(Number), d = c.ind[n], o = d?.outs?.[k];
      el.textContent = !o ? "" : d.pane ? (d.def.group === "Объём" ? fvol(o.data[i]) : fv(o.data[i])) : P(o.data[i]); });
  }
  function legendAction(c, e) {
    const btn = e.target.closest("[data-act]"); if (!btn) return;
    const cfg = state.cells[c.i], k = btn.dataset.k, act = btn.dataset.act;
    if (k === "vol") {
      if (act === "eye" || act === "del") { cfg.vol = !cfg.vol; save(); c.vol && c.vol.applyOptions({ visible: cfg.vol }); legend(c); }
      return;
    }
    const n = +k, inst = cfg.inds[n]; if (!inst) return;
    if (act === "del") { delete drawStore[cfg.symbol + "::" + inst.id]; store.set("fc_draw", drawStore); cfg.inds.splice(n, 1); save(); build(c); }
    else if (act === "eye") { inst.hidden = !inst.hidden; save(); (c.ind[n]?.series || []).forEach(s => s.applyOptions({ visible: !inst.hidden })); legend(c); }
    else if (act === "gear") indSettings(c, n);
  }
  function indSettings(c, n) {
    const cfg = state.cells[c.i], inst = cfg.inds[n], def = window.INDICATORS[inst.type];
    const p = { ...def.params, ...inst.params }, keys = Object.keys(p);
    const color = inst.color || (c.ind[n] && c.ind[n].color) || COLORS[n % COLORS.length];
    formDialog(def.name, [...keys.map(k => ({ label: k, value: p[k] })), { label: "Цвет", type: "color", value: color }], vals => {
      keys.forEach((k, i) => { if (isFinite(vals[i])) inst.params[k] = vals[i]; });
      inst.color = vals[keys.length]; save(); build(c);
    });
  }

  // ---------- панель свойств рисунка ----------
  function renderProps(c, d) {
    if (!d) { c.props.classList.remove("open"); return; }
    const hasText = ["text", "callout", "arrowup", "arrowdown"].includes(d.type), shape = ["rect", "ellipse", "triangle"].includes(d.type);
    const noStyle = ["fib", "fibext", "fibchannel", "long", "short", "measure", "vprofile"].includes(d.type);
    c.props.innerHTML =
      (noStyle ? "" : `<input type="color" value="${esc(d.color || "#2962ff")}" title="Цвет">
       <button data-p="width" title="Толщина"><span class="sw" style="height:${d.width || 2}px;color:var(--ink)"></span>&nbsp;${d.width || 2}px</button>
       <button data-p="style" title="Стиль линии">${["━━", "╍╍", "┈┈"][d.style || 0]}</button>`) +
      (shape ? `<button data-p="fill" class="${d.fill === false ? "" : "on"}" title="Заливка">▨</button>` : "") +
      (hasText ? `<button data-p="text" title="Изменить текст">${ICO.text}</button>` : "") +
      `<button data-p="lock" class="${d.locked ? "on" : ""}" title="${d.locked ? "Разблокировать" : "Заблокировать"}">${d.locked ? ICO.lock : ICO.unlock}</button>
       <button data-p="clone" title="Клонировать">${ICO.clone}</button>
       <button data-p="del" title="Удалить (Delete)">${ICO.trash}</button>
       <button data-p="more" title="Ещё">${ICO.more}</button>`;
    c.props.classList.add("open");
  }
  function propsAction(c, e) {
    const b = e.target.closest("[data-p]"); if (!b || !c.draw) return;
    const d = c.draw.selected(); if (!d) return;
    const k = b.dataset.p;
    if (k === "width") { const w = ((d.width || 2) % 4) + 1; c.draw.set({ width: w }); drawStyle.width = w; }
    if (k === "style") c.draw.set({ style: ((d.style || 0) + 1) % 3 });
    if (k === "fill") c.draw.set({ fill: d.fill === false });
    if (k === "text") { const t = prompt("Текст:", d.text || ""); if (t != null) c.draw.set({ text: t }); }
    if (k === "lock") c.draw.set({ locked: !d.locked });
    if (k === "clone") c.draw.clone();
    if (k === "del") c.draw.deleteSelected();
    if (k === "more") { const r = b.getBoundingClientRect(); openMenu(drawingMenu(c, d), r.left, r.bottom + 4); }
  }
  function drawingMenu(c, d) {
    return [
      { label: "На передний план", action: () => c.draw.toFront() },
      { label: "На задний план", action: () => c.draw.toBack() },
      { label: d.locked ? "Разблокировать" : "Заблокировать", action: () => c.draw.set({ locked: !d.locked }) },
      { label: "Скрыть", action: () => c.draw.set({ hidden: true }) },
      { label: "Клонировать", action: () => c.draw.clone() },
      { sep: true },
      { label: "Удалить", danger: true, key: "Del", action: () => c.draw.deleteSelected() },
    ];
  }
  function chartContext(c, d, x, y, pt) {
    if (d) return openMenu(drawingMenu(c, d), x, y);
    const items = [{ label: "Сбросить масштаб графика", key: "Alt+R", action: resetScale }];
    if (pt) items.push({ label: `Горизонтальная линия на ${fpx(c, pt.price)}`, action: () => addQuickLine(c, pt) },
                       { label: `Скопировать цену ${fpx(c, pt.price)}`, action: () => { navigator.clipboard?.writeText(fpx(c, pt.price)).catch(() => {}); toast("Цена скопирована"); } });
    items.push({ sep: true }, { label: "Добавить индикатор…", action: openInd },
      { label: "Показать скрытые рисунки", action: () => { (drawStore[state.cells[c.i].symbol] || []).forEach(q => delete q.hidden); store.set("fc_draw", drawStore); build(c); } },
      { sep: true }, { label: "Удалить все рисунки", danger: true, action: () => c.draw && c.draw.clear() },
      { label: "Удалить все индикаторы", danger: true, action: () => { state.cells[c.i].inds = []; save(); build(c); } });
    openMenu(items, x, y);
  }
  function addQuickLine(c, pt) {
    const list = drawStore[state.cells[c.i].symbol] = drawStore[state.cells[c.i].symbol] || [];
    list.push({ id: Date.now(), type: "hline", color: drawStyle.color, width: drawStyle.width, style: 0, pts: [{ ...pt }] });
    store.set("fc_draw", drawStore); build(c);
  }

  // живое обновление свечей
  async function live() {
    for (const c of cells) {
      if (!c.chart || !c.bars.length || (!c.coin && !c.ex) || c.i >= state.layout) continue;
      try {
        const token = c.token;
        if (c.mode) {
          const bars = await stockLive(c);
          if (token !== c.token) continue;
          if (bars.length) { c.bars = bars; render(c, false); }
          continue;
        }
        const fresh = c.ex ? await exKlines(c.ex, state.interval, 3) : await candles(c.coin, state.interval, Date.now() - IV[state.interval] * 3);
        if (token !== c.token) continue;
        for (const n of fresh) {
          const last = c.bars[c.bars.length - 1];
          if (n.time === last.time) c.bars[c.bars.length - 1] = n;
          else if (n.time > last.time) c.bars.push(n);
        }
        render(c, false);
      } catch (e) { console.warn("live", e); }
    }
  }
  setInterval(live, LIVE_MS);

  // ---------- панель инструментов ----------
  const ic = inner => `<svg class="i" viewBox="0 0 28 28">${inner}</svg>`;
  function renderTools() {
    const groupBtn = g => {
      const cur = D.TOOLS[state.lastTool[g.id]] || g.tools[0], on = D.TOOLS[tool]?.group === g.id;
      return `<div class="tb ${on ? "on" : ""}" data-group="${g.id}"><button class="main" data-tool="${cur.id}" title="${esc(cur.name)}">${ic(cur.icon)}</button><button class="more" data-more="${g.id}" title="${esc(g.name)}">›</button></div>`;
    };
    $("tools").innerHTML =
      `<div class="tb ${tool === "cursor" ? "on" : ""}"><button class="main" data-tool="cursor" title="Курсор (Esc)">${ic(D.TOOLS.cursor.icon)}</button></div>` +
      D.GROUPS.map(groupBtn).join("") + "<hr>" +
      `<div class="tb ${tool === "measure" ? "on" : ""}"><button class="main" data-tool="measure" title="Линейка">${ic(ICO.ruler)}</button></div>
       <div class="tb ${magnet ? "on" : ""}"><button class="main" data-act="magnet" title="Магнит: притягивать к О/М/Н/З свечи">${ic(ICO.magnet)}</button></div>
       <div class="tb ${lockAll ? "on" : ""}"><button class="main" data-act="lock" title="Заблокировать все рисунки">${ic(ICO.lockAll)}</button></div>
       <div class="tb ${hideAll ? "on" : ""}"><button class="main" data-act="hide" title="Скрыть все рисунки">${ic(ICO.eyeAll)}</button></div>
       <div class="tb"><button class="main" data-act="trash" title="Удалить объекты">${ic(ICO.trashAll)}</button></div>`;
  }
  function groupMenu(gid, x, y) {
    const g = D.GROUPS.find(q => q.id === gid);
    openMenu([{ header: g.name }, ...g.tools.map(t => ({ label: t.name, icon: ic(t.icon), key: t.key ? `Alt+${t.key}` : "", on: tool === t.id,
      action: () => { state.lastTool[gid] = t.id; save(); setTool(t.id); } }))], x, y);
  }
  function setTool(t) {
    tool = t; renderTools();
    cells.forEach(c => c.box && (c.box.style.cursor = t === "cursor" ? "" : "crosshair"));
  }
  $("tools").addEventListener("click", e => {
    const more = e.target.closest("[data-more]");
    if (more) { const r = more.closest(".tb").getBoundingClientRect(); return groupMenu(more.dataset.more, r.right + 6, r.top); }
    const b = e.target.closest("button"); if (!b) return;
    const c = activeCell();
    if (b.dataset.tool) {
      c.draw && c.draw.cancel();
      const t = b.dataset.tool, g = D.TOOLS[t]?.group;
      if (g && tool === t) { const r = b.getBoundingClientRect(); return groupMenu(g, r.right + 6, r.top); }
      return setTool(t);
    }
    const a = b.dataset.act;
    if (a === "magnet") { magnet = !magnet; state.magnet = magnet; save(); renderTools(); toast(magnet ? "Магнит включён: точки притягиваются к О/М/Н/З свечей" : "Магнит выключен"); }
    if (a === "lock") { lockAll = !lockAll; renderTools(); toast(lockAll ? "Все рисунки заблокированы" : "Рисунки разблокированы"); }
    if (a === "hide") { hideAll = !hideAll; renderTools(); cells.forEach(q => q.draw && q.draw.redraw()); }
    if (a === "trash") { const r = b.getBoundingClientRect(); openMenu([
      { label: `Удалить рисунки (${c.draw ? c.draw.count() : 0})`, danger: true, action: () => c.draw && c.draw.clear() },
      { label: `Удалить индикаторы (${acfg().inds.length})`, danger: true, action: () => { acfg().inds = []; save(); build(c); } },
      { label: "Удалить всё", danger: true, action: () => { c.draw && c.draw.clear(); acfg().inds = []; save(); build(c); } }], r.right + 6, r.top); }
  });
  $("tools").addEventListener("contextmenu", e => {
    const tb = e.target.closest("[data-group]"); if (!tb) return;
    e.preventDefault(); const r = tb.getBoundingClientRect(); groupMenu(tb.dataset.group, r.right + 6, r.top);
  });

  // ---------- клавиатура ----------
  const KEYS = {}; Object.values(D.TOOLS).forEach(t => { if (t.key) KEYS["Key" + t.key] = t.id; });
  document.addEventListener("keydown", e => {
    if (e.target.matches("input, textarea, select")) return;
    const c = activeCell();
    if (e.key === "Escape") { c.draw && c.draw.cancel(); setTool("cursor"); closeMenu(); document.querySelectorAll(".modal.open").forEach(m => m.classList.remove("open")); return; }
    if ((e.key === "Delete" || e.key === "Backspace") && c.draw && c.draw.deleteSelected()) { e.preventDefault(); return; }
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ") { e.preventDefault(); e.shiftKey ? c.draw?.redo() : c.draw?.undo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyY") { e.preventDefault(); c.draw?.redo(); return; }
    if (e.altKey && e.code === "KeyR" && !e.shiftKey) { e.preventDefault(); resetScale(); return; }
    if (e.altKey && KEYS[e.code]) { e.preventDefault(); setTool(KEYS[e.code]); return; }
    if (e.altKey && e.shiftKey && e.code === "KeyR") { e.preventDefault(); setTool("rect"); }
  });

  // ---------- шапка ----------
  function updateHeader() {
    const cfg = acfg();
    $("symName").textContent = short(cfg.symbol);
    $("tvBtn").classList.toggle("on", cfg.mode === "tv");
    const ct = CTYPES.find(x => x[0] === state.ctype) || CTYPES[0];
    $("ctypeBtn").innerHTML = `<svg class="s" viewBox="0 0 18 18"><path d="${ct[2]}"/></svg>`;
    $("ctypeBtn").title = ct[1];
    const ivs = IV_FAV.includes(state.interval) ? IV_FAV : [...IV_FAV, state.interval];
    $("intervals").innerHTML = ivs.map(k => `<button class="hb ${k === state.interval ? "on" : ""}" data-iv="${k}">${IV_RU[k]}</button>`).join("") +
      `<button class="hb" data-ivmore title="Все интервалы">▾</button>`;
    $("layoutBtn").innerHTML = `<svg class="s" viewBox="0 0 18 18"><path d="${state.layout === 1 ? "M2 3h14v12H2z" : state.layout === 2 ? "M2 3h14v12H2zM9 3v12" : "M2 3h14v12H2zM9 3v12M2 9h14"}"/></svg>`;
    $("pctBtn").classList.toggle("on", state.scale === 2);
    $("logBtn").classList.toggle("on", state.scale === 1);
    updateUndo();
  }
  function updateUndo() { /* кнопки всегда активны: история в рисунках */ }
  function applyLayout() {
    $("charts").className = "charts l" + state.layout;
    cells.forEach((c, i) => { c.el.classList.toggle("hidden", i >= state.layout); c.el.classList.toggle("active", i === state.active); });
    updateHeader();
  }
  function setActive(i) { if (state.active === i) return; state.active = i; save(); applyLayout(); renderList(); }
  window.addEventListener("blur", () => setTimeout(() => { const cell = document.activeElement?.closest?.(".cell"); if (cell) setActive(+cell.dataset.i); }, 0));
  const rebuildAll = () => { for (let i = 0; i < state.layout; i++) build(cells[i]); };
  function setInterval2(iv) { state.interval = iv; save(); updateHeader(); rebuildAll(); }

  $("intervals").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.iv) return setInterval2(b.dataset.iv);
    const r = b.getBoundingClientRect();
    openMenu([{ header: "Минуты" }, ...["1m", "3m", "5m", "15m", "30m"].map(k => ({ label: IV_RU[k].replace("м", " минута"), on: k === state.interval, action: () => setInterval2(k) })),
      { header: "Часы" }, ...["1h", "2h", "4h", "8h", "12h"].map(k => ({ label: IV_RU[k].replace("ч", " час"), on: k === state.interval, action: () => setInterval2(k) })),
      { header: "Дни" }, ...["1d", "3d", "1w", "1M"].map(k => ({ label: { "1d": "1 день", "3d": "3 дня", "1w": "1 неделя", "1M": "1 месяц" }[k], on: k === state.interval, action: () => setInterval2(k) }))], r.left, r.bottom + 4);
  });
  $("ctypeBtn").addEventListener("click", e => {
    const r = e.currentTarget.getBoundingClientRect();
    openMenu(CTYPES.map(([k, n, d]) => ({ label: n, icon: `<svg class="s" viewBox="0 0 18 18"><path d="${d}"/></svg>`, on: k === state.ctype, action: () => { state.ctype = k; save(); updateHeader(); rebuildAll(); } })), r.left, r.bottom + 4);
  });
  $("layoutBtn").addEventListener("click", e => {
    const r = e.currentTarget.getBoundingClientRect();
    const set = l => { const prev = state.layout; state.layout = l; if (state.active >= l) state.active = 0; save(); applyLayout(); for (let i = prev; i < l; i++) build(cells[i]); };
    openMenu([{ label: "1 график", on: state.layout === 1, action: () => set(1) }, { label: "2 графика", on: state.layout === 2, action: () => set(2) }, { label: "4 графика", on: state.layout === 4, action: () => set(4) }], r.left - 120, r.bottom + 4);
  });
  $("undoBtn").addEventListener("click", () => activeCell().draw?.undo());
  $("redoBtn").addEventListener("click", () => activeCell().draw?.redo());
  $("tvBtn").addEventListener("click", () => { const cfg = acfg(); cfg.mode = cfg.mode === "tv" ? "own" : "tv"; save(); build(activeCell()); });
  $("charts").addEventListener("click", e => {
    if (e.target.dataset.retry != null) return build(cells[+e.target.dataset.retry]);
    const i = e.target.dataset.tv; if (i == null) return; state.cells[i].mode = "tv"; save(); build(cells[i]);
  });
  $("shotBtn").addEventListener("click", () => {
    const c = activeCell(); if (!c.chart) return;
    const a = document.createElement("a"); a.href = c.chart.takeScreenshot().toDataURL("image/png");
    a.download = `${short(acfg().symbol)}_${state.interval}.png`; a.click(); toast("Скриншот сохранён");
  });
  $("setBtn").addEventListener("click", () => {
    const s = state.settings;
    formDialog("Настройки графика", [{ label: "Растущая свеча", type: "color", value: s.up }, { label: "Падающая свеча", type: "color", value: s.down },
      { label: "Фон", type: "color", value: s.bg }, { label: "Сетка", type: "check", value: s.grid }], v => {
      Object.assign(s, { up: v[0], down: v[1], bg: v[2], grid: v[3] }); save(); rebuildAll();
    });
  });

  // ---------- нижняя панель ----------
  $("ranges").innerHTML = RANGES.map(([n], i) => `<button data-r="${i}">${n}</button>`).join("");
  $("ranges").addEventListener("click", e => {
    const i = e.target.dataset.r; if (i == null) return;
    const [, secs, iv] = RANGES[i], c = activeCell();
    c.range = secs == null ? "ytd" : secs;
    if (state.interval !== iv) { state.interval = iv; save(); updateHeader(); for (let k = 0; k < state.layout; k++) if (k !== c.i) build(cells[k]); }
    build(c);
  });
  function resetScale() { const c = activeCell(); if (!c.chart) return; c.chart.priceScale("right", 0).applyOptions({ autoScale: true }); c.chart.timeScale().setVisibleLogicalRange({ from: c.bars.length - 160, to: c.bars.length + 10 }); }
  const setScale = m => { state.scale = state.scale === m ? 0 : m; save(); updateHeader(); cells.forEach(c => c.chart && c.chart.priceScale("right", 0).applyOptions({ mode: state.scale })); };
  $("pctBtn").addEventListener("click", () => setScale(2));
  $("logBtn").addEventListener("click", () => setScale(1));
  $("autoBtn").addEventListener("click", () => { cells.forEach(c => c.chart && c.chart.panes().forEach((_, k) => c.chart.priceScale("right", k).applyOptions({ autoScale: true }))); toast("Автомасштаб"); });
  const off = -new Date().getTimezoneOffset() / 60;
  setInterval(() => { $("clock").textContent = new Date().toLocaleTimeString("ru-RU") + ` (UTC${off >= 0 ? "+" : ""}${off})`; }, 1000);

  // ---------- индикаторы ----------
  let indCat = "Все";
  function openInd() {
    $("indCount").textContent = "· " + Object.keys(window.INDICATORS).length + " шт., без ограничений";
    $("indSearch").value = ""; indCat = "Все"; renderInd();
    $("indModal").classList.add("open"); setTimeout(() => $("indSearch").focus(), 30);
  }
  function renderInd() {
    const q = $("indSearch").value.trim().toLowerCase(), E = Object.entries(window.INDICATORS);
    const cats = ["Все", ...new Set(E.map(([, d]) => d.group))];
    $("indCats").innerHTML = cats.map(g => `<div class="${g === indCat ? "on" : ""}" data-cat="${esc(g)}">${esc(g)}</div>`).join("");
    const items = E.filter(([k, d]) => (q || indCat === "Все" || d.group === indCat) && (!q || d.name.toLowerCase().includes(q) || k.toLowerCase().includes(q)));
    const on = acfg().inds.map(x => x.type);
    $("indItems").innerHTML = items.map(([k, d]) => `<div class="it" data-add="${k}"><span>${esc(d.name)}</span><small>${on.includes(k) ? "✓ на графике" : esc(d.group)}</small></div>`).join("")
      || `<div class="it"><small>Ничего не найдено</small></div>`;
  }
  $("indBtn").addEventListener("click", openInd);
  $("indSearch").addEventListener("input", renderInd);
  $("indCats").addEventListener("click", e => { const g = e.target.dataset.cat; if (g) { indCat = g; renderInd(); } });
  $("indItems").addEventListener("click", e => {
    const k = e.target.closest("[data-add]")?.dataset.add; if (!k) return;
    acfg().inds.push({ type: k, params: {}, id: Math.random().toString(36).slice(2, 10) }); save(); renderInd();
    if (acfg().mode === "tv") { acfg().mode = "own"; }
    build(activeCell()); toast(`${window.INDICATORS[k].name} добавлен`);
  });

  // ---------- поиск инструмента ----------
  function renderSym() {
    const q = $("symSearch").value.trim().toLowerCase();
    const items = all().filter(t => !q || t.tv.toLowerCase().includes(q) || (t.name || "").toLowerCase().includes(q));
    $("symItems").innerHTML = items.map(t => `<div class="it" data-sym="${esc(t.tv)}"><span><b>${esc(short(t.tv))}</b> &nbsp;${esc(t.name || "")}</span><small>${esc(t.group || "")} · ${esc(t.tv.split(":")[0])}</small></div>`).join("")
      || `<div class="it"><small>Не найдено. Добавь тикер в списке справа.</small></div>`;
  }
  $("symBtn").addEventListener("click", () => { $("symSearch").value = ""; renderSym(); $("symModal").classList.add("open"); setTimeout(() => $("symSearch").focus(), 30); });
  $("symSearch").addEventListener("input", renderSym);
  $("symSearch").addEventListener("keydown", e => { if (e.key === "Enter") $("symItems").querySelector("[data-sym]")?.click(); });
  $("symItems").addEventListener("click", e => {
    const s = e.target.closest("[data-sym]")?.dataset.sym; if (!s) return;
    $("symModal").classList.remove("open"); openSymbol(s);
  });
  function openSymbol(s) { acfg().symbol = s; save(); build(activeCell()); renderList(); }

  // ---------- список активов ----------
  function fmtPrice(p, sym) {
    if (p == null || !isFinite(p)) return "—";
    const d = isStock(sym) ? 2 : tickCache[sym] ? tickCache[sym].d : p >= 1 ? 2 : p >= 0.1 ? 4 : p >= 0.001 ? 5 : 8;
    return p.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function renderTabs() {
    $("tabs").innerHTML = ["Все", ...groups()].map(g => `<button class="${g === tab ? "on" : ""}" data-g="${esc(g)}">${esc(g)}</button>`).join("");
    $("groups").innerHTML = groups().map(g => `<option value="${esc(g)}">`).join("");
  }
  function renderList() {
    const q = query.trim().toLowerCase();
    const items = all().filter(t => (tab === "Все" || (t.group || "Другое") === tab) && (!q || t.tv.toLowerCase().includes(q) || (t.name || "").toLowerCase().includes(q)));
    const cur = acfg().symbol;
    let html = "";
    for (const g of groups()) {
      const rows = items.filter(t => (t.group || "Другое") === g);
      if (!rows.length) continue;
      if (tab === "Все") html += `<div class="grp">${esc(g)}</div>`;
      html += rows.map(t => {
        const p = prices[t.tv], ch = p && p.prev ? (p.px / p.prev - 1) * 100 : null, cls = ch == null ? "" : ch >= 0 ? "up" : "down";
        return `<div class="wrow ${t.tv === cur ? "sel" : ""}" data-tv="${esc(t.tv)}">
          <span class="sym">${esc(short(t.tv))}<small>${esc(t.name || t.tv)}</small></span>
          <span class="num">${fmtPrice(p && p.px, t.tv)}</span>
          <span class="num ${cls}">${ch == null ? "—" : (ch >= 0 ? "+" : "") + ch.toFixed(2) + "%"}</span>
          ${t.custom ? `<button class="del" data-del="${esc(t.tv)}" title="Удалить">×</button>` : "<span></span>"}</div>`;
      }).join("");
    }
    $("list").innerHTML = html || `<div class="grp">Ничего не найдено</div>`;
  }
  $("tabs").addEventListener("click", e => { if (e.target.dataset.g) { tab = e.target.dataset.g; renderTabs(); renderList(); } });
  $("search").addEventListener("input", e => { query = e.target.value; renderList(); });
  $("list").addEventListener("click", e => {
    const del = e.target.dataset.del;
    if (del) { custom = custom.filter(t => t.tv !== del); store.set("fc_custom", custom); renderTabs(); renderList(); return; }
    const row = e.target.closest(".wrow"); if (row) openSymbol(row.dataset.tv);
  });
  $("addForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const t = { tv: f.get("tv").trim().toUpperCase(), name: f.get("name").trim(), group: f.get("group").trim() || "Мои", hl: f.get("hl").trim() || undefined };
    if (!t.tv || all().some(x => x.tv === t.tv)) return;
    custom.push(t); store.set("fc_custom", custom);
    e.target.reset(); renderTabs(); renderList(); refreshPrices();
  });

  // цены в списке: крипта — с биржи (изм. к закрытию прошлого дня UTC), акции — сессия США (как TradingView)
  let stockQuotes = null;
  async function refreshPrices() {
    nextAt = Date.now() + LIST_MS;
    const next = {}, hlp = {};
    const dexes = [...new Set(all().filter(t => t.hl).map(t => t.hl.includes(":") ? t.hl.split(":")[0] : ""))];
    const jobs = dexes.map(async dex => {
      try {
        const [meta, ctxs] = await hl(dex ? { type: "metaAndAssetCtxs", dex } : { type: "metaAndAssetCtxs" });
        meta.universe.forEach((u, i) => { const c = ctxs[i]; if (!c) return;
          const v = { px: +(c.markPx ?? c.midPx), prev: +c.prevDayPx }; hlp[u.name] = v;
          if (dex && !u.name.includes(":")) hlp[dex + ":" + u.name] = v; });
      } catch (err) { console.warn("HL", dex || "main", err); }
    });
    jobs.push(fetch(`data/quotes.json?h=${new Date().toISOString().slice(0, 13)}`).then(r => r.ok ? r.json() : null).then(q => { if (q) stockQuotes = q; }).catch(() => {}));
    for (const t of all()) {
      const x = exOf(t.tv); if (!x) continue;
      if (!tickCache[t.tv]) jobs.push(tickDec(t.tv).catch(() => {}));
      jobs.push(exKlines(x, "1d", 2).then(k => { if (k.length) next[t.tv] = { px: k[k.length - 1].close, prev: k.length > 1 ? k[k.length - 2].close : null }; }).catch(() => {}));
    }
    await Promise.all(jobs);
    const open = sessKey(Math.floor(Date.now() / 1000), 1) != null;
    for (const t of all()) {
      if (next[t.tv]) continue;
      const live = t.hl ? hlp[t.hl] : null;
      if (isStock(t.tv)) {
        const q = stockQuotes && stockQuotes[t.tv];
        if (q) {
          const today = new Date(Date.now() + nyOff(Date.now()) * 36e5).toISOString().slice(0, 10);
          const prevClose = q.last[0] === today ? q.prev[1] : q.last[1];
          next[t.tv] = open && live ? { px: live.px, prev: prevClose } : { px: q.last[1], prev: q.prev[1] };
          continue;
        }
      }
      if (live) next[t.tv] = live;
    }
    if (Object.keys(next).length) { prices = next; $("upd").dataset.time = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }); }
    renderList(); tickList();
  }
  function tickList() {
    const left = Math.max(0, nextAt - Date.now()), m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000), t = $("upd").dataset.time;
    $("upd").textContent = (t ? `Обновлено ${t}` : "Цены недоступны") + ` · ${m}:${String(s).padStart(2, "0")}`;
    if (left === 0) refreshPrices();
  }
  $("refresh").addEventListener("click", refreshPrices);
  setInterval(tickList, 1000);

  // ---------- старт ----------
  for (let i = 0; i < 4; i++) cells.push(makeCell(i));
  renderTools(); applyLayout(); rebuildAll();
  renderTabs(); renderList(); refreshPrices();
}
