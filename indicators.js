// Индикаторы. Каждый: name, params, pane (отдельная панель или поверх цены), calc(bars, p) -> линии
{
  const sma = (a, p) => {
    const out = Array(a.length).fill(null); let s = 0, n = 0;
    for (let i = 0; i < a.length; i++) {
      if (a[i] == null) { s = 0; n = 0; continue; }
      s += a[i]; n++;
      if (n > p) { s -= a[i - p]; n = p; }
      if (n === p) out[i] = s / p;
    }
    return out;
  };
  const ema = (a, p) => {
    const out = Array(a.length).fill(null), k = 2 / (p + 1);
    let start = a.findIndex(v => v != null); if (start < 0) return out;
    let s = 0;
    for (let i = start; i < a.length && i < start + p; i++) s += a[i];
    if (start + p - 1 >= a.length) return out;
    let prev = s / p; out[start + p - 1] = prev;
    for (let i = start + p; i < a.length; i++) { prev = a[i] * k + prev * (1 - k); out[i] = prev; }
    return out;
  };
  const rma = (a, p) => {
    const out = Array(a.length).fill(null);
    let start = a.findIndex(v => v != null); if (start < 0 || start + p > a.length) return out;
    let s = 0; for (let i = start; i < start + p; i++) s += a[i];
    let prev = s / p; out[start + p - 1] = prev;
    for (let i = start + p; i < a.length; i++) { prev = (prev * (p - 1) + a[i]) / p; out[i] = prev; }
    return out;
  };
  const wma = (a, p) => a.map((_, i) => {
    if (i < p - 1) return null;
    let s = 0, w = 0;
    for (let j = 0; j < p; j++) { s += a[i - j] * (p - j); w += p - j; }
    return s / w;
  });
  const std = (a, p, m) => a.map((_, i) => {
    if (m[i] == null) return null;
    let s = 0; for (let j = 0; j < p; j++) s += (a[i - j] - m[i]) ** 2;
    return Math.sqrt(s / p);
  });
  const hh = (a, p) => a.map((_, i) => i < p - 1 ? null : Math.max(...a.slice(i - p + 1, i + 1)));
  const ll = (a, p) => a.map((_, i) => i < p - 1 ? null : Math.min(...a.slice(i - p + 1, i + 1)));
  const tr = b => b.map((x, i) => i === 0 ? x.high - x.low :
    Math.max(x.high - x.low, Math.abs(x.high - b[i - 1].close), Math.abs(x.low - b[i - 1].close)));
  const col = (b, k) => b.map(x => x[k]);

  window.INDICATORS = {
    SMA: { name: "SMA — скользящая средняя", pane: false, params: { period: 20 },
      calc: (b, p) => [{ name: `SMA ${p.period}`, data: sma(col(b, "close"), p.period) }] },
    EMA: { name: "EMA — экспоненциальная средняя", pane: false, params: { period: 20 },
      calc: (b, p) => [{ name: `EMA ${p.period}`, data: ema(col(b, "close"), p.period) }] },
    WMA: { name: "WMA — взвешенная средняя", pane: false, params: { period: 20 },
      calc: (b, p) => [{ name: `WMA ${p.period}`, data: wma(col(b, "close"), p.period) }] },
    BB: { name: "Bollinger Bands", pane: false, params: { period: 20, mult: 2 },
      calc: (b, p) => {
        const c = col(b, "close"), m = sma(c, p.period), s = std(c, p.period, m);
        return [
          { name: "BB верх", data: m.map((v, i) => v == null ? null : v + p.mult * s[i]) },
          { name: `BB ${p.period}`, data: m, dashed: true },
          { name: "BB низ", data: m.map((v, i) => v == null ? null : v - p.mult * s[i]) },
        ];
      } },
    DONCHIAN: { name: "Donchian Channel", pane: false, params: { period: 20 },
      calc: (b, p) => {
        const u = hh(col(b, "high"), p.period), d = ll(col(b, "low"), p.period);
        return [{ name: "DC верх", data: u }, { name: "DC низ", data: d },
                { name: "DC сред", data: u.map((v, i) => v == null ? null : (v + d[i]) / 2), dashed: true }];
      } },
    VWAP: { name: "VWAP (сброс по дням)", pane: false, params: {},
      calc: b => {
        let day = null, pv = 0, vol = 0;
        return [{ name: "VWAP", data: b.map(x => {
          const d = new Date(x.time * 1000).getUTCDate();
          if (d !== day) { day = d; pv = 0; vol = 0; }
          pv += (x.high + x.low + x.close) / 3 * x.volume; vol += x.volume;
          return vol ? pv / vol : null;
        }) }];
      } },
    SUPERTREND: { name: "Supertrend", pane: false, params: { period: 10, mult: 3 },
      calc: (b, p) => {
        const atr = rma(tr(b), p.period), up = [], dn = [];
        let fu = null, fl = null, trend = 1;
        b.forEach((x, i) => {
          up.push(null); dn.push(null);
          if (atr[i] == null) return;
          const mid = (x.high + x.low) / 2, bu = mid + p.mult * atr[i], bl = mid - p.mult * atr[i];
          const pc = i ? b[i - 1].close : x.close;
          fu = fu == null || bu < fu || pc > fu ? bu : fu;
          fl = fl == null || bl > fl || pc < fl ? bl : fl;
          if (trend === 1 && x.close < fl) trend = -1; else if (trend === -1 && x.close > fu) trend = 1;
          if (trend === 1) dn[i] = fl; else up[i] = fu;
        });
        return [{ name: "ST вверх", data: dn, color: "#089981" }, { name: "ST вниз", data: up, color: "#f23645" }];
      } },

    RSI: { name: "RSI", pane: true, params: { period: 14 }, levels: [70, 30],
      calc: (b, p) => {
        const c = col(b, "close"), g = [null], l = [null];
        for (let i = 1; i < c.length; i++) { const d = c[i] - c[i - 1]; g.push(Math.max(d, 0)); l.push(Math.max(-d, 0)); }
        const ag = rma(g, p.period), al = rma(l, p.period);
        return [{ name: `RSI ${p.period}`, data: ag.map((v, i) => v == null ? null : al[i] === 0 ? 100 : 100 - 100 / (1 + v / al[i])) }];
      } },
    MACD: { name: "MACD", pane: true, params: { fast: 12, slow: 26, signal: 9 },
      calc: (b, p) => {
        const c = col(b, "close"), f = ema(c, p.fast), s = ema(c, p.slow);
        const m = f.map((v, i) => v == null || s[i] == null ? null : v - s[i]);
        const sig = ema(m, p.signal);
        return [
          { name: "Гистограмма", hist: true, data: m.map((v, i) => v == null || sig[i] == null ? null : v - sig[i]) },
          { name: "MACD", data: m, color: "#2962ff" },
          { name: "Сигнал", data: sig, color: "#ff6d00" },
        ];
      } },
    STOCH: { name: "Stochastic", pane: true, params: { k: 14, d: 3, smooth: 3 }, levels: [80, 20],
      calc: (b, p) => {
        const h = hh(col(b, "high"), p.k), l = ll(col(b, "low"), p.k);
        const raw = b.map((x, i) => h[i] == null ? null : h[i] === l[i] ? 50 : (x.close - l[i]) / (h[i] - l[i]) * 100);
        const k = sma(raw, p.smooth);
        return [{ name: "%K", data: k, color: "#2962ff" }, { name: "%D", data: sma(k, p.d), color: "#ff6d00" }];
      } },
    ATR: { name: "ATR", pane: true, params: { period: 14 },
      calc: (b, p) => [{ name: `ATR ${p.period}`, data: rma(tr(b), p.period) }] },
    CCI: { name: "CCI", pane: true, params: { period: 20 }, levels: [100, -100],
      calc: (b, p) => {
        const tp = b.map(x => (x.high + x.low + x.close) / 3), m = sma(tp, p.period);
        return [{ name: `CCI ${p.period}`, data: tp.map((v, i) => {
          if (m[i] == null) return null;
          let md = 0; for (let j = 0; j < p.period; j++) md += Math.abs(tp[i - j] - m[i]);
          md /= p.period; return md ? (v - m[i]) / (0.015 * md) : 0;
        }) }];
      } },
    WILLR: { name: "Williams %R", pane: true, params: { period: 14 }, levels: [-20, -80],
      calc: (b, p) => {
        const h = hh(col(b, "high"), p.period), l = ll(col(b, "low"), p.period);
        return [{ name: `%R ${p.period}`, data: b.map((x, i) => h[i] == null || h[i] === l[i] ? null : (h[i] - x.close) / (h[i] - l[i]) * -100) }];
      } },
    MFI: { name: "MFI — Money Flow Index", pane: true, params: { period: 14 }, levels: [80, 20],
      calc: (b, p) => {
        const tp = b.map(x => (x.high + x.low + x.close) / 3);
        return [{ name: `MFI ${p.period}`, data: tp.map((_, i) => {
          if (i < p.period) return null;
          let pos = 0, neg = 0;
          for (let j = i - p.period + 1; j <= i; j++) {
            const f = tp[j] * b[j].volume;
            if (tp[j] > tp[j - 1]) pos += f; else if (tp[j] < tp[j - 1]) neg += f;
          }
          return neg === 0 ? 100 : 100 - 100 / (1 + pos / neg);
        }) }];
      } },
    OBV: { name: "OBV — On Balance Volume", pane: true, params: {},
      calc: b => { let v = 0; return [{ name: "OBV", data: b.map((x, i) => {
        if (i) v += x.close > b[i - 1].close ? x.volume : x.close < b[i - 1].close ? -x.volume : 0;
        return v; }) }]; } },
    ADX: { name: "ADX / DMI", pane: true, params: { period: 14 },
      calc: (b, p) => {
        const pdm = [0], mdm = [0];
        for (let i = 1; i < b.length; i++) {
          const u = b[i].high - b[i - 1].high, d = b[i - 1].low - b[i].low;
          pdm.push(u > d && u > 0 ? u : 0); mdm.push(d > u && d > 0 ? d : 0);
        }
        const t = rma(tr(b), p.period), pp = rma(pdm, p.period), mm = rma(mdm, p.period);
        const pdi = t.map((v, i) => v ? 100 * pp[i] / v : null), mdi = t.map((v, i) => v ? 100 * mm[i] / v : null);
        const dx = pdi.map((v, i) => v == null ? null : v + mdi[i] === 0 ? 0 : 100 * Math.abs(v - mdi[i]) / (v + mdi[i]));
        return [{ name: "ADX", data: rma(dx, p.period), color: "#ffffff" },
                { name: "+DI", data: pdi, color: "#089981" }, { name: "−DI", data: mdi, color: "#f23645" }];
      } },
    MOM: { name: "Momentum", pane: true, params: { period: 10 },
      calc: (b, p) => [{ name: `MOM ${p.period}`, data: b.map((x, i) => i < p.period ? null : x.close - b[i - p.period].close) }] },
  };
}
