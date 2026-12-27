# bench

The ledger is `bench/ledger.jsonl`; the gates are `bench/slo.toml`. The full write-up with
per-line citations is [`docs/performance.md`](../docs/performance.md).

## Run

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood run --release fibrine.obs.main     # OR-Set merge throughput + deterministic checksum
blood run fibrine.obs.main               # same workload on the debug VM
blood test -k 'perf:' fibrine.text --show-output   # text perf timings + canonical-equivalence regression tests
time blood test -k 'convergence proof' fibrine.verify   # convergence proofs, wall time
blood test --seeds 0:200                 # seeded gates (the `seeded` CI job)
```

## SLO gates

`bench/slo.toml` is the floor a regression may not cross: a floor on ops/s, ceilings on the
text timings and on the proof wall time. Compare each reproduced measurement — `ops/s` from the
`fibrine.obs` bench, `ns=` from the `fibrine.text` perf tests, wall seconds from `fibrine.verify`
— with the corresponding `floor`/`ceiling`; the `measured` field mirrors the latest ledger row.
The values currently recorded (mac-mini-2, macOS arm64, measured on Blood 0.0.23; the pin is now 0.0.25):

| Gate | Bound | Measured |
|---|---|---|
| `orset.merge` (n = 200, checksum 3200), release | floor 1 000 ops/s (target 30 000) | 492 307 ops/s |
| `orset.merge` (n = 200, checksum 3200), debug VM | floor 100 ops/s | 13 050 ops/s |
| six convergence proofs | ceiling 60 s wall | 24 s |
| Fugue append to 1000 chars | ceiling 500 ms | 41.7 ms |
| Fugue prepend to 1000 chars | ceiling 2 s | 39.3 ms |
| Fugue 1000 seeded random edits | ceiling 500 ms | 75.8 ms |
| RGA append to 1000 chars | ceiling 500 ms | 44.0 ms |
| RGA prepend to 1000 chars | ceiling 500 ms | 33.5 ms |
| RGA 1000 seeded random edits | ceiling 500 ms | 28.5 ms |

## Measurements (2026-12-25, mac-mini-2 macOS arm64, blood 0.0.23)

| Workload | Mode | Result | Ledger |
|---|---|---|---|
| `orset.merge` (n = 200, checksum 3200) | release | 31 823 ops/s | L2 |
| `orset.merge` (n = 200, checksum 3200) | debug VM | 1 915 ops/s | L1 |
| six convergence proofs | native test runner | ≈ 24 s wall, all `Proof.Proved` | L3 |

## Measurements after the complexity pass (2026-12-26)

| Workload | Mode | Before | After | Ledger |
|---|---|---|---|---|
| `orset.merge` (n = 200, checksum 3200) | release | 21 787 ops/s | 492 307 ops/s (22.59×) | L13 |
| `orset.merge` (n = 200, checksum 3200) | debug VM | 1 915 ops/s | 13 050 ops/s (6.82×) | L14 |
| Fugue append to 1000 chars | test-native | 6 125.07 ms | 41.75 ms (146.72×) | L6 |
| Fugue prepend to 1000 chars (fast path) | test-native | 477.92 ms | 39.33 ms (12.15×) | L17 |
| Fugue 1000 seeded random edits | test-native | 505.16 ms | 75.79 ms (6.67×) | L24 |
| RGA append to 1000 chars | test-native | 4 626.64 ms | 43.97 ms (105.22×) | L20 |
| RGA prepend to 1000 chars | test-native | — | 33.50 ms | L21 |
| RGA 1000 seeded random edits | test-native | — | 28.52 ms | L27 |

Per-`n` tables for 100 / 500 / 1000 are in [`docs/performance.md`](../docs/performance.md). What
changed: `OrSet.merge` is a linear two-pointer union over the sorted-by-dot invariants;
`OpLog.append` binary-searches and inserts sorted, `OpLog.merge` is a linear two-pointer merge;
`Rga.integrate` and `Fugue.integrate` take a canonical-equivalent fast path for sequential appends
and front inserts (and fall back to the canonical rebuild otherwise), with seeded regression tests
asserting the incremental order equals the canonical rebuild. A follow-up pass removed the
canonical rebuild from Fugue random mid-document inserts: when the new id is greater than every
existing id (and no node names it as an origin), it is the first child among its siblings, so it
lands immediately after its left origin (or at the front) with a single vector shift; the before /
after rows are L22–L24. RGA already had that greater-than-max fast path; its random-edit workload
is now measured at L25–L27.

The checksum is part of the ledger: it must be identical on every engine and host.
