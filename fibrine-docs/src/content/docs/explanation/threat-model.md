---
title: "Threat model"
description: "fibrine is a CRDT library: every value it is given may have come from a remote peer or a file on disk."
type: explanation
sidebar:
  order: 1
---
fibrine is a CRDT library: every value it is given may have come from a remote peer or a file on
disk. This page lists what it protects, against whom, and where the boundary ends.

## Assets

- Operation logs (`OpLog`) and the state they reconstruct.
- Decoded values: text replicas, `DocMap` documents, rich-text marks.
- Persisted bytes (`fibrine.store` encodings, `fibrine.persist` / `fibrine.clot` rows).
- The integrity of the canonical encodings (byte-identical across hosts is what makes digests an
  address).

## Adversaries

| Adversary | Surface | Outcome we require |
|---|---|---|
| A remote peer sending crafted wire frames | `fibrine.sync` decoders, `decode_log*` | reject with a typed error; never allocate from an unverified length, never index out of bounds |
| A corrupted on-disk store | `fibrine.store`, `fibrine.persist`, `fibrine.clot` | rejection (`StoreError`), never a silently wrong log |
| A peer that delivers operations out of order, duplicated, dropped or split | merge / apply / sync | convergence: replicas agree and never trap |
| A peer that crafts an operation id, time or code point | `Rga`/`Fugue` integrate, `OpLog.append` | deterministic, total behaviour: sanitised code points, sorted canonical state |

## Controls

- **No ambient authority.** Every library package declares `caps: []`; only `fibrine.persist`
  (`.Fs` for `pkg/kv`), `fibrine.clot` (SQLite driver caps) and `fibrine.wasm` (one wasm export
  hook) ask for anything. No `unsafe`, no FFI, no GC in the library packages.
- **Bounds before allocation.** Wire and store decoders check the remaining length before every
  read, cap counts before allocating and reject trailing bytes. Limits: at most 1024 state-vector
  clocks, 4096 operations per sync message, 1 MiB per operation payload.
- **Canonical state.** Merge output is sorted and deduplicated, so a hostile delivery order
  cannot make two honest replicas differ.
- **Code-point sanitation.** A remote `u32` code point outside the Unicode scalar range becomes
  U+FFFD at integration, so the rendered text is always valid UTF-8.
- **Typed errors.** Every refusal is a `thrombin.Error` with a stable code (FIBC/FIBW/FICL) and a
  help line — no panic path out of a decoder.

## Adversarial corpus and fuzzing

- `fibrine.sync` hostile tests: empty, tiny and random byte buffers; every prefix of a valid
  message must fail `Truncated`; mutated frames must fail cleanly or re-encode canonically.
- `fibrine.store` fuzz: adversarial decode inputs fail cleanly, compressed frames are checked
  against the columnar format.
- `fibrine.fuzz` (coag): six property campaigns — merge laws for `OrSet` and `LwwMap`, RGA and
  Fugue convergence under shuffled delivery, store/Snappy round-trip, Merkle sync convergence —
  gated at 512 executions per push and ratcheted against `fibrine.fuzz/ledger/*.jsonl`
  (long campaign: 73 728 executions, 0 failures).
- `fibrine.verify`: ten exhaustive `Proof.Proved` models and mutation gates that fail if a broken
  merge slips past the prover (11 mutants caught).

## Residual risk (accepted and disclosed)

- **Unaudited cryptography.** `fibrine.store` and `pkg/merkle` use Blood's BLAKE3 for content
  addressing and Merkle hashing. Blood's cryptography has not been audited: treat digests as
  checksums of public data, not as authentication.
- **No transport authentication.** fibrine assumes the bytes it decodes are authenticated
  elsewhere; an attacker able to inject valid frames is a peer by definition.
- **Unbounded document size.** A document with many tombstones or very large text is a memory and
  CPU cost the embedder chooses to accept; there is no compaction yet.
- **No side-channel claims.** No constant-time guarantees are made for any comparison.

## Out of scope

The Blood compiler and the `pkg/*` packages (report to anomalyco/blood), and denial of service
caused by documents the embedder accepts without a size limit.
