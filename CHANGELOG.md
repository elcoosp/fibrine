# Changelog

All notable changes to fibrine. The format follows [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

- Log compaction: `fibrine.sync.OpLog.prune(log, stable)` drops the operations a causal stability
  frontier covers — the meet (`StateVector.meet`) of every replica's state vector, i.e. what every
  replica has seen — and returns how many went, keeping the rest canonical.
  `OpLog.is_complete(log, sv)` reports whether a log still holds a gap-free copy of everything `sv`
  covers (a state-vector comparison is not enough: a pruned log keeps its agents' newest records),
  so `plan_bootstrap` answers the next peer with a snapshot instead of a partial delta.

- `fibrine.persist.save_docmap(dir, key, doc)` / `load_docmap(dir, key)` store a collaborative
  document in `pkg/kv` as its canonical `FIBM` frame; corrupt stored bytes surface a
  `StoreError`, a missing key loads as `.None`.

- `fibrine.persist.save_richtext(dir, key, rt)` / `load_richtext(dir, key, agent)` store a rich-text
  state in `pkg/kv` as its canonical `FIBR` frame and rebuild a replica for `agent`; corrupt bytes
  surface a `StoreError`, a missing key loads as `.None`. Hostile-input tests cover the `FIBR`
  decoder (random buffers, frame-shaped garbage, every truncation, bit flips).

- Toolchain pin raised to Blood 0.0.30: `blood rewrite --to 0.0.30 --from 0.0.29 --apply` changed only
  `workspace.blood`, `blood pkg update` re-locked the seven `pkg` entries to `c28f09053cb2`, and the
  version pins, badge and CI installer URLs were bumped by hand. No source change; `blood check`
  ok, `blood lint` 0 findings, 305 tests pass on 0.0.30.

- A document's rich-text value re-binds cleanly to two replicas: deriving `RichText` from one
  stored value with `RichTextValue.replica(value, 1)` and `(value, 2)`, editing each and merging
  keeps both edits (`"hiBA"`): each replica re-binds to its own agent with the clock past every
  id the value holds, so the two inserts mint distinct ids. A
  `fibrine.doc` test pins the round trip, the document-level union and the repeatability of a
  re-bind.

- Rich text as a document value: `RichTextValue` is the bookkeeping-free state of a rich text (the
  sequence, the live marks and the tombstones). `RichText.value(rt)` takes it, `RichTextValue.replica(v,
  agent)` re-binds it to a replica with the Lamport clock at the highest id time in the state and
  the counter at the highest id sequence for that agent, and `RichTextValue.merge` delegates to
  `RichText.merge` — so it merges commutatively whoever wrote it. `DocMap` gains the value kind
  (`DocMap.set_richtext` / `get_richtext`, merged recursively like text and nested maps), and the
  `FIBM` frame carries it under tag 5 as a `FIBR` frame. The `DocMap` convergence and codec proofs
  now write a distinct rich-text value per replica and still return `Proof.Proved`; one value per
  replica carries a tombstoned mark and a live mark whose id both replicas mint with a different
  payload (a mark LWW conflict), the other a deleted node under two live marks plus a pending RGA
  tombstone. The proof therefore exercises the mark union, the LWW tie-break, tombstone
  absorption and a tombstone that outlives its node, not just insertion.

- Rich-text state codec: `fibrine.store.encode_richtext` / `decode_richtext(bytes, agent)` write
  and read a `fibrine.richtext.RichText` as one canonical `FIBR` frame — a `FIBS` sequence snapshot,
  the live marks sorted by id (Bold, Italic, Link href, Comment id with their anchors and stamps)
  and the tombstoned mark ids. The decoder advances the replica's Lamport clock and sequence
  counter past every id it holds (characters, origins, RGA tombstones, mark ids, anchors, stamps
  and tombstoned ids), so the next local operation sorts after everything the state holds.
  `encode_richtext` refuses a non-canonical state (descending or duplicate ids, a mark both live
  and tombstoned) with `StoreError.Corrupt` instead of writing bytes the decoder would reject.

- The size report (`blood run fibrine.obs.sizes.main`) now prints `docmap=` and `richtext=`: a
  `DocMap` holding a title, a 1000-character `body` text and a nested `meta` map is 6 722 B, and a
  `RichText` with the same text and 20 live bold marks is 7 016 B.

- Codec proof for rich text: `fibrine.verify/richtext_codec_models.blood` explores the reachable
  `RichText` state space and requires every replica and merge to encode, decode back to the same
  replicated state, re-encode the same bytes, and decode with a Lamport clock at least as high as
  every id time in the state (`Proof.Proved`).

- Fuzz campaign for the document codec: `fibrine.fuzz/codecs.blood` adds `DocCodecRoundTrip` as the
  seventh `coag.campaign.Target` — a random `DocMap` must encode, decode back equal and re-encode
  byte-identically, and random byte buffers must be refused with a typed error or decode
  canonically. Ledger ratchet baseline at `fibrine.fuzz/ledger/doc-codec.jsonl`.

- Codec mutation gate for rich text: `fibrine.verify/richtext_codec_mutation_tests.blood` runs the
  rich-text model against a decoder that forgets the last live mark, and requires `verify.breaks`
  to catch it.

- Codec mutation gate: `fibrine.verify/doc_codec_mutation_tests.blood` runs the same document model
  against a decoder that forgets the last entry, and requires `verify.breaks` to catch it.

- Codec proof: `fibrine.verify/doc_codec_models.blood` explores the reachable `DocMap` state space
  and requires every replica and merge to encode, decode back to an equal document and re-encode to
  the same bytes (`Proof.Proved`).

- Collaborative document codec: `fibrine.store.encode_docmap` / `decode_docmap` write and read a
  `DocMap` as one canonical `FIBM` frame — sorted keys, minimal varints, `FIBS` snapshots for text
  values, nested `FIBM` frames for nested maps, nesting capped at 32 levels. LWW stamps travel with
  every entry, so a document can be saved or sent and merged back without losing a write order.

- Hostile-input coverage for the bootstrap handshake (`fibrine.store/bootstrap_fuzz_tests.blood`):
  seeded random buffers and frame-shaped garbage must be rejected with a typed error, and every
  truncation, trailing byte and single-bit flip over valid `FIBB` snapshot replies and `FIBW` ops
  replies must either be rejected or re-encode to exactly the bytes they came from.

- Snapshot-based bootstrap handshake (`fibrine.store/bootstrap.blood`): `plan_bootstrap` picks
  between a `FIBW` ops reply and a `FIBB`-wrapped `FIBD` snapshot reply by encoded byte size
  (snapshot iff strictly smaller), reporting both candidate sizes in `BootstrapPlan`.
  `encode_bootstrap_reply` / `decode_bootstrap_reply` reuse the canonical `FIBW`/`FIBD`/`FIBS`
  frames; `apply_bootstrap_rga` / `apply_bootstrap_fugue` merge a snapshot into a replica and
  replay its suffix, advancing the receiver's state vector to cover the sender's log. For a
  1000-char RGA divergence: 6 701 B snapshot reply vs 11 243 B ops reply; a 3-op divergence is
  51 B of ops. `plan_bootstrap` takes the sender's state vector as well and answers with a
  snapshot whenever the log is not a complete source for the state (`BootstrapPlan.log_complete`),
  so a replica bootstrapped from a snapshot no longer serves a partial ops reply to the next peer;
  both branches reject an undecodable op payload with `WireError` instead of skipping it.

- Toolchain pin raised to Blood 0.0.29: `blood rewrite --to 0.0.29` changed no sources, `blood pkg
  update` re-locked the seven `pkg` entries to `e81cbcb1b714`, and the documented pins (README badge,
  requires line, CI installer URLs, `ARCHITECTURE.md`, `STATUS.md`, `CONTRIBUTING.md`, `AGENTS.md`,
  `RESUME.md`, `bench/README.md`, `docs/performance.md`) now read 0.0.29. The new 0.0.29 lint rules
  (`too_many_params`, `bool_param_flag`) report nothing in fibrine: `blood lint` stays at 0 findings.

- `merge_from` now advances the replica's Lamport clock past the merged ids (one observation of the
  highest merged time), so the next local op cannot mint a time older than ids the replica already
  holds. `Lamport.tick` / `Lamport.observe` saturate at `u64::MAX` instead of trapping on an id that
  carries the largest time. The collab-doc scenario's expected concurrent body text changes
  accordingly ("note: Fibrine steady holds").

- Canonical tombstones: `tombstones` holds only ids deleted before their node arrived; a delete of
  a present node just sets `deleted = true`, `integrate` clears the tombstone when the node
  arrives (born dead), `merge` filters tombstones for present nodes, and `undo`/`redo` flip
  `deleted` only. A local delete and its remote replay now reach identical state, `==` and
  snapshot bytes.
- A delete is an operation with its own `OpId`: `TextOp.Delete { id, target }` and
  `FugueOp.Delete { id, target }`, minted from the replica clock by `TextReplica.delete`,
  `FugueReplica.delete` and `RichText.delete`. Before, a delete was logged under its target's id
  and `OpLog.append` dropped it when the insert of the same character was already there, so an
  op log lost deletes (insert "ab" + delete "a" replayed as "ab"). Regression tests cover the
  replay and the `encode_log` / FIBS round-trips.

- Canonical tombstones in `fibrine.text` (`Rga` / `Fugue`): `tombstones` now contains only ids
  deleted before their node arrived. A delete for a node the replica holds just marks the node
  `deleted = true`; a node arriving with a pending tombstone is born dead and the tombstone is
  dropped; `merge` filters tombstones for present nodes. Undo/redo (`fibrine.undo`) was retargeted
  to the same rule (restore drops a tombstone, redo marks dead without adding one). Local delete
  and remote replay now reach byte-identical states, fixing the FIBS snapshot parity gap noted by
  the wave-H blind review.
- Toolchain pin raised to Blood 0.0.28 (`blood rewrite --to 0.0.28` changed only `workspace.blood`).
  By hand: workspace `Grant`s now carry a `source` (coag.campaign → coag.fit `.Git{path: fit}`,
  coag.campaign → coag.cov `.Git{path: cov}`, sql.sqlite → bsqlite `.Blood` with `.Random`),
  `fibrine.clot` tests provide `std.sys.Random.Fixed`, and coag is bumped to v0.2.1 for the
  0.0.28 `fit_end` ownership rule.

- `fibrine.sync` compact text payload codec v2: `encode_fugue_op`/`decode_fugue_op` and the new
  `encode_text_op`/`decode_text_op` take the record `OpId` as context and stop repeating it in the
  payload; inner ids are `(agent uleb, time ZigZag delta uleb, seq ZigZag delta uleb)` and `ch` is
  a canonical uleb code point. Non-minimal varints fail with `WireError.Overlong` (FIBW-005).
  A 1000-insert log shrinks from 49 011 B to 9 011 B for RGA and 70 011 B to 13 011 B for Fugue.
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
- New [`docs/benchmarks.md`](docs/internal/benchmarks.md): head-to-head harness vs Yjs, Automerge and Loro,
  published as blocked until the shared host is quiet.
- `fibrine.store` op-log format v2 (`FIBL`): an ascending agent table plus varint delta columns
  (`seq` deltas, `time` ZigZag deltas, varint lengths) instead of four fixed-width columns; the
  framing drops from 24 bytes to 3 bytes per operation in a single-agent log (a 200-op log goes
  from 5 899 B to 1 701 B, Snappy 1 897 B to 981 B). The decoder rejects a non-canonical varint,
  an unsorted agent table and any column that overruns the log (`StoreError.Corrupt`, FIBC-005).
  The naive oracle in `fibrine.verify` was rewritten for v2; the flat v1 layout is gone.
- Compact text-op payloads in `fibrine.sync`: a payload no longer repeats the record's 20-byte
  `OpId` nor its origin's — both are encoded relative to the record (`encode_text_op` /
  `decode_text_op`, `encode_fugue_op` / `decode_fugue_op`, which now take the record id as
  context). 1000 RGA inserts: 49 011 B -> 9 011 B; 1000 Fugue inserts: 70 011 B -> 13 011 B.
  Non-minimal or overflowing varints are rejected with `WireError.Overlong` (FIBW-005).
- New `FIBS` state snapshot codec for `Rga` and `Fugue` (`fibrine.store/snapshot.blood`):
  `encode_snapshot` / `decode_snapshot`, `encode_rga_snapshot` / `encode_fugue_snapshot`,
  `snapshot_state_vector`. A 1000-char document is 4 142 B (RGA) / 5 142 B (Fugue) as sequential
  appends and 5 927 B / 6 879 B at random positions, against 69 789 B / 90 509 B as the op log
  before the v2 codecs.
- `FIBD` document container (`fibrine.store/container.blood`): a `FIBS` snapshot plus the `FIBL`
  suffix op log, with `encode_document` / `decode_document` / `rebuild_rga` / `rebuild_fugue`, and
  `fibrine.persist.save_document` / `load_document` over `pkg/kv`.
- `fibrine.verify/snapshot_roundtrip_tests.blood`: seeded properties and two bounded exhaustive
  models (`Proof.Proved`) for `decode(encode(state)) == state`, canonical bytes, state-vector
  coverage and `merge(snapshot(a), snapshot(b)) == merge(a, b)`, plus two mutation gates that a
  snapshot decoder dropping the delete bitmap or the origins is caught.
- `FIBW` v2 sync wire frame (`fibrine.sync/wire.blood`): state vector as uleb pairs plus the same
  per-agent varint delta columns as `FIBL`; a 200-op message with 4-byte payloads is 1 414 B
  against 5 625 B in the v1 fixed-width layout. Caps unchanged, non-minimal varints rejected
  (`WireError.Overlong`, FIBW-005).
- `fibrine.verify/wire_roundtrip_tests.blood`: seeded round-trip and canonical-byte properties for
  sync messages and both payload codecs, two bounded exhaustive models (`Proof.Proved`) and two
  mutation gates (a decoder that drops the last op, one that ignores payload deltas).
- Hardening after a blind review of the v2 codecs: time deltas use a delta form that cannot trap
  the encoder or decoder (`u64::MAX` escape + absolute value past 2^63-1), sequence deltas and
  block counts are range-checked before the add, `decode_sync_message` rejects an unsorted or
  duplicated state vector, and payload code points must be Unicode scalars (surrogates refused).
  Seven regression tests cover the overflow, escape, mutation-sweep and strictness cases.
- Text insert fast path (`fibrine.text`): fused the integrate scans in `Rga.integrate` /
  `Fugue.integrate`, dropped by-value copies of the char structs in the hot loops, replaced
  swap-based tail moves with right-shifts, and returned the landing index from the Fugue insert so
  the caller no longer re-scans. Measured at load 17 (author's harness): Fugue inserts 6.15 → 3.48 ms,
  RGA mixed 2.13 → 1.55 ms, canonical state bytes unchanged; blind review found no regression.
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
