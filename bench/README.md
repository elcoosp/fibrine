# bench

The ledger is `bench/ledger.jsonl`; the gates are `bench/slo.toml`.

## Run

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood run --release fibrine.obs.main     # OR-Set merge throughput + deterministic checksum
blood test -k 'convergence proof' fibrine.verify   # six exhaustive proofs
```

## Measurements (2026-12-25, mac-mini-2 macOS arm64, blood 0.0.23)

| Workload | Mode | Result |
|---|---|---|
| `orset.merge` (n = 200, checksum 3200) | release | 31 823 ops/s |
| `orset.merge` (n = 200, checksum 3200) | debug VM | 1 915 ops/s |
| six convergence proofs | native test runner | ≈ 24 s wall, all `Proof.Proved` |

The checksum is part of the ledger: it must be identical on every engine and host.
