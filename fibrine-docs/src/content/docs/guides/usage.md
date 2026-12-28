---
title: "Usage"
description: "Text blood let a: fibrine.text.TextReplica = fibrine.text.TextReplica.new(1u32) let b: fibrine.text.TextReplica = fibrine.text.TextReplica.new(2u32) let ops: Vec = fibrine.text.Tex"
type: how-to
sidebar:
  order: 8
---
### Text

```blood
let a: fibrine.text.TextReplica = fibrine.text.TextReplica.new(1u32)
let b: fibrine.text.TextReplica = fibrine.text.TextReplica.new(2u32)
let ops: Vec<fibrine.text.TextOp> = fibrine.text.TextReplica.insert(mut a, 0u64, "hello")
fibrine.text.TextReplica.apply(mut b, ops)
let same: bool = fibrine.text.TextReplica.text(a) == fibrine.text.TextReplica.text(b)
```

This is the compiled example in [`examples/quickstart`](https://github.com/elcoosp/fibrine/tree/main/examples/quickstart). `FugueReplica`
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
| `fibrine.doc` | `DocMap` collaborative document |
| `fibrine.sync` | state vector, `OpLog`, `MerkleIndex`, `reconcile`, `pull` / `absorb` / `sync_round`, inclusion proofs |
| `fibrine.undo` | local-aware `UndoStack` and `UndoGroup` |
| `fibrine.store` | columnar op-log encoding, Snappy frame codec, BLAKE3 content address |
| `fibrine.persist` | `pkg/kv`-backed `save_log` / `load_log` (`caps: [.Fs]`) |
| `fibrine.clot` | SQLite operation-log store through the clot ORM |
| `fibrine.verify` | `verify.Model` convergence proofs and mutation gates |
| `fibrine.obs` | deterministic merge workload and throughput bench |
| `fibrine.wasm` | wasm32 cdylib plus a self-contained `demo.html` |
| `fibrine.fuzz` | coag property campaigns: merge laws, shuffled-delivery convergence, store round-trip, Merkle sync |
