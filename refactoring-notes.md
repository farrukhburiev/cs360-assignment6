# CS360 Assignment 6: Refactoring notes

## 1. Process

| Step | What I did | Evidence |
|------|------------|----------|
| Baseline | Put the starter under git on `main`, created the `refactor` branch, then saved the lint, test and CLI output before changing any code. | `evidence/before-lint.txt`, `evidence/before-test.txt`, `evidence/before-cli.txt` |
| Diagnosis | Used the ESLint warnings as the first evidence, then read the code to find the four required smells and record their exact lines. | `evidence/smells.md`, section 2 below |
| Refactoring | Made one structural change per commit and ran `npm test` and `npm start` after every commit, comparing the CLI output with the baseline. | `git log`, section 3 below |
| Verification | Saved the final lint, test and CLI output, diffed the CLI output against the baseline, and compared the original and refactored code on 20,000 random inputs. | `evidence/after-*.txt`, `evidence/cli-comparison.txt` |

**Static analysis** checks source code without running it. A **code smell** marks a likely maintenance problem, often without being a bug. **Refactoring** changes internal structure while keeping observable behaviour the same.

### Lint before and after

| Rule | Before | After |
|------|--------|-------|
| `max-lines-per-function` (40) | `buildMaintenanceReport`: 81 lines | 0 warnings (longest function is 21 lines) |
| `max-statements` (18) | `buildMaintenanceReport`: 44 statements | 0 warnings |
| `complexity` (6) | `buildMaintenanceReport`: 17 | 0 warnings |
| `no-magic-numbers` | 6 warnings (`3600000` twice, `72`, `24` twice, `3`) | 0 warnings |
| **Total** | **9 warnings** | **0 warnings** |

## 2. Smells found (starter line numbers)

| # | Smell | Where | Why it is a problem |
|---|-------|-------|---------------------|
| S1 | Duplicated logic | `src/format.js:2-9` and `src/week.js:6-13` | Both files parse two dates, repeat the same invalid-date check and divide by `3600000`. A fix to date handling would have to be made twice. |
| S2 | Long function | `src/report.js:28-120` `buildMaintenanceReport` | One function validates, counts, assigns priority, sorts and formats (81 lines, 44 statements, complexity 17). None of these steps can be read, tested or changed on its own. |
| S3 | Hard-coded policy values | `src/report.js:4-10` ranks, `12-26` labels, `68` (`72`), `70` (`24`), `79` (`3/2/1`), `src/week.js:13` (`24`) | Business rules are scattered through the code as unnamed numbers. Changing the overdue window means editing two files and guessing which `24` means what. |
| S4 | Unclear names and branching | `src/report.js:33` `d`, `34` `n`, `65-74` `x`, `13` `st`; `src/week.js:6-7` `a`, `b`; if/else counter chain `43-58`; nested ternary `79` | Single-letter names hide meaning. The priority rule is an anonymous if/else chain that sets `x = "HIGH"` in two branches. |

## 3. Refactors

### RF-01: Remove duplicated date logic (commit `67bbc4d`)
- **Smell:** S1.
- **Change:** Added `src/time.js` with one helper, `elapsedHours(startText, endText)`. It parses both dates, returns `NaN` for an invalid date and converts milliseconds with the named constant `MS_PER_HOUR`. `hoursSince` (format.js) and `isOverdueFor` (week.js) now both call it.
- **Why behaviour is unchanged:** `hoursSince` still applies `Math.max(0, Math.floor(...))`, and `isOverdueFor` still compares the raw hours with `>=`, exactly as before.
- **Benefit:** Date parsing and validation live in one place. The `3600000` magic number is gone.

### RF-02: Split `buildMaintenanceReport` (commits `ce7ebda`, `5b857b2`, `2c4781f`, `99902cf`)
- **Smell:** S2.
- **Change:** Four extractions, one per commit:
  1. **Counting:** `countRequests(requests, nowText)` returns `{ total, statusCounts, overdue }`.
  2. **Priority:** `toReportRow(request, nowText)` validates the date, computes the age and priority and builds the row.
  3. **Sorting:** `compareRows(left, right)` holds the sort order (priority, then age, then status rank).
  4. **Formatting:** `formatSummary`, `formatRow` and `formatReport` build the text.
- `buildMaintenanceReport` is now a 9-line pipeline: validate input → rows → counts → sort → format.
- **Why behaviour is unchanged:** Rows are still built in input order, so an invalid date still throws for the first bad request. `total` equals `requests.length` because the original loop counted every request (it threw on an invalid date before counting). The summary lines come from `STATUS_LABEL` in the same order and with the same text. The output still ends with `trimEnd()`.
- **Benefit:** Every function is short, has one job and passes all lint limits. Each step can be read and tested on its own.

### RF-03: Extract policy values to `src/policy.js` (commit `533149e`)
- **Smell:** S3.
- **Change:** `src/policy.js` now holds `OVERDUE_AFTER_HOURS` (24), `HIGH_PRIORITY_AFTER_HOURS` (72), `MEDIUM_PRIORITY_AFTER_HOURS` (24), `PRIORITY`, `PRIORITY_RANK`, `STATUS_RANK`, `STATUS_LABEL` and `DEFAULT_STATUS_LABEL`. The objects are frozen. `statusLabel` changed from a five-branch if chain to a lookup with the same fallback (`"Open"`). The nested ternary for `priorityRank` became `PRIORITY_RANK[priority]`.
- **Benefit:** Each rule has a name and a comment in one file. A policy change, for example a 48-hour overdue window, is a one-line edit.

### RF-04: Clear names and named priority predicates (commit `56455ff`)
- **Smell:** S4.
- **Change:** `d` → `rows`, `n` → `total`, `x` → `priority`, `item` → `request`/`row`, `age` → `ageHours`, `st` → `status`, `a`/`b` → `start`/`end`. The priority if/else chain became `isHighPriority(request, ageHours)` and `isMediumPriority(request, ageHours)`, used by `priorityFor`. The five separate status counters and their if/else chain became one `statusCounts` object keyed by status.
- **Why behaviour is unchanged:** `impact === "high" || age >= 72` is exactly the union of the two original HIGH branches. Unknown statuses are still counted in `Total` but in no status line, because `Object.hasOwn` guards the increment.
- **Benefit:** The code reads like the policy: "high if high impact or older than 72 hours". No variable needs a comment to explain it.

### Extra tests (commit `7b76322`)
Kept all four starter tests unchanged. Added eight tests:
- the 72-hour and 24-hour priority boundaries and the 23h59m edge;
- rejecting non-array input;
- `elapsedHours`, `hoursSince` and `isOverdueFor` directly.

## 4. Verification

- `npm run lint`: **0 warnings** (it was 9). See `evidence/after-lint.txt`.
- `npm test`: **12/12 pass**: the 4 original tests plus 8 new ones. See `evidence/after-test.txt`.
- `npm start`: the output is **identical** to the baseline (`diff` is empty). See `evidence/cli-comparison.txt`.
- Differential check: the original starter `buildMaintenanceReport` and the refactored one returned the same text, or the same error, on **20,000 random request lists**. The lists included invalid dates, unknown statuses, missing impact and future dates. Result: 0 mismatches.

## 5. Final structure

```
src/
  cli.js      unchanged entry point
  policy.js   thresholds, ranks, labels (RF-03)
  time.js     elapsedHours shared helper (RF-01)
  format.js   hoursSince, formatAge
  week.js     isOverdueFor
  report.js   priority predicates + count / row / sort / format steps (RF-02, RF-04)
```
