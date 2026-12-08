# Diagnosis: code smells in the starter (commit "Add assignment 6 starter code")

Line numbers refer to the starter version of each file. Lint evidence is in `before-lint.txt`.

| # | Smell | Location (starter) | Evidence |
|---|-------|--------------------|----------|
| S1 | Duplicated logic (date parsing / elapsed hours) | `src/format.js:2-9` and `src/week.js:6-13` | Both files build two `Date`s, repeat the same `Number.isNaN(...getTime())` guard and divide by `3600000`. ESLint: `no-magic-numbers` 3600000 at `format.js:9:68` and `week.js:13:40`. |
| S2 | Long function | `src/report.js:28-120` (`buildMaintenanceReport`) | One function validates, counts statuses, assigns priority, sorts and formats text. ESLint: 81 lines (max 40), 44 statements (max 18), complexity 17 (max 6) at `report.js:28:8`. |
| S3 | Hard-coded policy values | `src/report.js:4-10` (status ranks), `src/report.js:12-26` (labels), `src/report.js:68` (`72`), `src/report.js:70` (`24`), `src/report.js:79` (`3 / 2 / 1`), `src/week.js:13` (`24`) | Business rules (escalation and overdue thresholds, priority ranks, display labels) are buried in code. ESLint: `no-magic-numbers` at `report.js:68:23`, `report.js:70:51`, `report.js:79:36`, `week.js:13:51`. |
| S4 | Unclear names and tangled branching | `src/report.js:33` (`d`), `src/report.js:34` (`n`), `src/report.js:65-74` (`x`), `src/report.js:13` (`st`), `src/week.js:6-7` (`a`, `b`), `src/report.js:43-58` (if/else counter chain), `src/report.js:79` (nested ternary) | Single-letter names hide meaning; the priority rule is an anonymous if/else chain that assigns `x` twice to `"HIGH"`. |
