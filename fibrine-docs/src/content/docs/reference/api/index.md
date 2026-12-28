---
title: "API reference"
description: "Public API of fibrine: 297 items across 13 packages."
type: reference
sidebar:
  order: 0
---
Public items extracted from the `///` doc comments of every package in [elcoosp/fibrine](https://github.com/elcoosp/fibrine): **297 items** across **13 packages**.

| Package | Summary | Public items |
|---|---|---|
| [`fibrine.clot`](/reference/api/fibrine.clot/) | — | 6 |
| [`fibrine.core`](/reference/api/fibrine.core/) | fibrine.core — logical clocks and operation identity. | 51 |
| [`fibrine.doc`](/reference/api/fibrine.doc/) | fibrine.doc — the collaborative document. | 19 |
| [`fibrine.fuzz`](/reference/api/fibrine.fuzz/) | — | 7 |
| [`fibrine.obs`](/reference/api/fibrine.obs/) | fibrine.obs — merge throughput workload. | 4 |
| [`fibrine.persist`](/reference/api/fibrine.persist/) | fibrine.persist — durable op-log persistence on pkg.kv (LSM key/value engine). | 2 |
| [`fibrine.richtext`](/reference/api/fibrine.richtext/) | fibrine.richtext — rich-text marks over an RGA sequence. | 19 |
| [`fibrine.store`](/reference/api/fibrine.store/) | fibrine.store — compressed op-log encoding on top of the canonical columnar layout. | 15 |
| [`fibrine.sync`](/reference/api/fibrine.sync/) | fibrine.sync — auditable inclusion proofs over the operation log, reusing pkg/merkle. | 47 |
| [`fibrine.text`](/reference/api/fibrine.text/) | fibrine.text — Fugue sequence: maximal non-interleaving collaborative text. | 45 |
| [`fibrine.undo`](/reference/api/fibrine.undo/) | fibrine.undo — local-aware undo/redo. | 14 |
| [`fibrine.verify`](/reference/api/fibrine.verify/) | fibrine.verify — convergence models for the fibrine.core CRDTs. | 65 |
| [`fibrine.wasm`](/reference/api/fibrine.wasm/) | Two replicas edit the same document concurrently, exchange operations, and converge. | 3 |

The reference is generated at build time from the source; a new `pub` item with a `///` line appears here on the next build.
