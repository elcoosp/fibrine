# fibrine

[![ci](https://github.com/elcoosp/fibrine/actions/workflows/ci.yml/badge.svg)](https://github.com/elcoosp/fibrine/actions/workflows/ci.yml)

> The first CRDT whose convergence is **proven in-language** — for Blood.

fibrine is the reference CRDT library for [Blood](https://github.com/anomalyco/blood): pure
state-based replicated data types whose merge laws are machine-checked with `pkg/verify`, whose
synchronisation uses Merkle range reconciliation over `pkg/merkle`, and which carry no garbage
collector, no `unsafe`, and no FFI.

MIT OR Apache-2.0 · Blood 0.0.23.

**Status (2026-12-26):** pre-1.0 (`0.1.0`). Distribution: `awesome-blood` PR
[hashgraph-online/awesome-blood#60](https://github.com/hashgraph-online/awesome-blood/pull/60)
is open; the HOL listing follows the merge (no HOL badge yet — none is shown).

## At a glance

- **Proven models** — ten `Proof.Proved` convergence models in `fibrine.verify`: LWW register,
  MV register, add-wins OR-Set, PN-counter, LWW-map, RGA text sequence, Fugue text sequence,
  rich-text marks, `DocMap`, and sync-protocol linearizability.
- **Sync** — Merkle range reconciliation over `pkg/merkle` (BLAKE3, RFC 6962): a one-operation
  divergence on a 200-operation log transfers one leaf.
- **Codec** — columnar (SoA) op-log encoding with a BLAKE3 content address; byte-identical on
  every host.
- **Guarantees** — zero `unsafe`, zero FFI, zero GC (`caps: []`) in every library package (only the
  browser demo `fibrine.wasm` exports one wasm hook, and `fibrine.persist` declares `.Fs`).
- **Evidence** — controlled vs Yjs/Automerge/Loro in `docs/differential.md` (600 schedules), a
  114 000-case fuzz campaign in `docs/fuzzing.md`, and a bench ledger + SLO in
  `docs/performance.md`.

## Five lines

```blood
let a: fibrine.text.TextReplica = fibrine.text.TextReplica.new(1u32)
let b: fibrine.text.TextReplica = fibrine.text.TextReplica.new(2u32)
let ops: Vec<fibrine.text.TextOp> = fibrine.text.TextReplica.insert(mut a, 0u64, "hello")
fibrine.text.TextReplica.apply(mut b, ops)
assert fibrine.text.TextReplica.text(a.clone()) == fibrine.text.TextReplica.text(b.clone())
```

A working, compiling example lives in [`examples/quickstart`](examples/quickstart); the full-stack
walkthrough is [`docs/quickstart.md`](docs/quickstart.md) (`examples/collab-doc`).

## Quick links

| Doc | Read it for |
|---|---|
| [`docs/quickstart.md`](docs/quickstart.md) | full-stack walkthrough: doc + text + sync + undo + persist |
| [`docs/differential.md`](docs/differential.md) | 600 seeded schedules vs Yjs, Automerge and Loro |
| [`docs/fuzzing.md`](docs/fuzzing.md) | 34 seeded suites, 114 000 cases, 0 failures |
| [`docs/performance.md`](docs/performance.md) | bench ledger, throughput and SLO ceilings |
| [`STATUS.md`](STATUS.md) | gate ratchet: what is green and the defects proofs caught |
| [`CLAIMS.md`](CLAIMS.md) | every claim and where it is checked |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | layers, canonical shapes, design invariants |
| [`ROADMAP.md`](ROADMAP.md) | waves W0–W8 and their gates |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | the five commands, the rules, how to add a CRDT |

## What is in the box

| Package | What it gives you |
|---|---|
| `fibrine.core` | `Lww`, `Mv`, `OrSet` (add-wins), `PnCounter`, `LwwMap`, `Lamport`, `OpId`, `Stamp` |
| `fibrine.text` | `Fugue` (maximal non-interleaving) and `Rga` sequences, replicas, ops, stable positions, tombstones, state merge |
| `fibrine.richtext` | Peritext-style marks (bold, italic, link, comment) with expand semantics |
| `fibrine.doc` | `DocMap`: LWW scalars, recursive nested maps, collaborative text values |
| `fibrine.sync` | state vector, `OpLog`, `MerkleIndex`, `reconcile`, `pull` / `absorb` / `sync_round`, inclusion proofs |
| `fibrine.undo` | local-aware undo/redo (`UndoStack`, `UndoGroup`) |
| `fibrine.store` | columnar (SoA) op-log encoding, BLAKE3 content address |
| `fibrine.persist` | `pkg/kv`-backed `save_log` / `load_log` (caps: `.Fs`) |
| `fibrine.wasm` | wasm32 cdylib + self-contained browser demo (`demo.html`) |
| `fibrine.verify` | convergence models + exhaustive proofs (`pkg/verify`) |
| `fibrine.obs` | deterministic merge workload + throughput bench |

## The proof

`fibrine.verify` binds each CRDT into a `verify.Model` whose state is **two replicas plus delivery
flags**, whose actions are local operations and merges in either direction, and whose invariant is

```
merge(a, b) == merge(b, a)            // commutative
merge(a, a) == a                      // idempotent
merge(merge(a, b), a) == merge(a, merge(b, a))   // associative
a_got_b && b_got_a  =>  a == b        // converges
```

`verify.Spec.explore` walks the whole reachable state space breadth-first and returns
`Proof.Proved` only when every state and edge was checked.

| Model | Verdict |
|---|---|
| LWW register | `Proof.Proved` |
| MV register | `Proof.Proved` |
| Add-wins OR-Set | `Proof.Proved` |
| PN-counter | `Proof.Proved` |
| LWW-map | `Proof.Proved` |
| RGA text sequence | `Proof.Proved` |
| Fugue text sequence | `Proof.Proved` |
| rich-text marks | `Proof.Proved` |
| sync protocol linearizability | `Proof.Proved` |
| DocMap | `Proof.Proved` |

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood test -k 'convergence proof' fibrine.verify
```

The proofs are not decoration: they caught real defects during development (see
[`STATUS.md`](STATUS.md)).

## Sync: Merkle range reconciliation

Each agent's operations are hashed into a domain-separated Merkle tree (`pkg/merkle`, BLAKE3,
RFC 6962 shape). Two peers compare roots and bisect the ranges that differ, so a peer receives
exactly the operations it lacks — a one-operation divergence on a 200-operation log transfers one
leaf. `absorb` is idempotent and `pull` recomputes the plan, so drops, duplicates and reordering
are harmless.

```blood
let a: fibrine.sync.OpLog = ...
let b: fibrine.sync.OpLog = ...
let rounds: Vec<u64> = fibrine.sync.sync_round(mut a, mut b)   // both converge
```

## Design notes

- **Canonical shapes.** Every type keeps its state canonical (sorted, no dead entries) so that
  convergence is value equality `a == b`, and encodings are byte-identical on every host.
- **Zero `unsafe`, zero FFI, no GC.** Every library package declares `caps: []`.
- **No reimplementation.** Trees and hashing come from `pkg/merkle`; models and exploration from
  `pkg/verify`.
- See [`ARCHITECTURE.md`](ARCHITECTURE.md), [`ROADMAP.md`](ROADMAP.md), [`CLAIMS.md`](CLAIMS.md),
  [`STATUS.md`](STATUS.md), [`docs/fuzzing.md`](docs/fuzzing.md),
  [`docs/performance.md`](docs/performance.md).

## Develop

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood check
blood lint
blood test
```

The full command list and contribution rules are in [`CONTRIBUTING.md`](CONTRIBUTING.md).
