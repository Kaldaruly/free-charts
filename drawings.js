// Инструменты рисования поверх Lightweight Charts (series primitive)
{
  const TOOLS = [
    { id: "cursor",   name: "Курсор",                  icon: "M4 2l12 7-5 1.5L8.5 16z", n: 0 },
    { id: "trend",    name: "Трендовая линия",         icon: "M3 15L15 3", n: 2 },
    { id: "ray",      name: "Луч",                     icon: "M3 15L17 1", n: 2 },
    { id: "extended", name: "Продлённая линия",        icon: "M1 17L17 1", n: 2 },
    { id: "arrow",    name: "Стрелка",                 icon: "M3 15L14 4M9 4h5v5", n: 2 },
    { id: "hline",    name: "Горизонтальная линия",    icon: "M1 9h16", n: 1 },
    { id: "hray",     name: "Горизонтальный луч",      icon: "M5 9h12M5 6v6", n: 1 },
    { id: "vline",    name: "Вертикальная линия",      icon: "M9 1v16", n: 1 },
    { id: "channel",  name: "Параллельный канал",      icon: "M1 11L13 3M5 15L17 7", n: 3 },
    { id: "rect",     name: "Прямоугольник",           icon: "M3 4h12v10H3z", n: 2 },
    { id: "fib",      name: "Коррекция по Фибоначчи",  icon: "M2 3h14M2 7h14M2 10h14M2 15h14", n: 2 },
    { id: "fibext",   name: "Расширение Фибоначчи (3 точки)", icon: "M2 15L7 5l4 6M2 3h14M2 8h14", n: 3 },
    { id: "long",     name: "Длинная позиция",         icon: "M3 3h12v6H3zM3 9h12v5H3z", n: 2 },
    { id: "short",    name: "Короткая позиция",        icon: "M3 4h12v5H3zM3 9h12v6H3z", n: 2 },
    { id: "measure",  name: "Линейка (цена / %, бары)", icon: "M2 12L12 2l4 4L6 16zM6 8l2 2M9 5l2 2", n: 2 },
    { id: "text",     name: "Текст",                   icon: "M3 3h12M9 3v12", n: 1 },
  ];
  const FIB = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618, 2.618, 3.618, 4.236];
  const FIB_C = ["#787b86", "#f23645", "#ff9800", "#4caf50", "#089981", "#00bcd4", "#787b86", "#2962ff", "#f23645", "#9c27b0", "#e91e63"];
  const FIBEXT = [0, 0.618, 1, 1.272, 1.618, 2, 2.618];
  const nOf = t => (TOOLS.find(x => x.id === t) || {}).n || 1;
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const fmt = v => Math.abs(v) >= 1000 ? v.toFixed(2) : Math.abs(v) >= 1 ? v.toFixed(2) : v.toPrecision(4);

  function distSeg(px, py, x1, y1, x2, y2, extL, extR) {
    const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy;
    let t = L ? ((px - x1) * dx + (py - y1) * dy) / L : 0;
    if (!extL) t = Math.max(t, 0); if (!extR) t = Math.min(t, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }
  function extendPts(x1, y1, x2, y2, w, left, right) {
    if (x1 === x2) return [x1, y1, x2, y2];
    const k = (y2 - y1) / (x2 - x1);
    const dirR = x2 >= x1;
    let a = [x1, y1], b = [x2, y2];
    if (right) { const xe = dirR ? w : 0; b = [xe, y1 + k * (xe - x1)]; }
    if (left) { const xs = dirR ? 0 : w; a = [xs, y1 + k * (xs - x1)]; }
    return [...a, ...b];
  }

  function create(o) {
    // o: chart, series, box, bars(), ivSec(), tool(), toolDone(), load(), save(list), color(), magnet(), onSelect(d)
    const ts = o.chart.timeScale();
    let list = o.load() || [], sel = null, pending = null, drag = null, swallow = false, req = () => {};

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
    const X = p => ts.logicalToCoordinate(toL(p.time));
    const Y = p => o.series.priceToCoordinate(p.price);
    function fromXY(x, y, snap) {
      let l = ts.coordinateToLogical(x), price = o.series.coordinateToPrice(y);
      if (l == null || price == null) return null;
      if (snap && o.magnet()) {
        const b = bars(), i = Math.round(l);
        if (b[i]) {
          l = i;
          let best = null, bd = 1e9;
          for (const k of ["open", "high", "low", "close"]) { const yy = o.series.priceToCoordinate(b[i][k]); const d = Math.abs(yy - y); if (d < bd) { bd = d; best = b[i][k]; } }
          if (bd < 40) price = best;
        }
      }
      return { time: toT(l), price };
    }
    const local = e => { const r = o.box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const inPane = ({ x, y }) => { const s = o.chart.paneSize(0); return x >= 0 && y >= 0 && x <= s.width && y <= s.height; };

    // ---------- отрисовка ----------
    function draw(ctx, size) {
      const W = size.width;
      for (const d of list) {
        const P = d.pts.map(p => ({ x: X(p), y: Y(p) }));
        if (P.some(p => p.x == null || p.y == null)) continue;
        const c = d.color || "#2962ff", on = d === sel;
        ctx.save();
        ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = on ? 2 : 1.5; ctx.font = "12px -apple-system, Segoe UI, sans-serif";
        const seg = (a, b) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
        const label = (t, x, y, col, align = "left") => { ctx.fillStyle = col || c; ctx.textAlign = align; ctx.fillText(t, x, y); };
        const [p1, p2, p3] = P;
        switch (d.type) {
          case "trend": case "arrow": seg([p1.x, p1.y], [p2.x, p2.y]);
            if (d.type === "arrow") { const a = Math.atan2(p2.y - p1.y, p2.x - p1.x), s = 10;
              ctx.beginPath(); ctx.moveTo(p2.x, p2.y); ctx.lineTo(p2.x - s * Math.cos(a - 0.45), p2.y - s * Math.sin(a - 0.45));
              ctx.lineTo(p2.x - s * Math.cos(a + 0.45), p2.y - s * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill(); }
            break;
          case "ray": case "extended": { const e = extendPts(p1.x, p1.y, p2.x, p2.y, W, d.type === "extended", true); seg([e[0], e[1]], [e[2], e[3]]); break; }
          case "hline": seg([0, p1.y], [W, p1.y]); label(fmt(d.pts[0].price), W - 4, p1.y - 4, c, "right"); break;
          case "hray": seg([p1.x, p1.y], [W, p1.y]); label(fmt(d.pts[0].price), W - 4, p1.y - 4, c, "right"); break;
          case "vline": seg([p1.x, 0], [p1.x, size.height]); break;
          case "rect":
            ctx.fillStyle = rgba(c, 0.15); ctx.fillRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
            ctx.strokeRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y); break;
          case "channel": {
            const dy = p2.x === p1.x ? 0 : p3.y - (p1.y + (p2.y - p1.y) * (p3.x - p1.x) / (p2.x - p1.x));
            ctx.fillStyle = rgba(c, 0.12);
            ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p2.x, p2.y + dy); ctx.lineTo(p1.x, p1.y + dy); ctx.closePath(); ctx.fill();
            seg([p1.x, p1.y], [p2.x, p2.y]); seg([p1.x, p1.y + dy], [p2.x, p2.y + dy]);
            ctx.setLineDash([4, 4]); seg([p1.x, p1.y + dy / 2], [p2.x, p2.y + dy / 2]); ctx.setLineDash([]);
            break;
          }
          case "fib": case "fibext": {
            const a = d.pts[0].price, b = d.pts[1].price;
            const levels = d.type === "fib" ? FIB : FIBEXT;
            const xl = Math.min(p1.x, P[P.length - 1].x, p2.x), xr = Math.max(p1.x, p2.x, P[P.length - 1].x);
            const price = L => d.type === "fib" ? b - (b - a) * L : d.pts[2].price + (b - a) * L;
            if (d.type === "fibext") { ctx.setLineDash([4, 4]); seg([p1.x, p1.y], [p2.x, p2.y]); seg([p2.x, p2.y], [p3.x, p3.y]); ctx.setLineDash([]); }
            let prevY = null;
            levels.forEach((L, k) => {
              const y = o.series.priceToCoordinate(price(L)); if (y == null) return;
              const col = FIB_C[FIB.indexOf(L)] || FIB_C[k % FIB_C.length];
              if (prevY != null) { ctx.fillStyle = rgba(col, 0.08); ctx.fillRect(xl, prevY, xr - xl, y - prevY); }
              ctx.strokeStyle = col; ctx.lineWidth = 1; seg([xl, y], [xr, y]);
              label(`${L} (${fmt(price(L))})`, xl - 4, y + 4, col, "right");
              prevY = y;
            });
            ctx.strokeStyle = c; ctx.setLineDash([4, 4]); if (d.type === "fib") seg([p1.x, p1.y], [p2.x, p2.y]); ctx.setLineDash([]);
            break;
          }
          case "long": case "short": {
            const e = d.pts[0].price, s = d.pts[1].price, t = d.pts[2].price, xr = p2.x, xl = p1.x;
            const ye = p1.y, ys = p2.y, yt = p3.y;
            ctx.fillStyle = "rgba(8,153,129,.22)"; ctx.fillRect(xl, ye, xr - xl, yt - ye);
            ctx.fillStyle = "rgba(242,54,69,.22)"; ctx.fillRect(xl, ye, xr - xl, ys - ye);
            ctx.strokeStyle = "#787b86"; ctx.lineWidth = 1; seg([xl, ye], [xr, ye]);
            const rr = Math.abs(t - e) / Math.abs(e - s || 1), mx = (xl + xr) / 2;
            ctx.font = "11px -apple-system, Segoe UI, sans-serif";
            label(`Цель ${fmt(t)} (${((t - e) / e * 100).toFixed(2)}%)`, mx, yt + (yt < ye ? -6 : 14), "#089981", "center");
            label(`Стоп ${fmt(s)} (${((s - e) / e * 100).toFixed(2)}%)`, mx, ys + (ys < ye ? -6 : 14), "#f23645", "center");
            label(`Вход ${fmt(e)} · R:R ${rr.toFixed(2)}`, mx, ye - 4, "#d1d4dc", "center");
            break;
          }
          case "measure": {
            const a = d.pts[0].price, b = d.pts[1].price, up = b >= a, col = up ? "#2962ff" : "#f23645";
            ctx.fillStyle = rgba(col, 0.18); ctx.fillRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
            ctx.strokeStyle = col; ctx.lineWidth = 1;
            seg([(p1.x + p2.x) / 2, p1.y], [(p1.x + p2.x) / 2, p2.y]); seg([p1.x, (p1.y + p2.y) / 2], [p2.x, (p1.y + p2.y) / 2]);
            const nb = Math.round(toL(d.pts[1].time) - toL(d.pts[0].time));
            const txt = `${up ? "+" : ""}${fmt(b - a)} (${up ? "+" : ""}${((b - a) / a * 100).toFixed(2)}%) · ${nb} бар.`;
            const tw = ctx.measureText(txt).width + 12, bx = (p1.x + p2.x) / 2 - tw / 2, by = (up ? Math.min(p1.y, p2.y) - 26 : Math.max(p1.y, p2.y) + 6);
            ctx.fillStyle = col; ctx.fillRect(bx, by, tw, 20); label(txt, bx + tw / 2, by + 14, "#fff", "center");
            break;
          }
          case "text": ctx.font = "14px -apple-system, Segoe UI, sans-serif"; label(d.text || "", p1.x, p1.y, c); break;
        }
        if (on) d.pts.forEach((_, i) => { const p = P[i]; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7);
          ctx.fillStyle = "#131722"; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke(); });
        ctx.restore();
      }
    }

    // ---------- попадание ----------
    function hit(x, y) {
      const W = o.chart.paneSize(0).width;
      for (let k = list.length - 1; k >= 0; k--) {
        const d = list[k], P = d.pts.map(p => ({ x: X(p), y: Y(p) }));
        if (P.some(p => p.x == null || p.y == null)) continue;
        for (let i = 0; i < P.length; i++) if (Math.hypot(P[i].x - x, P[i].y - y) < 8) return { d, part: i };
        const [p1, p2, p3] = P, T = 6;
        const inBox = (a, b) => x >= Math.min(a.x, b.x) - T && x <= Math.max(a.x, b.x) + T && y >= Math.min(a.y, b.y) - T && y <= Math.max(a.y, b.y) + T;
        let ok = false;
        switch (d.type) {
          case "trend": case "arrow": ok = distSeg(x, y, p1.x, p1.y, p2.x, p2.y) < T; break;
          case "ray": ok = distSeg(x, y, p1.x, p1.y, p2.x, p2.y, false, true) < T; break;
          case "extended": ok = distSeg(x, y, p1.x, p1.y, p2.x, p2.y, true, true) < T; break;
          case "hline": ok = Math.abs(y - p1.y) < T; break;
          case "hray": ok = x >= p1.x - T && Math.abs(y - p1.y) < T; break;
          case "vline": ok = Math.abs(x - p1.x) < T; break;
          case "rect": case "measure": ok = inBox(p1, p2); break;
          case "long": case "short": ok = inBox(p1, { x: p2.x, y: p2.y }) || inBox(p1, { x: p3.x, y: p3.y }); break;
          case "channel": { const dy = p2.x === p1.x ? 0 : p3.y - (p1.y + (p2.y - p1.y) * (p3.x - p1.x) / (p2.x - p1.x));
            ok = distSeg(x, y, p1.x, p1.y, p2.x, p2.y) < T || distSeg(x, y, p1.x, p1.y + dy, p2.x, p2.y + dy) < T; break; }
          case "fib": case "fibext": { const xs = P.map(p => p.x); ok = x >= Math.min(...xs) - T && x <= Math.max(...xs) + T &&
            (d.type === "fib" ? FIB.map(L => d.pts[1].price - (d.pts[1].price - d.pts[0].price) * L) : FIBEXT.map(L => d.pts[2].price + (d.pts[1].price - d.pts[0].price) * L))
              .some(pr => { const yy = o.series.priceToCoordinate(pr); return yy != null && Math.abs(yy - y) < T; }); break; }
          case "text": ok = x >= p1.x - 4 && x <= p1.x + 9 * (d.text || "").length + 4 && y >= p1.y - 16 && y <= p1.y + 4; break;
        }
        if (ok && x <= W) return { d, part: "body" };
      }
      return null;
    }

    // ---------- мышь ----------
    const update = () => req();
    const persist = () => o.save(list);
    const select = d => { sel = d; o.onSelect && o.onSelect(d); update(); };
    function fixDerived(d) {
      if ((d.type === "long" || d.type === "short") && d.pts.length === 3) d.pts[2].time = d.pts[1].time;
    }
    function setScroll(v) { o.chart.applyOptions({ handleScroll: v, handleScale: v }); }

    function onDown(e) {
      if (e.button !== 0) return;
      const pos = local(e); if (!inPane(pos)) return;
      const stop = () => { swallow = true; e.stopPropagation(); e.preventDefault(); };
      if (pending) {
        pending.edit++;
        if (pending.edit >= pending.need) { pending = null; persist(); o.toolDone(); }
        stop(); update(); return;
      }
      const tool = o.tool();
      if (tool !== "cursor") {
        const p = fromXY(pos.x, pos.y, true); if (!p) return;
        const n = nOf(tool);
        const d = { id: Date.now() + Math.random(), type: tool, color: o.color(), pts: Array.from({ length: n }, () => ({ ...p })) };
        if (tool === "long" || tool === "short") {
          const off = p.price * 0.01 * (tool === "long" ? 1 : -1);
          d.pts = [{ ...p }, { time: p.time, price: p.price - off }, { time: p.time, price: p.price + 2 * off }];
        }
        if (tool === "text") { d.text = prompt("Текст:", "") || ""; if (!d.text) { stop(); o.toolDone(); return; } }
        list.push(d); select(d);
        if (n === 1) { persist(); o.toolDone(); }
        else pending = { d, edit: 1, need: n };
        stop(); update(); return;
      }
      const h = hit(pos.x, pos.y);
      if (h) {
        select(h.d);
        drag = { d: h.d, part: h.part, start: fromXY(pos.x, pos.y, false), orig: h.d.pts.map(p => ({ ...p })) };
        setScroll(false); stop(); return;
      }
      if (sel) select(null);
    }

    function onMove(e) {
      const pos = local(e);
      if (pending) {
        const p = fromXY(pos.x, pos.y, true); if (!p) return;
        const d = pending.d, i = pending.edit;
        if (d.type === "long" || d.type === "short") {
          const e0 = d.pts[0].price, s = p.price;
          d.pts[1] = { time: p.time, price: s }; d.pts[2] = { time: p.time, price: e0 + 2 * (e0 - s) };
        } else {
          d.pts[i] = p;
          for (let j = i + 1; j < d.pts.length; j++) d.pts[j] = { ...p };
        }
        update(); return;
      }
      if (drag) return;
      const h = inPane(pos) ? hit(pos.x, pos.y) : null;
      o.box.style.cursor = h ? (h.part === "body" ? "move" : "pointer") : o.tool() !== "cursor" ? "crosshair" : "";
    }

    function onWinMove(e) {
      if (!drag) return;
      const pos = local(e), d = drag.d;
      if (drag.part === "body") {
        const cur = fromXY(pos.x, pos.y, false); if (!cur || !drag.start) return;
        const dl = toL(cur.time) - toL(drag.start.time), dp = cur.price - drag.start.price;
        d.pts = drag.orig.map(p => ({ time: toT(toL(p.time) + dl), price: p.price + dp }));
      } else {
        const p = fromXY(pos.x, pos.y, true); if (!p) return;
        if ((d.type === "long" || d.type === "short") && drag.part === 2) d.pts[2] = { time: d.pts[1].time, price: p.price };
        else if ((d.type === "long" || d.type === "short") && drag.part === 0) d.pts[0] = { time: p.time, price: p.price };
        else d.pts[drag.part] = p;
      }
      fixDerived(d); update();
    }
    function onWinUp() { if (!drag) return; drag = null; setScroll(true); persist(); }
    function onMouseDown(e) { if (swallow) { e.stopPropagation(); e.preventDefault(); } }
    function onUpAny() { setTimeout(() => swallow = false, 0); }

    o.box.addEventListener("pointerdown", onDown, true);
    o.box.addEventListener("mousedown", onMouseDown, true);
    o.box.addEventListener("touchstart", onMouseDown, true);
    o.box.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointermove", onWinMove);
    window.addEventListener("pointerup", onWinUp);
    window.addEventListener("pointerup", onUpAny);

    const view = { zOrder: () => "top", renderer: () => ({ draw: t => t.useMediaCoordinateSpace(s => draw(s.context, s.mediaSize)) }) };
    const prim = { attached: p => { req = p.requestUpdate; }, detached: () => { req = () => {}; }, updateAllViews() {}, paneViews: () => [view] };
    o.series.attachPrimitive(prim);

    return {
      destroy() {
        o.box.removeEventListener("pointerdown", onDown, true);
        o.box.removeEventListener("mousedown", onMouseDown, true);
        o.box.removeEventListener("touchstart", onMouseDown, true);
        o.box.removeEventListener("pointermove", onMove, true);
        window.removeEventListener("pointermove", onWinMove);
        window.removeEventListener("pointerup", onWinUp);
        window.removeEventListener("pointerup", onUpAny);
      },
      cancel() { if (pending) { list = list.filter(d => d !== pending.d); pending = null; sel = null; update(); } },
      deleteSelected() { if (!sel) return false; list = list.filter(d => d !== sel); sel = null; persist(); update(); return true; },
      clear() { list = []; sel = null; pending = null; persist(); update(); },
      setColor(c) { if (sel) { sel.color = c; persist(); update(); } },
      hasSelection: () => !!sel,
      redraw: update,
    };
  }

  window.Drawings = { TOOLS, create };
}
