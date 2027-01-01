---
version: "0.1.0"
updated: "2027-01-01"
toolchain: "0.0.29"
---

# fibrine — status (ratchet)

A gate moves from `open` to `green` and never back. A regression turns a green gate red until the
root cause is fixed and the proof re-runs.

## Gates

| Gate | Wave | Status | Evidence |
|---|---|---|---|
| G0 `blood check` clean | W0 | green | whole workspace |
| G0 `blood lint` clean | W0 | green | whole workspace |
| G0 `blood test` green | W0 | green | every package |
| G1 LWW register convergence | W1 | green | `Proof.Proved` — `lww-convergence` |
| G1 MV register convergence | W1 | green | `Proof.Proved` — `mv-convergence` |
| G1 OR-Set add-wins convergence | W1 | green | `Proof.Proved` — `orset-convergence` |
| G1 PN-counter convergence | W1 | green | `Proof.Proved` — `pncounter-convergence` |
| G1 LWW-map convergence | W1 | green | `Proof.Proved` — `lwwmap-convergence` |
| G2 RGA text convergence | W2 | green | `Proof.Proved` — `rga-convergence` |
| G2 Fugue convergence | W2 | green | `Proof.Proved` — `fugue-convergence` |
| G2 Fugue non-interleaving | W2 | green | `fugue: concurrent block inserts … never interleave` + seeded property test (seeds 0..7) |
| G3 doc merge converges | W3 | green | `fibrine.doc` tests |
| G3 Peritext marks | W3 | green | `fibrine.richtext` 6 tests + `Proof.Proved` — `rich-text marks` |
| G3 DocMap convergence | W3 | green | `Proof.Proved` — `docmap-convergence` (2889 states) |
| G3 mutation variants for doc + richtext | W3 | green | `fibrine.verify`: 3 mutants caught (`BreakVerdict.Caught`) |
| G4 Merkle sync converges | W4 | green | `fibrine.sync` tests |
| G4 minimal byte transfer | W4 | green | one-op divergence on 200-op log sends one leaf |
| G4 e2e Fugue ops through Merkle sync + columnar store | W4/W6 | green | `fibrine.sync` / `fibrine.store` e2e tests |
| G4 Merkle inclusion proofs (audit) | W4 | green | `fibrine.sync/audit.blood`: `op_inclusion_proof` / `verify_op_inclusion` / `agent_head` / `log_head`, 7 tests |
| G4 5-replica chaos + sync byte ledger | W4 | green | `fibrine.sync/chaos_tests.blood`: drops/dups/reorder/partitions/splits, healed payload < 10% of a full broadcast's, wire < 50% |
| G5 local-aware undo/redo | W5 | green | `fibrine.undo` tests |
| G5 undo/redo invariants (round-trip, canonical tombstone cleanup) | W5 | green | `fibrine.verify`: seeded `undo invariants` tests (128 trials, RGA + Fugue) + stale-tombstone negative control |
| G6 store round-trip canonical | W6 | green | `fibrine.store` tests |
| G6 compressed op-log codec | W6 | green | `fibrine.store/compress.blood` (Snappy, "FIBC" v1): ~16-17× on repetitive logs, hostile inputs clean, seeded round-trip |
| G6 wasm build | W6 | green | `fibrine.wasm`: cdylib 53 710 B at 0.0.25 (54 144 B at 0.0.23), wasip1 59 381 B (runs under Node WASI), wasm32 55 989 B; self-contained browser page `fibrine.wasm/demo.html` (headless Chrome: `fibrine_demo_run() -> 0`) |
| G6 kv persistence | W6 | green | `fibrine.persist` (`caps: [.Fs]`): `save_log` / `load_log` over `pkg/kv`, 9 tests + seeded fuzz |
| G7 linearizable sync | W7 | green | `fibrine.verify`: linearizability proofs `Proof.Proved` for the sync protocol |
| G7 differential vs naive oracles (store codec, sync missing_ops, Rga/OrSet/Fugue merge) | W7 | green | `fibrine.verify`: seeded `verify.compare` tests (128 trials each; OrSet union/tombstone-filter oracle, Fugue incremental tree-rule oracle) |
| G7 differential vs Yjs/Automerge/Loro | W7 | green | `docs/internal/differential.md`: 600 schedules, all five implementations 600/600 after the OpId fix |
| G7 mutation gate (broken model caught) | W7 | green | `fibrine.verify`: `mutation gate: a non-commutative merge is caught` |
| G7 codec round-trip proofs | W7 | green | `fibrine.verify`: `codec proof: FIBM document round-trip over the DocMap universe` (2 889 states) and `codec proof: FIBR rich-text round-trip over the RichText universe` (45 804 states), both `Proof.Proved`, each with a mutation gate (`fibm-doc-drop-entry`, `fibr-rtext-drop-mark`) |
| G8 bench ledger + SLO | W8 | green | `bench/ledger.jsonl`, `bench/slo.toml`: merge 492 307 ops/s release (13 050 debug); Fugue 1000-char append 41.7 ms / prepend 39.3 ms / 1020 random edits 75.8 ms (147× / 12.2× / 6.7× vs before) |
| G8 Fugue insert SLOs at 1000 chars | W8 | green | `bench/slo.toml`: append 41 745 750 ns ≤ 500 ms, prepend 39 330 875 ns ≤ 2 s, random 75 786 250 ns ≤ 500 ms |
| G8 distribution (awesome-blood, HOL, badge) | W8 | partial | awesome-blood PR #60 open; HOL badge follows the scan |
| G9 seeded adversarial/fuzz tests (core, text, doc, sync, store, undo, richtext, wire) | W7 | green | seeded suites in every package; hostile wire inputs; `blood test --seeds 0:200` green |
| G9 long fuzz campaign | W7 | green | `docs/fuzzing.md`: 34 seeded suites, 114 000 cases, 0 failures (Blood 0.0.23); 0.0.26 reseed `--seeds 0:20`: 37 suites, 740 cases, 0 failures |
| G8 full-stack example | W8 | green | `examples/collab-doc`: doc + text + sync + undo + persist, `blood run collab_doc.main` → converged, exit 0 |
| G8 CI: check/lint/test + seeded (0:200) + wasm jobs | W8 | green | `.github/workflows/ci.yml` (validated) |
| G8 README / CONTRIBUTING / badges / quick links | W8 | green | README "At a glance" + CI badge + quick links; `CONTRIBUTING.md`; `blood-resource.json` lists all 11 packages |
| G8 mid-document edit performance | W8 | green | Fugue random inserts at n≈1020: 505 ms → 76 ms (6.7×), canonical output unchanged |

- 2026-12-26 — wave 3: `fibrine.persist` (kv), `DocMap` convergence proof (2889 states) + 3 mutation variants, browser WASM demo page, round-2 fuzz (richtext, doc, hostile wire, undo stress).

## Known (open, low severity)

- **RESOLVED (wave K)** — `merge_from` now advances the Lamport clock past the merged ids and the
  clock saturates at `u64::MAX` (a merge holding a max-time id used to trap).

- None.

## Defects the proofs caught (kept as regression history)

1. **OR-Set idempotence** — a tombstoned pair stayed in `pairs`; `merge(s, s) != s`.
   Fix: `remove` drops live pairs and records pair tombstones; merge drops tombstoned pairs.
2. **OR-Set commutativity** — merge sorted pairs by dot alone while the model could reuse a dot for
   two elements; sorting plus unique dots per add.
3. **RGA commutativity** — integration depended on arrival order when a node arrived before its
   origin. Fix: canonical rebuild from the node set (sort by id, place after origin).
4. **Sparse-log reconciliation** (fuzz) — Merkle leaves were indexed by position, so logs with
   sequence gaps reconciled to the wrong range. Fix: per-leaf `seq`, exact fallback for sparse logs.
5. **Doc mismatched containers** (fuzz) — `Text` vs `Map` under the same key merged as if
   compatible, breaking commutativity. Fix: merge containers only of the same kind.
6. **Delete before insert** (adversarial) — a delete delivered before its insert was dropped.
   Fix: `Rga`/`Fugue` persist pending tombstones; a node whose id is tombstoned is born dead.
7. **Fugue out-of-range insert** (adversarial) — an insert past the end anchored at the start.
   Fix: clamp the position to the visible length.
8. **Undo restore left the tombstone behind** — undoing a delete cleared `deleted` but kept the
   id in the sequence's tombstone list, so a later state merge resurrected the delete
   (`merge(s, s) != s`). Fix: restore drops the tombstone; redo re-inserts it sorted and
   deduplicated (caught by the `undo invariants` stale-tombstone control).

- 2026-12-26 — Lead-architect plan (agents 1-4): wire codecs hardened (`wire.blood`, `fugue_wire.blood`, `WireError`), Fugue undo parity + tombstone-safe restore, `OrSet.merge` O(N log N), `OpLog.append/merge` binary search + two-pointer merge, `Rga.integrate` append fast path, OrSet/Fugue differential oracles (128 seeds), bench 31 823 → 136k-492k ops/s, checksum 3200 unchanged.

- 2026-12-26 — wave 4: Merkle inclusion proofs (`fibrine.sync/audit.blood`), full-stack `examples/collab-doc` + `docs/quickstart.md`, long fuzz campaign (`docs/fuzzing.md`, 114 000 cases), CI seeded + wasm jobs, `docs/performance.md`.

- 2026-12-26 — wave 5: Snappy compressed op-log codec, 5-replica chaos + sync byte ledger, README/CONTRIBUTING polish (awesome-blood PR #60 still open, no HOL badge yet), Fugue mid-document insert 6.7× faster.

- 2026-12-27 — toolchain 0.0.25: pin raised from 0.0.23, lock refreshed (`blood pkg update`), no source migration needed (rewrite reported 0 files); `blood check`, `blood lint` 0 findings, `blood test` 171 passed, wasm cdylib builds (53 669 B).

- 2026-12-27 — coag dogfood: `fibrine.fuzz` pins `coag.*` from GitHub (9dfef5af) and runs six campaigns (OrSet and LwwMap merge laws, RGA/Fugue shuffled delivery, store/Snappy round-trip, Merkle sync) at 512 execs with a coverage ratchet against `fibrine.fuzz/ledger/`; `blood check` ok, `blood lint` 0, `blood test` 177 passed.

- 2026-12-27 — hardening: non-scalar remote code points become U+FFFD in RGA/Fugue; equal-stamp ties break on value in Lww/LwwMap; OrSet merge sorts by (dot, element); edge tests for extreme positions, huge deletes, duplicate delivery; `blood test` 189 passed.

- 2026-12-27 — fibrine.clot: SQLite OpLog store through clot v0.15.0 (OpRow entity, tables()/install_schema(), save_log/load_log, 5 tests); `blood check` ok, `blood lint` 0, `blood test` 198 passed.

- 2026-12-27 — thrombin: `StoreError`, `WireError` and `fibrine.clot.Error` derive `thrombin.Error` (codes FIBC/FIBW/FICL, help lines, compact/JSON rendering tests); docs/errors.md.

## Handoff log

- 2026-12-25 — W0 + W1: workspace, core CRDTs, six `Proof.Proved` convergence proofs.
- 2026-12-25 — W2/W3/W4/W5/W6 (partial): RGA text, doc, Merkle sync, undo, columnar store.
- 2026-12-25 — W7/W8 (partial): mutation gate green (broken LWW caught), bench ledger measured; wasm build blocked on host wasm-ld 22 vs LLVM 23 bitcode.
- 2026-12-25 — swarm round: Fugue sequence + proof; rich-text marks + proof; linearizability + differential proofs; seeded fuzz suites; 4 bugs fixed (sparse-log reconciliation, mismatched container merge, delete-before-insert tombstone, Fugue out-of-range insert).
- 2026-12-26 — differential oracles for `OrSet.merge` (union/tombstone-filter reference) and
  `Fugue.merge` (incremental tree-rule integration in id order), 128 seeded trials each;
  UndoStack invariant coverage (undo/redo round-trip + canonical tombstone cleanup, RGA and
  Fugue, 128 seeded trials + stale-tombstone negative control); OrSet/Fugue merge and insert
  optimizations measured in `bench/ledger.jsonl` and `bench/slo.toml`.
- 2026-12-28 — toolchain 0.0.26: `blood rewrite` changed only `workspace.blood`; hand-fixes: `fibrine.sync` now depends on `fibrine.text` and `fibrine.verify` on `fibrine.undo` (undeclared deps are an error in 0.0.26), coag bumped to v0.1.1 (`blood pkg update`). Gates after: `blood check` ok, `blood lint` 0 findings, `blood test` 198 passed, `blood test --seeds 0:20` 37 passed (740 cases), `blood run fibrine.fuzz.main` 6×2048 execs failures=0, `blood run demo30.main` converged. CI: halyard job on the prebuilt installer (verified locally: `halyard plan --format json` exit 0). Bench head-to-head written up as blocked (host load 47+).
- 2026-12-28 — `fibrine.store` op-log v2 (`FIBL`, agent table + varint delta columns): framing 24 B/op -> 3 B/op; 200-op log 5 899 B -> 1 701 B (compressed 1 897 -> 981 B); 1000-op RGA-width log 69 789 -> 49 011 B. New `StoreError.Corrupt` (FIBC-005); naive oracle in `fibrine.verify` rewritten for v2. Gates: check ok, lint 0, test 198 passed, fuzz gate 6x2048 failures=0.
- 2026-12-29 — size wave: compact text payloads in `fibrine.sync` (record-relative ids; 1000 RGA inserts 49 011 -> 9 011 B, Fugue 70 011 -> 13 011 B; `WireError.Overlong` FIBW-005) and the `FIBS` state snapshot codec in `fibrine.store` (1000 random-position inserts: snapshot 5 927 B RGA / 6 879 B Fugue, op log 10 569 / 15 984 B). Gates: check ok, lint 0 findings, `blood test` **217 passed**, fuzz gate 6×2048 failures=0, demo30 ok.
- 2026-12-29 — wave C/D: `FIBD` document container (snapshot + suffix op log) + `fibrine.persist.save_document`/`load_document`; `fibrine.verify` snapshot round-trip model with two bounded exhaustive Proof.Proved and two mutation gates. Gates: check ok, lint 0, `blood test` **237 passed**, proofs 9/9, fuzz gate 6×2048 failures=0.
- 2026-12-29 — wave E: `FIBW` v2 sync wire frame (uleb state vector + per-agent varint delta columns, same scheme as `FIBL`): 200-op message 5 625 -> 1 414 B. Gates: check ok, lint 0, `blood test` **238 passed**, fuzz gate 6×2048 failures=0, demo30 converged.
- 2026-12-29 — wave F: `fibrine.verify/wire_roundtrip_tests.blood` (256-trial round-trip + canonical properties for FIBW v2 and both payload codecs, 2 bounded Proof.Proved models, 2 mutation gates). Gates: check ok, lint 0, `blood test` **246 passed**, proofs 9/9, fuzz gate clean.
- 2026-12-29 — codec hardening after blind review (6 high + 1 medium + 1 low defects caught before landing): overflow-safe time deltas with a `u64::MAX` escape, checked seq/count arithmetic, sorted-clock and scalar-code-point strictness in the wire codecs; 7 regression tests. Gates: check ok, lint 0, `blood test` **256 passed**, proofs 9/9, fuzz gate 6×2048 failures=0.
- 2026-12-29 — wave H: text insert fast path (fused integrate scans, index loops, right-shifts, Fugue landing index); blind review clean. Gates: check ok, lint 0, `blood test` **256 passed**, proofs 9/9, fuzz gate clean. Author's harness at load 17: Fugue 6.15 → 3.48 ms, RGA mixed 2.13 → 1.55 ms; quiet re-capture requested.
- 2026-12-30 — toolchain 0.0.28: `blood rewrite` changed only `workspace.blood`; by hand: `Grant` now needs a `source` (coag.campaign→coag.fit `.Git{path: fit}`, new coag.campaign→coag.cov `.Git{path: cov}`, sql.sqlite→bsqlite `.Blood` + `.Random`), `fibrine.clot` tests provide `std.sys.Random.Fixed` (sql.sqlite.Memory needs it), coag bumped to v0.2.1 (0.0.28-compatible `fit_end`). Gates: `blood check` ok, `blood lint` 0 findings, `blood test` **256 passed**, proofs 9/9, fuzz gate 6×2048 failures=0, demo30 converged.
- 2026-12-31 — wave I: canonical tombstones. `Rga`/`Fugue` tombstones now hold only ids deleted before their node arrived; a present node is just `deleted = true`. A node arriving whose id is tombstoned is born dead and clears the tombstone; `merge` drops any tombstone for a present node; undo/redo flip the deleted flag without tombstoning a present node. Local delete and remote replay now produce identical states (`a == b`, snapshot bytes equal). Gates: `blood check` ok, `blood lint` 0 findings, `blood test` **260 passed**, proofs 9/9, fuzz gate 6×2048 failures=0, demo30 converged.
- 2026-12-31 — wave I (canonical tombstones) + wave J (delete ops own `OpId`): tombstones only for deletes that arrived before their node, delete ops carry their own id so op logs no longer drop deletes; blind reviews clean (2 latent/low findings recorded). Gates: check ok, lint 0, `blood test` **262 passed**, proofs 9/9, differential 11/11, fuzz gate 6×2048 failures=0.
- 2026-12-31 — wave K: `merge_from` observes the highest merged id time once in the Lamport clock (idempotent); `Lamport.tick`/`observe` saturate at u64::MAX (blind-review medium: max-time id trapped through merge_from). Gates: check ok, lint 0, text 48/48, core 13, undo 17, sync 42, store 41, clot 6, persist 16, collab-doc 4/4, differential 11/11.
- 2026-12-31 — toolchain 0.0.29: `blood rewrite --to 0.0.29` changed no sources; `blood pkg update` re-locked the seven `pkg` entries to `e81cbcb1b714`; documented pins and CI installer URLs bumped by hand. The new `too_many_params` and `bool_param_flag` lint rules flag nothing in fibrine. Gates: `blood check` ok, `blood lint` 0 findings, `blood test` 266 passed (core 13, text 48, doc 7, sync 42, undo 17, store 41, persist 16, richtext 8, clot 6, verify 55, fuzz 6, obs 2, wasm 1, collab-doc 4), differential 11/11, fuzz gate 6×2048 failures=0, demo30 converged. (Heavy proof tests need `BLOOD_TEST_TIMEOUT_MS=240000` under the current host load; at the 30 s default five of them time out on load ~300.)
- 2026-12-31 — wave L: snapshot-based bootstrap handshake (`fibrine.store/bootstrap.blood`). `plan_bootstrap` picks between a `FIBW` ops reply and a `FIBB`-wrapped `FIBD` snapshot reply by encoded size (snapshot iff strictly smaller); `apply_bootstrap_rga`/`apply_bootstrap_fugue` merge a snapshot into a replica and replay its suffix. Blind review caught one high defect — a snapshot-bootstrapped receiver absorbed the sender's state vector with an empty log, so a peer bootstrapping from it got a partial ops reply and lost the document — fixed by taking the sender's state vector as a parameter and answering with a snapshot whenever `OpLog.state_vector(log) != sv` (`BootstrapPlan.log_complete`), plus a medium (undecodable op payloads were skipped while the state vector advanced; both branches now fail with `WireError`). Two regression tests added. Gates: check ok, lint 0, store 51 passed, whole suite 276 passed, proofs 9/9, differential 11/11, fuzz gate 6×2048 failures=0.
- 2027-01-01 — wave M: log compaction by a causal stability frontier. `fibrine.sync.StateVector.meet` (pointwise minimum) and `OpLog.prune(mut log, stable)` (drops the covered records, keeps the rest canonical, returns the count); `OpLog.is_complete(log, sv)` is the gap-aware completeness check (a state-vector comparison misses a pruned prefix that leaves the newest record), and `fibrine.store.plan_bootstrap` now uses it for `log_complete`. Blind review caught 2 high defects before landing — the state-vector equality check let a partially pruned log serve a partial ops reply, and the documented recipe (join over every replica) pruned operations a lagging replica still needs — fixed at the root with `meet` + `is_complete` and 3 regression tests. Docs truth pass alongside: README badges (279 tests, 15 `Proof.Proved` models), ROADMAP W6 done, RESUME refresh, CLAIMS entries. Gates: check ok, lint 0, sync 43, store 53, whole suite **279 passed**, proofs 15/15, differential 11/11.
- 2027-01-01 — wave N: hostile-input coverage for the bootstrap handshake (`fibrine.store/bootstrap_fuzz_tests.blood`, 2 seeded tests): random buffers and frame-shaped garbage must fail with typed errors; every truncation, trailing byte and single-bit flip over valid `FIBB` snapshot and `FIBW` ops replies must be rejected or re-encode canonically. Blind review: no high, 2 medium (the `FIBW` frame was never truncated or given a trailing byte, and the changelog overclaimed the random-buffer loops' coverage — both fixed, the docs now match what the loops assert). A tombstone-GC wave was drafted and dropped: the blind review showed a stability frontier does not prove that a tombstoned node's insert can never be re-delivered, so `gc_*_tombstones` could resurrect text; ARCHITECTURE's "no tombstone GC" non-goal stands. Gates: check ok, lint 0, store 55 passed, total **281 passed**.
- 2027-01-01 — wave O: `FIBM` document codec — `fibrine.store.encode_docmap` / `decode_docmap` write a `DocMap` as one canonical frame (sorted keys, LWW stamps, nested maps, `FIBS` snapshots for text values, nesting capped at 32 levels on both sides). Blind review: no trap and no byte-level canonicality break across ~9 000 hostile frames; 2 medium fixed — the encoder had no depth cap (a 33-deep document encoded to bytes the decoder rejected) and the decoder accepts text whose RGA character order the FIBS decoder does not validate (documented as the FIBS decoder's job, the claim narrowed to byte-canonical); a low (the deep-nesting test was vacuous) fixed with a real 34-level frame plus an encoder cap test; ARCHITECTURE deps and section updated. Gates: check ok, lint 0 findings, store 58 passed, sync 43 passed, total **284 passed**.
- 2027-01-01 — wave P: `fibrine.persist.save_docmap` / `load_docmap` — a `DocMap` stored in `pkg/kv` as its canonical `FIBM` frame (encode runs before the kv handle opens, so a depth failure leaks nothing; corrupt bytes surface `StoreError`, a missing key loads as `.None`). Blind review: no high or medium; 3 low fixed (the corrupt-bytes test now asserts the exact `truncated` tag, the quickstart package table lists the new entry points, the G6 gate row names them). Gates: check ok, lint 0 findings, persist 20 passed, total **288 passed**.
- 2027-01-01 — wave Q: `FIBR` rich-text codec — `fibrine.store.encode_richtext` / `decode_richtext(bytes, agent)`: a `FIBS` sequence snapshot, the live marks (Bold, Italic, Link href, Comment id, anchors, LWW stamp) sorted by id and the tombstoned mark ids; decoding rebuilds a replica for `agent` with its Lamport clock and sequence counter advanced past every id the state holds. Blind review: 1 high (the clock scan skipped the RGA tombstones and dangling origins, so the next local op could re-mint a tombstoned id — fixed, with a regression test) and 1 medium (the live-vs-tombstoned check was quadratic on hostile frames — now one merge pass), plus 2 lows fixed (the clock assertion was too weak to catch the high; the claims now narrow canonicality to bytes). Gates: check ok, lint 0 findings, store 63 passed, total **293 passed**.
- 2027-01-01 — wave R: rich-text persistence and FIBR hostile-input coverage. `fibrine.persist.save_richtext` / `load_richtext(dir, key, agent)` store a `RichText` in `pkg/kv` as its canonical `FIBR` frame; `fibrine.store/richtext_tests.blood` gains two seeded hostile tests (random buffers and frame-shaped garbage never trap; every truncation and sampled bit flips are rejected or canonical). Blind review: no high; 2 medium fixed (the claims said "every single-bit flip" for a sampled sweep; the random-buffer re-encode branch is unreachable and is no longer claimed) and 1 low (the encoder now refuses a non-canonical state — descending or duplicate ids, a mark both live and tombstoned — instead of writing bytes the decoder would reject, so `save_richtext` cannot persist a document that `load_richtext` refuses). Gates: check ok, lint 0 findings, persist 23 passed, store 65 passed, total **298 passed**.
- 2027-01-01 — wave S: codec proof for the `FIBM` document frame — `fibrine.verify/doc_codec_models.blood` explores the reachable `DocMap` universe (2 889 states) and requires both replicas and their merge to encode, decode back equal and re-encode to the same bytes: `Proof.Proved`. Blind review: no high or medium; mutation probes confirm it bites (a decoder returning an empty document or an encoder dropping a key gives `Proof.Violated`), and the one low note is scope (the universe builds ints, strings, one nested map and text, not bools or negative ints — those branches are covered by the store unit tests). Gates: check ok, lint 0 findings, verify 56 passed, total **299 passed**.
- 2027-01-01 — wave T: codec proof for the `FIBR` rich-text frame — `fibrine.verify/richtext_codec_models.blood` explores the reachable `RichText` universe (45 804 states) and requires every replica and merge to encode, decode back to the same replicated state, re-encode the same bytes and decode with a Lamport clock at least as high as the highest id time in the state: `Proof.Proved`. Blind review: no high or medium; removing `rt_clock` from the decoder makes the proof fail (`custom:clock`) and dropping mark decoding fails it too, so the model bites. Two low notes recorded (the universe's mark anchors and stamp times are below its mark id time, so those clock arms are exercised only by unit tests; the test moved to its own `richtext_codec_tests.blood`). Gates: check ok, lint 0 findings, verify 57 passed, total **300 passed**.
- 2027-01-01 — wave U: the size report (`blood run fibrine.obs.sizes.main`) prints `docmap=` and `richtext=` too — a `DocMap` with a title, a 1000-character `body` and a nested `meta` map is 6 722 B; a `RichText` with the same text and 20 live bold marks is 7 016 B. Blind review: 1 medium fixed (an encode failure would have printed 0 and passed the test — the test now asserts both metrics are positive and present in the report) and 1 low (the docs called it "the same workload"; it is the same seed and insert count over a mixed code-point alphabet). Numbers verified byte-identical across repeated runs. Gates: check ok, lint 0 findings, obs 2 passed.
- 2027-01-01 — wave V: mutation gate for the `FIBM` codec proof — `fibrine.verify/doc_codec_mutation_tests.blood` runs the same `DocMap` universe against a decoder that forgets the last entry and requires `verify.breaks` to catch it. Blind review: no high; 1 medium fixed (an encoder refusal was folded into the mutant being caught — encode and decode refusals now carry their own kinds, so the gate can only pass on a real round-trip failure) and 1 low (the mutant now covers both replicas and their merge, not just replica A). Gates: check ok, lint 0 findings, verify 58 passed, total **301 passed**.
- 2027-01-01 — wave W: mutation gate for the `FIBR` codec proof — `fibrine.verify/richtext_codec_mutation_tests.blood` runs the rich-text model against a decoder that forgets the last live mark and requires `verify.breaks` to catch it. Blind review: no high or medium; swapping the mutant for the real decoder makes the gate fail (SURVIVED, 45 804 states) and encoder/decoder refusals surface as their own kinds, so the gate only passes on a real round-trip failure. Gates: check ok, lint 0 findings, verify 59 passed, total **302 passed**.
- 2027-01-01 — wave X: seventh coag fuzz target — `DocCodecRoundTrip` in `fibrine.fuzz/codecs.blood` (random `DocMap` with signed ints, strings, bools, a nested map and text; encode, decode back equal, re-encode byte-identical, junk buffers refused or canonical), a 512-exec gate test with the `fibrine.fuzz/ledger/doc-codec.jsonl` ratchet baseline, and `blood run fibrine.fuzz.main` now 7 targets × 2048 execs failures=0. Blind review: no high; 4 lows fixed (the README sentence and package row still listed six, the generator had no negative ints or nested maps, and the junk-buffer accept branch is unreachable — noted, not claimed as covered). Gates: check ok, lint 0 findings, fuzz 7 tests, verify 59, total **303 passed**.
- 2027-01-01 — wave Y: docs truth sweep — README test badge 303 and Proof.Proved ×17 with the model list (17 = 9 convergence, 2 linearizability, 2 snapshot, 2 wire, 2 codec), the prose and sample transcript counts, RESUME's per-package split and next steps, CLAIMS' proof filter comment ("nine models"), and the ledger date. Blind review: the edited numbers match the tree (303 declarations, 18 `proof`-named verify tests of which one is a mutation gate); the medium/low items it raised in untouched lines (264/278 counts, a stale split pointer, "six models") are fixed in the same commit.
- 2027-01-01 — wave Z (drafted, not landed): rich text as a `DocMap` value (`Value.RichText`, `set_richtext`/`get_richtext`, `FIBM` tag 5, a rich-text value in the proof universe). Two blind-review rounds killed it. The first found `DocMap.merge` non-commutative when two replicas wrote rich texts under different agent ids (RichText equality includes its replica bookkeeping) and `decode(encode(m)) != m` after a delete (the clock sat above the state maximum); the rework — a canonical value form (`RichText.as_value`: agent 0, clock and counter derived from the state) — fixed both but made a read-back value an agent-0 replica, so `get_richtext` → edit → `set_richtext` from two replicas mints colliding ids and loses data, and `DocMap.put` with a raw `RichText` still bypasses canonicalization. Reverted: rich text needs its own bookkeeping-free value type plus a re-bind-to-agent constructor before it can live in a document. The rest of the wave (a richer doc proof universe, both convergence flags cleared on local writes) went with it.
