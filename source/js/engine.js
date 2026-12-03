/* ============================================================
   engine.js —— 页 / 分格 / 台词 三级推进
   点一下：本格下一句 → 本页下一格 → 下一页
   ============================================================ */

(function () {
  "use strict";

  const DATA = window.COMIC;
  const PAGES = DATA.pages || [];

  const $ = (sel, root) => (root || document).querySelector(sel);

  const frame = $("#frame");
  const pagesEl = $("#pages");
  const bootEl = $("#boot");

  const pageEls = [];
  const state = { page: 0, panel: 0, line: 0 };
  let autoTimer = null;
  let started = false;

  const motionOff = () =>
    document.documentElement.dataset.motion === "off" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const curPage = () => PAGES[state.page];
  const curPanels = () => (curPage() && curPage().panels) || [];
  const linesOf = (pi) => (curPanels()[pi] && curPanels()[pi].lines) || [];

  /* ---------------- 渲染 ---------------- */

  /* 入场方向：取格子离版面哪条边最近，就从那边推进来 */
  function inferFrom(def) {
    const cx = (def.x || 0) + (def.w == null ? 50 : def.w) / 2;
    const cy = (def.y || 0) + (def.h == null ? 50 : def.h) / 2;
    const edge = { top: cy, bottom: 100 - cy, left: cx, right: 100 - cx };
    let best = "bottom", min = Infinity;
    Object.keys(edge).forEach((k) => {
      if (edge[k] < min) { min = edge[k]; best = k; }
    });
    return best;
  }

  const FROM_VEC = {
    top:    ["0", "-15%"],
    bottom: ["0", "15%"],
    left:   ["-15%", "0"],
    right:  ["15%", "0"],
  };

  function makeLine(def) {
    const el = document.createElement("div");
    el.className = "line line--" + (def.t || "caption");

    const at = def.at || (def.t === "sfx" ? "mc" : "bl");
    el.dataset.at = at;

    if (def.w != null) el.style.maxWidth = def.w + "%";
    if (def.rot != null) el.style.setProperty("--rot", def.rot + "deg");
    if (def.size) el.style.fontSize = def.size;

    if (def.t === "sfx" || def.t === "tag") {
      el.textContent = def.text;
    } else {
      if (def.who) {
        const who = document.createElement("span");
        who.className = "who";
        who.textContent = def.who;
        el.appendChild(who);
      }
      const p = document.createElement("p");
      p.textContent = def.text;
      el.appendChild(p);
    }
    return el;
  }

  function makePanel(def, index) {
    const el = document.createElement("section");
    el.className = "panel";
    el.dataset.mood = def.mood || curPage().mood || "paper";
    el.dataset.shape = def.shape || "rect";
    if (def.scrim) el.dataset.scrim = "on";
    if (!def.art && !def.bare) el.dataset.empty = "on";
    if (def.fit) el.dataset.fit = def.fit;

    el.style.setProperty("--x", def.x || 0);
    el.style.setProperty("--y", def.y || 0);
    el.style.setProperty("--w", def.w || 100);
    el.style.setProperty("--h", def.h || 100);
    el.style.setProperty("--z", def.z || 1);
    if (def.ts) el.style.setProperty("--ts", def.ts);

    const vec = FROM_VEC[def.from] || FROM_VEC[inferFrom(def)] || FROM_VEC.bottom;
    el.style.setProperty("--fx", vec[0]);
    el.style.setProperty("--fy", vec[1]);

    /* 画面层 */
    if (!def.bare) {
      const art = document.createElement("div");
      art.className = "panel__art";

      if (def.cells && def.cells.length) {
        const cells = document.createElement("div");
        cells.className = "panel__cells";
        def.cells.forEach((c) => {
          const cell = document.createElement("div");
          cell.className = "panel__cell";
          const text = typeof c === "string" ? c : (c.slot || "");
          cell.textContent = text.split("\n")[0];
          cells.appendChild(cell);
        });
        art.appendChild(cells);
      } else if (def.art) {
        const img = document.createElement("img");
        img.src = def.art;
        img.alt = (def.slot || "").split("\n")[0];
        img.loading = "lazy";
        art.appendChild(img);
      } else {
        const slot = document.createElement("div");
        slot.className = "panel__slot";
        const parts = (def.slot || "画面位").split("\n");
        const b = document.createElement("b");
        b.textContent = "画面 " + String(index + 1).padStart(2, "0");
        const s = document.createElement("span");
        s.textContent = parts.slice(1).join("　");
        slot.appendChild(b);
        if (parts[1]) slot.appendChild(s);
        art.appendChild(slot);
      }
      el.appendChild(art);

      const scrim = document.createElement("div");
      scrim.className = "panel__scrim";
      el.appendChild(scrim);
    }

    const tex = document.createElement("div");
    tex.className = "panel__tex";
    el.appendChild(tex);

    /* 台词层 */
    const wrap = document.createElement("div");
    wrap.className = "panel__lines";
    const lineEls = (def.lines || []).map((l) => {
      const le = makeLine(l);
      wrap.appendChild(le);
      return le;
    });
    el.appendChild(wrap);

    el._lines = lineEls;
    return el;
  }

  function build() {
    PAGES.forEach((page, pi) => {
      const sec = document.createElement("section");
      sec.className = "page";
      sec.dataset.mood = page.mood || "paper";
      sec.dataset.id = page.id;

      const els = (page.panels || []).map((p, idx) => {
        const el = makePanel(p, idx);
        sec.appendChild(el);
        return el;
      });

      sec._panels = els;
      pagesEl.appendChild(sec);
      pageEls.push(sec);
    });

    const panelCount = PAGES.reduce((n, p) => n + (p.panels || []).length, 0);
    $("#bootMeta").textContent = PAGES.length + " 页 · " + panelCount + " 个画面 · 点击推进";
  }

  /* ---------------- 状态 ---------------- */

  function paint() {
    const page = pageEls[state.page];
    if (!page) return;

    pageEls.forEach((el) => el.classList.toggle("is-active", el === page));

    /* 分格逐个登场：放行到当前格，后面的格子先留一层暗底轮廓 */
    page._panels.forEach((el, i) => {
      el.classList.toggle("is-in", i <= state.panel);
      el.dataset.focus = i === state.panel ? "on" : "off";
    });

    page._panels.forEach((el, i) => {
      const defs = linesOf(i);
      const active = i === state.panel;
      const done = i < state.panel;
      const last = defs.length - 1;

      let busy = false;
      el._lines.forEach((ln, j) => {
        let on = false;
        if (active) on = j === state.line || (j < state.line && defs[j] && defs[j].hold);
        else if (done) on = j === last;   /* 读过的格子停在最后一句，不留空窗 */
        ln.classList.toggle("is-in", !!on);
        if (on) busy = true;
      });

      /* 有台词时把画面说明压下去，免得跟气泡抢位置 */
      el.dataset.busy = busy ? "on" : "off";
    });

    const seam = getComputedStyle(page).getPropertyValue("--seam").trim();
    if (seam) frame.style.backgroundColor = seam;

    updateHud();
  }

  function updateHud() {
    const page = curPage();
    const p = curPanels()[state.panel];

    $("#chapter").textContent = "第 " + (state.page + 1) + " 页";
    $("#shotTitle").textContent = page.title;

    $("#count").textContent =
      "P" + String(state.page + 1).padStart(2, "0") +
      " · 画面 " + String(state.panel + 1).padStart(2, "0") + "/" + String(curPanels().length).padStart(2, "0");

    $("#progress").style.width = ((state.page + 1) / PAGES.length) * 100 + "%";

    const lastPanel = state.panel === curPanels().length - 1;
    const lastLine = state.line >= linesOf(state.panel).length - 1;
    const atEnd = state.page === PAGES.length - 1 && lastPanel && lastLine;

    const next = $("#btnNext");
    if (next && next.firstChild) next.firstChild.textContent = atEnd ? "已读完" : "继续";

    const status = $("#liveStatus");
    if (status) {
      const defs = linesOf(state.panel);
      const cur = defs[state.line];
      status.textContent =
        "第 " + (state.page + 1) + " 页，画面 " + (state.panel + 1) +
        (cur ? "：" + (cur.who ? cur.who + "：" : "") + cur.text.replace(/\n/g, " ") : "");
    }
  }

  /* ---------------- 推进 ---------------- */

  function next() {
    const defs = linesOf(state.panel);

    if (state.line < defs.length - 1) {
      state.line += 1;
      paint();
      reschedule();
      return;
    }

    if (state.panel < curPanels().length - 1) {
      enterPanel(state.panel + 1);
      return;
    }

    if (state.page < PAGES.length - 1) {
      enterPage(state.page + 1);
      return;
    }

    stopAuto();
  }

  function prev() {
    if (state.line > 0) {
      state.line -= 1;
      paint();
      reschedule();
      return;
    }
    if (state.panel > 0) {
      enterPanel(state.panel - 1, true);
      return;
    }
    if (state.page > 0) {
      enterPage(state.page - 1, true);
    }
  }

  function enterPanel(i, back) {
    state.panel = Math.max(0, Math.min(curPanels().length - 1, i));
    state.line = back ? Math.max(0, linesOf(state.panel).length - 1) : 0;
    paint();
    reschedule();
  }

  function enterPage(i, back) {
    state.page = Math.max(0, Math.min(PAGES.length - 1, i));
    const panels = curPanels();
    state.panel = back ? panels.length - 1 : 0;
    state.line = back ? Math.max(0, linesOf(state.panel).length - 1) : 0;

    /* 重新入场：先全部收起，让第一格重新滑入；其余格子靠点击逐格填入 */
    const els = pageEls[state.page]._panels;
    els.forEach((el) => el.classList.remove("is-in"));
    void pageEls[state.page].offsetWidth;
    paint();
    reschedule();
  }

  /* ---------------- 自动播放 ---------------- */

  function delay() {
    const defs = linesOf(state.panel);
    const cur = defs[state.line];
    if (!cur) return 1500;
    return Math.min(5200, 1300 + (cur.text || "").length * 100);
  }

  function reschedule() {
    if ($("#btnAuto").getAttribute("aria-pressed") !== "true") return;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      autoTimer = null;
      next();
      if ($("#btnAuto").getAttribute("aria-pressed") === "true" && !autoTimer) reschedule();
    }, delay());
  }

  function stopAuto() {
    clearTimeout(autoTimer);
    autoTimer = null;
    const btn = $("#btnAuto");
    if (btn) btn.setAttribute("aria-pressed", "false");
  }

  function toggleAuto() {
    const btn = $("#btnAuto");
    const on = btn.getAttribute("aria-pressed") === "true";
    btn.setAttribute("aria-pressed", on ? "false" : "true");
    if (on) stopAuto();
    else reschedule();
  }

  /* ---------------- 事件 ---------------- */

  function bind() {
    document.addEventListener("keydown", (e) => {
      if (e.target instanceof HTMLButtonElement && (e.key === " " || e.key === "Enter")) return;

      switch (e.key) {
        case " ": case "ArrowRight": case "ArrowDown": case "PageDown": case "Enter":
          e.preventDefault(); stopAuto(); next(); break;
        case "ArrowLeft": case "ArrowUp": case "PageUp":
          e.preventDefault(); stopAuto(); prev(); break;
        case "Home":
          e.preventDefault(); stopAuto(); enterPage(0); break;
        case "End":
          e.preventDefault(); stopAuto(); enterPage(PAGES.length - 1, true); break;
      }
    });

    frame.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      stopAuto();
      next();
    });

    $("#btnNext").addEventListener("click", (e) => { e.stopPropagation(); stopAuto(); next(); });
    $("#btnPrev").addEventListener("click", (e) => { e.stopPropagation(); stopAuto(); prev(); });
    $("#btnAuto").addEventListener("click", (e) => { e.stopPropagation(); toggleAuto(); });

    $("#btnMood").addEventListener("click", (e) => {
      e.stopPropagation();
      const btn = e.currentTarget;
      const off = btn.getAttribute("aria-pressed") === "true";
      btn.setAttribute("aria-pressed", off ? "false" : "true");
      document.documentElement.dataset.motion = off ? "on" : "off";
    });

    let lock = 0;
    window.addEventListener("wheel", (e) => {
      if (!started) return;
      const now = Date.now();
      if (now - lock < 380) return;
      if (Math.abs(e.deltaY) < 12) return;
      lock = now;
      stopAuto();
      if (e.deltaY > 0) next(); else prev();
    }, { passive: true });

    let tx = 0, ty = 0;
    frame.addEventListener("touchstart", (e) => {
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
    }, { passive: true });

    frame.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - tx;
      const dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) < 44 && Math.abs(dy) < 44) return;
      stopAuto();
      if (Math.abs(dx) > Math.abs(dy)) { dx < 0 ? next() : prev(); }
      else { dy < 0 ? next() : prev(); }
    }, { passive: true });
  }

  /* ---------------- 启动 ---------------- */

  function start() {
    started = true;
    bootEl.classList.add("is-out");
    window.setTimeout(() => { bootEl.hidden = true; }, 520);

    const hash = decodeURIComponent(location.hash.slice(1));
    const idx = hash ? PAGES.findIndex((p) => p.id === hash) : -1;
    enterPage(idx > -1 ? idx : 0);

    frame.focus({ preventScroll: true });
  }

  function init() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.dataset.motion = "off";
      $("#btnMood").setAttribute("aria-pressed", "true");
    }

    build();
    bind();

    state.page = 0;
    state.panel = 0;
    state.line = 0;
    paint();

    $("#btnStart").addEventListener("click", start);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
