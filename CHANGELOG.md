# Changelog

All notable changes to fibrine. The format follows [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

- Toolchain pin raised to Blood 0.0.26 (`blood rewrite --to 0.0.26`: only `workspace.blood`
  changed; no source migration needed). `blood pkg update` refreshed the lock (`pkg/*` 0.0.26
  store vintage, coag v0.1.1).
- `fibrine.sync` declares `fibrine.text` as a real dependency (it encodes `FugueOp`) and
  `fibrine.verify` declares `fibrine.undo` (its undo-invariant tests use `UndoStack`);
  0.0.26 rejects undeclared deps.
- CI: the halyard job installs halyard v0.1.0 from its prebuilt installer instead of
  `cargo install --git`, and is enabled (no `if: false`, no `continue-on-error`).
- New `fibrine.fuzz` gate entry point: `blood run fibrine.fuzz.main` runs the six coag targets at
  2048 executions each and exits non-zero on any failure.
- New [`docs/benchmarks.md`](docs/benchmarks.md): head-to-head harness vs Yjs, Automerge and Loro,
  published as blocked until the shared host is quiet.
- Numbers audit: `docs/performance.md` gains the measured encoding sizes; README/CLAIMS/STATUS
  now cite only what reproduces on the current tree.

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
