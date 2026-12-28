# Changelog

All notable changes to fibrine. The format follows [Keep a Changelog](https://keepachangelog.com/).

## [0.1.0] — 2026-12-28

First tagged release. Blood 0.0.25, MIT OR Apache-2.0.

### Added

- `fibrine.core` — `Lww`, `Mv` (multi-value register), add-wins `OrSet`, `PnCounter`, `LwwMap`,
  `Lamport`, `OpId` (total order `(time, agent, seq)`), `Stamp`.
- `fibrine.text` — `Rga` / `TextReplica` and the maximal non-interleaving `Fugue` /
  `FugueReplica`, with op-based and state-based sync; non-scalar remote code points are
  sanitised to U+FFFD.
- `fibrine.richtext` — Peritext-style marks (bold, italic, link, comment) with expand semantics.
- `fibrine.doc` — `DocMap` (LWW scalars, nested maps, collaborative text values).
- `fibrine.sync` — state vector, `OpLog`, `MerkleIndex` / `reconcile` / `pull` / `absorb` /
  `sync_round`, wire codecs, Merkle inclusion proofs (`op_inclusion_proof`,
  `verify_op_inclusion`, `agent_head`, `log_head`).
- `fibrine.undo` — local-aware `UndoStack` and `UndoGroup`.
- `fibrine.store` — columnar op-log encoding, BLAKE3 content address, Snappy frame codec.
- `fibrine.persist` — `pkg/kv`-backed `save_log` / `load_log` (`caps: [.Fs]`).
- `fibrine.clot` — SQLite op-log store through clot 0.15.
- `fibrine.verify` — ten `pkg/verify` convergence models (`Proof.Proved`), mutation gates,
  differential oracles.
- `fibrine.obs` — deterministic merge workload and throughput bench.
- `fibrine.wasm` — wasm32 cdylib plus a self-contained `demo.html`.
- `fibrine.fuzz` — six coag property campaigns (merge laws, shuffled-delivery convergence,
  store round-trip, Merkle sync) with coverage ratchets against committed ledgers.
- Examples `quickstart`, `collab-doc`, `demo30`; docs `ARCHITECTURE.md`, `ROADMAP.md`,
  `STATUS.md`, `CLAIMS.md`, `SECURITY.md`, `docs/*`.

### Fixed

- `OpId` used to order by agent before time; it now orders `(time, agent, seq)`. Found by the
  differential run against Yjs, Automerge and Loro (600 schedules now agree 600/600).
- `Lww.merge` / `LwwMap.merge` tie-break on the greater value when two writes share a stamp;
  `OrSet.merge` sorts by `(dot, element)`.
- Remote text ops with a surrogate or > U+10FFFF code point no longer corrupt the rendered text.

[0.1.0]: https://github.com/elcoosp/fibrine/releases/tag/v0.1.0
