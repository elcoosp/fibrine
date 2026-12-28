---
title: "explanation/how-it-works"
description: "fibrine is a workspace of small packages, one per design layer."
type: explanation
sidebar:
  order: 5
---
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
