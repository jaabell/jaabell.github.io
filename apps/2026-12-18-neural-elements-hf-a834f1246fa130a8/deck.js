/* Neural Elements status deck. Plain JS, no build step. Data: data/*.js (docs/deck/make_deck_data.py, data/status.js). */
(function () {
  "use strict";
  var W = 1920, H = 1080, NS = "http://www.w3.org/2000/svg";
  var C = { ink: "#1d1d1e", gris: "#5a5a5a", ape: "#184d76", red: "#c0392b", pur: "#7b4fa0", light: "#e3e7eb", grid: "#eef1f4", faint: "#9aa3ab" };
  var D = window.NE;
  var deck = el("deck"), svg = el("svg"), txt = el("txt");
  var cur = 0, step = 0, t0 = performance.now();

  function el(id) { return document.getElementById(id); }
  function fit() {
    var s = Math.min(innerWidth / W, innerHeight / H);
    deck.style.transform = "translate(" + (innerWidth - W * s) / 2 + "px," + (innerHeight - H * s) / 2 + "px) scale(" + s + ")";
  }

  // ---------- element helpers ----------
  function S(tag, a, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  function st(e, k) { if (k !== undefined && k !== null) e.setAttribute("data-step", k); return e; }
  function kx(s) { // inline $tex$ in html
    return s.replace(/\$([^$]+)\$/g, function (m, t) { return katex.renderToString(t, { throwOnError: false }); });
  }
  function Hd(cls, x, y, w, html, k) {
    var d = document.createElement("div");
    d.className = cls; d.style.left = x + "px"; d.style.top = y + "px";
    if (w) d.style.width = w + "px";
    d.innerHTML = kx(html);
    st(d, k);
    txt.appendChild(d);
    return d;
  }
  function K(x, y, tex, cls, k) {
    var d = Hd("eqk " + (cls || ""), x, y, null, "", k);
    katex.render(tex, d, { throwOnError: false, displayMode: false });
    return d;
  }
  function T(x, y, s, cls, a, parent) {
    var e = S("text", Object.assign({ x: x, y: y, "class": cls || "" }, a || {}), parent);
    e.textContent = s;
    return e;
  }
  function pathD(xs, ys, X, Y) {
    var d = "", pen = false;
    for (var i = 0; i < xs.length; i++) {
      if (!isFinite(xs[i]) || !isFinite(ys[i])) { pen = false; continue; }
      d += (pen ? "L" : "M") + X(xs[i]).toFixed(1) + " " + Y(ys[i]).toFixed(1);
      pen = true;
    }
    return d;
  }
  function draw(parent, d, a, k, dur) {
    var p = S("path", Object.assign({ d: d, fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round" }, a), parent);
    p.classList.add("draw");
    if (dur) p.style.setProperty("--dur", dur + "s");
    return st(p, k);
  }
  function arrow(parent, x1, y1, x2, y2, col, k, w) {
    var g = st(S("g", {}, parent), k);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 4 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1), L = 16;
    S("path", { d: "M" + x2 + " " + y2 + "L" + (x2 - L * Math.cos(a - 0.45)) + " " + (y2 - L * Math.sin(a - 0.45)) +
      "L" + (x2 - L * Math.cos(a + 0.45)) + " " + (y2 - L * Math.sin(a + 0.45)) + "Z", fill: col }, g);
    return g;
  }
  // axes: o = {x, y, w, h, xr, yr, xt, yt, xl, yl, k}
  function plot(o) {
    var g = st(S("g", {}), o.k);
    var X = function (v) { return o.x + (v - o.xr[0]) / (o.xr[1] - o.xr[0]) * o.w; };
    var Y = function (v) { return o.y + o.h - (v - o.yr[0]) / (o.yr[1] - o.yr[0]) * o.h; };
    (o.xt || []).forEach(function (v) {
      S("line", { x1: X(v), x2: X(v), y1: o.y, y2: o.y + o.h, stroke: v === 0 ? "#c9d1d8" : C.grid, "stroke-width": v === 0 ? 1.5 : 1 }, g);
      T(X(v), o.y + o.h + 28, String(v), "tick mid", {}, g);
    });
    (o.yt || []).forEach(function (v) {
      S("line", { x1: o.x, x2: o.x + o.w, y1: Y(v), y2: Y(v), stroke: v === 0 ? "#c9d1d8" : C.grid, "stroke-width": v === 0 ? 1.5 : 1 }, g);
      T(o.x - 12, Y(v) + 6, String(v), "tick", { "text-anchor": "end" }, g);
    });
    S("path", { d: "M" + o.x + " " + o.y + "V" + (o.y + o.h) + "H" + (o.x + o.w), fill: "none", stroke: C.gris, "stroke-width": 1.5 }, g);
    if (o.xl) T(o.x + o.w / 2, o.y + o.h + 62, o.xl, "axlab mid", {}, g);
    if (o.yl) T(0, 0, o.yl, "axlab mid", { transform: "translate(" + (o.x - 70) + "," + (o.y + o.h / 2) + ") rotate(-90)" }, g);
    return { g: g, X: X, Y: Y };
  }
  function legend(x, y, items, k) { // items: [label, colour, dashed]
    var g = st(S("g", {}), k);
    items.forEach(function (it, i) {
      var yy = y + i * 32;
      S("line", { x1: x, x2: x + 40, y1: yy, y2: yy, stroke: it[1], "stroke-width": 4, "stroke-dasharray": it[2] ? "8 6" : "none" }, g);
      T(x + 52, yy + 7, it[0], "small", { style: "fill:" + C.ink }, g);
    });
    return g;
  }

  function legendH(x, y, items, k) { // one row
    var g = st(S("g", {}), k);
    items.forEach(function (it, i) {
      var xx = x + i * 150;
      S("line", { x1: xx, x2: xx + 36, y1: y, y2: y, stroke: it[1], "stroke-width": 4 }, g);
      T(xx + 46, y + 7, it[0], "small", { style: "fill:" + C.ink }, g);
    });
    return g;
  }

  // ---------- slides ----------
  var slides = [];

  // 1. title
  slides.push({
    n: 0,
    build: function () {
      Hd("titlebox", 96, 170, 1080,
        '<div class="t-kick">FONDECYT 1261870 · project status · 18 December 2026</div>' +
        "<h1>Neural Elements</h1>" +
        "<h2>Learning storey elements of an RC wall building from high-fidelity simulation</h2>" +
        '<div class="authors">J. A. Abell et al.</div>' +
        '<div class="affil">Universidad de los Andes, Chile</div>' +
        '<img class="logo-title" src="img/uandes.png" alt="Universidad de los Andes">', 0);
      var im = Hd("", 0, 0, null, '<img class="titleimg" src="img/crack.webp" alt="Detailed model of the RW2 wall, crack strains">', 0);
      im.style.position = "absolute"; im.style.inset = "0";
      Hd("cap", 1440, 985, 380, "Detailed model of the RW2 wall: crack strains", 0);
    }
  });

  // P1. proposal context: the goal (figures: FONDECYT 1261870 proposal, Figs 1 and 6)
  function img(x, y, src, h, alt, k) {
    var d = Hd("", x, y, null, '<img src="' + src + '" alt="' + alt + '" style="height:' + h + 'px;display:block">', k);
    d.style.position = "absolute"; return d;
  }
  slides.push({
    kick: "What we want to achieve",
    title: "From a costly building model to one built from learned elements",
    sub: "Project goal: a simulation-based design framework for performance-based earthquake engineering (PBEE).",
    n: 1,
    build: function () {
      img(96, 300, "img/prop_fig1_hf_building.webp", 530, "High-fidelity model of a reinforced-concrete building with 3D input motions", 0);
      Hd("cap", 96, 850, 740, "<b class='hf'>Today:</b> a high-fidelity model of a real RC building, with 3D input motions (domain reduction method). " +
        "PBEE needs many such runs for each design; at this fidelity that is too costly.", 0);
      arrow(svg, 880, 560, 1060, 560, C.pur, 1, 6);
      img(1110, 280, "img/prop_fig6_ne_tim_building.webp", 560, "Macroelement building model of neural elements and TIMs", 1);
      Hd("cap", 1110, 850, 720, "<b class='nl'>Goal:</b> the same building from neural elements (walls, columns) and TIMs (foundations), " +
        "with the element evaluations on GPU, fast enough for design loops and validated against the high-fidelity model.", 1);
      Hd("note", 96, 985, 900, "Figures: FONDECYT 1261870 proposal (Figs 1 and 6).", 0);
    }
  });

  // P2. proposal context: where this work sits (Figs 2 and 3)
  slides.push({
    kick: "Where this work sits",
    title: "This deck is about Task 1: develop and validate the neural elements",
    sub: "The high-fidelity models of components and buildings (Tasks 0.1–0.3) came before the project.",
    n: 2,
    build: function () {
      img(96, 290, "img/prop_fig2_tasks.webp", 284, "Specific objectives (tasks) of the project", 0);
      var hl = Hd("", 380, 289, 248, "", 0);
      hl.style.position = "absolute"; hl.style.height = "88px"; hl.style.border = "5px solid " + C.pur; hl.style.borderRadius = "6px";
      img(1270, 280, "img/prop_fig3_ne_formulation.webp", 560, "Neural element formulation in the proposal", 1);
      Hd("cap", 1270, 860, 560, "Proposal, Fig. 3: a neural ODE advances displacement rate, nodal forces and 3D damage fields of concrete and steel.", 1);
      Hd("t", 96, 640, 1100, "<b class='ape'>In the proposal:</b> a neural ODE advances the element state, with full 3D damage fields read by convolutional encoders.", 1);
      Hd("t", 96, 740, 1100, "<b class='nl'>In the current element:</b> a storey with four edge motions plus warping, 12 scalar damage features " +
        "and a one-step (discrete) update. A neural ODE was tried and not adopted; it is being tried again.", 2);
      Hd("note", 96, 985, 900, "Figures: FONDECYT 1261870 proposal (Figs 2 and 3).", 0);
    }
  });

  // 2. why
  slides.push({
    kick: "The idea",
    title: "Replace each storey's mesh with one learned element",
    sub: "The detailed model is accurate but slow. A storey-sized network is fast, if it can learn the storey.",
    n: 2,
    build: function () {
      Hd("", 110, 290, null, '<img src="img/wall_mesh.webp" style="height:580px">', 0).style.position = "absolute";
      Hd("", 340, 290, null, '<img src="img/wall_bars.webp" style="height:580px">', 0).style.position = "absolute";
      Hd("cap", 110, 890, 470, "Detailed model (OpenSees) of the RW2 wall: concrete bricks and steel bars, checked against the lab test", 0);
      Hd("stat red", 640, 300, 430, "<b>70 + 936</b>concrete bricks and steel bars in every storey", 0);
      Hd("stat red", 640, 440, 430, "<b>38 min</b>one simulation of the lab test", 0);
      Hd("stat red", 640, 580, 430, "<b>6.8 h</b>one building earthquake on one core (Concepción ×2)", 0);
      // building sketch
      var bx = 1130, bw = 210, sh = 140, by = 300, g = st(S("g", {}), 1);
      for (var s = 0; s < 4; s++) {
        var y0 = by + s * (sh + 12);
        S("rect", { x: bx, y: y0, width: bw, height: sh, fill: "#f3f5f7", stroke: C.gris, "stroke-width": 1.5 }, g);
        for (var i = 1; i < 8; i++) S("line", { x1: bx + i * bw / 8, x2: bx + i * bw / 8, y1: y0, y2: y0 + sh, stroke: "#c5cdd4" }, g);
        for (var j = 1; j < 5; j++) S("line", { x1: bx, x2: bx + bw, y1: y0 + j * sh / 5, y2: y0 + j * sh / 5, stroke: "#c5cdd4" }, g);
        S("rect", { x: bx - 40, y: y0 + sh, width: bw + 80, height: 12, fill: "#8a9197" }, g);
        var ne = st(S("g", {}), 2);
        ne.style.transitionDelay = (0.25 * (3 - s)) + "s";
        S("rect", { x: bx, y: y0, width: bw, height: sh, rx: 10, fill: C.pur }, ne);
        T(bx + bw / 2, y0 + sh / 2 + 10, "NE " + (4 - s), "boxlab mid", {}, ne);
      }
      S("rect", { x: bx - 80, y: by + 4 * (sh + 12) - 12, width: bw + 160, height: 40, fill: "#5f676e" }, g);
      T(bx + bw / 2, by + 4 * (sh + 12) + 70, "4-storey building, same storey detailing", "small mid", {}, g);
      Hd("stat pur", 1440, 300, 400, "<b>0.15 M</b>weights per network; 35 µs per call on a laptop CPU", 2);
      Hd("stat pur", 1440, 440, 400, "<b>≈ 100×</b>faster building pushover: 3–6&nbsp;s against 7–8&nbsp;min", 2);
      Hd("note", 1463, 580, 380, "Different machines (laptop against one cluster core): read it as an order of magnitude.", 2);
    }
  });

  // ---------- HF validation (data/hfv.js: docs/deck/make_deck_hf_data.py; numbers: docs/RW2_HF_VALIDATION_SUMMARY.md) ----------
  // V1. specimen and model
  slides.push({
    kick: "The detailed model · 1",
    title: "First, the detailed model had to reproduce a real wall test",
    sub: "Thomsen & Wallace's wall RW2, tested cyclically to 2.5 % drift, rebuilt as a 3D solid model in OpenSees.",
    n: 2,
    build: function () {
      // wall sketch: 1220 x 3660 mm, pedestal, 305 mm loading block, actuator at 3810 mm; 0.155 px/mm
      var s = 0.13, x0 = 360, zb = 860, X = function (x) { return x0 + x * s; }, Z = function (z) { return zb - z * s; };
      var g = st(S("g", {}), 0);
      S("rect", { x: X(-700), y: Z(0), width: (1220 + 1400) * s, height: 70, fill: "#8a9197" }, g);
      T(X(610), Z(0) + 45, "pedestal", "small mid", { style: "fill:#fff" }, g);
      S("rect", { x: X(0), y: Z(3660), width: 1220 * s, height: 3660 * s, fill: "#f3f5f7", stroke: C.gris, "stroke-width": 1.5 }, g);
      for (var i = 1; i < 6; i++) S("line", { x1: X(i * 1220 / 6), x2: X(i * 1220 / 6), y1: Z(3660), y2: Z(0), stroke: "#c5cdd4" }, g);
      for (var j = 1; j < 18; j++) S("line", { x1: X(0), x2: X(1220), y1: Z(j * 3660 / 18), y2: Z(j * 3660 / 18), stroke: "#c5cdd4" }, g);
      [0, 1220 - 190].forEach(function (xb) { S("rect", { x: X(xb), y: Z(3660), width: 190 * s, height: 3660 * s, fill: "rgba(24,77,118,0.10)" }, g); });
      S("rect", { x: X(-60), y: Z(3660 + 305), width: 1340 * s, height: 305 * s, fill: "#5f676e" }, g);
      arrow(g, X(-560), Z(3810), X(-70), Z(3810), C.red, 0, 5);
      T(X(-560), Z(3810) - 30, "cyclic load", "small", { style: "fill:" + C.red }, g);
      [200, 610, 1020].forEach(function (xa) { arrow(g, X(xa), Z(3965) - 80, X(xa), Z(3965) - 4, C.ape, 0, 3); });
      T(X(610), Z(3965) - 92, "373 kN axial", "small mid", { style: "fill:" + C.ape }, g);
      // dimensions
      S("line", { x1: X(1220) + 40, x2: X(1220) + 40, y1: Z(0), y2: Z(3660), stroke: C.gris }, g);
      T(X(1220) + 52, Z(1830), "3.66 m", "small", {}, g);
      S("line", { x1: X(1220) + 110, x2: X(1220) + 110, y1: Z(0), y2: Z(3810), stroke: C.gris, "stroke-dasharray": "5 4" }, g);
      T(X(1220) + 122, Z(3810) + 6, "3.81 m", "small", {}, g);
      S("line", { x1: X(0), x2: X(1220), y1: Z(0) + 92, y2: Z(0) + 92, stroke: C.gris }, g);
      T(X(610), Z(0) + 120, "1.22 m × 102 mm", "small mid", {}, g);
      T(X(-20), Z(1830), "boundary", "small", { "text-anchor": "end", style: "fill:" + C.ape }, g);
      T(X(-20), Z(1830) + 24, "elements", "small", { "text-anchor": "end", style: "fill:" + C.ape }, g);
      // settings
      var rows = [["Mesh", "200 mm bricks, 2 through the thickness; bars meshed at 50 mm"],
        ["Bricks", "B-bar (no volumetric locking)"],
        ["Concrete", "ASDConcrete3D (IMPL-EX), shear retention β₀ 0.1 across cracks"],
        ["Steel", "J2 plasticity, Bauschinger effect; perfect bond"],
        ["Loading", "gravity + 373 kN; lateral load at 3.81 m through the loading block, following the test record"],
        ["Solver", "Krylov–Newton, unbalanced-force test 100 N"]];
      var html = rows.map(function (r) { return "<tr><td><b>" + r[0] + "</b></td><td>" + r[1] + "</td></tr>"; }).join("");
      var t = Hd("", 900, 300, 920, "<table class='tb' style='position:static;width:920px'>" + html + "</table>", 1); t.style.position = "absolute";
      Hd("stat red", 900, 790, 280, "<b>5209</b>load steps", 2);
      Hd("stat red", 1220, 790, 280, "<b>38 min</b>one run, one core", 2);
      Hd("stat red", 1540, 790, 280, "<b>0</b>rescued steps", 2);
    }
  });

  // V2. global response
  slides.push({
    kick: "The detailed model · 2",
    title: "Lateral load against top displacement: test and model",
    sub: "The whole cyclic history, up to 2.5 % drift (80 mm).",
    n: 2,
    build: function () {
      var h = D.hfv, p = plot({ x: 170, y: 300, w: 1000, h: 600, xr: [-90, 90], yr: [-200, 200], xt: [-80, -40, 0, 40, 80], yt: [-200, -100, 0, 100, 200],
        xl: "top displacement (mm)", yl: "lateral load (kN)", k: 0 });
      draw(svg, pathD(h.test.ux, h.test.V, p.X, p.Y), { stroke: C.ink, "stroke-width": 2.4 }, 0, 4);
      draw(svg, pathD(h.model.ux, h.model.V, p.X, p.Y), { stroke: C.red, "stroke-width": 2.2, opacity: 0.85 }, 1, 4);
      legend(200, 330, [["test (Thomsen & Wallace)", C.ink], ["detailed model", C.red]], 1);
      Hd("stat red", 1290, 300, 520, "<b>+5.1 %</b>peak load error, 0.5–1 % drift", 2);
      Hd("stat red", 1290, 410, 520, "<b>+2.0 %</b>peak load error, 1.5 % drift and beyond", 2);
      Hd("stat red", 1290, 520, 520, "<b>1.00</b>dissipated energy, model / test", 2);
      Hd("stat red", 1290, 630, 520, "<b>0.96</b>peak base rotation, model / test", 2);
      Hd("cap", 1290, 760, 520, "Mean error of the positive and negative peaks. Below 0.5 % drift: +2.6 to +6.4 %.", 2);
    }
  });

  // V3. storey driven by the test's own motion
  slides.push({
    kick: "The detailed model · 3",
    title: "One storey driven by the test's own motion: shear yes, base hinge no",
    sub: "The first-storey model, moved at its top by the displacement measured in the test.",
    n: 2,
    build: function () {
      var rows = [["0.5 % (20 mm)", "126.6", "132.4", "0.0029", "0.0024"], ["1 % (45.5 mm)", "142.2", "145.6", "0.0089", "0.0062"],
        ["1.5 % (62 mm)", "152.1", "148.3", "0.0130", "0.0080"], ["2.5 % (80 mm)", "157.9", "152.7", "0.0166", "0.0124"]];
      var html = "<tr><th>peak</th><th>V test</th><th>V model</th><th>θ test</th><th>θ model</th></tr>" + rows.map(function (r, i) {
        return "<tr><td>" + r[0] + "</td><td class='n'>" + r[1] + "</td><td class='n ok'>" + r[2] + "</td><td class='n'>" + r[3] + "</td><td class='n" + (i ? " bad" : "") + "'>" + r[4] + "</td></tr>";
      }).join("");
      var t = Hd("", 170, 300, 760, "<table class='tb' style='position:static;width:760px'>" + html + "</table>", 0); t.style.position = "absolute";
      Hd("cap", 170, 590, 760, "V: storey shear (kN). θ: base rotation over the bottom 760 mm (rad).", 0);
      Hd("stat", 170, 680, 340, "<b>± 5 %</b>storey shear from 0.5 % drift", 0);
      Hd("stat red", 560, 680, 360, "<b>30–40 % low</b>base rotation from 1 % drift", 0);
      var h = D.hfv, p = plot({ x: 1120, y: 300, w: 700, h: 470, xr: [0, 1220], yr: [-15, 30], xt: [0, 400, 800, 1200], yt: [-10, 0, 10, 20, 30],
        xl: "position along the wall (mm)", yl: "strain ×10⁻³", k: 1 });
      var gt = st(S("g", {}), 1);
      S("path", { d: pathD(h.prof_test.x, h.prof_test.e, p.X, p.Y), fill: "none", stroke: C.ink, "stroke-width": 2, "stroke-dasharray": "6 5" }, gt);
      h.prof_test.x.forEach(function (x, i) { S("circle", { cx: p.X(x), cy: p.Y(h.prof_test.e[i]), r: 7, fill: C.ink }, gt); });
      draw(svg, pathD(h.prof_model.x, h.prof_model.e, p.X, p.Y), { stroke: C.red, "stroke-width": 4 }, 1, 1.5);
      legend(1520, 330, [["test (gauges)", C.ink, true], ["model", C.red]], 1);
      T(p.X(20), p.Y(-12), "tension end", "small", {}, p.g);
      T(p.X(990), p.Y(-12), "compression toe", "small", { "text-anchor": "end" }, p.g);
      Hd("cap", 1120, 860, 700, "Vertical strain over the bottom 229 mm at 2 % drift (test: Fig. 7.30 concrete gauges).", 1);
      Hd("caveat", 170, 850, 800, "In the test the tension end lifts almost as a block and the wall turns about the compression toe. " +
        "The model spreads this over the web: tension end ~40 % low, compression side too high.", 2);
    }
  });

  // V4. what we tried
  slides.push({
    kick: "The detailed model · 4",
    title: "What we tried, and the consequence for the elements",
    sub: "21 trials, all logged. Validation closed on 12 December 2026.",
    n: 2,
    build: function () {
      var keep = [["Concrete law", "ASDConcrete3D; LadrunoConcrete3D failed at the first reversals after cracking"],
        ["Solver", "Krylov–Newton, unbalanced-force test (displacement test left steps out of equilibrium)"],
        ["Bricks", "B-bar; hourglass-controlled bricks lost strength after the first ±13 mm cycle"],
        ["Load height", "3.81 m through the loading block: 4–7 points less overstrength"],
        ["Shear across cracks", "β₀ 0.1: energy and base rotation closest to the test"],
        ["Mesh", "200 mm: peak load within 1 % of 100 and 50 mm"]];
      var drop = [["Cold joint at the base", "opened 0.5 mm, no gain"],
        ["Bar slip + yield penetration", "less than half the rotation gap; storey runs stop below 0.5 %"],
        ["Interlock at wider cracks", "storey shear worse"],
        ["Dowel action", "dowel shear < 1 kN"],
        ["Refined base mesh", "more cracks, base bulge unchanged"],
        ["Full tensile strength", "+14 % overstrength at 0.25 %"]];
      function tb(head, rs, cls) {
        return "<table class='tb' style='position:static;width:800px;font-size:21px'><tr><th colspan='2'>" + head + "</th></tr>" +
          rs.map(function (r) { return "<tr><td style='width:250px'><b" + (cls ? " class='" + cls + "'" : "") + ">" + r[0] + "</b></td><td>" + r[1] + "</td></tr>"; }).join("") + "</table>";
      }
      Hd("", 96, 290, 800, tb("Kept", keep, "ape"), 0).style.position = "absolute";
      Hd("", 960, 290, 800, tb("Tried for the base rotation, rejected", drop, ""), 1).style.position = "absolute";
      Hd("stat pur", 96, 790, 1000, "<b>The base section is not plane</b>so each element edge carries a warping motion $w$, and the elements learn it instead of assuming it away.", 2);
      // warped edge sketch
      var g = st(S("g", {}), 2), cx = 1500, y = 850, d = "";
      for (var q = 0; q <= 24; q++) { var Xn = -1 + q / 12; d += (q ? "L" : "M") + (cx + Xn * 220).toFixed(1) + " " + (y - 40 * (1.5 * Xn * Xn - 0.5)).toFixed(1); }
      S("line", { x1: cx - 220, x2: cx + 220, y1: y, y2: y, stroke: "#b8c1c9", "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      S("path", { d: d, fill: "none", stroke: C.pur, "stroke-width": 6, "stroke-linecap": "round" }, g);
      T(cx, y + 70, "warped edge, φ(x) w", "small mid", { style: "fill:" + C.pur }, g);
    }
  });

  // 3. edge kinematics, animated storey
  var edge = {};
  slides.push({
    kick: "The storey edge",
    title: "Four motions describe how a storey's top edge moves",
    sub: "Each motion has a force that works on it. The element only has to learn these pairs.",
    n: 6,
    build: function () {
      var nx = 10, ny = 8, cx = 520, half = 260, yb = 900, hh = 470, g = S("g", {});
      S("rect", { x: cx - half - 60, y: yb, width: 2 * half + 120, height: 70, fill: "#8a9197" }, g);
      edge = { cx: cx, half: half, yb: yb, hh: hh, rows: [], cols: [], top: null, bot: null };
      for (var j = 0; j <= ny; j++) edge.rows.push(S("path", { fill: "none", stroke: "#b8c1c9", "stroke-width": 1.5 }, g));
      for (var i = 0; i <= nx; i++) edge.cols.push(S("path", { fill: "none", stroke: "#b8c1c9", "stroke-width": 1.5 }, g));
      edge.top = S("path", { fill: "none", stroke: C.pur, "stroke-width": 7, "stroke-linecap": "round" }, g);
      edge.bot = S("path", { fill: "none", stroke: C.pur, "stroke-width": 7, "stroke-linecap": "round", opacity: 0 }, g);
      edge.nx = nx; edge.ny = ny;
      edge.lab = T(cx, yb - hh - 60, "top edge", "slab mid", { fill: C.pur }, g);
      edge.blab = T(cx, yb + 45, "", "slab mid", { fill: "#fff" }, g);
      var modes = [
        ["Slide", "u_x", "shear", "V"], ["Lift", "u_{z0}", "axial force", "N"],
        ["Rotate", "\\theta", "moment", "M"], ["Warp", "w", "bimoment", "B"]];
      edge.items = modes.map(function (m, i) {
        return Hd("mode", 1080, 300 + i * 92, 760, "<b>" + m[0] + "</b>&nbsp; $" + m[1] + "$ &nbsp;↔&nbsp; " + m[2] + " $" + m[3] + "$", 0);
      });
      K(1080, 690, "u_z(x) = u_{z0} + (x-x_c)\\,\\theta + \\varphi(x)\\,w,\\qquad \\varphi = \\tfrac32 X^2 - \\tfrac12", "sm", 5);
      K(1080, 760, "Q = \\Phi^{\\mathsf T} F \\quad\\text{(edge forces from the nodal forces)}", "xs", 5);
      Hd("t", 1080, 830, 760, "<b class='nl'>Storeys 2–4:</b> the bottom edge moves too. Inputs $(u_x, u_{z0}, \\theta, w_t, w_b)$, forces $(V, N, M, B_t, B_b)$. " +
        "Bottom warping is an input so that stacked storeys stay compatible.", 6);
    },
    tick: function (t, k) {
      var e = edge; if (!e.rows) return;
      var a = { ux: 0, uz: 0, th: 0, w: 0, wb: 0 }, s = Math.sin(t * 1.6);
      if (k >= 1 && k <= 4) { var key = ["ux", "uz", "th", "w"][k - 1]; a[key] = s; }
      if (k >= 5) { a.ux = Math.sin(t * 1.1); a.uz = 0.5 * Math.sin(t * 0.7); a.th = 0.6 * Math.sin(t * 0.9 + 1); a.w = Math.sin(t * 1.5 + 2); }
      if (k >= 6) a.wb = 0.8 * Math.sin(t * 1.3);
      e.items.forEach(function (d, i) { d.classList.toggle("cur", k === i + 1 || k >= 5); });
      function P(X, eta) {
        var phi = 1.5 * X * X - 0.5;
        var top = a.uz * 35 + X * a.th * 45 + phi * a.w * 40, bot = phi * a.wb * 28;
        var ux = eta * a.ux * 80, uz = (1 - eta) * bot + eta * top;
        return [e.cx + X * e.half + ux, e.yb - eta * e.hh - uz];
      }
      function line(fx) { var d = ""; for (var q = 0; q <= 24; q++) { var p = fx(q / 24); d += (q ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); } return d; }
      e.rows.forEach(function (r, j) { r.setAttribute("d", line(function (u) { return P(-1 + 2 * u, j / e.ny); })); });
      e.cols.forEach(function (c, i) { c.setAttribute("d", line(function (u) { return P(-1 + 2 * i / e.nx, u); })); });
      e.top.setAttribute("d", line(function (u) { return P(-1 + 2 * u, 1); }));
      e.bot.setAttribute("d", line(function (u) { return P(-1 + 2 * u, 0); }));
      e.bot.setAttribute("opacity", k >= 6 ? 1 : 0);
      e.blab.textContent = k >= 6 ? "bottom edge" : "";
    }
  });

  // 4. the element
  slides.push({
    kick: "The element",
    title: "A recurrent update: new forces from the present state and a small move",
    sub: "Trained on increments of the detailed model; used inside an ordinary Newton solver.",
    n: 4,
    build: function () {
      K(130, 285, "(Q_1,\\ s_1) = \\mathcal{N}_{\\theta}\\,(q_0,\\ Q_0,\\ s_0;\\ \\Delta q)", "lg", 0);
      Hd("t", 132, 372, 900, "<span class='nl'>new forces, new damage</span> = network(position, forces, damage now; small move)", 0);
      // diagram
      var g = st(S("g", {}), 1), ins = [["q₀", "position"], ["Q₀", "forces"], ["s₀", "damage (12)"], ["Δq", "small move"]];
      ins.forEach(function (it, i) {
        var y = 460 + i * 52;
        S("rect", { x: 130, y: y, width: 230, height: 42, rx: 6, fill: "#fff", stroke: C.ape, "stroke-width": 2 }, g);
        T(146, y + 29, it[0], "slab", { fill: C.ape }, g);
        T(196, y + 29, it[1], "small", {}, g);
        S("line", { x1: 360, y1: y + 21, x2: 440, y2: 560, stroke: "#b8c1c9", "stroke-width": 2 }, g);
      });
      S("rect", { x: 440, y: 470, width: 260, height: 180, rx: 12, fill: C.pur }, g);
      T(570, 552, "network", "boxlab mid", {}, g);
      T(570, 588, "4 layers × 256", "small mid", { style: "fill:#e9e0f2" }, g);
      [["Q₁", 500], ["s₁", 600]].forEach(function (o) {
        S("line", { x1: 700, y1: 560, x2: 780, y2: o[1], stroke: "#b8c1c9", "stroke-width": 2 }, g);
        S("rect", { x: 780, y: o[1] - 22, width: 90, height: 44, rx: 6, fill: "#fff", stroke: C.pur, "stroke-width": 2 }, g);
        T(825, o[1] + 9, o[0], "slab mid", { fill: C.pur }, g);
      });
      S("path", { d: "M870 600 C 960 600, 960 690, 820 690 L 120 690 C 80 690, 80 560, 128 560", fill: "none", stroke: C.pur, "stroke-width": 2.5, "stroke-dasharray": "8 6" }, g);
      T(480, 716, "next step: Q₁, s₁ become Q₀, s₀", "small mid", { style: "fill:" + C.pur }, g);
      // update forms
      K(1010, 460, "Q_1 = Q_0 + \\Delta Q_{\\text{net}}", "sm", 2);
      K(1010, 520, "s_1 = s_0 + \\mathrm{ReLU}(\\cdot)", "sm", 2);
      Hd("cap", 1290, 528, 440, "damage only grows", 2);
      K(1010, 580, "s = \\log(1 + 1000\\,\\zeta)", "sm", 2);
      Hd("cap", 1010, 636, 830, "12 damage numbers from the lower zones (cracking, crushing, bar yielding), of 24 recorded", 2);
      // blend
      K(130, 770, "\\Delta Q = \\omega\\,K_s\\,\\Delta q + (1-\\omega)\\,\\Delta Q_{\\text{net}},\\qquad \\omega = e^{-\\|\\Delta q / d_{\\text{ref}}\\|^2}", "sm", 3);
      Hd("cap", 132, 832, 820, "Tiny steps: a spring $K_s$ (at least half the elastic stiffness). Large steps: the network. " +
        "With it the stacked wall stays at rest (5 of 5 tests).", 3);
      var p = plot({ x: 1090, y: 700, w: 330, h: 150, xr: [0, 3], yr: [0, 1], xt: [0, 1, 2, 3], yt: [0, 1], xl: "|Δq| / d_ref", k: 3 });
      var xs = [], ys = []; for (var i = 0; i <= 60; i++) { xs.push(i / 20); ys.push(Math.exp(-(i / 20) * (i / 20))); }
      draw(svg, pathD(xs, ys, p.X, p.Y), { stroke: C.pur, "stroke-width": 4 }, 3, 1.2);
      T(1300, 742, "ω", "slab", { fill: C.pur }, p.g);
      K(130, 925, "K_t = \\partial Q_1 / \\partial \\Delta q", "xs", 4);
      Hd("cap", 420, 930, 560, "by automatic differentiation, for Newton iterations", 4);
      Hd("note", 1500, 760, 340, "Also tried: a neural ODE, $\\dot Q = g_\\theta(q, Q, s)\\,|\\dot q|$, integrated over 4 substeps. Not adopted (slide 15).", 4);
    }
  });

  // 5. training data
  slides.push({
    kick: "Training data",
    title: "We teach it with detailed simulations, pushed in many directions",
    sub: "Main loading paths, plus short side pushes (probes) from points along each path.",
    n: 3,
    build: function () {
      var h = D.hyst, p = plot({ x: 170, y: 300, w: 780, h: 560, xr: [-20, 20], yr: [-200, 200], xt: [-20, -10, 0, 10, 20], yt: [-200, -100, 0, 100, 200],
        xl: "top displacement u_x (mm)", yl: "shear V (kN)", k: 0 });
      draw(svg, pathD(h.trunk.ux, h.trunk.V, p.X, p.Y), { stroke: C.red, "stroke-width": 2.2 }, 0, 4);
      var g = st(S("g", {}), 1);
      h.fans.forEach(function (f, i) {
        var fg = S("g", {}, g); fg.style.transition = "opacity 0.4s"; fg.style.transitionDelay = (0.08 * i) + "s";
        f.probes.forEach(function (q) { S("path", { d: pathD(q.ux, q.V, p.X, p.Y), fill: "none", stroke: C.ape, "stroke-width": 2.5 }, fg); });
        S("circle", { cx: p.X(f.probes[0].ux[0]), cy: p.Y(f.probes[0].V[0]), r: 5, fill: C.ape }, fg);
      });
      legend(200, 330, [["detailed model, main path (bs_T1)", C.red], ["probes", C.ape]], 1);
      Hd("cap", 170, 960, 800, "This path: " + h.n_trunk.toLocaleString("en") + " steps, " + h.n_bp + " points × 12 probes = " +
        h.n_branch.toLocaleString("en") + " probe steps (every 7th point shown).", 1);
      // counts (asm_p6 plan, docs/logs/ne-assembly.md 2026-12-18 04:56)
      var bars = [["single storey: 30 paths with probes", 292676, C.ape],
        ["building, 7 runs with probes (4 storeys each)", 549952, "#3d7aa8"],
        ["building, 22 earthquake records", 488792, "#7fa8c9"]];
      var bx = 1120, bw = 640, tot = 1331420, gb = st(S("g", {}), 2);
      T(bx, 330, "one-step samples in the current training set", "slab", { fill: C.ink }, gb);
      bars.forEach(function (b, i) {
        var y = 370 + i * 110;
        S("rect", { x: bx, y: y, width: bw * b[1] / tot * 1.9, height: 44, fill: b[2] }, gb);
        T(bx + bw * b[1] / tot * 1.9 + 14, y + 31, b[1].toLocaleString("en"), "slab", { fill: C.ink }, gb);
        T(bx, y + 76, b[0], "small", {}, gb);
      });
      Hd("stat", bx, 720, 640, "<b>1.33 M</b>samples, 146 paths. The building storeys are just more training data for the same element.", 3);
      Hd("cap", bx, 850, 680, "Kept out for testing: the uniform pushover, the stg_3 mid record at every scale, Tocopilla ×4, " +
        "and the single-storey paths random, 570 kN, bimoment, varying axial load.", 3);
    }
  });

  // 6. single-storey result
  slides.push({
    kick: "Single storey",
    title: "On paths it never saw, the element follows the detailed model",
    sub: "Closed loop: the network runs on its own forces and damage for the whole path.",
    n: 3,
    build: function () {
      var r = D.single.runs.P_rand, p = plot({ x: 170, y: 300, w: 760, h: 560, xr: [-20, 15], yr: [-200, 200], xt: [-20, -10, 0, 10], yt: [-200, -100, 0, 100, 200],
        xl: "top displacement u_x (mm)", yl: "shear V (kN)", k: 0 });
      draw(svg, pathD(r.ux, r.V_hf, p.X, p.Y), { stroke: C.red, "stroke-width": 3 }, 0, 3.5);
      draw(svg, pathD(r.ux, r.V_ne, p.X, p.Y), { stroke: C.pur, "stroke-width": 2.6 }, 1, 3.5);
      legend(200, 330, [["detailed model", C.red], ["neural element (seed " + r.median_seed + ")", C.pur]], 1);
      Hd("cap", 170, 960, 760, "Random-amplitude path (held out). Error of the plotted seed: " + r.err[r.median_seed].toFixed(2) + ".", 1);
      var rows = [["random", "0.094"], ["570 kN axial", "0.036"], ["bimoment", "0.067"], ["varying axial load", "0.070"]];
      var html = "<tr><th>Held-out path</th><th>shear error</th></tr>" + rows.map(function (q) { return "<tr><td>" + q[0] + "</td><td class='n'>" + q[1] + "</td></tr>"; }).join("");
      var tb = Hd("", 1100, 310, 520, "<table class='tb' style='position:static;width:520px'>" + html + "</table>", 2); tb.style.position = "absolute";
      K(1100, 590, "e_V = \\dfrac{\\mathrm{rms}(V_{NE} - V_{HF})}{\\mathrm{rms}(V_{HF})}", "sm", 2);
      Hd("cap", 1100, 680, 700, "Mean of 3 seeds. Element: 4 layers × 256, 12 damage features.", 2);
      Hd("stat pur", 1100, 760, 300, "<b>5 of 5</b>at-rest tests, with the small-step spring", 3);
      Hd("stat pur", 1440, 760, 340, "<b>8.7 %</b>error on cyclic peak strength", 3);
    }
  });

  // 7. HF uncertainty
  slides.push({
    kick: "The reference itself",
    title: "Under earthquakes, the detailed model is not exact either",
    sub: "One motion (stg_3 mid ×1), three time steps: roof displacement of the 4-storey building.",
    n: 3,
    build: function () {
      var d = D.dtc, p = plot({ x: 170, y: 300, w: 1080, h: 560, xr: [0, 8], yr: [-30, 30], xt: [0, 1, 2, 3, 4, 5, 6, 7, 8], yt: [-30, -15, 0, 15, 30],
        xl: "time (s)", yl: "roof displacement (mm)", k: 0 });
      var sh = st(S("rect", { x: p.X(0), y: 300, width: p.X(3) - p.X(0), height: 560, fill: "rgba(24,77,118,0.07)" }), 2);
      svg.insertBefore(sh, p.g.nextSibling);
      draw(svg, pathD(d.t, d.old, p.X, p.Y), { stroke: C.faint, "stroke-width": 2.5 }, 0, 3);
      draw(svg, pathD(d.t, d.dt2, p.X, p.Y), { stroke: C.ape, "stroke-width": 2.5 }, 1, 3);
      draw(svg, pathD(d.t, d.dt4, p.X, p.Y), { stroke: C.red, "stroke-width": 2.5 }, 2, 3);
      legendH(840, 958, [["step Δt", C.faint], ["Δt / 2", C.ape], ["Δt / 4", C.red]], 0);
      var c = d.check_old_dt2, win = [["0–2 s", c["0-2"], 0, 2], ["2–4 s", c["2-4"], 2, 4], ["4–6 s", c["4-6"], 4, 6]];
      var g = st(S("g", {}), 1);
      win.forEach(function (w) {
        var x1 = p.X(w[2]) + 6, x2 = p.X(w[3]) - 6;
        S("line", { x1: x1, x2: x2, y1: 285, y2: 285, stroke: C.ape, "stroke-width": 3 }, g);
        T((x1 + x2) / 2, 272, Math.round(w[1] * 100) + " %", "slab mid", { fill: C.ape }, g);
      });
      Hd("note", 170, 985, 1080, "Percent: rms difference between Δt and Δt/2 over each window, divided by the rms response.", 1);
      Hd("cap", 180, 312, 380, "Up to 3 s, halving the step halves the difference: it converges.", 2);
      Hd("stat", 1360, 300, 470, "<b>8 s</b>main test: stg_3 mid ×3. Detailed-model uncertainty: roof 7 %, base shear 14 %", 3);
      Hd("stat", 1360, 470, 470, "<b>12 s</b>second test: Tocopilla ×4. Roof 6 %, base shear 16 %", 3);
      Hd("stat", 1360, 610, 470, "<b>3 s</b>stg_3 mid ×1: scored only this far", 3);
      Hd("caveat", 1360, 760, 450, "Differences between models smaller than these mean nothing.", 3);
    }
  });

  // 8. building tests
  slides.push({
    kick: "Four-storey building",
    title: "Pushover: yes. Strong earthquakes: not yet",
    sub: "Four elements stacked into the building and run by the same solver.",
    n: 2,
    build: function () {
      var b = D.bld, P = plot({ x: 170, y: 300, w: 640, h: 330, xr: [0, 80], yr: [0, 300], xt: [0, 20, 40, 60, 80], yt: [0, 100, 200, 300],
        xl: "roof displacement (mm)", yl: "base shear (kN)", k: 0 });
      draw(svg, pathD(b.push.uH, b.push.vH, P.X, P.Y), { stroke: C.red, "stroke-width": 4 }, 0, 2);
      b.push.seeds.forEach(function (s) {
        draw(svg, pathD(s.u, s.v, P.X, P.Y), { stroke: C.pur, "stroke-width": 2.5, opacity: 0.85 }, 0, 2.5);
      });
      legend(560, 560, [["detailed model", C.red], ["4 NEs, 3 seeds", C.pur]], 0);
      Hd("cap", 840, 330, 200, "Held-out uniform pushover. Base-shear error 3.3 / 3.4 / 5.3 %", 0);
      var E = plot({ x: 1170, y: 300, w: 640, h: 330, xr: [0, 6], yr: [-40, 40], xt: [0, 1, 2, 3, 4, 5, 6], yt: [-40, -20, 0, 20, 40],
        xl: "time (s)", yl: "roof (mm)", k: 1 });
      var sh = st(S("rect", { x: E.X(0), y: 300, width: E.X(3) - E.X(0), height: 330, fill: "rgba(24,77,118,0.07)" }), 1);
      svg.insertBefore(sh, E.g.nextSibling);
      var th = [], rh = []; for (var i = 0; i < b.eq.t_hf.length; i++) if (b.eq.t_hf[i] <= 6) { th.push(b.eq.t_hf[i]); rh.push(b.eq.roof_hf[i]); }
      draw(svg, pathD(th, rh, E.X, E.Y), { stroke: C.red, "stroke-width": 3 }, 1, 2.5);
      b.eq.seeds.forEach(function (s) {
        draw(svg, pathD(s.t, s.roof, E.X, E.Y), { stroke: C.pur, "stroke-width": 2.2, opacity: 0.85 }, 1, 2.5);
        var n = s.t.length - 1, gx = st(S("g", {}), 1);
        gx.style.transitionDelay = "2.4s";
        T(E.X(s.t[n]), E.Y(s.roof[n]) + 8, "×", "slab mid", { fill: C.pur, "font-size": 30 }, gx);
      });
      Hd("cap", 1180, 308, 360, "stg_3 mid ×1 (p4). Shaded: where the reference holds.", 1);
      var R = D.status.rows, hd = "<tr><th>element</th><th></th><th>pushover error</th><th>×1, to 3 s</th><th>×3, to 8 s</th><th>Tocopilla ×4, to 12 s</th></tr>";
      var body = R.map(function (r) {
        if (r.pending && !r.push) return "<tr class='pend'><td><b>" + r.m + "</b></td><td>" + r.what + "</td><td colspan='4'>" + r.note + "</td></tr>";
        function c(v) { var m = /^(\d) of (\d)/.exec(v); return "<td class='" + (m && m[1] === m[2] ? "ok" : "bad") + "'>" + v + "</td>"; }
        return "<tr" + (r.prov ? " class='prov'" : "") + "><td><b>" + r.m + (r.prov ? "*" : "") + "</b></td><td>" + r.what + "</td><td class='n'>" + r.push + "</td>" + c(r.x1) + c(r.x3) + c(r.toc) + "</tr>";
      }).join("");
      var t = Hd("", 170, 730, 1640, "<table class='tb' style='position:static;width:1640px'>" + hd + body + "</table>", 2); t.style.position = "absolute";
      Hd("note", 170, 985, 1640, "Bounded seeds of 3. p4 and p5b runs that leave stop at " + D.status.stop_x3 + " (×3) and " + D.status.stop_toc + " (Tocopilla); p6 stop times in brackets. † Seed 2's pushover stopped at increment 18 of 29. As of " + D.status.asof + ".", 2);
    }
  });

  // 9. what we tried
  slides.push({
    kick: "What we tried",
    title: "What we tried, and what it taught us",
    sub: "Each idea was tested against criteria written down before the result.",
    n: 5,
    build: function () {
      var cards = [
        ["Damage memory", "None", "open", "open", "About as good on unseen paths: 0.081 / 0.056 / 0.133 / 0.110. But nothing tells a damaged wall from a new one. Still open."],
        ["Damage memory", "12 lower-zone features", "std", "in use", "The single-storey element: 0.094 / 0.036 / 0.067 / 0.070. At rest 5 of 5."],
        ["Damage memory", "Crack width + crushing", "no", "not adopted", "Physically clearer, but the criteria were not met: 0.102 / 0.045 / 0.062 / 0.093."],
        ["Damage memory", "Running maximum", "no", "not adopted", "$s_1 = \\max(s_0, g)$. Best single-storey errors (0.059 / 0.034 / 0.066 / 0.092), but one depth diverged in 8 of 18 building histories."],
        ["Integration", "Neural ODE", "no", "not adopted", "$\\dot Q = g_\\theta\\,|\\dot q|$ over 4 substeps. Works only at the training step: 2× or 5× steps fail. 4.5× the cost."],
        ["Training", "Force loss on solver steps (p6)", "no", "not adopted", "Trains on the loop where the element's own force error feeds back. 3 seeds: helps the random path slightly (3 of 3 seeds), no pass or fail changes. Records still diverge by 1.7 s. Single storey 0.175 / 0.070 / 0.146 / 0.178."]
      ];
      cards.forEach(function (c, i) {
        var x = 96 + (i % 3) * 594, y = 290 + Math.floor(i / 3) * 300;
        Hd("card", x, y, 540, "<div class='k'>" + c[0] + "</div><h3>" + c[1] + "</h3><span class='chip " + c[2] + "'>" + c[3] + "</span><p>" + c[4] + "</p>", i);
      });
      Hd("note", 96, 900, 1700, "Shear error on the held-out paths random / 570 kN / bimoment / varying axial load, closed loop, mean of 3 seeds.", 0);
      Hd("cap", 96, 945, 1700, "<b class='nl'>Running now:</b> noise regularization of the rollout (p6n03, p6n10), a diagnosis of gradient flow through the rollout, and a second neural-ODE round.", 5);
    }
  });

  // 10. short-span cyclic tests
  slides.push({
    kick: "New data, 18 December",
    title: "Short shear spans, and the bimoment at the bottom edge",
    sub: "Four cyclic tests of one storey, shear span 0.25 and 0.5 m, with the bottom edge recorded.",
    n: 2,
    build: function () {
      var c = D.cs, p = plot({ x: 170, y: 300, w: 640, h: 520, xr: [-25, 25], yr: [-500, 500], xt: [-20, -10, 0, 10, 20], yt: [-400, -200, 0, 200, 400],
        xl: "top displacement u_x (mm)", yl: "shear V (kN)", k: 0 });
      draw(svg, pathD(c.ux, c.V, p.X, p.Y), { stroke: C.red, "stroke-width": 2 }, 0, 4);
      Hd("cap", 170, 920, 640, "N = 190 kN, span 0.25 m: no strength loss up to 20 mm.", 0);
      var n = c.Bt.length, xs = []; for (var i = 0; i < n; i++) xs.push(i * 2);
      var q = plot({ x: 1000, y: 300, w: 820, h: 300, xr: [0, 2200], yr: [-200, 600], xt: [0, 500, 1000, 1500, 2000], yt: [-200, 0, 200, 400, 600],
        xl: "step", yl: "bimoment (kN)", k: 1 });
      draw(svg, pathD(xs, c.Bb, q.X, q.Y), { stroke: C.ape, "stroke-width": 2 }, 1, 3);
      draw(svg, pathD(xs, c.Bt, q.X, q.Y), { stroke: C.ink, "stroke-width": 2 }, 1, 3);
      legend(1030, 320, [["bottom edge B_b", C.ape], ["top edge B_t", C.ink]], 1);
      Hd("stat", 1000, 720, 400, "<b>1.0–2.1 ×</b>bottom bimoment against top (rms, 4–8 mm)", 2);
      Hd("stat", 1440, 720, 400, "<b>≤ 0.033 mm</b>bottom warping up to 20 mm; 2–15 % of the top (4–8 mm)", 2);
      Hd("cap", 1000, 860, 820, "Peak shear 407 / 343 / 465 / 382 kN in the four tests. Storey 4, with the shortest spans, fails first in the building: " +
        "these are the first short-span cyclic data. They enter the second p6 round.", 2);
    }
  });

  // 11. next
  slides.push({
    kick: "Next",
    title: "Where we go from here",
    sub: "Proposed; the order is open.",
    n: 4,
    build: function () {
      var items = [
        ["Make the rollout robust: noise regularization (p6n03, p6n10) and a gradient-flow diagnosis", "Running. The force loss (p6) was not adopted: no pass or fail changed."],
        ["Second round: short-span tests and the bottom bimoment of every single-storey path", "30 reruns that record the bottom edge: 22 packed (13:20), the rest running."],
        ["Pass the earthquake tests: stg_3 ×3 to 8 s, Tocopilla ×4 to 12 s", "No element stays bounded on either yet."],
        ["Choose the damage memory", "None, 12 features, crack width or running maximum."],
        ["A longer cyclic test, to reach strength loss", "No drop up to 20 mm so far. Waiting for a decision."]
      ];
      items.forEach(function (it, i) {
        Hd("tk", 160, 300 + i * 128, 1500, "<span>" + (i + 1) + "</span>" + it[0] + "<small>" + it[1] + "</small>", i);
      });
    }
  });

  // ---------- engine ----------
  function maxStep(i) { return slides[i].n || 0; }
  function apply(k, instant) {
    if (instant) deck.classList.add("instant");
    var els = deck.querySelectorAll("[data-step]");
    for (var i = 0; i < els.length; i++) {
      var e = els[i], on = +e.getAttribute("data-step") <= k;
      e.classList.toggle("on", on);
      if (e.classList.contains("draw")) {
        var L = +e.getAttribute("data-len");
        if (instant) e.style.transition = "none";
        e.style.strokeDashoffset = on ? 0 : L;
      }
    }
    if (instant) { void deck.offsetWidth; deck.classList.remove("instant"); deck.querySelectorAll("path.draw").forEach(function (p) { p.style.transition = ""; }); }
  }
  function go(i, k, instant) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    var s = slides[i];
    svg.innerHTML = ""; txt.innerHTML = "";
    el("kick").innerHTML = s.kick || ""; el("title").innerHTML = s.title || ""; el("sub").innerHTML = s.sub || "";
    deck.setAttribute("data-slide", i);
    s.build();
    deck.querySelectorAll("path.draw").forEach(function (p) {
      var L = Math.ceil(p.getTotalLength()) + 2;
      p.setAttribute("data-len", L);
      p.style.strokeDasharray = L + " " + L;
    });
    cur = i; step = k;
    apply(-1, true);
    if (instant) apply(k, true); else requestAnimationFrame(function () { requestAnimationFrame(function () { apply(k, false); }); });
    var bar = el("bar"); if (instant) bar.style.transition = "none";
    bar.style.width = (100 * i / (slides.length - 1)) + "%";
    if (instant) { void bar.offsetWidth; bar.style.transition = ""; }
    el("counter").textContent = (i + 1) + " / " + slides.length;
    if (location.hash !== "#" + (i + 1)) history.replaceState(null, "", "#" + (i + 1));
  }
  function next() {
    if (step < maxStep(cur)) { step++; apply(step, false); }
    else if (cur < slides.length - 1) go(cur + 1, 0, false);
  }
  function prev() {
    if (step > 0) { step--; apply(step, true); }
    else if (cur > 0) go(cur - 1, maxStep(cur - 1), true);
  }
  document.addEventListener("keydown", function (e) {
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].indexOf(e.key) >= 0) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].indexOf(e.key) >= 0) { e.preventDefault(); prev(); }
    else if (e.key === "Home") go(0, 0, false);
    else if (e.key === "End") go(slides.length - 1, maxStep(slides.length - 1), true);
  });
  deck.addEventListener("click", function (e) { if (e.clientX < innerWidth * 0.15) prev(); else next(); });
  window.addEventListener("hashchange", function () {
    var n = parseInt(location.hash.slice(1), 10);
    if (n && n - 1 !== cur) go(n - 1, 0, false);
  });
  window.addEventListener("resize", fit);
  function loop(now) {
    var s = slides[cur];
    if (s.tick) s.tick((now - t0) / 1000, step);
    requestAnimationFrame(loop);
  }
  // ?all=1 shows every step at once (for screenshots / print)
  var all = /[?&]all=1/.test(location.search);
  fit();
  var start = parseInt(location.hash.slice(1), 10) || 1;
  function boot() {
    go(start - 1, all ? maxStep(start - 1) : 0, all);
    requestAnimationFrame(loop);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
})();
