---
version: "0.1.0"
updated: "2026-12-25"
toolchain: "0.0.23"
---

# fibrine — status (ratchet)

A gate moves from `open` to `green` and never back. A regression turns a green gate red until the
root cause is fixed and the proof re-runs.

## Gates

| Gate | Wave | Status | Evidence |
|---|---|---|---|
| G0 `blood check` clean | W0 | green | whole workspace |
| G0 `blood lint` clean | W0 | green | whole workspace |
| G0 `blood test` green | W0 | green | every package |
| G1 LWW register convergence | W1 | green | `Proof.Proved` — `lww-convergence` |
| G1 MV register convergence | W1 | green | `Proof.Proved` — `mv-convergence` |
| G1 OR-Set add-wins convergence | W1 | green | `Proof.Proved` — `orset-convergence` |
| G1 PN-counter convergence | W1 | green | `Proof.Proved` — `pncounter-convergence` |
| G1 LWW-map convergence | W1 | green | `Proof.Proved` — `lwwmap-convergence` |
| G2 RGA text convergence | W2 | green | `Proof.Proved` — `rga-convergence` |
| G2 Fugue convergence | W2 | green | `Proof.Proved` — `fugue-convergence` |
| G2 Fugue non-interleaving | W2 | green | `fugue: concurrent block inserts … never interleave` + seeded property test (seeds 0..7) |
| G3 doc merge converges | W3 | green | `fibrine.doc` tests |
| G3 Peritext marks | W3 | green | `fibrine.richtext` 6 tests + `Proof.Proved` — `rich-text marks` |
| G4 Merkle sync converges | W4 | green | `fibrine.sync` tests |
| G4 minimal byte transfer | W4 | green | one-op divergence on 200-op log sends one leaf |
| G4 e2e Fugue ops through Merkle sync + columnar store | W4/W6 | green | `fibrine.sync` / `fibrine.store` e2e tests |
| G5 local-aware undo/redo | W5 | green | `fibrine.undo` tests |
| G6 store round-trip canonical | W6 | green | `fibrine.store` tests |
| G6 wasm build | W6 | blocked | `blood build --target wasm32` reaches wasm-ld; host LLD 22 rejects LLVM 23 bitcode (`brew install lld@23` needed) |
| G7 linearizable sync | W7 | green | `fibrine.verify`: linearizability proofs `Proof.Proved` for the sync protocol |
| G7 differential vs naive oracles (store codec, sync missing_ops, Rga merge) | W7 | green | `fibrine.verify`: seeded `verify.compare` tests |
| G7 differential vs Yjs/Automerge/Loro | W7 | open | external JS oracles, not started |
| G7 mutation gate (broken model caught) | W7 | green | `fibrine.verify`: `mutation gate: a non-commutative merge is caught` |
| G8 bench ledger + SLO | W8 | green | `bench/ledger.jsonl`, `bench/slo.toml`: merge 31 823 ops/s (release) |
| G8 distribution (awesome-blood, HOL, badge) | W8 | partial | awesome-blood PR #60 open; HOL badge follows the scan |
| G9 seeded adversarial/fuzz tests (core, text, doc, sync, store, undo) | W7 | green | 10 seeded tests + regression tests, `blood test --seeds 0:200` green |

## Defects the proofs caught (kept as regression history)

1. **OR-Set idempotence** — a tombstoned pair stayed in `pairs`; `merge(s, s) != s`.
   Fix: `remove` drops live pairs and records pair tombstones; merge drops tombstoned pairs.
2. **OR-Set commutativity** — merge sorted pairs by dot alone while the model could reuse a dot for
   two elements; sorting plus unique dots per add.
3. **RGA commutativity** — integration depended on arrival order when a node arrived before its
   origin. Fix: canonical rebuild from the node set (sort by id, place after origin).
4. **Sparse-log reconciliation** (fuzz) — Merkle leaves were indexed by position, so logs with
   sequence gaps reconciled to the wrong range. Fix: per-leaf `seq`, exact fallback for sparse logs.
5. **Doc mismatched containers** (fuzz) — `Text` vs `Map` under the same key merged as if
   compatible, breaking commutativity. Fix: merge containers only of the same kind.
6. **Delete before insert** (adversarial) — a delete delivered before its insert was dropped.
   Fix: `Rga`/`Fugue` persist pending tombstones; a node whose id is tombstoned is born dead.
7. **Fugue out-of-range insert** (adversarial) — an insert past the end anchored at the start.
   Fix: clamp the position to the visible length.

## Handoff log

- 2026-12-25 — W0 + W1: workspace, core CRDTs, six `Proof.Proved` convergence proofs.
- 2026-12-25 — W2/W3/W4/W5/W6 (partial): RGA text, doc, Merkle sync, undo, columnar store.
- 2026-12-25 — W7/W8 (partial): mutation gate green (broken LWW caught), bench ledger measured; wasm build blocked on host wasm-ld 22 vs LLVM 23 bitcode.
- 2026-12-25 — swarm round: Fugue sequence + proof; rich-text marks + proof; linearizability + differential proofs; seeded fuzz suites; 4 bugs fixed (sparse-log reconciliation, mismatched container merge, delete-before-insert tombstone, Fugue out-of-range insert).
