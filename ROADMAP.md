---
version: "1.0.0"
project: "fibrine"
language: "blood"
license: "MIT OR Apache-2.0"
repo: "elcoosp/fibrine"
total_agent_days: 32
waves:
  - id: "W0"
    days: 2
    title: "skeleton, ratchet, ledger"
    depends_on: []
    gate: "check/lint/test green; op encoding VM == native"
    status: "done"
  - id: "W1"
    days: 4
    title: "fibrine.core"
    depends_on: ["W0"]
    gate: "convergence verify.Proved (commutative, idempotent, associative)"
    status: "done"
  - id: "W2"
    days: 5
    title: "fibrine.text (RGA + Fugue)"
    depends_on: ["W1"]
    gate: "RGA and Fugue convergence Proof.Proved; non-interleaving property test"
    status: "done"
  - id: "W3"
    days: 4
    title: "fibrine.doc + richtext"
    depends_on: ["W2"]
    gate: "doc merge commutes; rich-text marks converge"
    status: "done"
  - id: "W4"
    days: 4
    title: "fibrine.sync (state vector + Merkle reconciliation)"
    depends_on: ["W1"]
    gate: "sync converges under loss/dup/reorder; minimal byte transfer"
    status: "done"
  - id: "W5"
    days: 3
    title: "fibrine.undo"
    depends_on: ["W2", "W3"]
    gate: "local-aware undo/redo round-trip"
    status: "done"
  - id: "W6"
    days: 4
    title: "fibrine.store + wasm"
    depends_on: ["W2", "W3", "W4", "W5"]
    gate: "encode/decode canonical byte-identity; wasm build"
    status: "done"
  - id: "W7"
    days: 4
    title: "proofs, differential, chaos, bench"
    depends_on: ["W6"]
    gate: "Proof.Proved on every model; CLAIMS.md filled"
    status: "done"
  - id: "W8"
    days: 2
    title: "perf, docs, distribution"
    depends_on: ["W7"]
    gate: "README compiles; blood-resource.json; badge"
    status: "partial"
---

# fibrine — roadmap v1.0.0

## Waves

### W0 — skeleton, ratchet, ledger (2 j) — **done**

- Workspace, package per layer, `AGENTS.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `STATUS.md`,
  `CLAIMS.md`, CI (`blood check`, `blood lint`, `blood test`), `blood-resource.json`.
- **G0**: `blood check` / `blood lint` / `blood test` green.

### W1 — `fibrine.core` (4 j) — **done**

- `Lww`, `Mv`, `OrSet` (add-wins), `PnCounter`, `LwwMap`, `Lamport` / `OpId` / `Stamp`.
- **G1**: `Proof.Proved` for every core CRDT (commutativity, idempotence, associativity,
  convergence). See `fibrine.verify/core_models.blood`.

### W2 — `fibrine.text` (5 j) — **done**

- RGA sequence (`Rga`, `TextReplica`, `TextOp`) — canonical order independent of arrival order.
- Fugue sequence (`Fugue`, `FugueReplica`, `FugueOp`) — maximal non-interleaving ordering
  (Weidner et al. 2023): left/right origins, tree traversal, sibling order by id descending.
- Stable positions, tombstones, `Proof.Proved` convergence for both models, seeded
  non-interleaving property test.
- Remaining (perf): rope/b-tree storage for O(log n) edits.

### W3 — `fibrine.doc` + `fibrine.richtext` (4 j) — **done**

- `DocMap`: LWW scalars, recursive nested maps, collaborative text values, commutative merge,
  canonical key order.
- `fibrine.richtext`: Peritext-style marks (Bold, Italic, Link{href}, Comment{id}) anchored on
  character ids with expand semantics, canonical mark set with tombstones, `Proof.Proved`
  convergence (`rich-text marks`).

### W4 — `fibrine.sync` (4 j) — **done**

- State vector, op log, per-agent Merkle index over `pkg/merkle` (BLAKE3, RFC 6962 shape),
  range reconciliation by bisection, `pull`/`absorb`/`sync_round`.
- **G4**: convergence after dropped/duplicated/reordered deliveries; a one-op divergence transfers
  one leaf of a 200-op log.

### W5 — `fibrine.undo` (3 j) — **done**

- Local-aware undo/redo over text edits (insert tombstoned, delete restored).
- Remaining: snapshot/time travel over the op log.

### W6 — `fibrine.store` + wasm (4 j) — **done**

- Columnar SoA op-log encoding (v2: agent table + varint delta columns), canonical round-trip,
  BLAKE3 content address, strict decode; `FIBS` snapshot, `FIBD` container, `FIBB` bootstrap
  handshake; `fibrine.persist` (`caps: [.Fs]`) over `pkg/kv`; `fibrine.wasm` wasm32 build
  (cdylib + wasip1) running the two-replica convergence demo.
- Remaining (perf): rope/b-tree storage for O(log n) edits.

### W7 — proofs, differential, chaos, bench (4 j) — **done** (external mines open)

- Eight `Proof.Proved` convergence models (`LWW`, `MV`, `OR-Set`, `PN-counter`, `LWW-map`,
  `RGA text`, `Fugue text`, `rich-text marks`), linearizability proofs for the sync protocol,
  differential tests against naive oracles (`verify.compare`), seeded adversarial/fuzz suites,
  mutation gate (broken LWW caught), bench ledger + SLO.
- Remaining (external): differential against Yjs / Automerge / Loro, `std.sim.SimNet` socket
  transport chaos.

### W8 — perf, docs, distribution (2 j) — **partial**

- `README.md` 5-line example, `ARCHITECTURE.md`, `ROADMAP.md`, `CLAIMS.md`,
  `blood-resource.json`, MIT OR Apache-2.0, CI, quantised bench numbers and the ABBA differential
  against Yjs / Automerge / Loro, WASM demo page.
- Remaining (external): `awesome-blood` listing, an HOL page.

## DAG

```
W0 → W1 → { W2, W3 } ; W1 → W4 ; { W2, W3 } → W5 ; all → W6 → W7 → W8
```

The convergence proof (`pkg/verify`) is a **hard gate from W1 on**: no layer merges without its
model reporting `Proof.Proved`.
