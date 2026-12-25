# fibrine — claims ledger

Every claim below names where it is checked. A claim without a check is not made.

| Claim | Where | Status |
|---|---|---|
| LWW register merge is commutative, idempotent, associative and converges | `fibrine.verify`: `LWW-register` (`verify.Spec.explore` → `Proof.Proved`) | proven |
| MV register (multi-value, concurrent values kept) same laws | `fibrine.verify`: `MV-register` | proven |
| Add-wins OR-Set (observed-remove) same laws | `fibrine.verify`: `add-wins or-set` | proven |
| PN-counter same laws | `fibrine.verify`: `PN-counter` | proven |
| LWW-map same laws | `fibrine.verify`: `LWW-map` | proven |
| RGA text sequence same laws over the 4-node universe | `fibrine.verify`: `RGA text sequence` | proven |
| Fugue text sequence (maximal non-interleaving) same laws | `fibrine.verify`: `Fugue text sequence` | proven |
| Fugue: concurrent block inserts stay contiguous (non-interleaving) | `fibrine.text` tests `fugue: concurrent block inserts … never interleave` + seeded property test | tested |
| Sync: a peer receives exactly the operations it lacks (Merkle range reconciliation) | `fibrine.sync` tests + `fibrine.verify.reconcile` | tested |
| Sync: dropped, duplicated and reordered messages still converge | `fibrine.sync` test `dropped, duplicated and reordered deliveries still converge` | tested |
| Sync wire economy: a one-op divergence on a 200-op log sends 1 leaf | `fibrine.sync` test `wire economy` | tested |
| Op-log columnar encoding is canonical (`encode(decode(encode(x))) == encode(x)`) | `fibrine.store` test | tested |
| Local-aware undo/redo round-trips text edits | `fibrine.undo` tests | tested |
| End-to-end: two Fugue replicas converge after Merkle sync of their ops, and after a columnar store round-trip | `fibrine.sync` / `fibrine.store` e2e tests | tested |
| Fugue non-interleaving over 200 random seeds | `blood test --seeds 0:200 -k 'non-interleaving holds for random' fibrine.text` | tested |
| No `unsafe`, no FFI, no GC in library packages | `caps: []` in every `package.blood`; zero `unsafe` in sources | inspected |
| Linearizability of the sync protocol (append, absorb, sync_round) | `fibrine.verify` linearizability proofs | proven |
| Rich-text marks (Peritext-style, expand) merge laws + convergence | `fibrine.verify`: `rich-text marks` | proven |
| Differential: store codec, `missing_ops`, `Rga.merge` agree with naive oracles | `fibrine.verify` differential tests | tested |
| Adversarial: malformed store inputs, reversed/duplicate/dropped delivery, delete-before-insert, out-of-range positions | seeded fuzz + regression tests | tested |
| OR-Set merge throughput (release, n = 200): 31 823 ops/s; debug VM: 1 915 ops/s | `bench/ledger.jsonl`, `blood run --release fibrine.obs.main` | measured |
| A broken (non-commutative) merge model is caught (`Proof.Violated`) | `fibrine.verify` mutation gate test | tested |

## Reproduce

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood check
blood lint
blood test
# the proofs alone (six models):
blood test -k 'convergence proof' fibrine.verify
```
