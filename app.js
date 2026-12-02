{
  const LW = window.LightweightCharts;
  const HL = "https://api.hyperliquid.xyz/info";
  const LIST_MS = 5 * 60 * 1000, LIVE_MS = 15 * 1000, TZ = -new Date().getTimezoneOffset() * 60;
  const IV = { "1m": 6e4, "5m": 3e5, "15m": 9e5, "30m": 18e5, "1h": 36e5, "4h": 144e5, "1d": 864e5, "1w": 6048e5 };
  const IV_TV = { "1m": "1", "5m": "5", "15m": "15", "30m": "30", "1h": "60", "4h": "240", "1d": "D", "1w": "W" };
  const IV_RU = { "1m": "1м", "5m": "5м", "15m": "15м", "30m": "30м", "1h": "1ч", "4h": "4ч", "1d": "1Д", "1w": "1Н" };
  const COLORS = ["#2962ff", "#ff9800", "#e91e63", "#00bcd4", "#9c27b0", "#ffeb3b", "#4caf50", "#ff5722"];
  const UP = "#089981", DN = "#f23645";
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  let custom = store.get("fc_custom", []);
  const defCell = s => ({ symbol: s, mode: "own", inds: [] });
  let state = store.get("fc_state2", {
    layout: 1, active: 0, interval: "15m",
    cells: [defCell("NASDAQ:NVDA"), defCell("BINANCE:BTCUSDT.P"), defCell("NASDAQ:SNDK"), defCell("BINANCE:ETHUSDT.P")]
  });
  state.ctype = state.ctype || "candles"; state.log = !!state.log;
  let drawStore = store.get("fc_draw", {});
  // перенос старых горизонтальных линий
  const oldLines = store.get("fc_lines", null);
  if (oldLines) {
    for (const [sym, arr] of Object.entries(oldLines))
      (drawStore[sym] = drawStore[sym] || []).push(...arr.map(p => ({ id: Math.random(), type: "hline", color: "#2962ff", pts: [{ time: 0, price: p }] })));
    store.set("fc_draw", drawStore); try { localStorage.removeItem("fc_lines"); } catch {}
  }
  let tab = "Все", query = "", prices = {}, nextAt = 0, tool = "cursor", magnet = false, drawColor = "#2962ff";
  const cells = [];

  const all = () => [...window.TICKERS, ...custom.map(t => ({ ...t, custom: true }))];
  const groups = () => [...new Set(all().map(t => t.group || "Другое"))];
  const save = () => store.set("fc_state2", state);
  const coinFor = sym => (all().find(t => t.tv === sym) || {}).hl;
  const short = sym => sym.split(":").pop();
  const activeCell = () => cells[state.active];

  async function hl(body) {
    const r = await fetch(HL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }
  async function candles(coin, iv, startTime) {
    const raw = await hl({ type: "candleSnapshot", req: { coin, interval: iv, startTime, endTime: Date.now() } });
    return raw.map(c => ({ time: c.t / 1000 + TZ, open: +c.o, high: +c.h, low: +c.l, close: +c.c, volume: +c.v }));
  }
  function heikin(b) {
    const out = [];
    b.forEach((x, i) => {
      const close = (x.open + x.high + x.low + x.close) / 4;
      const open = i ? (out[i - 1].open + out[i - 1].close) / 2 : (x.open + x.close) / 2;
      out.push({ ...x, open, close, high: Math.max(x.high, open, close), low: Math.min(x.low, open, close) });
    });
    return out;
  }

  // ---------- ячейка графика ----------
  function makeCell(i) {
    const el = document.createElement("div");
    el.className = "cell"; el.dataset.i = i;
    el.innerHTML = `<div class="box"></div><div class="legend"></div>`;
    el.addEventListener("pointerdown", () => setActive(i), true);
    $("charts").appendChild(el);
    return { i, el, box: el.querySelector(".box"), legend: el.querySelector(".legend"), chart: null, bars: [], token: 0, ind: [] };
  }

  function destroy(c) {
    if (c.draw) { c.draw.destroy(); c.draw = null; }
    if (c.chart) { c.chart.remove(); c.chart = null; }
    c.box.innerHTML = ""; c.legend.innerHTML = ""; c.bars = []; c.ind = []; c.token++;
    c.box.style.cursor = "";
  }

  function buildTV(c, cfg) {
    c.box.innerHTML = `<div id="tvw${c.i}" style="position:absolute;inset:0"></div>`;
    new TradingView.widget({
      container_id: "tvw" + c.i, autosize: true, symbol: cfg.symbol, interval: IV_TV[state.interval],
      timezone: "Asia/Almaty", theme: "dark", style: "1", locale: "ru", toolbar_bg: "#1e222d",
      allow_symbol_change: true, hide_side_toolbar: false, withdateranges: true
    });
  }

  function mainSeries(chart) {
    const t = state.ctype;
    if (t === "bars") return chart.addSeries(LW.BarSeries, { upColor: UP, downColor: DN, thinBars: false });
    if (t === "line") return chart.addSeries(LW.LineSeries, { color: "#2962ff", lineWidth: 2 });
    if (t === "area") return chart.addSeries(LW.AreaSeries, { lineColor: "#2962ff", topColor: "rgba(41,98,255,.35)", bottomColor: "rgba(41,98,255,0)", lineWidth: 2 });
    if (t === "hollow") return chart.addSeries(LW.CandlestickSeries, { upColor: "rgba(0,0,0,0)", downColor: DN, borderUpColor: UP, borderDownColor: DN, wickUpColor: UP, wickDownColor: DN });
    return chart.addSeries(LW.CandlestickSeries, { upColor: UP, downColor: DN, borderVisible: false, wickUpColor: UP, wickDownColor: DN });
  }

  async function build(c) {
    destroy(c);
    const cfg = state.cells[c.i], coin = coinFor(cfg.symbol);
    if (cfg.mode === "tv" || !coin) return buildTV(c, cfg);

    const chart = LW.createChart(c.box, {
      autoSize: true,
      layout: { background: { color: "#131722" }, textColor: "#d1d4dc", panes: { separatorColor: "#2a2e39", enableResize: true } },
      grid: { vertLines: { color: "#1e222d" }, horzLines: { color: "#1e222d" } },
      crosshair: { mode: 0 },
      rightPriceScale: { borderColor: "#2a2e39", mode: state.log ? 1 : 0 },
      timeScale: { borderColor: "#2a2e39", timeVisible: true, rightOffset: 12 },
    });
    c.chart = chart; c.coin = coin;
    c.main = mainSeries(chart);
    c.vol = chart.addSeries(LW.HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false });
    chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });

    c.ind = cfg.inds.map((inst, k) => {
      const def = window.INDICATORS[inst.type]; if (!def) return null;
      const pane = def.pane ? chart.addPane(true) : null;
      return { inst, def, pane, series: [], color: inst.color || COLORS[k % COLORS.length], k };
    }).filter(Boolean);
    const extra = c.ind.filter(x => x.pane).length;
    chart.panes()[0].setStretchFactor(extra ? Math.max(2, extra * 1.2) : 1);

    c.draw = window.Drawings.create({
      chart, series: c.main, box: c.box,
      bars: () => c.bars, ivSec: () => IV[state.interval] / 1000,
      tool: () => tool, toolDone: () => setTool("cursor"),
      load: () => drawStore[cfg.symbol] || [],
      save: list => { drawStore[cfg.symbol] = list; store.set("fc_draw", drawStore); },
      color: () => drawColor, magnet: () => magnet,
      onSelect: d => { if (d) $("dColor").value = d.color || "#2962ff"; },
    });
    chart.subscribeCrosshairMove(param => legend(c, param.time));

    c.legend.innerHTML = `<div class="t">${esc(short(cfg.symbol))} · ${IV_RU[state.interval]} · загрузка…</div>`;
    const token = c.token;
    try {
      const bars = await candles(coin, state.interval, Date.now() - IV[state.interval] * 4500);
      if (token !== c.token) return;
      if (!bars.length) throw new Error("empty");
      c.bars = bars; render(c, true);
    } catch (e) {
      if (token !== c.token) return;
      destroy(c);
      c.box.innerHTML = `<div class="msg">Нет данных Hyperliquid для ${esc(coin)}<button class="btn" data-tv="${c.i}">Открыть в TradingView</button></div>`;
    }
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
    const iv = IV[state.interval] / 1000;
    const shown = state.ctype === "ha" ? heikin(b) : b;
    if (state.ctype === "line" || state.ctype === "area") c.main.setData(shown.map(x => ({ time: x.time, value: x.close })));
    else c.main.setData(shown.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })));
    c.vol.setData(b.map(x => ({ time: x.time, value: x.volume, color: x.close >= x.open ? "rgba(8,153,129,.45)" : "rgba(242,54,69,.45)" })));
    for (const x of c.ind) {
      let outs;
      try { outs = x.def.calc(b, { ...x.def.params, ...x.inst.params }); } catch (e) { console.warn(x.inst.type, e); continue; }
      x.outs = outs;
      outs.forEach((o, k) => {
        if (!x.series[k]) {
          const color = k === 0 ? (x.inst.color || o.color || x.color) : (o.color || COLORS[(x.k + k) % COLORS.length]);
          if (k === 0) x.color = color;
          const opts = { color, lineWidth: 1.5, priceLineVisible: false, lastValueVisible: true, lineStyle: o.dashed ? 2 : 0 };
          if (o.dots) Object.assign(opts, { lineVisible: false, pointMarkersVisible: true, pointMarkersRadius: 1.5, lastValueVisible: false });
          if (o.step) opts.lineType = 1;
          const type = o.hist ? LW.HistogramSeries : LW.LineSeries;
          const s = x.pane ? x.pane.addSeries(type, opts) : c.chart.addSeries(type, opts);
          if (k === 0 && x.def.levels) x.def.levels.forEach(v => s.createPriceLine({ price: v, color: "#787b86", lineWidth: 1, lineStyle: 2, axisLabelVisible: false }));
          x.series[k] = s;
        }
        let d = ser(b, o.data, iv);
        if (o.hist) d = d.map((p, i) => ({ ...p, color: o.colorBy === "candle"
          ? (b[i] && b[i].close >= b[i].open ? "rgba(8,153,129,.6)" : "rgba(242,54,69,.6)")
          : p.value >= 0 ? "rgba(8,153,129,.6)" : "rgba(242,54,69,.6)" }));
        x.series[k].setData(d);
      });
    }
    if (fit) c.chart.timeScale().setVisibleLogicalRange({ from: b.length - 200, to: b.length + 12 });
    c.draw && c.draw.redraw();
    legend(c);
  }

  function legend(c, time) {
    const b = c.bars; if (!b.length) return;
    let i = b.length - 1;
    if (time != null) { const j = b.findIndex(x => x.time === time); if (j >= 0) i = j; }
    const x = b[i], ch = (x.close / x.open - 1) * 100, cls = x.close >= x.open ? "up" : "down";
    const f = v => v == null || !isFinite(v) ? "—" : Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2) + "M" : Math.abs(v) >= 1000 ? v.toFixed(2) : Math.abs(v) >= 1 ? v.toFixed(2) : v.toPrecision(4);
    const cfg = state.cells[c.i];
    c.legend.innerHTML = `<div class="t">${esc(short(cfg.symbol))} · ${IV_RU[state.interval]} · Hyperliquid
      <span class="${cls}">О ${f(x.open)} В ${f(x.high)} Н ${f(x.low)} З ${f(x.close)} (${ch >= 0 ? "+" : ""}${ch.toFixed(2)}%) · V ${f(x.volume)}</span></div>` +
      c.ind.map(d => `<div class="ind"><i style="background:${esc(d.color)}"></i>${(d.outs || []).map(o => `${esc(o.name)} ${f(o.data[i])}`).join(" · ")}</div>`).join("");
  }

  // живое обновление свечей
  async function live() {
    for (const c of cells) {
      if (!c.chart || !c.bars.length || c.i >= state.layout) continue;
      try {
        const token = c.token;
        const fresh = await candles(c.coin, state.interval, Date.now() - IV[state.interval] * 3);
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

  // ---------- панель рисования ----------
  const svg = d => `<svg viewBox="0 0 18 18"><path d="${d}"/></svg>`;
  $("draw").innerHTML = window.Drawings.TOOLS.map(t => `<button data-tool="${t.id}" title="${esc(t.name)}">${svg(t.icon)}</button>`).join("") +
    `<hr><button id="dMagnet" title="Магнит: привязка к O/H/L/C свечи">${svg("M4 3v6a5 5 0 0010 0V3M4 3h3v6M14 3h-3v6")}</button>
     <input type="color" id="dColor" value="#2962ff" title="Цвет (новых и выбранного рисунка)">
     <button id="dDel" title="Удалить выбранный (Delete)">${svg("M3 5h12M7 5V3h4v2M5 5l1 10h6l1-10")}</button>
     <button id="dClear" title="Удалить все рисунки на этом тикере">${svg("M3 3l12 12M15 3L3 15")}</button>`;
  function setTool(t) {
    tool = t;
    document.querySelectorAll("#draw [data-tool]").forEach(b => b.classList.toggle("on", b.dataset.tool === t));
  }
  $("draw").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.tool) { activeCell().draw && activeCell().draw.cancel(); setTool(b.dataset.tool); }
    else if (b.id === "dMagnet") { magnet = !magnet; b.classList.toggle("on", magnet); }
    else if (b.id === "dDel") activeCell().draw && activeCell().draw.deleteSelected();
    else if (b.id === "dClear") { const c = activeCell(); if (c.draw && confirm("Удалить все рисунки на " + short(state.cells[c.i].symbol) + "?")) c.draw.clear(); }
  });
  $("dColor").addEventListener("input", e => { drawColor = e.target.value; activeCell().draw && activeCell().draw.setColor(drawColor); });
  document.addEventListener("keydown", e => {
    if (e.target.matches("input, textarea, select")) return;
    const c = activeCell();
    if (e.key === "Escape") { c.draw && c.draw.cancel(); setTool("cursor"); $("modal").classList.remove("open"); }
    if ((e.key === "Delete" || e.key === "Backspace") && c.draw && c.draw.deleteSelected()) e.preventDefault();
  });
  setTool("cursor");

  // ---------- шапка ----------
  function applyLayout() {
    $("charts").className = "charts l" + state.layout;
    cells.forEach((c, i) => { c.el.classList.toggle("hidden", i >= state.layout); c.el.classList.toggle("active", i === state.active); });
    document.querySelectorAll("#layout button").forEach(b => b.classList.toggle("on", +b.dataset.l === state.layout));
    $("modeBtn").classList.toggle("on", state.cells[state.active].mode === "tv");
    $("logBtn").classList.toggle("on", state.log);
  }
  function setActive(i) { if (state.active === i) return; state.active = i; save(); applyLayout(); renderList(); }
  window.addEventListener("blur", () => setTimeout(() => {
    const cell = document.activeElement?.closest?.(".cell");
    if (cell) setActive(+cell.dataset.i);
  }, 0));
  const rebuildAll = () => { for (let i = 0; i < state.layout; i++) build(cells[i]); };

  $("layout").addEventListener("click", e => {
    const l = +e.target.dataset.l; if (!l) return;
    const prev = state.layout; state.layout = l;
    if (state.active >= l) state.active = 0;
    save(); applyLayout();
    for (let i = prev; i < l; i++) build(cells[i]);
  });
  $("intervals").innerHTML = Object.keys(IV).map(k => `<button data-iv="${k}">${IV_RU[k]}</button>`).join("");
  const markIv = () => document.querySelectorAll("#intervals button").forEach(b => b.classList.toggle("on", b.dataset.iv === state.interval));
  $("intervals").addEventListener("click", e => {
    const iv = e.target.dataset.iv; if (!iv) return;
    state.interval = iv; save(); markIv(); rebuildAll();
  });
  $("ctype").value = state.ctype;
  $("ctype").addEventListener("change", e => { state.ctype = e.target.value; save(); rebuildAll(); });
  $("logBtn").addEventListener("click", () => {
    state.log = !state.log; save(); applyLayout();
    cells.forEach(c => c.chart && c.chart.applyOptions({ rightPriceScale: { mode: state.log ? 1 : 0 } }));
  });
  $("fitBtn").addEventListener("click", () => {
    const c = activeCell(); if (!c.chart) return;
    c.chart.priceScale("right").applyOptions({ autoScale: true });
    c.chart.timeScale().setVisibleLogicalRange({ from: c.bars.length - 200, to: c.bars.length + 12 });
  });
  $("shotBtn").addEventListener("click", () => {
    const c = activeCell(); if (!c.chart) return;
    const a = document.createElement("a");
    a.href = c.chart.takeScreenshot().toDataURL("image/png");
    a.download = `${short(state.cells[c.i].symbol)}_${state.interval}.png`; a.click();
  });
  $("modeBtn").addEventListener("click", () => {
    const cfg = state.cells[state.active];
    cfg.mode = cfg.mode === "tv" ? "own" : "tv"; save(); applyLayout(); build(activeCell());
  });
  $("charts").addEventListener("click", e => {
    const i = e.target.dataset.tv; if (i == null) return;
    state.cells[i].mode = "tv"; save(); applyLayout(); build(cells[i]);
  });

  // ---------- окно индикаторов ----------
  function renderAll() {
    const q = $("mSearch").value.trim().toLowerCase();
    const items = Object.entries(window.INDICATORS).filter(([k, d]) => !q || d.name.toLowerCase().includes(q) || k.toLowerCase().includes(q));
    const gs = [...new Set(items.map(([, d]) => d.group))];
    $("mAll").innerHTML = gs.map(g => `<div class="gh">${esc(g)}</div>` + items.filter(([, d]) => d.group === g)
      .map(([k, d]) => `<div class="add" data-add="${k}"><span>${esc(d.name)}</span><span>+</span></div>`).join("")).join("")
      || `<div style="color:var(--mute);padding:8px">Не найдено</div>`;
  }
  function openModal() {
    const cfg = state.cells[state.active];
    $("mFor").textContent = "· " + short(cfg.symbol) + " · всего " + Object.keys(window.INDICATORS).length + (cfg.mode === "tv" ? " (выключи режим TradingView)" : "");
    $("mSearch").value = ""; renderAll(); renderActive();
    $("modal").classList.add("open"); setTimeout(() => $("mSearch").focus(), 50);
  }
  function renderActive() {
    const inds = state.cells[state.active].inds;
    $("mAct").innerHTML = inds.length ? inds.map((inst, n) => {
      const d = window.INDICATORS[inst.type]; if (!d) return "";
      const p = { ...d.params, ...inst.params };
      return `<div class="act" data-n="${n}">
        <div class="top"><input type="color" data-color value="${esc(inst.color || (d.calc.length, COLORS[n % COLORS.length]))}">${esc(d.name)}<button data-rm title="Удалить">×</button></div>
        ${Object.keys(p).length ? `<div class="ps">${Object.entries(p).map(([k, v]) =>
          `<label>${esc(k)}<input type="number" step="any" data-p="${esc(k)}" value="${esc(v)}"></label>`).join("")}</div>` : ""}
      </div>`;
    }).join("") : `<div style="color:var(--mute);padding:8px">Пока пусто — добавь слева</div>`;
  }
  const rebuildActive = () => { save(); if (state.cells[state.active].mode !== "tv") build(activeCell()); };
  $("indBtn").addEventListener("click", openModal);
  $("mSearch").addEventListener("input", renderAll);
  $("mClose").addEventListener("click", () => $("modal").classList.remove("open"));
  $("modal").addEventListener("click", e => { if (e.target.id === "modal") $("modal").classList.remove("open"); });
  $("mAll").addEventListener("click", e => {
    const k = e.target.closest("[data-add]")?.dataset.add; if (!k) return;
    const inds = state.cells[state.active].inds;
    inds.push({ type: k, params: {} });
    renderActive(); rebuildActive();
  });
  $("mAct").addEventListener("click", e => {
    if (!e.target.matches("[data-rm]")) return;
    state.cells[state.active].inds.splice(+e.target.closest(".act").dataset.n, 1);
    renderActive(); rebuildActive();
  });
  $("mAct").addEventListener("change", e => {
    const inst = state.cells[state.active].inds[+e.target.closest(".act").dataset.n]; if (!inst) return;
    if (e.target.dataset.color != null) inst.color = e.target.value;
    else if (e.target.dataset.p) { const v = +e.target.value; if (isFinite(v)) inst.params[e.target.dataset.p] = v; }
    rebuildActive();
  });

  // ---------- список активов ----------
  function fmtPrice(p) {
    if (p == null || !isFinite(p)) return "—";
    const d = p >= 1 ? 2 : p >= 0.01 ? 4 : 6;
    return p.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function renderTabs() {
    $("tabs").innerHTML = ["Все", ...groups()].map(g => `<button class="${g === tab ? "on" : ""}" data-g="${esc(g)}">${esc(g)}</button>`).join("");
    $("groups").innerHTML = groups().map(g => `<option value="${esc(g)}">`).join("");
  }
  function renderList() {
    const q = query.trim().toLowerCase();
    const items = all().filter(t => (tab === "Все" || (t.group || "Другое") === tab) &&
      (!q || t.tv.toLowerCase().includes(q) || (t.name || "").toLowerCase().includes(q)));
    const cur = state.cells[state.active].symbol;
    let html = "";
    for (const g of groups()) {
      const rows = items.filter(t => (t.group || "Другое") === g);
      if (!rows.length) continue;
      if (tab === "Все") html += `<div class="grp">${esc(g)}</div>`;
      html += rows.map(t => {
        const p = prices[t.hl], ch = p && p.prev ? (p.px / p.prev - 1) * 100 : null;
        const cls = ch == null ? "" : ch >= 0 ? "up" : "down";
        return `<div class="row ${t.tv === cur ? "sel" : ""}" data-tv="${esc(t.tv)}">
          <span class="sym">${esc(short(t.tv))}<small>${esc(t.name || t.tv)}</small></span>
          <span class="num ${cls}">${fmtPrice(p && p.px)}</span>
          <span class="num ${cls}">${ch == null ? "—" : (ch >= 0 ? "+" : "") + ch.toFixed(2) + "%"}</span>
          ${t.custom ? `<button class="del" data-del="${esc(t.tv)}" title="Удалить">×</button>` : "<span></span>"}
        </div>`;
      }).join("");
    }
    $("list").innerHTML = html || `<div class="grp">Ничего не найдено</div>`;
  }
  $("tabs").addEventListener("click", e => { if (e.target.dataset.g) { tab = e.target.dataset.g; renderTabs(); renderList(); } });
  $("search").addEventListener("input", e => { query = e.target.value; renderList(); });
  $("list").addEventListener("click", e => {
    const del = e.target.dataset.del;
    if (del) { custom = custom.filter(t => t.tv !== del); store.set("fc_custom", custom); renderTabs(); renderList(); return; }
    const row = e.target.closest(".row"); if (!row) return;
    state.cells[state.active].symbol = row.dataset.tv; save();
    build(activeCell()); renderList();
  });
  $("addForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const t = { tv: f.get("tv").trim().toUpperCase(), name: f.get("name").trim(),
                group: f.get("group").trim() || "Мои", hl: f.get("hl").trim() || undefined };
    if (!t.tv || all().some(x => x.tv === t.tv)) return;
    custom.push(t); store.set("fc_custom", custom);
    e.target.reset(); renderTabs(); renderList(); refreshPrices();
  });

  // цены в списке — каждые 5 минут
  async function refreshPrices() {
    nextAt = Date.now() + LIST_MS;
    const dexes = [...new Set(all().filter(t => t.hl).map(t => t.hl.includes(":") ? t.hl.split(":")[0] : ""))];
    const next = {}; let ok = 0;
    await Promise.all(dexes.map(async dex => {
      try {
        const [meta, ctxs] = await hl(dex ? { type: "metaAndAssetCtxs", dex } : { type: "metaAndAssetCtxs" });
        meta.universe.forEach((u, i) => {
          const c = ctxs[i]; if (!c) return;
          const v = { px: +(c.markPx ?? c.midPx), prev: +c.prevDayPx };
          next[u.name] = v;
          if (dex && !u.name.includes(":")) next[dex + ":" + u.name] = v;
        });
        ok++;
      } catch (err) { console.warn("HL", dex || "main", err); }
    }));
    if (ok) { prices = next; $("upd").dataset.time = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }); }
    renderList(); tick();
  }
  function tick() {
    const left = Math.max(0, nextAt - Date.now());
    const m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000), t = $("upd").dataset.time;
    $("upd").textContent = (t ? `Обновлено ${t}` : "Цены недоступны") + ` · ${m}:${String(s).padStart(2, "0")}`;
    if (left === 0) refreshPrices();
  }
  $("refresh").addEventListener("click", refreshPrices);
  setInterval(tick, 1000);

  // ---------- старт ----------
  for (let i = 0; i < 4; i++) cells.push(makeCell(i));
  applyLayout(); markIv(); rebuildAll();
  renderTabs(); renderList(); refreshPrices();
}
