// Индикаторы. Каждый: name, group, pane (отдельная панель или поверх цены), params, calc(bars, p) -> линии
// Опции линии: color, dashed, hist, dots, step, area. Массив data может быть длиннее bars — это проекция вперёд.
{
  const N = v => v != null && isFinite(v);
  const sma = (a, p) => {
    const out = Array(a.length).fill(null); let s = 0, n = 0;
    for (let i = 0; i < a.length; i++) {
      if (!N(a[i])) { s = 0; n = 0; continue; }
      s += a[i]; n++;
      if (n > p) { s -= a[i - p]; n = p; }
      if (n === p) out[i] = s / p;
    }
    return out;
  };
  const ema = (a, p) => {
    const out = Array(a.length).fill(null), k = 2 / (p + 1);
    const start = a.findIndex(N); if (start < 0 || start + p > a.length) return out;
    let s = 0; for (let i = start; i < start + p; i++) s += a[i];
    let prev = s / p; out[start + p - 1] = prev;
    for (let i = start + p; i < a.length; i++) { if (N(a[i])) prev = a[i] * k + prev * (1 - k); out[i] = prev; }
    return out;
  };
  const rma = (a, p) => {
    const out = Array(a.length).fill(null);
    const start = a.findIndex(N); if (start < 0 || start + p > a.length) return out;
    let s = 0; for (let i = start; i < start + p; i++) s += a[i];
    let prev = s / p; out[start + p - 1] = prev;
    for (let i = start + p; i < a.length; i++) { if (N(a[i])) prev = (prev * (p - 1) + a[i]) / p; out[i] = prev; }
    return out;
  };
  const wma = (a, p) => a.map((_, i) => {
    if (i < p - 1) return null;
    let s = 0, w = 0;
    for (let j = 0; j < p; j++) { if (!N(a[i - j])) return null; s += a[i - j] * (p - j); w += p - j; }
    return s / w;
  });
  const stdev = (a, p) => { const m = sma(a, p); return a.map((_, i) => {
    if (m[i] == null) return null;
    let s = 0; for (let j = 0; j < p; j++) s += (a[i - j] - m[i]) ** 2;
    return Math.sqrt(s / p);
  }); };
  const win = (a, p, f) => a.map((_, i) => i < p - 1 ? null : f(a.slice(i - p + 1, i + 1)));
  const hh = (a, p) => win(a, p, w => Math.max(...w));
  const ll = (a, p) => win(a, p, w => Math.min(...w));
  const tr = b => b.map((x, i) => i === 0 ? x.high - x.low :
    Math.max(x.high - x.low, Math.abs(x.high - b[i - 1].close), Math.abs(x.low - b[i - 1].close)));
  const col = (b, k) => b.map(x => x[k]);
  const hl2 = b => b.map(x => (x.high + x.low) / 2);
  const hlc3 = b => b.map(x => (x.high + x.low + x.close) / 3);
  const sub = (a, b) => a.map((v, i) => N(v) && N(b[i]) ? v - b[i] : null);
  const change = (a, n = 1) => a.map((v, i) => i < n ? null : v - a[i - n]);
  const roc = (a, n) => a.map((v, i) => i < n || !a[i - n] ? null : (v / a[i - n] - 1) * 100);
  const sum = (a, p) => win(a, p, w => w.reduce((s, v) => s + v, 0));
  const shift = (a, n) => n >= 0 ? [...Array(n).fill(null), ...a] : a.slice(-n);
  const rsiOf = (a, p) => {
    const g = change(a).map(v => v == null ? null : Math.max(v, 0)), l = change(a).map(v => v == null ? null : Math.max(-v, 0));
    const ag = rma(g, p), al = rma(l, p);
    return ag.map((v, i) => v == null ? null : al[i] === 0 ? 100 : 100 - 100 / (1 + v / al[i]));
  };
  const stochOf = (src, hi, lo, p) => { const h = hh(hi, p), l = ll(lo, p);
    return src.map((v, i) => h[i] == null || l[i] == null ? null : h[i] === l[i] ? 50 : (v - l[i]) / (h[i] - l[i]) * 100); };
  const one = (name, data, extra) => [{ name, data, ...extra }];
  const C = { up: "#089981", dn: "#f23645", blue: "#2962ff", orange: "#ff9800", white: "#d1d4dc", purple: "#9c27b0", teal: "#00bcd4" };

  const I = {};
  const def = (key, name, group, pane, params, calc, extra = {}) => I[key] = { name, group, pane, params, calc, ...extra };

  // ---------- скользящие средние ----------
  def("SMA", "Moving Average (SMA)", "Средние", false, { period: 9 }, (b, p) => one(`SMA ${p.period}`, sma(col(b, "close"), p.period)));
  def("EMA", "Exponential MA (EMA)", "Средние", false, { period: 9 }, (b, p) => one(`EMA ${p.period}`, ema(col(b, "close"), p.period)));
  def("WMA", "Weighted MA (WMA)", "Средние", false, { period: 9 }, (b, p) => one(`WMA ${p.period}`, wma(col(b, "close"), p.period)));
  def("SMMA", "Smoothed MA (SMMA / RMA)", "Средние", false, { period: 7 }, (b, p) => one(`SMMA ${p.period}`, rma(col(b, "close"), p.period)));
  def("HMA", "Hull MA", "Средние", false, { period: 9 }, (b, p) => {
    const c = col(b, "close"), h = Math.max(1, Math.floor(p.period / 2));
    const full = wma(c, p.period), raw = wma(c, h).map((v, i) => v == null || full[i] == null ? null : 2 * v - full[i]);
    return one(`HMA ${p.period}`, wma(raw.map(v => v ?? NaN), Math.max(1, Math.round(Math.sqrt(p.period)))));
  });
  def("DEMA", "Double EMA (DEMA)", "Средние", false, { period: 9 }, (b, p) => {
    const e = ema(col(b, "close"), p.period), e2 = ema(e, p.period);
    return one(`DEMA ${p.period}`, e.map((v, i) => e2[i] == null ? null : 2 * v - e2[i]));
  });
  def("TEMA", "Triple EMA (TEMA)", "Средние", false, { period: 9 }, (b, p) => {
    const e = ema(col(b, "close"), p.period), e2 = ema(e, p.period), e3 = ema(e2, p.period);
    return one(`TEMA ${p.period}`, e.map((v, i) => e3[i] == null ? null : 3 * v - 3 * e2[i] + e3[i]));
  });
  def("VWMA", "Volume Weighted MA (VWMA)", "Средние", false, { period: 20 }, (b, p) => {
    const pv = sum(b.map(x => x.close * x.volume), p.period), v = sum(col(b, "volume"), p.period);
    return one(`VWMA ${p.period}`, pv.map((x, i) => x == null || !v[i] ? null : x / v[i]));
  });
  def("ALMA", "Arnaud Legoux MA (ALMA)", "Средние", false, { period: 9, offset: 0.85, sigma: 6 }, (b, p) => {
    const c = col(b, "close"), m = p.offset * (p.period - 1), s = p.period / p.sigma;
    const w = Array.from({ length: p.period }, (_, j) => Math.exp(-((j - m) ** 2) / (2 * s * s))), ws = w.reduce((a, v) => a + v, 0);
    return one(`ALMA ${p.period}`, c.map((_, i) => i < p.period - 1 ? null : w.reduce((a, wj, j) => a + wj * c[i - p.period + 1 + j], 0) / ws));
  });
  def("KAMA", "Kaufman Adaptive MA (KAMA)", "Средние", false, { period: 10, fast: 2, slow: 30 }, (b, p) => {
    const c = col(b, "close"), fs = 2 / (p.fast + 1), ss = 2 / (p.slow + 1), out = Array(c.length).fill(null);
    for (let i = p.period; i < c.length; i++) {
      let vol = 0; for (let j = i - p.period + 1; j <= i; j++) vol += Math.abs(c[j] - c[j - 1]);
      const er = vol ? Math.abs(c[i] - c[i - p.period]) / vol : 0, sc = (er * (fs - ss) + ss) ** 2;
      const prev = out[i - 1] ?? c[i - 1]; out[i] = prev + sc * (c[i] - prev);
    }
    return one(`KAMA ${p.period}`, out);
  });
  def("LSMA", "Least Squares MA (LSMA)", "Средние", false, { period: 25 }, (b, p) => {
    const c = col(b, "close");
    return one(`LSMA ${p.period}`, c.map((_, i) => {
      if (i < p.period - 1) return null;
      let sx = 0, sy = 0, sxy = 0, sxx = 0, n = p.period;
      for (let j = 0; j < n; j++) { const y = c[i - n + 1 + j]; sx += j; sy += y; sxy += j * y; sxx += j * j; }
      const k = (n * sxy - sx * sy) / (n * sxx - sx * sx); return (sy - k * sx) / n + k * (n - 1);
    }));
  });
  def("MCGINLEY", "McGinley Dynamic", "Средние", false, { period: 14 }, (b, p) => {
    const c = col(b, "close"), out = Array(c.length).fill(null); let md = null;
    c.forEach((v, i) => { md = md == null ? v : md + (v - md) / (p.period * Math.pow(v / md, 4)); if (i >= p.period - 1) out[i] = md; });
    return one(`McGinley ${p.period}`, out);
  });
  def("RIBBON", "MA Ribbon (20/50/100/200)", "Средние", false, {}, b => {
    const c = col(b, "close");
    return [20, 50, 100, 200].map((n, k) => ({ name: `SMA ${n}`, data: sma(c, n), color: ["#ffeb3b", "#ff9800", "#f44336", "#b71c1c"][k] }));
  });

  def("EMARIBBON", "EMA 20/50/100/200", "Средние", false, {}, b => {
    const c = col(b, "close");
    return [20, 50, 100, 200].map((n, k) => ({ name: `EMA ${n}`, data: ema(c, n), color: ["#f23645", "#ff9800", "#00bcd4", "#2962ff"][k] }));
  });

  // ---------- каналы и полосы ----------
  def("BB", "Bollinger Bands", "Каналы", false, { period: 20, mult: 2 }, (b, p) => {
    const c = col(b, "close"), m = sma(c, p.period), s = stdev(c, p.period);
    return [{ name: "BB верх", data: m.map((v, i) => v == null ? null : v + p.mult * s[i]), color: C.blue },
            { name: `BB ${p.period}`, data: m, color: C.orange },
            { name: "BB низ", data: m.map((v, i) => v == null ? null : v - p.mult * s[i]), color: C.blue }];
  });
  def("KC", "Keltner Channels", "Каналы", false, { period: 20, mult: 2, atrLength: 10 }, (b, p) => {
    const m = ema(col(b, "close"), p.period), a = rma(tr(b), p.atrLength);
    return [{ name: "KC верх", data: m.map((v, i) => v == null || a[i] == null ? null : v + p.mult * a[i]), color: C.blue },
            { name: `KC ${p.period}`, data: m, color: C.blue, dashed: true },
            { name: "KC низ", data: m.map((v, i) => v == null || a[i] == null ? null : v - p.mult * a[i]), color: C.blue }];
  });
  def("DONCHIAN", "Donchian Channels", "Каналы", false, { period: 20 }, (b, p) => {
    const u = hh(col(b, "high"), p.period), d = ll(col(b, "low"), p.period);
    return [{ name: "DC верх", data: u, color: C.blue }, { name: "DC низ", data: d, color: C.blue },
            { name: "DC сред", data: u.map((v, i) => v == null ? null : (v + d[i]) / 2), color: C.orange, dashed: true }];
  });
  def("ENV", "Envelope", "Каналы", false, { period: 20, percent: 10 }, (b, p) => {
    const m = sma(col(b, "close"), p.period), k = p.percent / 100;
    return [{ name: "Env верх", data: m.map(v => v == null ? null : v * (1 + k)), color: C.blue },
            { name: `Env ${p.period}`, data: m, color: C.orange, dashed: true },
            { name: "Env низ", data: m.map(v => v == null ? null : v * (1 - k)), color: C.blue }];
  });
  def("LINREG", "Linear Regression Channel", "Каналы", false, { period: 100, mult: 2 }, (b, p) => {
    const c = col(b, "close"), n = Math.min(p.period, c.length), s0 = c.length - n;
    let sx = 0, sy = 0, sxy = 0, sxx = 0;
    for (let j = 0; j < n; j++) { const y = c[s0 + j]; sx += j; sy += y; sxy += j * y; sxx += j * j; }
    const k = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - k * sx) / n;
    let dev = 0; for (let j = 0; j < n; j++) dev += (c[s0 + j] - (a + k * j)) ** 2;
    dev = Math.sqrt(dev / n);
    const line = off => c.map((_, i) => i < s0 ? null : a + k * (i - s0) + off);
    return [{ name: "LR верх", data: line(p.mult * dev), color: C.blue }, { name: "LR", data: line(0), color: C.orange },
            { name: "LR низ", data: line(-p.mult * dev), color: C.blue }];
  });

  // ---------- трендовые ----------
  def("ICHIMOKU", "Ichimoku Cloud", "Тренд", false, { conversion: 9, base: 26, spanB: 52, displacement: 26 }, (b, p) => {
    const H = col(b, "high"), L = col(b, "low"), mid = n => { const lo = ll(L, n); return hh(H, n).map((v, i) => v == null ? null : (v + lo[i]) / 2); };
    const conv = mid(p.conversion), base = mid(p.base), sb = mid(p.spanB);
    const sa = conv.map((v, i) => v == null || base[i] == null ? null : (v + base[i]) / 2);
    return [{ name: "Tenkan", data: conv, color: C.blue }, { name: "Kijun", data: base, color: "#b71c1c" },
            { name: "Senkou A", data: shift(sa, p.displacement - 1), color: "#43a047" },
            { name: "Senkou B", data: shift(sb, p.displacement - 1), color: "#e53935" },
            { name: "Chikou", data: shift(col(b, "close"), -(p.displacement - 1)), color: "#43a047", dashed: true }];
  });
  def("PSAR", "Parabolic SAR", "Тренд", false, { start: 0.02, inc: 0.02, max: 0.2 }, (b, p) => {
    const out = Array(b.length).fill(null);
    let res = null, mm = null, acc = null, below = null;
    for (let i = 1; i < b.length; i++) {
      let first = false;
      if (i === 1) {
        if (b[1].close > b[0].close) { below = true; mm = b[1].high; res = b[0].low; }
        else { below = false; mm = b[1].low; res = b[0].high; }
        first = true; acc = p.start;
      }
      res = res + acc * (mm - res);
      if (below) { if (res > b[i].low) { first = true; below = false; res = Math.max(b[i].high, mm); mm = b[i].low; acc = p.start; } }
      else if (res < b[i].high) { first = true; below = true; res = Math.min(b[i].low, mm); mm = b[i].high; acc = p.start; }
      if (!first) {
        if (below) { if (b[i].high > mm) { mm = b[i].high; acc = Math.min(acc + p.inc, p.max); } }
        else if (b[i].low < mm) { mm = b[i].low; acc = Math.min(acc + p.inc, p.max); }
      }
      if (below) { res = Math.min(res, b[i - 1].low); if (i > 1) res = Math.min(res, b[i - 2].low); }
      else { res = Math.max(res, b[i - 1].high); if (i > 1) res = Math.max(res, b[i - 2].high); }
      out[i] = res;
    }
    return one("SAR", out, { dots: true, color: C.blue });
  });
  def("SUPERTREND", "Supertrend", "Тренд", false, { period: 10, mult: 3 }, (b, p) => {
    // точная копия ta.supertrend из Pine
    const atr = rma(tr(b), p.period), upL = Array(b.length).fill(null), dnL = Array(b.length).fill(null);
    let lower = null, upper = null, st = null;
    for (let i = 0; i < b.length; i++) {
      if (atr[i] == null) continue;
      const x = b[i], src = (x.high + x.low) / 2, pc = i ? b[i - 1].close : x.close;
      const pl = lower ?? 0, pu = upper ?? 0;
      let lo = src - p.mult * atr[i], hi = src + p.mult * atr[i];
      lo = lo > pl || pc < pl ? lo : pl;
      hi = hi < pu || pc > pu ? hi : pu;
      let dir;
      if (i === 0 || atr[i - 1] == null) dir = 1;
      else if (st === pu) dir = x.close > hi ? -1 : 1;
      else dir = x.close < lo ? 1 : -1;
      st = dir === -1 ? lo : hi;
      lower = lo; upper = hi;
      if (dir === -1) dnL[i] = lo; else upL[i] = hi;
    }
    return [{ name: "Восходящий", data: dnL, color: C.up, dots: true }, { name: "Нисходящий", data: upL, color: C.dn, dots: true }];
  });
  def("CHANDELIER", "Chandelier Exit", "Тренд", false, { period: 22, mult: 3 }, (b, p) => {
    const a = rma(tr(b), p.period), H = hh(col(b, "high"), p.period), L = ll(col(b, "low"), p.period);
    return [{ name: "CE long", data: H.map((v, i) => v == null || a[i] == null ? null : v - p.mult * a[i]), color: C.up, step: true },
            { name: "CE short", data: L.map((v, i) => v == null || a[i] == null ? null : v + p.mult * a[i]), color: C.dn, step: true }];
  });
  def("ZIGZAG", "ZigZag", "Тренд", false, { deviation: 5 }, (b, p) => {
    const out = Array(b.length).fill(null); if (!b.length) return one("ZigZag", out);
    let dir = 0, pi = 0, pv = b[0].close; out[0] = pv;
    for (let i = 1; i < b.length; i++) {
      const hi = b[i].high, lo = b[i].low;
      if (dir >= 0 && hi > pv && dir === 1) { out[pi] = null; pi = i; pv = hi; out[i] = hi; }
      else if (dir <= 0 && lo < pv && dir === -1) { out[pi] = null; pi = i; pv = lo; out[i] = lo; }
      else if (dir !== 1 && hi >= pv * (1 + p.deviation / 100)) { dir = 1; pi = i; pv = hi; out[i] = hi; }
      else if (dir !== -1 && lo <= pv * (1 - p.deviation / 100)) { dir = -1; pi = i; pv = lo; out[i] = lo; }
    }
    return one("ZigZag", out, { color: C.orange });
  });
  def("PIVOTS", "Pivot Points Standard (дневные)", "Тренд", false, {}, b => {
    const names = ["P", "R1", "S1", "R2", "S2", "R3", "S3"], outs = names.map(() => Array(b.length).fill(null));
    let day = null, ph = null, pl = null, pc = null, h = -Infinity, l = Infinity, lv = null;
    b.forEach((x, i) => {
      const d = Math.floor((x.time - (window.FC_TZ || 0)) / 86400);
      if (d !== day) {
        if (day != null) { ph = h; pl = l; pc = b[i - 1].close; const P = (ph + pl + pc) / 3, r = ph - pl;
          lv = [P, 2 * P - pl, 2 * P - ph, P + r, P - r, ph + 2 * (P - pl), pl - 2 * (ph - P)]; }
        day = d; h = -Infinity; l = Infinity;
      }
      h = Math.max(h, x.high); l = Math.min(l, x.low);
      if (lv) lv.forEach((v, k) => outs[k][i] = v);
    });
    return names.map((n, k) => ({ name: n, data: outs[k], step: true, color: k === 0 ? C.orange : k % 2 ? C.dn : C.up }));
  });
  def("VWAP", "VWAP (сброс по дням)", "Тренд", false, {}, b => {
    let day = null, pv = 0, vol = 0;
    return one("VWAP", b.map(x => {
      const d = Math.floor((x.time - (window.FC_TZ || 0)) / 86400);
      if (d !== day) { day = d; pv = 0; vol = 0; }
      pv += (x.high + x.low + x.close) / 3 * x.volume; vol += x.volume;
      return vol ? pv / vol : null;
    }), { color: C.purple });
  });

  // ---------- осцилляторы ----------
  def("RSI", "Relative Strength Index (RSI)", "Осцилляторы", true, { period: 14 }, (b, p) => one(`RSI ${p.period}`, rsiOf(col(b, "close"), p.period), { color: "#7e57c2" }), { levels: [70, 50, 30] });
  def("STOCHRSI", "Stochastic RSI", "Осцилляторы", true, { rsi: 14, stoch: 14, k: 3, d: 3 }, (b, p) => {
    const r = rsiOf(col(b, "close"), p.rsi), k = sma(stochOf(r, r, r, p.stoch), p.k);
    return [{ name: "%K", data: k, color: C.blue }, { name: "%D", data: sma(k, p.d), color: C.orange }];
  }, { levels: [80, 20] });
  def("STOCH", "Stochastic", "Осцилляторы", true, { k: 14, smooth: 1, d: 3 }, (b, p) => {
    const k = sma(stochOf(col(b, "close"), col(b, "high"), col(b, "low"), p.k), p.smooth);
    return [{ name: "%K", data: k, color: C.blue }, { name: "%D", data: sma(k, p.d), color: C.orange }];
  }, { levels: [80, 20] });
  def("MACD", "MACD", "Осцилляторы", true, { fast: 12, slow: 26, signal: 9 }, (b, p) => {
    const c = col(b, "close"), m = sub(ema(c, p.fast), ema(c, p.slow)), sig = ema(m, p.signal);
    return [{ name: "Гистограмма", hist: true, data: sub(m, sig) }, { name: "MACD", data: m, color: C.blue }, { name: "Сигнал", data: sig, color: C.orange }];
  });
  def("PPO", "Percentage Price Oscillator", "Осцилляторы", true, { fast: 12, slow: 26, signal: 9 }, (b, p) => {
    const c = col(b, "close"), f = ema(c, p.fast), s = ema(c, p.slow), m = f.map((v, i) => v == null || !s[i] ? null : (v - s[i]) / s[i] * 100), sig = ema(m, p.signal);
    return [{ name: "Гистограмма", hist: true, data: sub(m, sig) }, { name: "PPO", data: m, color: C.blue }, { name: "Сигнал", data: sig, color: C.orange }];
  });
  def("CCI", "Commodity Channel Index (CCI)", "Осцилляторы", true, { period: 20 }, (b, p) => {
    const tp = hlc3(b), m = sma(tp, p.period);
    return one(`CCI ${p.period}`, tp.map((v, i) => {
      if (m[i] == null) return null;
      let md = 0; for (let j = 0; j < p.period; j++) md += Math.abs(tp[i - j] - m[i]);
      md /= p.period; return md ? (v - m[i]) / (0.015 * md) : 0;
    }), { color: C.teal });
  }, { levels: [100, 0, -100] });
  def("WILLR", "Williams %R", "Осцилляторы", true, { period: 14 }, (b, p) =>
    one(`%R ${p.period}`, stochOf(col(b, "close"), col(b, "high"), col(b, "low"), p.period).map(v => v == null ? null : v - 100), { color: "#7e57c2" }), { levels: [-20, -80] });
  def("MOM", "Momentum", "Осцилляторы", true, { period: 10 }, (b, p) => one(`MOM ${p.period}`, change(col(b, "close"), p.period), { color: C.blue }), { levels: [0] });
  def("ROC", "Rate of Change (ROC)", "Осцилляторы", true, { period: 9 }, (b, p) => one(`ROC ${p.period}`, roc(col(b, "close"), p.period), { color: C.blue }), { levels: [0] });
  def("TRIX", "TRIX", "Осцилляторы", true, { period: 18 }, (b, p) => {
    const e3 = ema(ema(ema(col(b, "close").map(Math.log), p.period), p.period), p.period);
    return one(`TRIX ${p.period}`, change(e3).map(v => v == null ? null : v * 10000), { color: "#e91e63" });
  }, { levels: [0] });
  def("CMO", "Chande Momentum Oscillator", "Осцилляторы", true, { period: 9 }, (b, p) => {
    const ch = change(col(b, "close")), u = sum(ch.map(v => v > 0 ? v : 0), p.period), d = sum(ch.map(v => v < 0 ? -v : 0), p.period);
    return one(`CMO ${p.period}`, u.map((v, i) => v == null || v + d[i] === 0 ? null : 100 * (v - d[i]) / (v + d[i])), { color: C.blue });
  }, { levels: [50, 0, -50] });
  def("UO", "Ultimate Oscillator", "Осцилляторы", true, { fast: 7, mid: 14, slow: 28 }, (b, p) => {
    const bp = b.map((x, i) => x.close - Math.min(x.low, i ? b[i - 1].close : x.low)), t = tr(b);
    const avg = n => { const ts = sum(t, n); return sum(bp, n).map((v, i) => v == null || !ts[i] ? null : v / ts[i]); };
    const a1 = avg(p.fast), a2 = avg(p.mid), a3 = avg(p.slow);
    return one("UO", a3.map((v, i) => v == null ? null : 100 * (4 * a1[i] + 2 * a2[i] + v) / 7), { color: "#f44336" });
  }, { levels: [70, 30] });
  def("AO", "Awesome Oscillator", "Осцилляторы", true, {}, b => {
    const m = hl2(b); return [{ name: "AO", hist: true, data: sub(sma(m, 5), sma(m, 34)) }];
  });
  def("AROON", "Aroon", "Осцилляторы", true, { period: 14 }, (b, p) => {
    const n = p.period, H = col(b, "high"), L = col(b, "low");
    const f = (a, cmp) => a.map((_, i) => { if (i < n) return null; let k = 0;
      for (let j = 1; j <= n; j++) if (cmp(a[i - j], a[i - k])) k = j; return 100 * (n - k) / n; });
    return [{ name: "Aroon Up", data: f(H, (x, y) => x > y), color: "#ff6d00" }, { name: "Aroon Down", data: f(L, (x, y) => x < y), color: C.blue }];
  });
  def("DPO", "Detrended Price Oscillator", "Осцилляторы", true, { period: 21 }, (b, p) => {
    const c = col(b, "close"), m = sma(c, p.period), k = Math.floor(p.period / 2) + 1;
    return one(`DPO ${p.period}`, c.map((v, i) => i < k || m[i - k] == null ? null : v - m[i - k]), { color: C.blue });
  }, { levels: [0] });
  def("TSI", "True Strength Index", "Осцилляторы", true, { long: 25, short: 13, signal: 13 }, (b, p) => {
    const ch = change(col(b, "close")), ds = a => ema(ema(a, p.long), p.short);
    const den = ds(ch.map(x => x == null ? null : Math.abs(x))), t = ds(ch).map((v, i) => v == null || !den[i] ? null : 100 * v / den[i]);
    return [{ name: "TSI", data: t, color: C.blue }, { name: "Сигнал", data: ema(t, p.signal), color: "#e91e63" }];
  }, { levels: [0] });
  def("FISHER", "Fisher Transform", "Осцилляторы", true, { period: 9 }, (b, p) => {
    const m = hl2(b), H = hh(m, p.period), L = ll(m, p.period), out = Array(b.length).fill(null);
    let v = 0, f = 0;
    m.forEach((x, i) => { if (H[i] == null) return;
      v = 0.66 * ((H[i] === L[i] ? 0 : (x - L[i]) / (H[i] - L[i])) - 0.5) + 0.67 * v;
      v = v > 0.99 ? 0.999 : v < -0.99 ? -0.999 : v; f = 0.5 * Math.log((1 + v) / (1 - v)) + 0.5 * f; out[i] = f; });
    return [{ name: "Fisher", data: out, color: C.blue }, { name: "Trigger", data: shift(out, 1), color: C.orange }];
  }, { levels: [1.5, 0, -1.5] });
  def("COPPOCK", "Coppock Curve", "Осцилляторы", true, { wma: 10, long: 14, short: 11 }, (b, p) => {
    const c = col(b, "close"), rs = roc(c, p.short), r = roc(c, p.long).map((v, i) => v == null || rs[i] == null ? NaN : v + rs[i]);
    return one("Coppock", wma(r, p.wma).map(v => N(v) ? v : null), { color: C.blue });
  }, { levels: [0] });
  def("KST", "Know Sure Thing", "Осцилляторы", true, { signal: 9 }, (b, p) => {
    const c = col(b, "close"), parts = [[10, 10, 1], [15, 10, 2], [20, 10, 3], [30, 15, 4]].map(([r, s, w]) => sma(roc(c, r), s).map(v => v == null ? null : v * w));
    const k = parts[0].map((_, i) => parts.some(a => a[i] == null) ? null : parts.reduce((s, a) => s + a[i], 0));
    return [{ name: "KST", data: k, color: "#43a047" }, { name: "Сигнал", data: sma(k, p.signal), color: C.dn }];
  }, { levels: [0] });
  def("BBP", "Bollinger Bands %B", "Осцилляторы", true, { period: 20, mult: 2 }, (b, p) => {
    const c = col(b, "close"), m = sma(c, p.period), s = stdev(c, p.period);
    return one("%B", c.map((v, i) => m[i] == null || !s[i] ? null : (v - (m[i] - p.mult * s[i])) / (2 * p.mult * s[i])), { color: C.teal });
  }, { levels: [1, 0.5, 0] });
  def("BBW", "Bollinger Bands Width", "Осцилляторы", true, { period: 20, mult: 2 }, (b, p) => {
    const c = col(b, "close"), m = sma(c, p.period), s = stdev(c, p.period);
    return one("BBW", m.map((v, i) => v == null ? null : 2 * p.mult * s[i] / v * 100), { color: C.blue });
  });
  def("BBPOWER", "Bull Bear Power", "Осцилляторы", true, { period: 13 }, (b, p) => {
    const e = ema(col(b, "close"), p.period);
    return [{ name: "BBP", hist: true, data: b.map((x, i) => e[i] == null ? null : x.high - e[i] + x.low - e[i]) }];
  });

  // ---------- тренд/сила ----------
  def("ADX", "ADX / DMI", "Сила тренда", true, { period: 14 }, (b, p) => {
    const pdm = [0], mdm = [0];
    for (let i = 1; i < b.length; i++) { const u = b[i].high - b[i - 1].high, d = b[i - 1].low - b[i].low;
      pdm.push(u > d && u > 0 ? u : 0); mdm.push(d > u && d > 0 ? d : 0); }
    const t = rma(tr(b), p.period), pp = rma(pdm, p.period), mm = rma(mdm, p.period);
    const pdi = t.map((v, i) => v ? 100 * pp[i] / v : null), mdi = t.map((v, i) => v ? 100 * mm[i] / v : null);
    const dx = pdi.map((v, i) => v == null ? null : v + mdi[i] === 0 ? 0 : 100 * Math.abs(v - mdi[i]) / (v + mdi[i]));
    return [{ name: "ADX", data: rma(dx, p.period), color: "#ff5252" }, { name: "+DI", data: pdi, color: C.up }, { name: "−DI", data: mdi, color: C.dn }];
  }, { levels: [25] });
  def("VORTEX", "Vortex Indicator", "Сила тренда", true, { period: 14 }, (b, p) => {
    const vp = b.map((x, i) => i ? Math.abs(x.high - b[i - 1].low) : 0), vm = b.map((x, i) => i ? Math.abs(x.low - b[i - 1].high) : 0), t = sum(tr(b), p.period);
    return [{ name: "VI+", data: sum(vp, p.period).map((v, i) => v == null ? null : v / t[i]), color: C.blue },
            { name: "VI−", data: sum(vm, p.period).map((v, i) => v == null ? null : v / t[i]), color: "#e91e63" }];
  });
  def("CHOP", "Choppiness Index", "Сила тренда", true, { period: 14 }, (b, p) => {
    const s = sum(tr(b), p.period), H = hh(col(b, "high"), p.period), L = ll(col(b, "low"), p.period);
    return one("CHOP", s.map((v, i) => v == null || H[i] === L[i] ? null : 100 * Math.log10(v / (H[i] - L[i])) / Math.log10(p.period)), { color: C.blue });
  }, { levels: [61.8, 38.2] });
  def("MASS", "Mass Index", "Сила тренда", true, { period: 10 }, (b, p) => {
    const r = b.map(x => x.high - x.low), e1 = ema(r, 9), e2 = ema(e1, 9);
    return one("Mass", sum(e1.map((v, i) => v == null || !e2[i] ? null : v / e2[i]), p.period), { color: C.blue });
  });

  // ---------- волатильность ----------
  def("ATR", "Average True Range (ATR)", "Волатильность", true, { period: 14 }, (b, p) => one(`ATR ${p.period}`, rma(tr(b), p.period), { color: "#b71c1c" }));
  def("HV", "Historical Volatility", "Волатильность", true, { period: 10 }, (b, p) => {
    const lr = b.map((x, i) => i ? Math.log(x.close / b[i - 1].close) : null);
    return one(`HV ${p.period}`, stdev(lr.map(v => v ?? 0), p.period).map(v => v == null ? null : v * Math.sqrt(365) * 100), { color: C.blue });
  });

  // ---------- объём ----------
  def("VOLMA", "Volume + MA", "Объём", true, { period: 20 }, (b, p) => [
    { name: "Объём", hist: true, data: col(b, "volume"), colorBy: "candle" },
    { name: `MA ${p.period}`, data: sma(col(b, "volume"), p.period), color: C.blue }]);
  def("OBV", "On Balance Volume (OBV)", "Объём", true, {}, b => { let v = 0;
    return one("OBV", b.map((x, i) => { if (i) v += x.close > b[i - 1].close ? x.volume : x.close < b[i - 1].close ? -x.volume : 0; return v; }), { color: C.blue }); });
  def("MFI", "Money Flow Index (MFI)", "Объём", true, { period: 14 }, (b, p) => {
    const tp = hlc3(b);
    return one(`MFI ${p.period}`, tp.map((_, i) => {
      if (i < p.period) return null; let pos = 0, neg = 0;
      for (let j = i - p.period + 1; j <= i; j++) { const f = tp[j] * b[j].volume; if (tp[j] > tp[j - 1]) pos += f; else if (tp[j] < tp[j - 1]) neg += f; }
      return neg === 0 ? 100 : 100 - 100 / (1 + pos / neg);
    }), { color: "#7e57c2" });
  }, { levels: [80, 20] });
  const mfv = b => b.map(x => x.high === x.low ? 0 : ((x.close - x.low) - (x.high - x.close)) / (x.high - x.low) * x.volume);
  def("CMF", "Chaikin Money Flow", "Объём", true, { period: 20 }, (b, p) => {
    const v = sum(col(b, "volume"), p.period);
    return one(`CMF ${p.period}`, sum(mfv(b), p.period).map((x, i) => x == null || !v[i] ? null : x / v[i]), { color: "#43a047" });
  }, { levels: [0] });
  def("AD", "Accumulation / Distribution", "Объём", true, {}, b => { let s = 0; return one("A/D", mfv(b).map(v => s += v), { color: C.blue }); });
  def("CHAIKINOSC", "Chaikin Oscillator", "Объём", true, { fast: 3, slow: 10 }, (b, p) => {
    let s = 0; const ad = mfv(b).map(v => s += v);
    return one("Chaikin Osc", sub(ema(ad, p.fast), ema(ad, p.slow)), { color: "#e91e63" });
  }, { levels: [0] });
  def("PVT", "Price Volume Trend", "Объём", true, {}, b => { let s = 0;
    return one("PVT", b.map((x, i) => i ? s += (x.close - b[i - 1].close) / b[i - 1].close * x.volume : 0), { color: C.blue }); });
  def("EOM", "Ease of Movement", "Объём", true, { period: 14 }, (b, p) => {
    const raw = b.map((x, i) => !i || !x.volume ? null : ((x.high + x.low) / 2 - (b[i - 1].high + b[i - 1].low) / 2) * (x.high - x.low) / x.volume * 1e4);
    return one("EOM", sma(raw.map(v => v ?? 0), p.period), { color: "#43a047" });
  }, { levels: [0] });
  def("EFI", "Elder Force Index", "Объём", true, { period: 13 }, (b, p) =>
    one("EFI", ema(b.map((x, i) => i ? (x.close - b[i - 1].close) * x.volume : 0), p.period), { color: "#e91e63" }), { levels: [0] });
  def("VOSC", "Volume Oscillator", "Объём", true, { fast: 5, slow: 10 }, (b, p) => {
    const v = col(b, "volume"), f = ema(v, p.fast), s = ema(v, p.slow);
    return one("VO %", f.map((x, i) => x == null || !s[i] ? null : (x - s[i]) / s[i] * 100), { color: C.blue });
  }, { levels: [0] });
  def("NETVOL", "Net Volume", "Объём", true, {}, b => [{ name: "Net Volume", hist: true,
    data: b.map((x, i) => !i ? 0 : x.close > b[i - 1].close ? x.volume : x.close < b[i - 1].close ? -x.volume : 0) }]);

  window.INDICATORS = I;
}
