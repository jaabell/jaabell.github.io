window.NE = window.NE || {};
// Building tests of the element rounds. Typed by hand from docs/logs/ne-assembly.md (2026-12-15 p5 entries;
// 2026-12-18 05:50 baseline on the _dt4 tests; per-seed p6/p6r table and 14:25 "p6 round complete", checked by the
// orchestrator with asm_p6_table.py; docs/LOG.md 14:55) and the models table of docs/LEDGER.md.
// p6 per seed: push 0.023/0.040/0.044 (s2 stopped at increment 18 of 29; mean 0.036, B4 fails); x1 roof 0.64/0.75/0.70, all bounded;
//   x3 stop 1.55/1.72/1.52 s; Tocopilla 1.17/0.90/1.01 s.
// p6r per seed: push 0.055/0.040/0.027 (mean 0.040); x1 s0 diverges 2.12 s, s1/s2 bounded (roof 0.85); x3 0.87/1.38/1.38 s; Tocopilla 1.03/1.04/1.10 s.
NE.status = {
  asof: "18 December 2026, 14:55",
  rows: [
    { m: "p4", what: "building data, 50-step rollout", push: "0.033 / 0.034 / 0.053", x1: "3 of 3", x3: "0 of 3", toc: "0 of 3" },
    { m: "p5b", what: "+ rollout on the damage", push: "0.071 / 0.078 / 0.024", x1: "3 of 3", x3: "0 of 3", toc: "0 of 3" },
    { m: "p6r", what: "one element, all data", push: "0.055 / 0.040 / 0.027", x1: "2 of 3", x3: "0 of 3 (0.9–1.4 s)", toc: "0 of 3 (1.0–1.1 s)" },
    { m: "p6", what: "+ force loss on the solver's own steps", push: "0.023 / 0.040 / 0.044†", x1: "3 of 3 (roof 0.64–0.75)", x3: "0 of 3 (1.5–1.7 s)", toc: "0 of 3 (0.9–1.2 s)" }
  ],
  // diverging p4/p5b runs stop at (log 09:15): x3 1.3-2.9 s, Tocopilla x4 0.9-1.8 s
  stop_x3: "1.3–2.9 s", stop_toc: "0.9–1.8 s",
  single: { p6: [0.175, 0.070, 0.146, 0.178], p6r: [0.202, 0.067, 0.146, 0.170] }
};
