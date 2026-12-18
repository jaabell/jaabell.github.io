window.NE = window.NE || {};
// Building tests of the element rounds. Typed by hand from docs/logs/ne-assembly.md (2026-12-15 p5 entries;
// 2026-12-18 05:50 baseline on the _dt4 tests; 2026-12-18 09:15 p6r s0) and the models table of docs/LEDGER.md.
// p6 seed 0 is PROVISIONAL (orchestrator 2026-12-18 ~10:10, from asm_p6_table.py on tensorcruncher; not yet in ne-assembly's log):
// pushover 0.023; x1 to 3 s bounded (roof error 0.64); x3 stops 1.6 s (620/3200); Tocopilla x4 1.2 s (467/4800); single-storey mean 0.127.
// p6r x3 stop: step 347 of 3200 over 8 s = 0.87 s. Seeds 1 and 2 due ~11:50 and ~14:20.
NE.status = {
  asof: "18 December 2026, 10:15",
  rows: [
    { m: "p4", what: "building data, 50-step rollout", push: "0.033 / 0.034 / 0.053", x1: "3 of 3", x3: "0 of 3", toc: "0 of 3" },
    { m: "p5b", what: "+ rollout on the damage", push: "0.071 / 0.078 / 0.024", x1: "3 of 3", x3: "0 of 3", toc: "0 of 3" },
    { m: "p6r", what: "one element, all data (seed 0)", push: "0.055", x1: "0 of 1 (2.1 s)", x3: "0 of 1 (0.9 s)", toc: "0 of 1 (1.0 s)" },
    { m: "p6", what: "+ force loss on the solver's own steps (seed 0)", prov: true, push: "0.023", x1: "1 of 1 (roof 0.64)", x3: "0 of 1 (1.6 s)", toc: "0 of 1 (1.2 s)" }
  ],
  // diverging p4/p5b runs stop at (log 09:15): x3 1.3-2.9 s, Tocopilla x4 0.9-1.8 s
  stop_x3: "1.3–2.9 s", stop_toc: "0.9–1.8 s",
  p6r_single: [0.194, 0.068, 0.127, 0.112]
};
