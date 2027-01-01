---
title: "fibrine — architecture"
version: "1.0.0"
status: "active"
license: "MIT OR Apache-2.0"
language: "blood"
toolchain: "0.0.30"
---

# fibrine — architecture

**fibrine** is the reference CRDT library for Blood: pure state-based replicated data types whose
merge laws are **machine-checked in-language** with `pkg/verify`, whose synchronization uses Merkle
range reconciliation over `pkg/merkle`, and which carries no garbage collector, no `unsafe`, and no
FFI.

The name is the French for *fibrin*: the protein that polymerises into the mesh of a clot. Each
layer below is a filament; the proofs are the cross-links that make the mesh hold.

## 1. Thesis

> A CRDT is a join-semilattice. If `merge` is commutative, idempotent and associative, and every
> local operation is a monotone inflation, then any two replicas that have exchanged the same
> operations hold the same state — regardless of order, duplication, loss and partition.

fibrine does not ask you to trust that argument on paper. Every core type ships with a
`verify.Model` whose state is **two replicas plus delivery flags**, whose actions are local
operations and merges, and whose invariant is the theorem itself:

| Invariant | Statement |
|---|---|
| commutativity | `merge(a, b) == merge(b, a)` |
| idempotence | `merge(a, a) == a` |
| associativity | `merge(merge(a, b), a) == merge(a, merge(b, a))` |
| convergence | `a_got_b && b_got_a  =>  a == b` |

`verify.Spec.explore` walks the whole reachable state space breadth-first. A `Violated` verdict
comes with the shortest witness trace; a `Proved` verdict means every state and every edge was
checked (the test fails on `Bounded`/`Unknown`, so a bounded walk is never reported as a proof).

The proof is not ceremony: during W1/W2 it caught **three real defects** (a tombstoned pair left in
the live set, a merge that did not sort its output, and an RGA integration whose order depended on
arrival order) before any of them reached a test.

## 2. Layers

```
fibrine.core      LWW-register, MV-register, add-wins OR-Set, PN-counter, LWW-map, Lamport clocks
fibrine.text      RGA sequence: per-character nodes, stable positions, tombstones, state merge
fibrine.richtext  Peritext-style marks (bold, italic, link, comment) on an RGA sequence
fibrine.doc       collaborative document: LWW scalars, recursive nested maps, collaborative text
fibrine.sync      state vector, Merkle range reconciliation (pkg/merkle), sync protocol
fibrine.undo      local-aware undo/redo over text edits
fibrine.store     varint-column op-log encoding, FIBS snapshot, FIBD container, FIBM document, content-addressed by BLAKE3
fibrine.verify    convergence models, linearizability, differential tests, mutation gate
fibrine.obs       deterministic merge workload + throughput bench
```

Dependency direction is strictly downward: `core` depends on nothing, `text` on `core`, `doc` on
`core`+`text`+`richtext`, `sync` on `core`+`merkle`, `undo` on `core`+`text`, `store` on `core`+`sync`+`text`+`doc`+`richtext`,
`verify` on `core`+`text`+`verify`.

### 2.1 Canonical shapes

Every type keeps a **canonical shape** so that two replicas that have seen the same updates are
equal *as values*, not merely equivalent:

- `OrSet`: live pairs sorted by dot, tombstones sorted, no dead pair in `pairs`.
- `Mv`: entries sorted by stamp.
- `PnCounter`: entries sorted by agent.
- `LwwMap` / `DocMap`: entries sorted by key.
- `Rga`: nodes ordered by the deterministic integration rule (id order, then origin + skip rule).

Merge and local operations both maintain the shape. This is what makes convergence observable as
`a == b` and what lets `fibrine.store` produce byte-identical encodings on any host.

### 2.2 fibrine.core

| Type | State | Merge | Notes |
|---|---|---|---|
| `Lww<V>` | `value`, `Stamp { time, agent }` | greater stamp wins | `O(1)` |
| `Mv<V>` | set of `(stamp, value)` | union by stamp | concurrent values kept |
| `OrSet<E>` | set of `(elem, Dot)` + tombstones | union, tombstone-filtered | add-wins: a concurrent add survives a remove |
| `PnCounter` | per-agent `(inc, dec)` | component-wise max | `value = Σinc − Σdec` |
| `LwwMap<K,V>` | per-key `(value, stamp)` | per-key LWW | keys sorted |
| `Lamport` / `OpId` | `time`, `(agent, time, seq)` | `max + 1` | total order `(time, agent, seq)` |

### 2.3 fibrine.text

Two sequence CRDTs share the same character-node intuition and a canonical order that depends on
the node set alone:

- **`Rga`** — node `{ id, origin, ch, deleted }`. Canonical order: fold by id, sort by id
  ascending, place each node right after its origin, skipping siblings with a greater id.
- **`Fugue`** — node `{ id, left, right, ch, deleted }`, maximal non-interleaving. Canonical
  order: fold by id, derive the tree (known left origin → right child of it; no left origin but a
  right origin → left child of it; neither → root), traverse left children, node, right children,
  siblings by id descending. A block typed at a position is a chain of right children, so
  concurrent blocks stay contiguous: the merged text is one block then the other, never their
  characters interleaved.

Both are proven convergent (`fibrine.verify`: `RGA text sequence`, `Fugue text sequence`). Positions
are stable: an insert never moves existing characters, and deletion is a tombstone on the node.
RGA remains the simpler reference; `Fugue` is the default choice for editing.

### 2.4 fibrine.sync

- `StateVector` — per-agent high-water marks, pointwise `max`.
- `OpLog` — operations `(OpId, payload)` sorted by `(agent, seq)`.
- `MerkleIndex` — per agent, a domain-separated Merkle tree (`pkg/merkle`, BLAKE3, RFC 6962 shape)
  whose leaves are `hash_leaf(payload)`.
- `reconcile(local, remote)` — compares per-agent roots and bisects differing ranges: only
  mismatching ranges cross the wire, `O(log n · differing ranges)` instead of `O(n)`.
- `audit.blood` — `op_inclusion_proof(log, id)` returns the `pkg/merkle` inclusion proof for the
  operation's leaf; `verify_op_inclusion(head, proof, index, payload)` checks it; `agent_head` and
  `log_head` name the per-agent tree head and a single content root over the whole log.
- Wire format `FIBW` v2 (`wire.blood`): a state vector of `(agent uleb, seq uleb)` clocks plus
  per-agent varint delta columns (seq deltas, ZigZag time deltas, uleb lengths) and a payload
  column — the same scheme as `FIBL`. A 200-op message with 4-byte payloads is 1 414 B against
  5 625 B in the v1 fixed-width layout. `MAX_CLOCKS = 1024`, `MAX_MESSAGE_OPS = 4096` and a 1 MiB
  payload cap are checked before allocating; non-minimal varints are `WireError.Overlong`
  (FIBW-005).
- Payload codecs (`fugue_wire.blood`, `wire.blood`): a text-op payload carries neither its own
  `OpId` nor its origin's — both are relative to the record (`encode_text_op` / `decode_text_op`
  for RGA, `encode_fugue_op` / `decode_fugue_op` for Fugue).
- `pull` / `absorb` / `sync_round` — the protocol. `absorb` is idempotent and `pull` recomputes the
  plan from scratch, so drops, duplicates and reordering are harmless.

### 2.5 fibrine.store

Compact columnar SoA encoding, magic `FIBL`, version 2: an ascending agent table, then per agent a
`count`, a `seq` column (first absolute, then deltas), a `time` column (first absolute, then ZigZag
deltas) and a `length` column — every cell an unsigned LEB128 varint — followed by one contiguous
payload column. `decode_log` rejects bad magic, bad version, truncation, trailing bytes, a
non-canonical varint, an unsorted agent table or a column that overruns the log.
`encode(decode(encode(log))) == encode(log)`. `log_digest` is the BLAKE3 content address of the
encoding. Agent interning plus delta columns take the framing from 24 bytes per operation in the
flat layout to about 3 bytes for a single-agent log.

A second codec, `FIBS` (`fibrine.store/snapshot.blood`), encodes the *state* rather than the
history: for `Rga` and `Fugue`, an ascending agent table with the per-agent max seq (a state
vector a peer can `covers`-check), the character table in canonical document order with RLE agent
indices, ZigZag-delta `time`/`seq`, uleb code points, a deleted bitmap and origin columns as
back-distances, then the sorted tombstones. Values that a back-distance cannot express (a forward
Fugue `right`, a dangling origin from a partial replica) use the reserved distance `1` and carry
the full id, so the round-trip is exact and the canonical output still picks the short form.
Snapshots are for storage and for handing a newcomer the document; the op log stays the sync unit
because Merkle leaves are payload hashes.

`FIBD` (`fibrine.store/container.blood`) is the on-disk document: a `FIBS` snapshot plus the
`FIBL` suffix op log that came after it, so a bootstrap is "load the snapshot, replay the suffix"
and not "replay the whole history". `fibrine.persist.save_document` / `load_document` store that
container in `pkg/kv`; `fibrine.verify/snapshot_roundtrip_tests.blood` proves a snapshot loses
nothing — round-trip equality, canonical bytes, state-vector coverage and
`merge(snapshot(a), snapshot(b)) == merge(a, b)` — with two mutation gates that a broken decoder is
caught.

`FIBR` (`fibrine.store/richtext.blood`) is a `RichText` as one frame: a `FIBS` sequence snapshot,
the live marks (kind, anchors, LWW stamp) sorted by id and the tombstoned mark ids. Decoding
rebuilds a replica for a given agent and advances its Lamport clock and sequence counter past every
id in the state, so the next local operation sorts after everything it holds.

`FIBM` (`fibrine.store/docmap.blood`) is the whole collaborative document as one frame: a
`fibrine.doc.DocMap` with its keys sorted, each entry's LWW stamp, `FIBS` snapshots for text
values, `FIBR` frames for rich-text values (`RichTextValue`, which carries no replica bookkeeping
so it round-trips and merges commutatively) and nested `FIBM` frames for nested maps, nesting
capped at 32 levels on both sides. The
decoder accepts only the byte-canonical form (`encode(decode(b)) == b`); canonical *order inside*
a text value is the `FIBS` snapshot decoder's business, not this frame's.

### 2.6 fibrine.undo

Each local edit records the ids it inserted and deleted. Undo tombstones the inserted ids and
restores the deleted ones; redo re-applies. Remote edits are untouched: undo is local-aware.

## 3. What is proven, and how

| Proof (`fibrine.verify`) | Universe | Status |
|---|---|---|
| `LWW-register` | 2 replicas, 2 times | `Proof.Proved` |
| `MV-register` | 2 replicas, 2 times | `Proof.Proved` |
| `add-wins OR-Set` | 2 elements, 2 dots, both replicas | `Proof.Proved` |
| `PN-counter` | 2 replicas, bounded inc/dec | `Proof.Proved` |
| `LWW-map` | 2 keys, 2 times | `Proof.Proved` |
| `RGA text` | 4 nodes (2 roots, 2 concurrent children), deletes, merges | `Proof.Proved` |
| `Fugue text` | 4 nodes (root, right child, left child, anchored child), deletes, merges | `Proof.Proved` |
| `rich-text marks` | 3 text nodes + 1 mark op, deletes, merges | `Proof.Proved` |
| `DocMap` | 3 keys, scalars + nested map + text + rich-text values (marks, a mark LWW conflict, tombstones), both replicas (61 981 states) | `Proof.Proved` |

Beyond convergence, `fibrine.verify` holds:

- **Linearizability** (`verify.Spec.linearizable`): the sync protocol's `append`, `absorb` and
  `sync_round` histories are linearizable against a set-union specification; a stale-absorb model
  is a negative control and is reported `Violated`.
- **Differential** (`verify.compare`): the store codec, `missing_ops` and `Rga.merge` are compared
  against naive reference oracles on seeded random inputs.
- **Mutation gate**: a deliberately non-commutative LWW model must come back `Proof.Violated`.
- **Seeded adversarial/fuzz suites** in every package (`*_fuzz_tests.blood`).

Run them: `blood test fibrine.verify`. A regression in any merge law fails with the shortest
witness (`addA 0/0, addA 1/0, removeA 0`, …).

## 4. Non-goals (current cut)

- No garbage collection or compaction of tombstones (the op-log fits in memory).
- `DocMap.set_text` replaces a text value under a newer stamp: replacing a text with a disjoint
  RGA is not monotone relative to `DocMap.merge` (the merge unions both RGAs). The proof models
  monotone text updates; edit text through the text ops rather than re-setting the whole value.
- No Peritext rich-text marks yet (tracked in ROADMAP W3).
- No network transport in this layer: `fibrine.sync` produces messages; a transport (`std.sys.Net`,
  `std.sim.SimNet` chaos) is the consumer.

## 5. Invariants

1. **Blood only.** No `.rs`, `.py`, `.sh`; data and config are Blood where the toolchain accepts it.
2. **`pub`/`priv` everywhere.** Every exported item is `pub`, every helper is `priv`.
3. **Zero `unsafe`, zero FFI** in every library package (`caps: []`).
4. **No reimplementation** of `pkg/merkle` (hashes, trees), `pkg/verify` (models, exploration).
5. **Canonical shapes** maintained by every mutation.
6. **Proofs are gates**: `fibrine.verify` must report `Proof.Proved` on every model.
7. **Zero back-compat** before 1.0.
