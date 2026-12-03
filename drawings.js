// Движок рисования поверх Lightweight Charts (series primitive)
{
  const c = (x, y) => `<circle cx="${x}" cy="${y}" r="1.9"/>`;
  const p = d => `<path d="${d}"/>`;
  const GROUPS = [
    { id: "lines", name: "Линии", tools: [
      { id: "trend", name: "Линия тренда", n: 2, key: "T", icon: p("M7.5 20.5l13-13") + c(6, 22) + c(22, 6) },
      { id: "ray", name: "Луч", n: 2, icon: p("M7.5 20.5L24 4") + c(6, 22) + c(12, 16) },
      { id: "info", name: "Линия данных", n: 2, icon: p("M7.5 20.5l9-9") + c(6, 22) + c(18, 10) + p("M18 14h6v6h-6z") },
      { id: "extended", name: "Удлинённая линия", n: 2, icon: p("M3 25L25 3") + c(10, 18) + c(18, 10) },
      { id: "angle", name: "Угол тренда", n: 2, icon: p("M6 21l14-12M6 21h16M14 21a8 8 0 00-1.5-5") + c(6, 21) + c(20, 9) },
      { id: "hline", name: "Горизонтальная линия", n: 1, key: "H", icon: p("M3 14h22") + c(14, 14) },
      { id: "hray", name: "Горизонтальный луч", n: 1, key: "J", icon: p("M10 14h15") + c(8, 14) },
      { id: "vline", name: "Вертикальная линия", n: 1, key: "V", icon: p("M14 3v22") + c(14, 14) },
      { id: "cross", name: "Перекрещенные линии", n: 1, key: "C", icon: p("M3 14h22M14 3v22") + c(14, 14) },
    ] },
    { id: "channels", name: "Каналы и вилы", tools: [
      { id: "channel", name: "Параллельный канал", n: 3, icon: p("M4 17L18 7M10 22l14-10") + c(4, 17) + c(18, 7) + c(24, 12) },
      { id: "regression", name: "Канал регрессии", n: 2, icon: p("M4 18l20-8M4 13l20-8M4 23l20-8") },
      { id: "flattop", name: "Плоский верх/низ", n: 3, icon: p("M4 21l18-9M4 8h18") + c(4, 21) + c(22, 12) + c(13, 8) },
      { id: "disjoint", name: "Расходящийся канал", n: 3, icon: p("M4 12l18-6M4 16l18 6") + c(4, 12) + c(22, 6) + c(4, 16) },
      { id: "pitchfork", name: "Вилы Эндрюса", n: 3, icon: p("M4 20l20-8M10 8l14 0M10 24l14-4") + c(4, 20) + c(10, 8) + c(10, 24) },
      { id: "schiff", name: "Вилы Шиффа", n: 3, icon: p("M4 16l20-6M10 8l14-2M10 22l14-6") + c(4, 16) },
      { id: "mschiff", name: "Видоизменённые вилы Шиффа", n: 3, icon: p("M7 15l17-5M10 8l14-2M10 22l14-6") + c(7, 15) },
      { id: "inside", name: "Вилы (внутрь)", n: 3, icon: p("M6 18l18-6M10 9l14-1M10 22l14-5") + c(6, 18) },
    ] },
    { id: "fib", name: "Фибоначчи", tools: [
      { id: "fib", name: "Коррекция по Фибоначчи", n: 2, key: "F", icon: p("M4 5h20M4 10h20M4 14h20M4 18h20M4 23h20") + c(6, 23) + c(22, 5) },
      { id: "fibext", name: "Расширение Фибоначчи", n: 3, icon: p("M4 22l6-14 5 9M4 5h20M4 11h20") + c(4, 22) + c(10, 8) + c(15, 17) },
      { id: "fibchannel", name: "Канал Фибоначчи", n: 3, icon: p("M4 14L18 4M6 19L20 9M8 24l14-10") },
      { id: "fibtime", name: "Временные зоны Фибоначчи", n: 2, icon: p("M5 4v20M8 4v20M12 4v20M18 4v20M26 4v20") },
      { id: "fibfan", name: "Веер Фибоначчи", n: 2, icon: p("M4 24L24 4M4 24l20-8M4 24l20-3M4 24l20-14") + c(4, 24) },
    ] },
    { id: "shapes", name: "Фигуры", tools: [
      { id: "brush", name: "Кисть", n: 0, icon: p("M5 22c3-1 3-5 6-6s4 3 7 1 3-8 5-10") },
      { id: "rect", name: "Прямоугольник", n: 2, key: "R", icon: p("M5 7h18v14H5z") + c(5, 7) + c(23, 21) },
      { id: "ellipse", name: "Эллипс", n: 2, icon: p("M4 14a10 7 0 1020 0 10 7 0 10-20 0") },
      { id: "triangle", name: "Треугольник", n: 3, icon: p("M5 22L14 6l9 16z") + c(5, 22) + c(14, 6) + c(23, 22) },
    ] },
    { id: "forecast", name: "Прогноз и измерения", tools: [
      { id: "long", name: "Длинная позиция", n: 2, icon: p("M5 6h18v8H5zM5 14h18v6H5z") + p("M8 10h4") },
      { id: "short", name: "Короткая позиция", n: 2, icon: p("M5 8h18v6H5zM5 14h18v8H5z") + p("M8 18h4") },
      { id: "avwap", name: "VWAP с привязкой", n: 1, icon: p("M4 20c4-1 5-8 9-8s5 4 11 2") + c(4, 20) },
      { id: "vprofile", name: "Профиль объёма с привязкой", n: 1, icon: p("M6 5v18M6 7h8M6 10h12M6 13h16M6 16h10M6 19h6") + c(6, 23) },
      { id: "pricerange", name: "Диапазон цены", n: 2, icon: p("M14 4v20M10 8l4-4 4 4M5 4h18M5 24h18") },
      { id: "daterange", name: "Диапазон времени", n: 2, icon: p("M4 14h20M20 10l4 4-4 4M4 5v18M24 5v18") },
      { id: "measure", name: "Диапазон цены и времени", n: 2, icon: p("M5 5h18v18H5zM14 5v18M5 14h18") },
    ] },
    { id: "text", name: "Текст и метки", tools: [
      { id: "text", name: "Текст", n: 1, icon: p("M7 7h14M14 7v15") },
      { id: "callout", name: "Выноска", n: 2, icon: p("M5 6h18v10H12l-5 6v-6H5z") },
      { id: "pricelabel", name: "Ценовая метка", n: 1, icon: p("M4 10h14l5 4-5 4H4z") },
      { id: "arrow", name: "Стрелка", n: 2, icon: p("M6 22L21 7M14 7h7v7") },
      { id: "arrowup", name: "Метка вверх", n: 1, icon: p("M14 6l7 9h-4v7h-6v-7H7z") },
      { id: "arrowdown", name: "Метка вниз", n: 1, icon: p("M14 22l7-9h-4V6h-6v7H7z") },
    ] },
  ];
  const TOOLS = {};
  GROUPS.forEach(g => g.tools.forEach(t => TOOLS[t.id] = { ...t, group: g.id }));
  TOOLS.cursor = { id: "cursor", name: "Курсор", n: 0, icon: p("M9 5l12 7.5-5.5 1.5L13 20z") };

  const FIB = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618, 2.618, 3.618, 4.236];
  const FIBC = { 0: "#787b86", 0.236: "#f23645", 0.382: "#ff9800", 0.5: "#4caf50", 0.618: "#089981", 0.786: "#00bcd4", 1: "#787b86", 1.272: "#9c27b0", 1.618: "#2962ff", 2: "#e91e63", 2.618: "#f23645", 3.618: "#9c27b0", 4.236: "#e91e63" };
  const FIBEXT = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.272, 1.618, 2, 2.618];
  const FIBTIME = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144];
  const PRICE_ONLY = new Set(["long", "short", "avwap", "vprofile", "regression"]);
  const NO_COLOR = new Set(["fib", "fibext", "fibchannel", "long", "short", "measure", "vprofile"]);
  const rgba = (hex, a) => { const n = parseInt((hex || "#2962ff").slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const fmt = v => v == null || !isFinite(v) ? "—" : Math.abs(v) >= 1000 ? v.toFixed(2) : Math.abs(v) >= 1 ? v.toFixed(2) : v.toPrecision(4);
  const fmtVol = v => v >= 1e9 ? (v / 1e9).toFixed(2) + "B" : v >= 1e6 ? (v / 1e6).toFixed(2) + "M" : v >= 1e3 ? (v / 1e3).toFixed(1) + "K" : v.toFixed(0);
  const FONT = "12px -apple-system, BlinkMacSystemFont, 'Trebuchet MS', Roboto, sans-serif";

  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy;
    let t = L ? ((px - x1) * dx + (py - y1) * dy) / L : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }
  function inPoly(x, y, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function ext(x1, y1, x2, y2, W, left, right) {
    if (Math.abs(x2 - x1) < 1e-9) return [x1, y1, x2, y2];
    const k = (y2 - y1) / (x2 - x1), r = x2 >= x1;
    let a = [x1, y1], b = [x2, y2];
    if (right) { const xe = r ? W : 0; b = [xe, y1 + k * (xe - x1)]; }
    if (left) { const xs = r ? 0 : W; a = [xs, y1 + k * (xs - x1)]; }
    return [...a, ...b];
  }

  function create(o) {
    // o: chart, series, box, pane (индекс панели), bars(), ivSec(), tool(), toolDone(), load(), save(list), style(), magnet(), hideAll(), lockAll(), onSelect(d), onContext(d, x, y), onChange(), onNotice(text)
    const ts = o.chart.timeScale(), paneIdx = o.pane || 0, isMain = paneIdx === 0;
    let list = (o.load() || []).map(d => ({ ...d })), sel = null, pending = null, drag = null, swallow = false, req = () => {};
    let hist = [], fut = [];

    const bars = () => o.bars();
    function toL(t) {
      const b = bars(), n = b.length; if (!n) return 0;
      const iv = o.ivSec();
      if (t >= b[n - 1].time) return n - 1 + (t - b[n - 1].time) / iv;
      if (t <= b[0].time) return (t - b[0].time) / iv;
      let lo = 0, hi = n - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (b[m].time <= t) lo = m; else hi = m; }
      return lo + (t - b[lo].time) / (b[hi].time - b[lo].time);
    }
    function toT(l) {
      const b = bars(), n = b.length, iv = o.ivSec(); if (!n) return 0;
      if (l >= n - 1) return b[n - 1].time + (l - (n - 1)) * iv;
      if (l <= 0) return b[0].time + l * iv;
      const i = Math.floor(l); return b[i].time + (l - i) * (b[i + 1].time - b[i].time);
    }
    const LX = l => ts.logicalToCoordinate(l);
    const X = pt => LX(toL(pt.time));
    const Y = pr => o.series.priceToCoordinate(pr);
    function fromXY(x, y, snap) {
      let l = ts.coordinateToLogical(x), price = o.series.coordinateToPrice(y);
      if (l == null || price == null) return null;
      if (snap && isMain && o.magnet()) {
        const b = bars(), i = Math.round(l);
        if (b[i]) {
          l = i;
          let best = price, bd = 1e9;
          for (const k of ["open", "high", "low", "close"]) { const d = Math.abs(Y(b[i][k]) - y); if (d < bd) { bd = d; best = b[i][k]; } }
          if (bd < 50) price = best;
        }
      }
      return { time: toT(l), price };
    }
    const paneEl = () => { try { return o.chart.panes()[paneIdx]?.getHTMLElement(); } catch { return null; } };
    const local = e => { const el = paneEl(), r = (el || o.box).getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const inPane = ({ x, y }) => { try { const s = o.chart.paneSize(paneIdx); return x >= 0 && y >= 0 && x <= s.width && y <= s.height; } catch { return false; } };

    // ---------- отрисовка ----------
    function draw(ctx, size) {
      if (o.hideAll()) return;
      const W = size.width, H = size.height;
      for (const d of list) {
        d._hit = []; d._anch = null;
        if (d.hidden) continue;
        const P = d.pts.map(pt => ({ x: X(pt), y: Y(pt.price) }));
        if (P.some(q => q.x == null || q.y == null)) continue;
        try { drawOne(ctx, d, P, W, H); } catch (e) { console.warn("draw", d.type, e); }
      }
    }

    function drawOne(ctx, d, P, W, H) {
      const col = d.color || "#2962ff", on = d === sel, hit = d._hit;
      const lw = d.width || 2, dash = d.style === 1 ? [6, 4] : d.style === 2 ? [2, 3] : [];
      ctx.save();
      ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.font = FONT; ctx.setLineDash(dash);
      const S = (x1, y1, x2, y2, color) => { ctx.strokeStyle = color || col; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); hit.push(["s", x1, y1, x2, y2]); };
      const SE = (x1, y1, x2, y2, l, r, color) => { const e = ext(x1, y1, x2, y2, W, l, r); S(e[0], e[1], e[2], e[3], color); return e; };
      const F = (pts, color, a) => { ctx.fillStyle = rgba(color || col, a); ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); hit.push(["p", pts]); };
      const R = (x, y, w, h, color, a) => F([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], color, a);
      const T = (t, x, y, color, align = "left", bg) => {
        ctx.save(); ctx.setLineDash([]); ctx.textAlign = align; ctx.textBaseline = "middle";
        const w = ctx.measureText(t).width, x0 = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
        if (bg) { ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0 - 6, y - 10, w + 12, 20, 3) : ctx.rect(x0 - 6, y - 10, w + 12, 20); ctx.fill(); hit.push(["p", [[x0 - 6, y - 10], [x0 + w + 6, y - 10], [x0 + w + 6, y + 10], [x0 - 6, y + 10]]]); }
        ctx.fillStyle = color || col; ctx.fillText(t, x, y); ctx.restore();
      };
      const solid = () => ctx.setLineDash([]);
      const [p1, p2, p3] = P, pr = d.pts.map(q => q.price);

      switch (d.type) {
        case "trend": S(p1.x, p1.y, p2.x, p2.y); break;
        case "arrow": {
          S(p1.x, p1.y, p2.x, p2.y); solid();
          const a = Math.atan2(p2.y - p1.y, p2.x - p1.x), s = 8 + lw * 2;
          ctx.beginPath(); ctx.moveTo(p2.x, p2.y); ctx.lineTo(p2.x - s * Math.cos(a - 0.45), p2.y - s * Math.sin(a - 0.45));
          ctx.lineTo(p2.x - s * Math.cos(a + 0.45), p2.y - s * Math.sin(a + 0.45)); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); break;
        }
        case "ray": SE(p1.x, p1.y, p2.x, p2.y, false, true); break;
        case "extended": SE(p1.x, p1.y, p2.x, p2.y, true, true); break;
        case "info": {
          S(p1.x, p1.y, p2.x, p2.y);
          const dp = pr[1] - pr[0], nb = Math.round(toL(d.pts[1].time) - toL(d.pts[0].time));
          const ang = Math.atan2(p1.y - p2.y, p2.x - p1.x) * 180 / Math.PI;
          T(`${dp >= 0 ? "+" : ""}${fmt(dp)} (${(dp / pr[0] * 100).toFixed(2)}%) · ${nb} бар. · ${ang.toFixed(1)}°`, p2.x + 10, p2.y - 14, "#fff", "left", rgba(col, 0.85));
          break;
        }
        case "angle": {
          S(p1.x, p1.y, p2.x, p2.y);
          const len = Math.hypot(p2.x - p1.x, p2.y - p1.y), ang = Math.atan2(p1.y - p2.y, p2.x - p1.x);
          ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p1.x + len, p1.y); ctx.stroke();
          ctx.beginPath(); ctx.arc(p1.x, p1.y, Math.min(40, len / 2), -Math.max(ang, 0), -Math.min(ang, 0)); ctx.stroke();
          T(`${(ang * 180 / Math.PI).toFixed(1)}°`, p1.x + Math.min(40, len / 2) + 8, p1.y - 8, col);
          break;
        }
        case "hline": S(0, p1.y, W, p1.y); T(fmt(pr[0]), W - 6, p1.y - 10, "#fff", "right", col); d._anch = [{ x: Math.min(W - 80, Math.max(20, p1.x)), y: p1.y }]; break;
        case "hray": S(p1.x, p1.y, W, p1.y); T(fmt(pr[0]), W - 6, p1.y - 10, "#fff", "right", col); break;
        case "vline": S(p1.x, 0, p1.x, H); d._anch = [{ x: p1.x, y: Math.max(20, Math.min(H - 20, p1.y)) }]; break;
        case "cross": S(0, p1.y, W, p1.y); S(p1.x, 0, p1.x, H); break;
        case "channel": {
          const dy = p2.x === p1.x ? 0 : p3.y - (p1.y + (p2.y - p1.y) * (p3.x - p1.x) / (p2.x - p1.x));
          F([[p1.x, p1.y], [p2.x, p2.y], [p2.x, p2.y + dy], [p1.x, p1.y + dy]], col, 0.1);
          S(p1.x, p1.y, p2.x, p2.y); S(p1.x, p1.y + dy, p2.x, p2.y + dy);
          ctx.setLineDash([4, 4]); ctx.lineWidth = 1; S(p1.x, p1.y + dy / 2, p2.x, p2.y + dy / 2);
          d._anch = [p1, p2, { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 + dy }];
          break;
        }
        case "regression": {
          const b = bars(), i1 = Math.max(0, Math.round(Math.min(toL(d.pts[0].time), toL(d.pts[1].time)))), i2 = Math.min(b.length - 1, Math.round(Math.max(toL(d.pts[0].time), toL(d.pts[1].time))));
          if (i2 - i1 < 2) break;
          let sx = 0, sy = 0, sxy = 0, sxx = 0; const n = i2 - i1 + 1;
          for (let j = 0; j < n; j++) { const yv = b[i1 + j].close; sx += j; sy += yv; sxy += j * yv; sxx += j * j; }
          const k = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - k * sx) / n;
          let dev = 0; for (let j = 0; j < n; j++) dev += (b[i1 + j].close - (a + k * j)) ** 2; dev = Math.sqrt(dev / n);
          const xa = LX(i1), xb = LX(i2), y = (j, off) => Y(a + k * j + off);
          F([[xa, y(0, 2 * dev)], [xb, y(n - 1, 2 * dev)], [xb, y(n - 1, -2 * dev)], [xa, y(0, -2 * dev)]], col, 0.08);
          S(xa, y(0, 0), xb, y(n - 1, 0)); S(xa, y(0, 2 * dev), xb, y(n - 1, 2 * dev)); S(xa, y(0, -2 * dev), xb, y(n - 1, -2 * dev));
          d._anch = [{ x: xa, y: y(0, 0) }, { x: xb, y: y(n - 1, 0) }];
          break;
        }
        case "flattop": F([[p1.x, p1.y], [p2.x, p2.y], [p2.x, p3.y], [p1.x, p3.y]], col, 0.1); S(p1.x, p1.y, p2.x, p2.y); S(p1.x, p3.y, p2.x, p3.y); break;
        case "disjoint": {
          const q = { x: p2.x, y: p3.y - (p2.y - p1.y) };
          F([[p1.x, p1.y], [p2.x, p2.y], [q.x, q.y], [p3.x, p3.y]], col, 0.1); S(p1.x, p1.y, p2.x, p2.y); S(p3.x, p3.y, q.x, q.y);
          break;
        }
        case "pitchfork": case "schiff": case "mschiff": case "inside": {
          let O = p1;
          if (d.type === "schiff") O = { x: p1.x, y: (p1.y + p2.y) / 2 };
          if (d.type === "mschiff") O = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
          if (d.type === "inside") O = { x: (p1.x + p3.x) / 2, y: (p1.y + p3.y) / 2 };
          const M = { x: (p2.x + p3.x) / 2, y: (p2.y + p3.y) / 2 }, vx = M.x - O.x, vy = M.y - O.y;
          const e2 = ext(p2.x, p2.y, p2.x + vx, p2.y + vy, W, false, true), e3 = ext(p3.x, p3.y, p3.x + vx, p3.y + vy, W, false, true);
          F([[e2[0], e2[1]], [e2[2], e2[3]], [e3[2], e3[3]], [e3[0], e3[1]]], col, 0.08);
          SE(O.x, O.y, M.x, M.y, false, true); S(e2[0], e2[1], e2[2], e2[3]); S(e3[0], e3[1], e3[2], e3[3]);
          ctx.lineWidth = 1; S(p2.x, p2.y, p3.x, p3.y);
          if (O !== p1) { ctx.setLineDash([4, 4]); S(p1.x, p1.y, O.x, O.y); }
          break;
        }
        case "fib": case "fibext": {
          const isExt = d.type === "fibext", levels = isExt ? FIBEXT : FIB;
          const price = L => isExt ? pr[2] + (pr[1] - pr[0]) * L : pr[1] - (pr[1] - pr[0]) * L;
          const xs = P.map(q => q.x), xl = Math.min(...xs), xr = Math.max(...xs) + (isExt ? 60 : 0);
          ctx.lineWidth = 1;
          if (isExt) { ctx.setLineDash([4, 4]); S(p1.x, p1.y, p2.x, p2.y, "#787b86"); S(p2.x, p2.y, p3.x, p3.y, "#787b86"); }
          else { ctx.setLineDash([4, 4]); S(p1.x, p1.y, p2.x, p2.y, "#787b86"); }
          solid();
          let prevY = null;
          levels.forEach(L => {
            const yy = Y(price(L)); if (yy == null) return;
            const lc = FIBC[L] || "#787b86";
            if (prevY != null) { ctx.fillStyle = rgba(lc, 0.08); ctx.fillRect(xl, prevY, xr - xl, yy - prevY); }
            S(xl, yy, xr, yy, lc);
            T(`${L} (${fmt(price(L))})`, xl - 6, yy, lc, "right");
            prevY = yy;
          });
          break;
        }
        case "fibchannel": {
          const dy = p2.x === p1.x ? 0 : p3.y - (p1.y + (p2.y - p1.y) * (p3.x - p1.x) / (p2.x - p1.x));
          ctx.lineWidth = 1;
          [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618, 2.618].forEach(L => {
            const lc = FIBC[L] || col, e = SE(p1.x, p1.y + dy * L, p2.x, p2.y + dy * L, false, true, lc);
            T(String(L), e[0] - 6, e[1], lc, "right");
          });
          d._anch = [p1, p2, { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 + dy }];
          break;
        }
        case "fibtime": {
          const l1 = toL(d.pts[0].time), dl = toL(d.pts[1].time) - l1;
          ctx.lineWidth = 1;
          FIBTIME.forEach((k, i) => { const x = LX(l1 + dl * k); if (x == null || x < -5 || x > W + 5) return;
            const lc = Object.values(FIBC)[i % 12]; S(x, 0, x, H, lc); T(String(k), x + 4, H - 12, lc); });
          break;
        }
        case "fibfan": {
          ctx.lineWidth = 1;
          [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1].forEach(L => {
            const ty = p2.y + (p1.y - p2.y) * L, lc = FIBC[L] || col;
            const e = SE(p1.x, p1.y, p2.x, ty, false, true, lc); T(String(L), Math.min(W - 30, e[2] - 4), e[3] - 8, lc, "right");
          });
          break;
        }
        case "rect": { const x = Math.min(p1.x, p2.x), y = Math.min(p1.y, p2.y), w = Math.abs(p2.x - p1.x), h = Math.abs(p2.y - p1.y);
          R(x, y, w, h, col, d.fill === false ? 0 : 0.15); ctx.strokeStyle = col; ctx.strokeRect(x, y, w, h);
          d._anch = [p1, p2, { x: p1.x, y: p2.y }, { x: p2.x, y: p1.y }]; break; }
        case "ellipse": {
          const cx = (p1.x + p2.x) / 2, cy = (p1.y + p2.y) / 2, rx = Math.abs(p2.x - p1.x) / 2, ry = Math.abs(p2.y - p1.y) / 2;
          ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(rx, 1), Math.max(ry, 1), 0, 0, 7);
          ctx.fillStyle = rgba(col, d.fill === false ? 0 : 0.15); ctx.fill(); ctx.stroke(); hit.push(["e", cx, cy, rx, ry]); break;
        }
        case "triangle": F([[p1.x, p1.y], [p2.x, p2.y], [p3.x, p3.y]], col, d.fill === false ? 0 : 0.15);
          ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.closePath(); ctx.stroke(); break;
        case "brush": {
          ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.beginPath();
          P.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke();
          for (let i = 1; i < P.length; i++) hit.push(["s", P[i - 1].x, P[i - 1].y, P[i].x, P[i].y]);
          d._anch = []; break;
        }
        case "long": case "short": {
          const [e, s, t] = pr, xl = p1.x, xr = p2.x, ye = p1.y, ys = p2.y, yt = p3.y;
          solid(); ctx.lineWidth = 1;
          R(xl, ye, xr - xl, yt - ye, "#089981", 0.2); R(xl, ye, xr - xl, ys - ye, "#f23645", 0.2);
          S(xl, ye, xr, ye, "#787b86");
          const rr = Math.abs(t - e) / (Math.abs(e - s) || 1), mx = (xl + xr) / 2;
          T(`Цель: ${fmt(t)} (${((t - e) / e * 100).toFixed(2)}%) ${fmt(t - e)}`, mx, yt + (yt < ye ? -14 : 14), "#fff", "center", "#089981");
          T(`Стоп: ${fmt(s)} (${((s - e) / e * 100).toFixed(2)}%) ${fmt(s - e)}`, mx, ys + (ys < ye ? -14 : 14), "#fff", "center", "#f23645");
          T(`Вход: ${fmt(e)} · Соотношение риск/прибыль: ${rr.toFixed(2)}`, mx, ye, "#fff", "center", "rgba(80,80,80,.9)");
          d._anch = [p1, { x: xr, y: ys }, { x: xr, y: yt }];
          break;
        }
        case "avwap": {
          const b = bars(), i0 = Math.max(0, Math.ceil(toL(d.pts[0].time) - 1e-6));
          let pv = 0, v = 0; const pts = [];
          for (let i = i0; i < b.length; i++) { pv += (b[i].high + b[i].low + b[i].close) / 3 * b[i].volume; v += b[i].volume;
            const x = LX(i), y = v ? Y(pv / v) : null; if (x != null && y != null) pts.push([x, y]); }
          if (pts.length) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
            for (let i = 1; i < pts.length; i++) hit.push(["s", ...pts[i - 1], ...pts[i]]);
            T(`AVWAP ${fmt(pv / v)}`, pts[pts.length - 1][0] + 6, pts[pts.length - 1][1], col);
            d._anch = [{ x: pts[0][0], y: pts[0][1] }]; }
          break;
        }
        case "vprofile": {
          const b = bars(), i0 = Math.max(0, Math.round(toL(d.pts[0].time))); if (i0 >= b.length) break;
          let lo = Infinity, hi = -Infinity;
          for (let i = i0; i < b.length; i++) { lo = Math.min(lo, b[i].low); hi = Math.max(hi, b[i].high); }
          const rows = 30, step = (hi - lo) / rows || 1, up = Array(rows).fill(0), dn = Array(rows).fill(0);
          for (let i = i0; i < b.length; i++) {
            const x = b[i], r0 = Math.max(0, Math.min(rows - 1, Math.floor((x.low - lo) / step))), r1 = Math.max(0, Math.min(rows - 1, Math.floor((x.high - lo) / step)));
            const share = x.volume / (r1 - r0 + 1);
            for (let r = r0; r <= r1; r++) (x.close >= x.open ? up : dn)[r] += share;
          }
          const tot = up.map((u, r) => u + dn[r]), max = Math.max(...tot), poc = tot.indexOf(max), all = tot.reduce((a, v) => a + v, 0);
          let va = new Set([poc]), acc = tot[poc], a = poc, z = poc;
          while (acc < all * 0.7 && (a > 0 || z < rows - 1)) {
            const na = a > 0 ? tot[a - 1] : -1, nz = z < rows - 1 ? tot[z + 1] : -1;
            if (nz >= na) { z++; acc += tot[z]; va.add(z); } else { a--; acc += tot[a]; va.add(a); }
          }
          const x0 = LX(i0), maxW = Math.max(60, Math.min(260, (W - x0) * 0.4));
          solid();
          for (let r = 0; r < rows; r++) {
            const yTop = Y(lo + (r + 1) * step), yBot = Y(lo + r * step); if (yTop == null || yBot == null) continue;
            const h = Math.max(1, yBot - yTop - 1), wu = up[r] / max * maxW, wd = dn[r] / max * maxW, inVA = va.has(r);
            ctx.fillStyle = inVA ? "rgba(8,153,129,.55)" : "rgba(8,153,129,.25)"; ctx.fillRect(x0, yTop, wu, h);
            ctx.fillStyle = inVA ? "rgba(242,54,69,.55)" : "rgba(242,54,69,.25)"; ctx.fillRect(x0 + wu, yTop, wd, h);
          }
          const yp = Y(lo + (poc + 0.5) * step); S(x0, yp, Math.min(W, LX(b.length - 1) ?? W), yp, "#ff9800");
          T(`POC ${fmt(lo + (poc + 0.5) * step)}`, x0 + maxW + 6, yp, "#ff9800");
          hit.push(["p", [[x0, Y(hi)], [x0 + maxW, Y(hi)], [x0 + maxW, Y(lo)], [x0, Y(lo)]]]);
          d._anch = [{ x: x0, y: Y(hi) }];
          break;
        }
        case "pricerange": case "daterange": case "measure": {
          const dp = pr[1] - pr[0], up = dp >= 0, rc = d.type === "measure" ? (up ? "#2962ff" : "#f23645") : col;
          const x = Math.min(p1.x, p2.x), y = Math.min(p1.y, p2.y), w = Math.abs(p2.x - p1.x), h = Math.abs(p2.y - p1.y);
          solid(); ctx.lineWidth = 1; R(x, y, w, h, rc, 0.15);
          const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
          const head = (x1, y1, x2, y2) => { S(x1, y1, x2, y2, rc); const a = Math.atan2(y2 - y1, x2 - x1);
            ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 7 * Math.cos(a - 0.5), y2 - 7 * Math.sin(a - 0.5)); ctx.lineTo(x2 - 7 * Math.cos(a + 0.5), y2 - 7 * Math.sin(a + 0.5)); ctx.closePath(); ctx.fillStyle = rc; ctx.fill(); };
          if (d.type !== "daterange") head(mx, p1.y, mx, p2.y);
          if (d.type !== "pricerange") head(p1.x, my, p2.x, my);
          const l1 = toL(d.pts[0].time), l2 = toL(d.pts[1].time), nb = Math.round(l2 - l1), secs = Math.abs(d.pts[1].time - d.pts[0].time);
          const dur = secs >= 86400 ? `${(secs / 86400).toFixed(1)}д` : secs >= 3600 ? `${(secs / 3600).toFixed(1)}ч` : `${Math.round(secs / 60)}м`;
          let vol = 0; const b = bars(); for (let i = Math.max(0, Math.round(Math.min(l1, l2))); i <= Math.min(b.length - 1, Math.round(Math.max(l1, l2))); i++) vol += b[i].volume;
          const parts = [];
          if (d.type !== "daterange") parts.push(`${up ? "+" : ""}${fmt(dp)} (${up ? "+" : ""}${(dp / pr[0] * 100).toFixed(2)}%)`);
          if (d.type !== "pricerange") parts.push(`${nb} бар., ${dur}`);
          if (d.type !== "pricerange") parts.push(`Объём ${fmtVol(vol)}`);
          const ty = up ? y - 16 : y + h + 16;
          T(parts.join("  ·  "), mx, ty, "#fff", "center", rc);
          break;
        }
        case "text": ctx.font = `${d.size || 14}px -apple-system, BlinkMacSystemFont, Roboto, sans-serif`; T(d.text || "Текст", p1.x, p1.y, col, "left"); {
          const w = ctx.measureText(d.text || "Текст").width; hit.push(["p", [[p1.x - 4, p1.y - 12], [p1.x + w + 4, p1.y - 12], [p1.x + w + 4, p1.y + 12], [p1.x - 4, p1.y + 12]]]); }
          break;
        case "callout": { solid(); S(p1.x, p1.y, p2.x, p2.y); ctx.font = "13px -apple-system, Roboto, sans-serif"; T(d.text || "Выноска", p2.x, p2.y, "#fff", "center", col); break; }
        case "pricelabel": { solid(); ctx.beginPath(); ctx.arc(p1.x, p1.y, 3, 0, 7); ctx.fill(); T(fmt(pr[0]), p1.x + 10, p1.y - 14, "#fff", "left", col); break; }
        case "arrowup": case "arrowdown": {
          solid(); const u = d.type === "arrowup", s = 10, y0 = p1.y + (u ? 6 : -6);
          const pts = u ? [[p1.x, y0], [p1.x + s, y0 + s], [p1.x + 4, y0 + s], [p1.x + 4, y0 + 2 * s], [p1.x - 4, y0 + 2 * s], [p1.x - 4, y0 + s], [p1.x - s, y0 + s]]
                        : [[p1.x, y0], [p1.x + s, y0 - s], [p1.x + 4, y0 - s], [p1.x + 4, y0 - 2 * s], [p1.x - 4, y0 - 2 * s], [p1.x - 4, y0 - s], [p1.x - s, y0 - s]];
          F(pts, d.color || (u ? "#089981" : "#f23645"), 1);
          if (d.text) T(d.text, p1.x, y0 + (u ? 2 * s + 12 : -2 * s - 12), d.color || (u ? "#089981" : "#f23645"), "center");
          break;
        }
      }
      if (on) {
        solid(); (d._anch || P).forEach(q => { ctx.beginPath(); ctx.arc(q.x, q.y, 5, 0, 7);
          ctx.fillStyle = "#0f0f0f"; ctx.fill(); ctx.strokeStyle = "#2962ff"; ctx.lineWidth = 2; ctx.stroke(); });
      }
      ctx.restore();
    }

    // ---------- попадание ----------
    function hitTest(x, y) {
      if (o.hideAll()) return null;
      const W = (() => { try { return o.chart.paneSize(paneIdx).width; } catch { return 1e9; } })();
      if (x > W) return null;
      for (let k = list.length - 1; k >= 0; k--) {
        const d = list[k]; if (d.hidden || !d._hit) continue;
        const anch = d._anch || d.pts.map(pt => ({ x: X(pt), y: Y(pt.price) }));
        for (let i = 0; i < anch.length; i++) if (anch[i].x != null && Math.hypot(anch[i].x - x, anch[i].y - y) < 8) return { d, part: i };
      }
      for (let k = list.length - 1; k >= 0; k--) {
        const d = list[k]; if (d.hidden || !d._hit) continue;
        for (const h of d._hit) {
          if (h[0] === "s" && distSeg(x, y, h[1], h[2], h[3], h[4]) < 6) return { d, part: "body" };
          if (h[0] === "p" && inPoly(x, y, h[1])) return { d, part: "body" };
          if (h[0] === "e" && ((x - h[1]) / Math.max(h[3], 1)) ** 2 + ((y - h[2]) / Math.max(h[4], 1)) ** 2 <= 1) return { d, part: "body" };
        }
      }
      return null;
    }

    // ---------- история ----------
    const snap = () => JSON.stringify(list.map(({ _hit, _anch, ...d }) => d));
    function remember() { hist.push(snap()); if (hist.length > 100) hist.shift(); fut = []; }
    function persist() { o.save(JSON.parse(snap())); o.onChange && o.onChange(); }
    const update = () => req();
    const select = d => { sel = d; o.onSelect && o.onSelect(d); update(); };

    // ---------- мышь ----------
    function setScroll(v) { o.chart.applyOptions({ handleScroll: v, handleScale: v }); }
    function anchorMap(d, i) {
      // перевод индекса видимой точки в индекс pts
      if (d.type === "rect") return i;
      return i;
    }

    function onDown(e) {
      if (e.button !== 0) return;
      const pos = local(e); if (!inPane(pos)) return;
      const stop = () => { swallow = true; e.stopPropagation(); e.preventDefault(); };
      if (pending) {
        if (pending.free) return;
        pending.edit++;
        if (pending.edit >= pending.need) { pending = null; persist(); o.toolDone(); }
        stop(); update(); return;
      }
      const tool = o.tool();
      if (tool !== "cursor") {
        if (!isMain && PRICE_ONLY.has(tool)) { o.onNotice && o.onNotice("Этот инструмент работает только на ценовом графике"); stop(); o.toolDone(); return; }
        const pt = fromXY(pos.x, pos.y, true); if (!pt) return;
        const T = TOOLS[tool]; if (!T) return;
        const st = o.style();
        const d = { id: Date.now() + Math.random(), type: tool, color: NO_COLOR.has(tool) ? null : st.color, width: st.width, style: 0, pts: [] };
        remember();
        if (tool === "brush") { d.pts = [{ ...pt }]; list.push(d); pending = { d, free: true }; setScroll(false); stop(); return; }
        d.pts = Array.from({ length: T.n }, () => ({ ...pt }));
        if (tool === "long" || tool === "short") {
          const off = pt.price * 0.01 * (tool === "long" ? 1 : -1);
          d.pts = [{ ...pt }, { time: pt.time, price: pt.price - off }, { time: pt.time, price: pt.price + 2 * off }];
        }
        if (tool === "text" || tool === "callout") { d.text = prompt(tool === "text" ? "Текст:" : "Текст выноски:", "") || ""; if (!d.text) { hist.pop(); stop(); o.toolDone(); return; } }
        list.push(d); select(d);
        if (T.n === 1) { persist(); o.toolDone(); }
        else pending = { d, edit: 1, need: T.n };
        stop(); update(); return;
      }
      const h = hitTest(pos.x, pos.y);
      if (h) {
        select(h.d);
        if (!h.d.locked && !o.lockAll()) {
          drag = { d: h.d, part: h.part, start: fromXY(pos.x, pos.y, false), orig: h.d.pts.map(q => ({ ...q })), saved: snap(), moved: false };
          setScroll(false);
        }
        stop(); return;
      }
      if (sel) select(null);
    }

    function onMove(e) {
      const pos = local(e);
      if (pending) {
        const pt = fromXY(pos.x, pos.y, !pending.free); if (!pt) return;
        const d = pending.d;
        if (pending.free) { if (e.buttons & 1) d.pts.push(pt); update(); return; }
        const i = pending.edit;
        if (d.type === "long" || d.type === "short") {
          const e0 = d.pts[0].price;
          d.pts[1] = { time: pt.time, price: pt.price }; d.pts[2] = { time: pt.time, price: e0 + 2 * (e0 - pt.price) };
        } else {
          d.pts[i] = pt;
          for (let j = i + 1; j < d.pts.length; j++) d.pts[j] = { ...pt };
        }
        update(); return;
      }
      if (drag || !inPane(pos)) return;
      const h = hitTest(pos.x, pos.y);
      o.box.style.cursor = h ? (h.part === "body" ? "move" : "pointer") : o.tool() !== "cursor" ? "crosshair" : "";
    }

    function onWinMove(e) {
      if (!drag) return;
      const pos = local(e), d = drag.d; drag.moved = true;
      if (drag.part === "body") {
        const cur = fromXY(pos.x, pos.y, false); if (!cur || !drag.start) return;
        const dl = toL(cur.time) - toL(drag.start.time), dp = cur.price - drag.start.price;
        d.pts = drag.orig.map(q => ({ time: toT(toL(q.time) + dl), price: q.price + dp }));
      } else {
        const pt = fromXY(pos.x, pos.y, true); if (!pt) return;
        const i = drag.part;
        if (d.type === "long" || d.type === "short") {
          if (i === 0) d.pts[0] = pt;
          else if (i === 1) { d.pts[1] = pt; d.pts[2] = { ...d.pts[2], time: pt.time }; }
          else d.pts[2] = { time: d.pts[1].time, price: pt.price };
        } else if (d.type === "rect" && i >= 2) {
          if (i === 2) { d.pts[0] = { ...d.pts[0], time: pt.time }; d.pts[1] = { ...d.pts[1], price: pt.price }; }
          else { d.pts[1] = { ...d.pts[1], time: pt.time }; d.pts[0] = { ...d.pts[0], price: pt.price }; }
        } else if ((d.type === "channel" || d.type === "fibchannel") && i === 2) {
          const l1 = toL(drag.orig[0].time), l2 = toL(drag.orig[1].time);
          d.pts[2] = { time: toT((l1 + l2) / 2), price: pt.price - (drag.orig[0].price + drag.orig[1].price) / 2 + (drag.orig[0].price + drag.orig[1].price) / 2 };
        } else if (d.type === "hline") d.pts[0] = { time: d.pts[0].time, price: pt.price };
        else if (d.type === "vline") d.pts[0] = { time: pt.time, price: d.pts[0].price };
        else if (i < d.pts.length) d.pts[i] = pt;
      }
      update();
    }
    function onWinUp() {
      if (pending && pending.free) { pending = null; setScroll(true); persist(); o.toolDone(); update(); return; }
      if (!drag) return;
      if (drag.moved) { hist.push(drag.saved); fut = []; persist(); }
      drag = null; setScroll(true);
    }
    function onSwallow(e) { if (swallow) { e.stopPropagation(); e.preventDefault(); } }
    function onUpAny() { setTimeout(() => swallow = false, 0); }
    function onCtx(e) {
      const pos = local(e); if (!inPane(pos)) return;
      e.preventDefault(); e.stopPropagation();
      const h = hitTest(pos.x, pos.y);
      if (h) select(h.d);
      o.onContext && o.onContext(h ? h.d : null, e.clientX, e.clientY, fromXY(pos.x, pos.y, false));
    }
    function onDbl(e) {
      const pos = local(e), h = hitTest(pos.x, pos.y);
      if (h && ["text", "callout", "arrowup", "arrowdown"].includes(h.d.type)) {
        const t = prompt("Текст:", h.d.text || ""); if (t != null) api.set({ text: t });
      }
    }

    const L = [["pointerdown", onDown, true], ["mousedown", onSwallow, true], ["touchstart", onSwallow, true], ["pointermove", onMove, true], ["contextmenu", onCtx, true], ["dblclick", onDbl, true]];
    L.forEach(([ev, f, c]) => o.box.addEventListener(ev, f, c));
    window.addEventListener("pointermove", onWinMove);
    window.addEventListener("pointerup", onWinUp);
    window.addEventListener("pointerup", onUpAny);

    const view = { zOrder: () => "top", renderer: () => ({ draw: t => t.useMediaCoordinateSpace(s => draw(s.context, s.mediaSize)) }) };
    o.series.attachPrimitive({ attached: q => { req = q.requestUpdate; }, detached: () => { req = () => {}; }, updateAllViews() {}, paneViews: () => [view] });

    const api = {
      destroy() {
        L.forEach(([ev, f, c]) => o.box.removeEventListener(ev, f, c));
        window.removeEventListener("pointermove", onWinMove);
        window.removeEventListener("pointerup", onWinUp);
        window.removeEventListener("pointerup", onUpAny);
      },
      deselect() { if (sel) { sel = null; update(); } },
      cancel() { if (pending) { list = list.filter(d => d !== pending.d); hist.pop(); pending = null; select(null); setScroll(true); } },
      selected: () => sel,
      deleteSelected() { if (!sel) return false; remember(); list = list.filter(d => d !== sel); select(null); persist(); return true; },
      clear() { if (!list.length) return; remember(); list = []; select(null); pending = null; persist(); },
      set(props) { if (!sel) return; remember(); Object.assign(sel, props); persist(); select(sel); },
      clone() { if (!sel) return; remember(); const iv = o.ivSec() * 5; const d = JSON.parse(JSON.stringify({ ...sel, _hit: null, _anch: null }));
        d.id = Date.now() + Math.random(); d.pts = d.pts.map(q => ({ ...q, time: q.time + iv })); list.push(d); persist(); select(d); },
      toFront() { if (!sel) return; remember(); list = list.filter(d => d !== sel).concat(sel); persist(); update(); },
      toBack() { if (!sel) return; remember(); list = [sel, ...list.filter(d => d !== sel)]; persist(); update(); },
      undo() { if (!hist.length) return; fut.push(snap()); list = JSON.parse(hist.pop()); select(null); persist(); },
      redo() { if (!fut.length) return; hist.push(snap()); list = JSON.parse(fut.pop()); select(null); persist(); },
      count: () => list.length,
      redraw: update,
    };
    return api;
  }

  window.Drawings = { GROUPS, TOOLS, create };
}
