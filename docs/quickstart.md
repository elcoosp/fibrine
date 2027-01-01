# Quickstart: `examples/collab-doc`

`collab-doc` is a deterministic, full-stack walk through fibrine. Three replicas build one
collaborative document, exchange operations through the Merkle sync protocol, merge state, undo a
local edit, and converge — then print the result and exit `0` only if every replica agrees.

It touches nearly every layer of the library:

| Layer | Used for |
|---|---|
| `fibrine.core` | `OpId`, `Stamp`, Lamport clocks |
| `fibrine.text` | `TextReplica` / `Rga` for the document body, `FugueReplica` for notes |
| `fibrine.doc` | `DocMap` with LWW scalars, a recursive nested map, and the RGA body |
| `fibrine.sync` | `OpLog`, `log_ops`, `sync_round`, `logs_equal`, `replay` |
| `fibrine.undo` | `UndoStack` local-aware undo of a local edit |
| `fibrine.persist` | `pkg/kv`-backed `save_log` / `load_log`, `save_document` / `load_document`, `save_docmap` / `load_docmap` |
| `fibrine.store` | canonical `encode_log` / `log_digest` content address (test) |

## Run it

```sh
export PATH="$HOME/.blood/bin:$PATH"

blood run collab_doc.main        # prints the converged document, exits 0
blood test collab_doc            # or: blood test examples/collab-doc
```

`blood run collab_doc.main` prints:

```text
collab-doc: converged
title: Fibrine field notes (reviewed)
meta.revision: 2
body: steady note: Fibrine holds
notes: gammabetaalpha
```

The tests are in `examples/collab-doc/collab_doc.blood`:

1. **three replicas converge after concurrent edits and undo** — every replica holds the same
   `DocMap`, the same notes text, and the same op log; the LWW title is the newer write and the
   nested `meta.revision` is `2`.
2. **the converged body text and notes are what the scenario expects** — the body is
   `steady note: Fibrine holds` and the concurrent Fugue notes concatenate to `gammabetaalpha`.
3. **undo is local-aware and keeps a remote edit** — undoing agent 1's insert removes only agent
   1's characters and leaves agent 2's concurrent characters visible.
4. **the synced op log round-trips through fibrine.persist** — saved through `fibrine.persist` on
   `std.sim.SimDisk`/`std.sys.SimFs`, loaded back byte-identically (`encode_log`, `log_digest`),
   and replayed into a fresh `FugueReplica` to reproduce the same notes.

## The five-line snippet

The smallest possible convergence check, from the README:

```blood
let a: fibrine.text.TextReplica = fibrine.text.TextReplica.new(1u32)
let b: fibrine.text.TextReplica = fibrine.text.TextReplica.new(2u32)
let ops: Vec<fibrine.text.TextOp> = fibrine.text.TextReplica.insert(mut a, 0u64, "hello")
fibrine.text.TextReplica.apply(mut b, ops)
assert fibrine.text.TextReplica.text(a) == fibrine.text.TextReplica.text(b)
```

## What each step does

### 1. A replica bundles the full stack

`Replica` holds the document (`doc: DocMap`), a local RGA editor (`body: TextReplica`), a Fugue
notes replica (`notes: FugueReplica`), an undo stack (`undo: UndoStack`), an op log (`log:
OpLog`), and a document clock for write stamps.

### 2. Agent 1 authors the baseline

`set_title` writes the `title` scalar, `put_revision` writes a nested `meta` map containing the
integer `revision`, and `TextReplica.insert` types `"Fibrine "` into the body; `put_body` stores
the RGA under the `body` key. Agents 2 and 3 adopt the baseline `DocMap` and RGA state with
`adopt`, which also advances their document clock so later writes carry newer stamps.

### 3. Three concurrent edits

Without seeing each other:

- Agent 1 appends `"holds"` to the body.
- Agent 2 prepends `"note: "` to the body and writes a newer `title`.
- Agent 3 appends `"steady "` to the body and writes `meta.revision = 2` in the nested map.

### 4. A local edit undone before exchange

Agent 1 inserts `"TEMP "` at the start of the body, records the batch with
`UndoStack.record_rga_insert`, and calls `UndoStack.undo`. Undo tombstones the inserted ids
locally, so the text returns to its previous value while remote characters are never touched.

### 5. Notes through the Merkle sync protocol

Each agent types one token into its `FugueReplica` (`alpha`, `beta`, `gamma`) and records the
encoded operations in its `OpLog` with `fibrine.sync.log_ops`. Three `sync_round` calls (1↔2, 2↔3,
1↔2) reconcile the logs through Merkle range comparison until `logs_equal` holds on all three.
`fibrine.sync.replay` then applies the converged log to each notes replica; Fugue keeps each
concurrent block contiguous, giving `gammabetaalpha`.

### 6. State merge of the document

`merge_docs` folds the three `DocMap`s with `DocMap.merge`, which is commutative, idempotent and
associative: scalar entries go to the greater stamp, nested maps merge recursively, and the RGA
bodies union into the same character sequence on every replica. `install_doc` installs the merged
map and aligns each local `TextReplica` with the merged body.

### 7. Report and exit code

`replicas_agree` checks that all replicas have equal documents, notes text and op logs. `main`
prints the title, nested revision, body and notes through `std.sys.Stdio`, and returns `0` only
when `replicas_agree` holds.

## Bootstrapping a document from a snapshot

Once a document is long, the full op log is the wrong thing to keep loading. `fibrine.store`
gives you two codecs — the replayable op log (`FIBL`) and the state snapshot (`FIBS`) — plus a
container (`FIBD`) that holds a snapshot and the suffix op log that came after it:

```blood
let snap: Vec<u8> = fibrine.store.encode_rga_snapshot(my_replica.rga)
let doc_bytes: Vec<u8> = fibrine.store.encode_document(snap, suffix_log)
fibrine.persist.save_document(dir, "doc", snap, suffix_log)?   # pkg/kv, cap .Fs
let document: fibrine.store.Document = load_document(dir, "doc")?
let rga: fibrine.text.Rga = fibrine.store.rebuild_rga(document)?
```

### Bootstrapping a lagging replica (snapshot handshake)

A receiver that is far behind sends its `StateVector`; the sender plans and encodes a reply that
is either the missing ops (`FIBW`) or a `FIBS` snapshot in a `FIBD` document wrapped in a `FIBB`
envelope carrying the sender's state vector:

```blood
// Receiver announces what it already has; sender plans the cheapest reply.
let sv: fibrine.sync.StateVector = fibrine.sync.OpLog.state_vector(receiver_log)
let plan: fibrine.store.BootstrapPlan =
    fibrine.store.plan_bootstrap(fibrine.store.Snapshot.Rga(sender.rga), sender_log, sender_sv, sv)
let reply: Vec<u8> = fibrine.store.encode_bootstrap_reply(plan.reply)
// plan.choice is BootstrapChoice.Snapshot or BootstrapChoice.Ops; both candidate sizes are
// reported (plan.snapshot_reply_bytes, plan.ops_reply_bytes, plan.ops_payload_bytes, ...).

// Receiver applies the reply to its replica, log and state vector.
fibrine.store.apply_bootstrap_rga(mut receiver_replica, mut receiver_log, mut receiver_sv, reply)?
```

- Rule: the snapshot is chosen when the sender's `sender_sv` is not `OpLog.state_vector(sender_log)`
  — a replica bootstrapped from a snapshot holds the state and the state vector with no op
  history, so its ops reply would carry only its own later edits (`plan.log_complete == false`) —
  or when the encoded `FIBB` reply is strictly smaller than the encoded `FIBW` ops reply. Ties pick
  ops. For a 1000-character RGA document and an empty receiver that is 6 701 B (6 678 B `FIBS`)
  against 11 243 B of ops; a 3-op divergence is 51 B of ops against the same 6 701 B snapshot.
- Compaction: `fibrine.sync.OpLog.prune(mut log, stable)` drops every operation a causal stability
  frontier covers. Build that frontier with the meet of the replicas' state vectors
  (`StateVector.meet`), never the join: only what *every* replica has seen is safe to drop. The log
  is a partial source afterwards, so the handshake above answers the next newcomer with a snapshot;
  `OpLog.is_complete(log, sv)` is how `plan_bootstrap` tells (its `log_complete` flag).
- `fibrine.store.decode_bootstrap_reply` dispatches on the frame magic (`FIBW` vs `FIBB`) and
  rejects malformed frames with the typed `StoreError` / `fibrine.sync.WireError`; `FIBB` is
  canonical (minimal varints, ascending clocks, canonical inner `FIBD`, no trailing bytes).
- `apply_bootstrap_rga` / `apply_bootstrap_fugue` merge the snapshot into the replica with
  `merge_from` and replay any suffix ops; the receiver's state vector ends up covering the
  sender's log, so no further state-vector sync is needed. Both branches decode every payload
  before applying it: an operation that does not decode fails with a `fibrine.sync.WireError`
  instead of being skipped while the state vector still advances.

- Documents: `fibrine.store.encode_docmap(m)` / `decode_docmap(bytes)` write and read a `DocMap`
  as one canonical `FIBM` frame (sorted keys, LWW stamps, nested maps, RGA text values), so a whole
  document can be saved or sent and merged back; `fibrine.persist.save_docmap` / `load_docmap`
  do the same through `pkg/kv`.
- Rich text: `fibrine.store.encode_richtext(rt)` / `decode_richtext(bytes, agent)` do the same for a
  `RichText` (sequence snapshot, marks, tombstones) and advance the decoded replica's clock past
  every id it holds; `fibrine.persist.save_richtext` / `load_richtext` store it through `pkg/kv`.
  A document holds the bookkeeping-free value: `DocMap.set_richtext(mut doc, "body",
  RichText.value(rt), stamp)`, read it back with `DocMap.get_richtext(doc, "body")`, and edit it
  through `RichTextValue.replica(value, agent)`, which re-binds it to a replica with the clock past
  every id the value holds.
- `encode_rga_snapshot` / `encode_fugue_snapshot` write the character table in canonical order
  (ids, code points, deleted bitmap, origin back-distances, tombstones) — no op history. A
  1000-character document is about 5.9 KB (RGA) / 6.9 KB (Fugue) against 10.6 KB / 16.0 KB as an
  op log.
- `rebuild_rga` / `rebuild_fugue` replay only the suffix log on top of the snapshot.
- The op log stays the unit of sync (Merkle leaves are payload hashes); the snapshot is for
  storage and for handing a newcomer the document.
- `fibrine.verify/snapshot_roundtrip_tests.blood` proves a snapshot loses nothing: round-trip
  equality, canonical bytes, state-vector coverage and `merge(snapshot(a), snapshot(b)) ==
  merge(a, b)`.

## Package map

| Package | Role |
|---|---|
| `fibrine.core` | LWW/MV registers, add-wins OR-Set, PN-counter, LWW-map, `Lamport`, `OpId`, `Stamp` |
| `fibrine.text` | RGA (`Rga`, `TextReplica`) and Fugue (`Fugue`, `FugueReplica`) collaborative sequences |
| `fibrine.richtext` | Peritext-style marks (bold, italic, link, comment) on RGA |
| `fibrine.doc` | `DocMap`: LWW scalars, recursive nested maps, collaborative text |
| `fibrine.sync` | state vector, `OpLog`, `MerkleIndex`, reconciliation, `pull`/`absorb`/`sync_round`, wire codecs |
| `fibrine.undo` | local-aware undo/redo (`UndoStack`, `UndoGroup`) |
| `fibrine.store` | varint-column op-log encoding (`FIBL`), state snapshot (`FIBS`), `FIBD` document container, BLAKE3 content address |
| `fibrine.persist` | `pkg/kv`-backed `save_log` / `load_log`, `save_document` / `load_document`, `save_docmap` / `load_docmap` and `save_richtext` / `load_richtext` (capability `.Fs`) |
| `fibrine.verify` | convergence models and in-language proofs (`pkg/verify`) |
| `fibrine.obs` | deterministic merge workload and bench |
| `fibrine.wasm` | wasm32 demo |
| `examples/quickstart` | the five-line example |
| `examples/collab-doc` | this full-stack example |

## Files

| File | Contents |
|---|---|
| `examples/collab-doc/package.blood` | package definition (`collab-doc`, deps on `core`, `text`, `doc`, `sync`, `undo`, `persist`, `store`) |
| `examples/collab-doc/collab_doc.blood` | the scenario, `main`, and four tests |
| `docs/quickstart.md` | this walkthrough |
