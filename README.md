<div align="center">
  <img src="https://cdn.jsdelivr.net/gh/elcoosp/fibrine@main/docs/logo.png?v=d45ac496" alt="fibrine Logo" width="300"/>
  <p>
    <strong>A CRDT library for Blood whose merge laws are proven in-language, not argued on paper.</strong><br/>
    fibrine gives you LWW and MV registers, an add-wins OR-Set, a PN-counter, RGA and Fugue text, rich-text marks, collaborative documents, undo, a columnar op-log store and Merkle range sync. Every merge law is machine-checked with <code>pkg/verify</code>, sync runs over <code>pkg/merkle</code>, and the library packages carry no unsafe, no FFI and no garbage collector. 303 tests and a 600-schedule differential run against Yjs, Automerge and Loro pass on Blood 0.0.29, on top of a 114 000-case seeded fuzz campaign.
  </p>
  <p>
    <a href="https://github.com/elcoosp/fibrine/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/elcoosp/fibrine/ci.yml?style=flat-square&label=ci" alt="CI status"/></a>
    <a href="https://github.com/elcoosp/fibrine/releases/latest"><img src="https://img.shields.io/github/v/release/elcoosp/fibrine?style=flat-square" alt="Latest release"/></a>
    <a href="LICENSE-MIT"><img src="https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue?style=flat-square" alt="License: MIT OR Apache-2.0"/></a>
    <a href="workspace.blood"><img src="https://img.shields.io/badge/blood-0.0.29-B3122E?style=flat-square" alt="Blood toolchain 0.0.29"/></a>
    <a href="STATUS.md"><img src="https://img.shields.io/badge/tests-303%20passing-brightgreen?style=flat-square" alt="Tests passing"/></a>
    <a href="CLAIMS.md"><img src="https://img.shields.io/badge/unsafe-0-brightgreen?style=flat-square" alt="Zero unsafe"/></a>
    <a href="fibrine.verify"><img src="https://img.shields.io/badge/proof-Proof.Proved%20%C3%9717-B3122E?style=flat-square" alt="Seventeen Proof.Proved models"/></a>
  </p>
  <p>
    <a href="#quickstart">Quickstart</a> •
    <a href="#features">Features</a> •
    <a href="#how-it-works">How it works</a> •
    <a href="#usage">Usage</a> •
    <a href="#status">Status</a> •
    <a href="#learn-more">Learn more</a>
  </p>
</div>

## Quickstart

Requires [Blood](https://github.com/anomalyco/blood) 0.0.29 (Linux or macOS).

```bash
git clone https://github.com/elcoosp/fibrine
cd fibrine
export PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch
blood run quickstart.main
```

```text
fibrine: converged
```

Run the gates that guard every change:

```bash
blood check
blood lint
blood test
```

```text
ok: check
ok: 0 lint findings
ok listed=0 picked=303 executed=303 passed=303 failed=0 skipped=0 refused=0
```

Watch the prover itself, on the models alone:

```bash
blood test -k 'convergence proof' fibrine.verify
```

```text
ok listed=0 picked=9 executed=9 passed=9 failed=0 skipped=0 refused=0
```

<details>
<summary>The 30-second demo: concurrent edits converge, Merkle sync moves one op</summary>

```bash
blood run demo30.main
```

```text
1. concurrent edit: agent 1 appends " ships", agent 2 prepends "one "
2. merge: converged=true text="one fibrine ships"
3. merkle sync: 200-op log vs a peer missing 1 op -> sent=[0, 1] ops, logs equal=true
```

Source: [`examples/demo30`](examples/demo30).
</details>

<details>
<summary>Run the full stack: document, text, sync, undo and persistence</summary>

```bash
blood run collab_doc.main
```

```text
collab-doc: converged
title: Fibrine field notes (reviewed)
meta.revision: 2
body: steady note: Fibrine holds
notes: gammabetaalpha
```

The source is [`examples/collab-doc`](examples/collab-doc) and the walkthrough is
[`docs/quickstart.md`](docs/quickstart.md).
</details>

## Features

- **Merge laws proved, not asserted.** `fibrine.verify` explores the whole reachable state space of two replicas plus delivery flags and returns `Proof.Proved` only when every state and edge satisfies commutativity, idempotence, associativity and convergence. Seventeen models: LWW register, MV register, add-wins OR-Set, PN-counter, LWW-map, RGA text, Fugue text, rich-text marks, `DocMap`, two sync linearizability proofs, two snapshot round-trip models (RGA, Fugue), two wire round-trip models (payloads, sync messages) and two codec round-trip models (`FIBM` document, `FIBR` rich text).
- **Proofs that bite.** `verify.breaks` mutation gates feed deliberately broken merges — left-biased LWW, an OR-Set that drops remote adds, an RGA that concatenates in arrival order — and fail if the prover does not catch them. The proofs already caught a real defect: `OpId` ordered by agent before time (`STATUS.md`).
- **Merkle range sync over `pkg/merkle`.** Each agent's operations are hashed into a domain-separated tree; peers compare roots and bisect only the ranges that differ, so a one-operation divergence on a 200-operation log transfers one leaf. Under drops, duplicates, reordering, partitions and split messages, the healed phase delivers under a tenth of the payload of a five-replica full broadcast and sends under half its wire bytes (`fibrine.sync/chaos_tests.blood`).
- **No `unsafe`, no FFI, no GC.** Every library package declares `caps: []`. The only exceptions are `fibrine.persist` (`.Fs`, for `pkg/kv`) and the browser demo `fibrine.wasm` (one wasm export hook).
- **One encoding, byte-identical everywhere.** `fibrine.store` encodes an op log as varint delta columns with an interned agent table and a BLAKE3 content address, ships a Snappy frame codec, and has a separate state snapshot codec (`FIBS`): a 1000-char document is 5.9 KB (RGA) / 6.9 KB (Fugue) as a snapshot and 10.6 KB / 16.0 KB as a replayable op log, against 69.8 KB / 90.5 KB before. `fibrine.persist` round-trips that log through `pkg/kv`.
- **Bootstrap a newcomer from a snapshot, then prune.** `fibrine.store.plan_bootstrap` answers a
  lagging replica with whichever reply is smaller on the wire: the missing ops (`FIBW`) or a
  `FIBS` snapshot in a `FIBD` document wrapped in a `FIBB` envelope carrying the sender's state
  vector. For a 1000-char RGA document and an empty receiver that is 6.7 KB against 11.2 KB of
  ops; a 3-op divergence is 51 B of ops. `fibrine.sync.OpLog.prune(log, stable)` drops the
  operations a causal stability frontier covers — the meet (`StateVector.meet`) of every
  replica's state vector, so nothing a lagging replica still needs is dropped — and the handshake
  then answers the next peer from the snapshot instead of a partial delta.
- **Checked against the field.** 600 seeded schedules — sequential, concurrent regions, concurrent deletes — run through Yjs 13.6.33, Automerge 3.6.0, Loro 1.21.3 and both fibrine sequences: all five agree on 600/600 ([`docs/differential.md`](docs/internal/differential.md)).
- **Fuzzed, not just tested.** 114 000 seeded cases across decoders, merges, undo and hostile input, with 0 failures ([`docs/fuzzing.md`](docs/fuzzing.md), run on Blood 0.0.23; 37 seeded suites carry the same properties on 0.0.29).

## How it works

fibrine is a workspace of small packages, one per design layer. Data types live in `fibrine.core`;
sequences and rich text build on them in `fibrine.text` and `fibrine.richtext`; `fibrine.doc`
composes them into a document; `fibrine.sync` turns every local operation into a log entry that is
range-reconciled over a Merkle index; `fibrine.store` and `fibrine.persist` own the bytes; and
`fibrine.verify` binds each CRDT into a `verify.Model` that the prover explores exhaustively.

```mermaid
flowchart TD
    core["fibrine.core — LWW, MV, OR-Set, PN-counter, LWW-map, clocks"]
    text["fibrine.text — RGA, Fugue, replicas, ops"]
    rt["fibrine.richtext — marks with expand semantics"]
    doc["fibrine.doc — DocMap: scalars, nested maps, text values"]
    undo["fibrine.undo — local-aware undo and redo"]
    sync["fibrine.sync — OpLog, state vector, Merkle range reconciliation"]
    store["fibrine.store — columnar codec, content address"]
    persist["fibrine.persist — pkg/kv persistence"]
    verify["fibrine.verify — models, proofs, mutation gates"]
    wasm["fibrine.wasm — wasm32 cdylib + demo.html"]

    core --> text
    text --> rt
    text --> doc
    doc --> undo
    core --> sync
    text --> sync
    sync --> store
    store --> persist
    wasm --> core
    wasm --> text
    verify -. proves .-> core
    verify -. proves .-> text
    verify -. proves .-> doc
    verify -. proves .-> sync
```

## Usage

### Text

```blood
let a: fibrine.text.TextReplica = fibrine.text.TextReplica.new(1u32)
let b: fibrine.text.TextReplica = fibrine.text.TextReplica.new(2u32)
let ops: Vec<fibrine.text.TextOp> = fibrine.text.TextReplica.insert(mut a, 0u64, "hello")
fibrine.text.TextReplica.apply(mut b, ops)
let same: bool = fibrine.text.TextReplica.text(a) == fibrine.text.TextReplica.text(b)
```

This is the compiled example in [`examples/quickstart`](examples/quickstart). `FugueReplica`
exposes the same insert/apply/text shape for the maximal non-interleaving sequence.

### Sync

```blood
let rounds: Vec<u64> = fibrine.sync.sync_round(mut a, mut b)
```

`sync_round` pulls from the peer, absorbs the reply and repeats until both state vectors and
Merkle roots match. `fibrine.sync.reconcile` gives you the raw differing ranges, `fibrine.sync.pull`
and `absorb` the message-level primitives, and `op_inclusion_proof` / `verify_op_inclusion` an
auditable inclusion proof for a single operation.

### Documents, undo and persistence

`fibrine.doc.DocMap` holds LWW scalars, nested maps and collaborative text values under one map.
`fibrine.undo.UndoStack` undoes only local operations without touching remote ones.
`fibrine.persist.save_log` / `load_log` store an op log in `pkg/kv` and surface corrupt bytes as
typed errors.

### Packages

| Package | What it gives you |
|---|---|
| `fibrine.core` | `Lww`, `Mv`, `OrSet` (add-wins), `PnCounter`, `LwwMap`, `Lamport`, `OpId`, `Stamp` |
| `fibrine.text` | `Fugue` and `Rga` sequences, replicas, ops, stable positions, tombstones, state merge |
| `fibrine.richtext` | Peritext-style marks (bold, italic, link, comment) |
| `fibrine.doc` | `DocMap` collaborative document (LWW scalars, nested maps, RGA text, rich-text values) |
| `fibrine.sync` | state vector, `OpLog` (`prune` by stability frontier), `MerkleIndex`, `reconcile`, `pull` / `absorb` / `sync_round`, inclusion proofs |
| `fibrine.undo` | local-aware `UndoStack` and `UndoGroup` |
| `fibrine.store` | varint-column op-log encoding, `FIBS` state snapshot codec, `FIBD` document container, `FIBB` bootstrap handshake, `FIBM` `DocMap` document codec, `FIBR` rich-text codec, Snappy frame codec, BLAKE3 content address |
| `fibrine.persist` | `pkg/kv`-backed `save_log` / `load_log`, `save_document` / `load_document`, `save_docmap` / `load_docmap`, `save_richtext` / `load_richtext` (`caps: [.Fs]`) |
| `fibrine.clot` | SQLite operation-log store through the clot ORM |
| `fibrine.verify` | `verify.Model` convergence proofs and mutation gates |
| `fibrine.obs` | deterministic merge workload, throughput bench and encoding-size report |
| `fibrine.wasm` | wasm32 cdylib plus a self-contained `demo.html` |
| `fibrine.fuzz` | coag property campaigns: merge laws, shuffled-delivery convergence, store round-trip, Merkle sync, document codec round-trip |

## Fuzzing

Property campaigns run on [coag](https://github.com/elcoosp/coag), pinned by commit in
`fibrine.fuzz/package.blood`. Seven `coag.campaign.Target` implementations draw their whole input
from the trial tape: OrSet merge laws, LWW-map merge laws, RGA and Fugue convergence under random
delivery, the columnar and Snappy store round-trips, Merkle range sync, and the document codec
round-trip. `blood test
fibrine.fuzz` runs each at 512 executions and ratchets coverage against the committed ledgers in
`fibrine.fuzz/ledger/`, and `blood run fibrine.fuzz.main` runs the same seven targets at 2048
executions each as a local gate; [`docs/coag.md`](docs/coag.md) covers the targets and longer runs.

## Compared to alternatives

Yjs, Automerge and Loro are general-purpose CRDTs in JavaScript or Rust with years of production
use; if you are not writing Blood, use one of them. fibrine differs on one thing: its merge laws
are proved in-language rather than established only by tests. On the 600 seeded schedules of
[`docs/differential.md`](docs/internal/differential.md) — sequential edits, concurrent regions, concurrent
deletes — all five implementations produce the same final text for every schedule (Yjs 600/600,
Automerge 600/600, Loro 600/600, fibrine RGA 600/600, fibrine Fugue 600/600).

On throughput — 1000 single-character edits across two replicas, synced every 50 operations,
medians of five runs on a host at 1-minute load 6 (Perf Demon capture, [`docs/benchmarks.md`](docs/internal/benchmarks.md))
— fibrine's `Rga` is **3.17 ms** on inserts against Yjs 2.98 ms and Loro 3.47 ms (Yjs ~6% ahead),
**2.13 ms** on mixed edits (1.4× ahead of Yjs, 2.1× of Loro), and Automerge is 17–26× behind.
`FugueReplica` is ~1.9× slower than `Rga`. On state size a 1000-character document is 10.5 KB
(RGA) / 16.0 KB (Fugue) as a replayable op log and 5.9 KB / 6.9 KB as a snapshot, against Yjs
16.2 KB, Loro 6.5 KB and Automerge 3.8 KB.

## Status

> [!IMPORTANT]
> fibrine is pre-1.0 (`0.1.0`, tagged) and tracks the pre-alpha Blood compiler pinned to 0.0.29. Pin the `v0.1.0` tag or track `main`.

- **CI** runs `blood check`, `blood lint` (0 findings) and `blood test` (264 passing) on `ubuntu-latest`, plus `blood test --seeds 0:200` and a wasm32 cdylib build on Ubuntu. The wasm job is informational until the runner's `lld` matches LLVM 23.
- **Distribution:** the awesome-blood listing is open ([hashgraph-online/awesome-blood#60](https://github.com/hashgraph-online/awesome-blood/pull/60)); no HOL page or badge yet.
- **HOL scan:** 92/100 (A), gate clear. Three accepted findings are disclosed in [`SECURITY.md`](SECURITY.md): BLAKE3 content addressing in `fibrine.store`, the `pkg/merkle` dependency in `fibrine.sync`, and the single wasm export hook in `fibrine.wasm`.
- **Performance record:** `bench/ledger.jsonl` and [`docs/performance.md`](docs/performance.md) — `OrSet.merge` at 492 307 ops/s in release (n = 200, Mac mini arm64), Fugue append 146.7× faster at n = 1000 after the complexity pass.

## Learn more

| Doc | Read it for |
|---|---|
| [`docs/quickstart.md`](docs/quickstart.md) | full-stack walkthrough: doc, text, sync, undo, persist |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | layers, canonical shapes, design invariants |
| [`STATUS.md`](STATUS.md) | gate ratchet: what is green and the defects the proofs caught |
| [`CLAIMS.md`](CLAIMS.md) | every claim and where it is checked |
| [`ROADMAP.md`](ROADMAP.md) | waves W0–W8 and their gates |
| [`docs/differential.md`](docs/internal/differential.md) | 600 seeded schedules vs Yjs, Automerge and Loro |
| [`docs/fuzzing.md`](docs/fuzzing.md) | the 114 000-case seeded campaign (Blood 0.0.23), 0 failures |
| [`docs/coag.md`](docs/coag.md) | coag targets, gate campaigns, coverage ratchet |
| [`docs/clot.md`](docs/clot.md) | SQLite op-log persistence through clot |
| [`docs/errors.md`](docs/errors.md) | error codes, help lines and rendering with thrombin |
| [`docs/threat-model.md`](docs/threat-model.md) | adversaries, controls, residual risk |
| [`CHANGELOG.md`](CHANGELOG.md) | releases and notable changes |
| [`docs/performance.md`](docs/performance.md) | bench ledger, throughput and SLO ceilings |
| [`docs/benchmarks.md`](docs/internal/benchmarks.md) | head-to-head vs Yjs/Automerge/Loro (status: blocked on a quiet host) |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | the five commands, the rules, how to add a CRDT |
| [`SECURITY.md`](SECURITY.md) | private reporting, supported line, trust boundary |
