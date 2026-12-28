---
title: "Performance"
description: "Every number in this report comes from bench/ledger.jsonl, the append-only measurement ledger."
type: how-to
sidebar:
  order: 6
---
Every number in this report comes from `bench/ledger.jsonl`, the append-only measurement ledger.
Citations are `L<n>` (1-based line of the ledger as of 2026-12-26), and each row carries its date.
The guarded floors/ceilings are in `bench/slo.toml`.

## Environment

- Host: `mac-mini-2`, macOS arm64.
- Toolchain: Blood 0.0.23 for the ledger rows below (the workspace pin is now 0.0.26).
- Modes: `release` (`blood run --release fibrine.obs.main`), `debug-vm`
  (`blood run fibrine.obs.main`), and `test-native` (`blood test`, native engine).
- Workloads: `fibrine.obs` merge bench, `fibrine.text` perf tests, `fibrine.verify` proofs.

## OR-Set merge throughput

`OrSet.merge` at `n = 200` over two 200-dot replicas; the deterministic checksum is 3200 on every
row (`checksum` in the ledger).

| Date | Mode | ops/s | Note | Ledger |
|---|---|---|---|---|
| 2026-12-25 | release | 31 823 | baseline | L2 |
| 2026-12-25 | debug-vm | 1 915 | baseline | L1 |
| 2026-12-26 | release | 21 787 | before the complexity pass | L13 |
| 2026-12-26 | release | **492 307** | after, **22.59×** | L13 |
| 2026-12-26 | debug-vm | 1 915 | before | L14 |
| 2026-12-26 | debug-vm | **13 050** | after, **6.82×** | L14 |

The 2026-12-25 release baseline (31 823 ops/s) and the 2026-12-26 "before" column (21 787 ops/s)
are both kept: the 12-26 row compares against the run immediately preceding the complexity pass
on the same host. What changed: `OrSet.merge` is a linear two-pointer union over the sorted-by-dot
invariants (note on L13), `OpLog.append`/`OpLog.merge` binary-search and linearly merge, and the
text replicas take a canonical-equivalent fast path for sequential edits.

## Text insertion timings (test-native)

All rows in this section are `test-native`, single-character edits, 2026-12-26, same host. Each
workload starts from a replica seeded with `"abcdefghijklmnopqrst"` (20 visible characters) and
then grows/edits it; `n` is the resulting visible length.

### Fugue — append at the visible end (L4–L6)

| n | before | after | speedup | Ledger |
|---|---|---|---|---|
| 100 | 5 302 500 ns (5.30 ms) | 479 750 ns (0.48 ms) | 11.05× | L4 |
| 500 | 384 541 667 ns (384.54 ms) | 10 300 042 ns (10.30 ms) | 37.33× | L5 |
| 1000 | 6 125 068 833 ns (6 125.07 ms) | 41 745 750 ns (41.75 ms) | 146.72× | L6 |

### Fugue — prepend at index 0

First pass, canonical rebuild removed for prepends (L7–L9):

| n | before | after | speedup | Ledger |
|---|---|---|---|---|
| 100 | 8 003 417 ns (8.00 ms) | 2 349 000 ns (2.35 ms) | 3.41× | L7 |
| 500 | 697 379 417 ns (697.38 ms) | 109 661 959 ns (109.66 ms) | 6.36× | L8 |
| 1000 | 10 584 312 583 ns (10 584.31 ms) | 477 923 000 ns (477.92 ms) | 22.15× | L9 |

Then the front-insert fast path, whose "before" is the previous pass's "after" (L15–L17):

| n | before | after | speedup | Ledger |
|---|---|---|---|---|
| 100 | 2 349 000 ns (2.35 ms) | 730 542 ns (0.73 ms) | 3.22× | L15 |
| 500 | 109 661 959 ns (109.66 ms) | 14 946 125 ns (14.95 ms) | 7.34× | L16 |
| 1000 | 477 923 000 ns (477.92 ms) | 39 330 875 ns (39.33 ms) | 12.15× | L17 |

### Fugue — seeded random-position edits (L10–L12)

The ledger's `n` includes the 20 seed characters (`L10` note: "100 seeded random-position
single-char inserts"), so `n = 120 / 520 / 1020` are 100 / 500 / 1000 edits.

| n (edits) | before | after | speedup | Ledger |
|---|---|---|---|---|
| 120 (100) | 18 149 458 ns (18.15 ms) | 3 773 917 ns (3.77 ms) | 4.81× | L10 |
| 520 (500) | 778 521 208 ns (778.52 ms) | 151 985 958 ns (151.99 ms) | 5.12× | L11 |
| 1020 (1000) | 12 633 973 250 ns (12 633.97 ms) | 587 311 375 ns (587.31 ms) | 21.51× | L12 |

Then the mid-document insert fast path, whose "before" is a fresh baseline just before that pass
and whose "after" is the median of five runs (L22–L24):

| n (edits) | before | after | speedup | Ledger |
|---|---|---|---|---|
| 120 (100) | 4 603 917 ns (4.60 ms) | 1 580 375 ns (1.58 ms) | 2.91× | L22 |
| 520 (500) | 132 664 500 ns (132.66 ms) | 26 795 125 ns (26.80 ms) | 4.95× | L23 |
| 1020 (1000) | 505 161 500 ns (505.16 ms) | 75 786 250 ns (75.79 ms) | 6.67× | L24 |

What changed: when the new node's id is greater than every existing id (true for local edits,
whose Lamport id is fresh) and no existing node references it as an origin, it is the first among
its siblings. The tree rule then places it directly after its left origin (first right child), or
at the front (first left child / first root), so `Fugue.integrate` inserts with one vector shift
instead of calling `fugue_canonical`. The precondition is verified during the single scan; any
other case still falls back to the canonical rebuild, and a seeded regression test compares the
fast path against the rebuild under random origins.

### RGA — seeded random-position edits (L25–L27)

RGA local inserts already take the greater-than-max fast path (insert directly after the origin),
so no library change was needed; these rows add the measurement.

| n (edits) | after | Ledger |
|---|---|---|
| 120 (100) | 430 625 ns (0.43 ms) | L25 |
| 520 (500) | 6 563 083 ns (6.56 ms) | L26 |
| 1020 (1000) | 28 516 166 ns (28.52 ms) | L27 |

### RGA — append at the visible end (L18–L20)

| n | before | after | speedup | Ledger |
|---|---|---|---|---|
| 100 | 1 897 750 ns (1.90 ms) | 433 750 ns (0.43 ms) | 4.38× | L18 |
| 500 | 368 317 417 ns (368.32 ms) | 8 891 917 ns (8.89 ms) | 41.42× | L19 |
| 1000 | 4 626 638 917 ns (4 626.64 ms) | 43 972 708 ns (43.97 ms) | 105.22× | L20 |

### RGA — prepend at index 0 (L21)

| n | after | Ledger |
|---|---|---|
| 1000 | 33 500 416 ns (33.50 ms) | L21 |

L21 records only the `after` value for the front-insert fast path; there is no `before_ns` on that
line.

## Convergence proofs

| Date | Verdict | Models | Wall time | Ledger |
|---|---|---|---|---|
| 2026-12-25 | `Proof.Proved` | 6 | 24 s | L3 |

L3 is the six-model `proofs.core` run (`blood test -k 'convergence proof' fibrine.verify`). The
`fibrine.verify` package has grown since then (the README now lists ten proved models); the ledger
has not been re-timed for the larger set, so 24 s is the six-model measurement only.

## SLO gates (`bench/slo.toml`)

| Gate | Metric | Bound | Measured | Source |
|---|---|---|---|---|
| `merge` | OR-Set merge ops/s (release) | floor 1 000, target 30 000 | 492 307 | L13 |
| `merge_debug` | OR-Set merge ops/s (debug-vm) | floor 100 | 13 050 | L14 |
| `proofs` | six convergence models, wall seconds | ceiling 60 | 24 | L3 |
| `fugue_append_1000` | FugueReplica.append to 1000 chars, ns | ceiling 500 000 000 | 41 745 750 | L6 |
| `fugue_prepend_1000` | FugueReplica.prepend to 1000 chars, ns | ceiling 2 000 000 000 | 39 330 875 | L17 |
| `fugue_random_1000` | FugueReplica, 1000 seeded random edits, ns | ceiling 500 000 000 | 75 786 250 | L24 |
| `rga_append_1000` | TextReplica.append to 1000 chars, ns | ceiling 500 000 000 | 43 972 708 | L20 |
| `rga_prepend_1000` | TextReplica.prepend to 1000 chars, ns | ceiling 500 000 000 | 33 500 416 | L21 |
| `rga_random_1000` | TextReplica, 1000 seeded random edits, ns | ceiling 500 000 000 | 28 516 166 | L27 |

The `measured` field in `bench/slo.toml` mirrors the latest ledger row for each workload (2026-12-26
text/merge rows, 2026-12-25 proofs row). The bounds are a regression floor/ceiling, not a target:
a measured value above a ceiling (or below a floor) is a gate failure.

## CI coverage

`.github/workflows/ci.yml` runs four jobs on Blood 0.0.26:

- `check` on `ubuntu-latest`: `blood pkg fetch`, `blood check`, `blood lint`, `blood test`.
  (macOS arm64 is verified locally on `mac-mini-2`; the GitHub-hosted macOS runner was
  cancelled on every run before it started, so the matrix is Ubuntu-only.)
- `seeded` on `ubuntu-latest`: `blood pkg fetch`, then `blood test --seeds 0:200`.
- `wasm` on `ubuntu-latest`: installs lld and builds
  `blood build fibrine.wasm.main --target wasm32-unknown-unknown --emit cdylib -o /tmp/fibrine.wasm`.
  Blood 0.0.26 needs a `wasm-ld` matching its LLVM 23 bitcode (see
  `fibrine.wasm/build_notes.md`); the step is marked `continue-on-error` with the expected failure
  mode documented in a comment until the runner image ships a compatible `wasm-ld`.

## Reproduce

```sh
export PATH="$HOME/.blood/bin:$PATH"

# OR-Set merge throughput + deterministic checksum (checksum must be 3200)
blood run --release fibrine.obs.main     # release, compare with [merge]
blood run fibrine.obs.main               # debug VM, compare with [merge_debug]

# Text timings; each perf test prints `ns=...` via dbg
blood test -k 'perf:' fibrine.text --show-output

# Proofs wall time
time blood test -k 'convergence proof' fibrine.verify

# Seeded gates (also the `seeded` CI job)
blood test --seeds 0:200
```

Run them on `mac-mini-2` (or any arm64 host) for numbers comparable to the ledger; absolute times
differ across hosts, so compare ratios and the SLO bounds, not raw nanoseconds.

## Encoding sizes

Measured 2026-12-28 with the `FIBL` v2 codec (agent table + varint delta columns; a scratch probe
in a copy of `fibrine.core`, `fibrine.sync`, `fibrine.store`):

| Log | `encode_log` | `encode_log_compressed` | flat v1 `encode_log` |
|---|---:|---:|---:|
| 200 ops, payloads `op-0`..`op-199` (the `demo30` log) | 1 701 B | 981 B | 5 899 B |
| 1000 ops × 46 B payloads (the RGA insert width) | 49 011 B | 2 368 B | 69 789 B |
| 1000 ops × 67 B payloads (the Fugue insert width) | 70 011 B | 3 350 B | 90 509 B |
| 1000 ops × 4 B payloads | 7 011 B | 375 B | 24 009 B |

The v2 framing is 6 bytes of header + 3 bytes per operation in a single-agent log, against 24 bytes
per operation in v1: −30% on the 46-byte RGA log and −23% on the 67-byte Fugue log. What was left
was mostly payload: each payload repeated the 20-byte `OpId` twice (its own and its origin).

With the v2 text payload codec (record id as context, relative ids, uleb code point) the same
1000-op logs encode to 9 011 B for the RGA insert shape and 13 011 B for the Fugue insert shape;
the 200-op `demo30` log is unchanged at 1 701 B because its payloads are raw bytes, not text ops.
A state snapshot codec is the next lever (see [`benchmarks.md`](/guides/benchmarks//) and the design notes
in STATUS.md).

The store test (`compress_tests.blood`) asserts only a >4× ratio on a repetitive 64-op shape.

## Caveats

- Single host, single wall-clock run per row; no medians, percentiles, or repetition counts are in
  the ledger yet.
- Before/after pairs are same-host, same-toolchain measurements recorded on 2026-12-26; the
  2026-12-25 rows are an earlier baseline, which is why two "before" values exist for the merge
  benchmark.
- The `rga.insert_prepend` row (L21), the `rga.insert_random` rows (L25–L27), and the proofs row
  (L3, six models) are the entries without a same-day before/after pair or an up-to-date model
  count.
- The fugue-random "after" values (L22–L24) are medians of five runs; the other rows are single
  runs. Run-to-run spread on this host was up to ~1.4× at n = 1020.
