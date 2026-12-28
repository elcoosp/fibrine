---
title: "Fuzzing"
description: "Seeded campaigns live here; the coag property campaigns are in docs/coag.md."
type: how-to
sidebar:
  order: 5
---
> Seeded campaigns live here; the coag property campaigns are in [`docs/coag.md`](/guides/coag//).

Date: 2026-12-26. Repository HEAD `2adf6ef` (working tree with concurrent agents), Blood
0.0.23 (`d1b78d0b`, store vintage `ce5d0f30`), macOS arm64 (this campaign predates the 0.0.25 pin). All runs used the default dev
engine and ran one package at a time, sequentially, to keep machine load light. Every campaign
completed; no run was stopped early.

## Summary

- 34 seeded tests across 9 packages (the eight requested packages plus `fibrine.persist`).
- 114,000 seeded test-case executions, all passing, zero failures.
- Total measured wall time: 514.3 s (~8.6 min).
- No bug was found, so no regression test or library change was needed. The only file
  written by this campaign is `docs/fuzzing.md`.
- `blood test --fuzz 30s -k fuzz` does not run seeded `(seed: u64)` tests in 0.0.23: it
  refuses them immediately (see [The `--fuzz` verb](#the---fuzz-verb)).

## Campaign matrix

Each "case" row is one deterministic seed executed against one seeded test. A package row
with `k` suites and `N` seeds therefore executes `k × N` cases. Every row below had
`failed=0` and `refused=0` in the run summary.

### Campaign 1 — seeds `0:1000`

| Package | Suites | Seeds run | Cases | Wall time | Result |
|---|---:|---:|---:|---:|---|
| `fibrine.core` | 1 | 0:1000 | 1,000 | 7.7 s | pass |
| `fibrine.text` | 5 | 0:1000 | 5,000 | 34.7 s | pass |
| `fibrine.doc` | 2 | 0:1000 | 2,000 | 14.5 s | pass |
| `fibrine.sync` | 10 | 0:1000 | 10,000 | 83.7 s | pass |
| `fibrine.store` | 2 | 0:1000 | 2,000 | 8.1 s | pass |
| `fibrine.undo` | 4 | 0:1000 | 4,000 | 18.1 s | pass |
| `fibrine.richtext` | 1 | 0:1000 | 1,000 | 4.1 s | pass |
| `fibrine.verify` | 8 | 0:1000 | 8,000 | 29.8 s | pass |
| `fibrine.persist` | 1 | 0:1000 | 1,000 | 4.9 s | pass |
| **Total** | **34** | | **34,000** | **205.6 s** | **all pass** |

### Campaign 2 — extended seed ranges

Second passes over disjoint seed ranges on the cheap suites (`1000:4000`) and shorter
extensions on the heavier ones (`1000:2000` for `fibrine.text` and `fibrine.verify`,
`1000:1000` for `fibrine.sync`).

| Package | Suites | Seeds run | Cases | Wall time | Result |
|---|---:|---:|---:|---:|---|
| `fibrine.core` | 1 | 1000:4000 | 4,000 | 11.4 s | pass |
| `fibrine.text` | 5 | 1000:2000 | 10,000 | 56.8 s | pass |
| `fibrine.doc` | 2 | 1000:4000 | 8,000 | 26.8 s | pass |
| `fibrine.sync` | 10 | 1000:1000 | 10,000 | 32.1 s | pass |
| `fibrine.store` | 2 | 1000:4000 | 8,000 | 25.9 s | pass |
| `fibrine.undo` | 4 | 1000:4000 | 16,000 | 55.2 s | pass |
| `fibrine.richtext` | 1 | 1000:4000 | 4,000 | 17.5 s | pass |
| `fibrine.verify` | 8 | 1000:2000 | 16,000 | 60.7 s | pass |
| `fibrine.persist` | 1 | 1000:4000 | 4,000 | 22.3 s | pass |
| **Total** | **34** | | **80,000** | **308.7 s** | **all pass** |

### Combined per-package totals

| Package | Suites | Seeds covered | Cases | Wall time | Result |
|---|---:|---|---:|---:|---|
| `fibrine.core` | 1 | 0:5000 | 5,000 | 19.1 s | pass |
| `fibrine.text` | 5 | 0:3000 | 15,000 | 91.5 s | pass |
| `fibrine.doc` | 2 | 0:5000 | 10,000 | 41.3 s | pass |
| `fibrine.sync` | 10 | 0:2000 | 20,000 | 115.8 s | pass |
| `fibrine.store` | 2 | 0:5000 | 10,000 | 34.0 s | pass |
| `fibrine.undo` | 4 | 0:5000 | 20,000 | 73.3 s | pass |
| `fibrine.richtext` | 1 | 0:5000 | 5,000 | 21.6 s | pass |
| `fibrine.verify` | 8 | 0:3000 | 24,000 | 90.5 s | pass |
| `fibrine.persist` | 1 | 0:5000 | 5,000 | 27.2 s | pass |
| **Total** | **34** | | **114,000** | **514.3 s** | **all pass** |

### Seeded suites run

- `fibrine.core/fuzz_tests.blood`: `core fuzz: random local ops converge under random merge schedules`
- `fibrine.text/fuzz_tests.blood`: `text fuzz: random edits under shuffled, duplicated and dropped delivery converge`
- `fibrine.text/fugue_tests.blood`: `fugue: non-interleaving holds for random concurrent blocks`
- `fibrine.text/perf_tests.blood`: `perf: incremental fugue order equals a full canonical rebuild (seeded random edits)`, `perf: incremental rga order equals a full canonical rebuild (seeded random edits)`, `perf: orset merge matches the quadratic reference and is canonical (seeded random states)`
- `fibrine.doc/fuzz_tests.blood`: `doc fuzz: random writes and merges converge with merge laws`
- `fibrine.doc/fuzz_tests2.blood`: `doc fuzz2: seeded random scalars, nested maps and text merge with a last-writer oracle`
- `fibrine.sync/fuzz_tests.blood`: `sync fuzz: missing_ops is exactly the set difference`, `sync fuzz: partial, duplicated and dropped delivery then sync_round converges`, `wire fuzz: random valid sync messages round-trip canonically`, `wire fuzz: every strict prefix of a valid sync message fails Truncated`, `wire fuzz: mutated sync frames fail cleanly or re-encode canonically`, `wire fuzz: Fugue op frames round-trip, truncate and reject trailing bytes`, `wire fuzz: mutated Fugue op frames fail cleanly or re-encode canonically`
- `fibrine.sync/wire_fuzz_tests.blood`: `wire hostile: empty, tiny and random buffers fail cleanly`, `wire hostile: random byte buffers never trap and accepted frames re-encode canonically`
- `fibrine.sync/state_vector.blood`: `sync: oplog append and merge match the sorted reference (seeded random logs)`
- `fibrine.store/fuzz_tests.blood`: `store fuzz: random logs round-trip canonically`, `store fuzz: adversarial decode inputs fail cleanly`
- `fibrine.undo/fuzz_tests.blood`: `undo fuzz: random edits, undos and redos keep text and stacks consistent`, `undo fuzz: rga random local edits, remote merges, undos and redos stay consistent`, `undo fuzz: fugue random local edits, remote merges, undos and redos stay consistent`
- `fibrine.undo/fuzz_tests2.blood`: `undo fuzz2: seeded fugue undo/redo with remote merges and redo clearing`
- `fibrine.richtext/fuzz_tests.blood`: `richtext fuzz: random mark, insert, delete and merge schedules on two replicas converge`
- `fibrine.verify/differential_tests.blood`: `differential: encode_log matches a naive cell-by-cell encoder`, `differential: decode_log(encode_log(log)) matches the naive cell-by-cell round-trip`, `differential: missing_ops matches the naive state-vector scan`, `differential: Rga.merge matches naive sequential integration in id order`, `differential: OrSet.merge matches the union/tombstone-filter oracle`, `differential: Fugue.merge matches incremental tree-rule integration in id order`
- `fibrine.verify/mutation_undo_tests.blood`: `undo invariants: seeded RGA undo/redo round-trip and tombstone cleanup`, `undo invariants: seeded Fugue undo/redo round-trip and tombstone cleanup`
- `fibrine.persist/fuzz_tests.blood`: `persist fuzz: seeded random logs round-trip through save/load`

## Failures found

None. Every seeded test passed for every seed in both campaigns (114,000 / 114,000 cases),
with `failed=0` and `refused=0` in every package summary. No minimal reproduction exists
because no failure was observed; nothing was fixed and no regression test was added.

## The `--fuzz` verb

In Blood 0.0.23 the fuzz mode does not pick up seeded `(seed: u64)` tests. Both forms were
tried on `fibrine.core` and exited immediately with `refused=1` (exit status 0):

```
$ blood test --fuzz 30s -k fuzz --format=compact fibrine.core
query-v2 test scope=declarations
refused fuzz: no matching tests
listed=0 picked=0 executed=0 passed=0 failed=0 skipped=1 refused=1

$ blood test --fuzz 30s --format=compact fibrine.core
query-v2 test scope=declarations
refused : no matching tests
listed=0 picked=0 executed=0 passed=0 failed=0 skipped=9 refused=1
```

This is a tool-mode limitation, not a test failure; the seeded campaigns above are driven
with `--seeds`.

## Repro commands

From the repository root, with Blood 0.0.23 on `PATH`:

```sh
export PATH="$HOME/.blood/bin:$PATH"
cd /Users/adm/Documents/Repos/fibrine

# Campaign 1: 0:1000 for every package
blood test --seeds 0:1000 fibrine.core
blood test --seeds 0:1000 fibrine.text
blood test --seeds 0:1000 fibrine.doc
blood test --seeds 0:1000 fibrine.sync
blood test --seeds 0:1000 fibrine.store
blood test --seeds 0:1000 fibrine.undo
blood test --seeds 0:1000 fibrine.richtext
blood test --seeds 0:1000 fibrine.verify
blood test --seeds 0:1000 fibrine.persist

# Campaign 2: disjoint extended ranges
blood test --seeds 1000:4000 fibrine.core
blood test --seeds 1000:2000 fibrine.text
blood test --seeds 1000:4000 fibrine.doc
blood test --seeds 1000:1000 fibrine.sync
blood test --seeds 1000:4000 fibrine.store
blood test --seeds 1000:4000 fibrine.undo
blood test --seeds 1000:4000 fibrine.richtext
blood test --seeds 1000:2000 fibrine.verify
blood test --seeds 1000:4000 fibrine.persist

# --fuzz mode refusal (expected in 0.0.23)
blood test --fuzz 30s -k fuzz fibrine.core
blood test --fuzz 30s fibrine.core
```

`--format=compact` was used during the run only to keep output small; it does not change
which tests or seeds execute.
