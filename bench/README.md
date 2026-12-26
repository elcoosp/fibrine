# bench

The ledger is `bench/ledger.jsonl`; the gates are `bench/slo.toml`.

## Run

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood run --release fibrine.obs.main     # OR-Set merge throughput + deterministic checksum
blood test fibrine.text                  # text perf timings + canonical-equivalence regression tests
blood test -k 'convergence proof' fibrine.verify   # six exhaustive proofs
```

## Measurements (2026-12-25, mac-mini-2 macOS arm64, blood 0.0.23)

| Workload | Mode | Result |
|---|---|---|
| `orset.merge` (n = 200, checksum 3200) | release | 31 823 ops/s |
| `orset.merge` (n = 200, checksum 3200) | debug VM | 1 915 ops/s |
| six convergence proofs | native test runner | ≈ 24 s wall, all `Proof.Proved` |

## Measurements after the complexity pass (2026-12-26)

| Workload | Mode | Before | After |
|---|---|---|---|
| `orset.merge` (n = 200, checksum 3200) | release | 21 787 ops/s | 492 307 ops/s |
| `orset.merge` (n = 200, checksum 3200) | debug VM | 1 915 ops/s | 13 050 ops/s |
| Fugue append to 1000 chars | test-native | 41.7 ms | 55.4 ms (unchanged path, noise) |
| Fugue prepend to 1000 chars | test-native | 477.9 ms | 39.3 ms |
| RGA append to 1000 chars | test-native | 4 626.6 ms | 44.0 ms |
| RGA prepend to 1000 chars | test-native | — | 33.5 ms |

What changed: `OrSet.merge` is a linear two-pointer union over the sorted-by-dot invariants;
`OpLog.append` binary-searches and inserts sorted, `OpLog.merge` is a linear two-pointer merge;
`Rga.integrate` and `Fugue.integrate` take a canonical-equivalent fast path for sequential appends
(and front inserts) and fall back to the canonical rebuild otherwise, with seeded regression tests
asserting the incremental order equals the canonical rebuild.

The checksum is part of the ledger: it must be identical on every engine and host.
