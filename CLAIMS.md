# fibrine — claims ledger

Every claim below names where it is checked. A claim without a check is not made.

| Claim | Where | Status |
|---|---|---|
| LWW register merge is commutative, idempotent, associative and converges | `fibrine.verify`: `LWW-register` (`verify.Spec.explore` → `Proof.Proved`) | proven |
| MV register (multi-value, concurrent values kept) same laws | `fibrine.verify`: `MV-register` | proven |
| Add-wins OR-Set (observed-remove) same laws | `fibrine.verify`: `add-wins or-set` | proven |
| PN-counter same laws | `fibrine.verify`: `PN-counter` | proven |
| LWW-map same laws | `fibrine.verify`: `LWW-map` | proven |
| RGA text sequence same laws over the 4-node universe | `fibrine.verify`: `RGA text sequence` | proven |
| Fugue text sequence (maximal non-interleaving) same laws | `fibrine.verify`: `Fugue text sequence` | proven |
| Collaborative document (`DocMap`: LWW scalars, nested maps, text values, rich-text values) same laws | `fibrine.verify`: `DocMap` (61 981 states) | proven |
| Fugue: concurrent block inserts stay contiguous (non-interleaving) | `fibrine.text` tests `fugue: concurrent block inserts … never interleave` + seeded property test | tested |
| Sync: a peer receives exactly the operations it lacks (Merkle range reconciliation) | `fibrine.sync` tests + `fibrine.verify.reconcile` | tested |
| Sync: dropped, duplicated and reordered messages still converge | `fibrine.sync` test `dropped, duplicated and reordered deliveries still converge` | tested |
| Sync wire economy: a one-op divergence on a 200-op log sends 1 leaf | `fibrine.sync` test `wire economy` | tested |
| Audit: an operation's Merkle inclusion proof verifies against its agent head; tampered payload/index/proof rejected | `fibrine.sync/audit_tests.blood` (7 tests) | tested |
| Fuzz campaign: 34 seeded suites, 114 000 cases, 0 failures (Blood 0.0.23); `blood test --seeds 0:20` on 0.0.26: 37 seeded tests, 740 cases, 0 failures | `docs/fuzzing.md`, `blood test --seeds 0:20` | tested |
| Snapshot bootstrap: a lagging replica bootstraps from a `FIBB` snapshot reply or a `FIBW` ops reply, whichever is smaller, and ends byte-identical to the sender; a replica whose log is not a complete source for its state answers with a snapshot | `fibrine.store/bootstrap_tests.blood` (12 tests, seeded mix) | tested |
| Bootstrap hostile input: random buffers and frame-shaped garbage fail with typed errors; every truncation, trailing byte and bit flip over `FIBB` snapshot and `FIBW` ops replies fails with a typed error or re-encodes canonically | `fibrine.store/bootstrap_fuzz_tests.blood` (2 seeded tests) | tested |
| `DocMap` document codec: `encode_docmap` / `decode_docmap` round-trip every value kind (scalars, nested maps, RGA text with deletions), accept only the byte-canonical `FIBM` frame, and reject truncations, trailing bytes, bad magic/version, unsorted keys and nesting past 32 levels (both sides) with typed errors | `fibrine.store/docmap_tests.blood` (3 tests, seeded) | tested |
| Persistence: `fibrine.persist.save_docmap` / `load_docmap` store a `DocMap` as its canonical `FIBM` bytes, round-trip it, overwrite on re-save, load a missing key as none and surface a decode error on corrupt bytes | `fibrine.persist` `save_docmap` / `DocMap` tests | tested |
| Rich-text persistence: `save_richtext` / `load_richtext` store the canonical `FIBR` bytes, round-trip the state, load a missing key as none and surface a decode error on corrupt bytes | `fibrine.persist` `save_richtext` tests | tested |
| `FIBR` hostile input: random buffers and frame-shaped garbage fail with typed errors; every truncation and sampled single-bit flips fail with a typed error or re-encode canonically; the encoder refuses a non-canonical state | `fibrine.store/richtext_tests.blood` (`richtext hostile:` tests) | tested |
| Rich-text state codec: `encode_richtext` / `decode_richtext` round-trip sequence, marks and tombstones to byte-canonical frames (the encoder refuses a non-canonical state), advance the decoded replica's clock past every held id (characters, origins, RGA tombstones, mark ids, anchors, stamps, tombstoned ids), and reject truncations, trailing bytes, bad magic/version, duplicate or descending ids and a live mark that is also tombstoned | `fibrine.store/richtext_tests.blood` (5 tests) | tested |
| `FIBR` rich-text codec round-trip, canonical bytes and clock discipline (the decoded clock is at least every id time in the state) over the reachable `RichText` universe | `fibrine.verify`: `codec proof: FIBR rich-text round-trip over the RichText universe` (`Proof.Proved`) | proven |
| `FIBM` document codec round-trip and canonical bytes over the reachable `DocMap` universe | `fibrine.verify`: `codec proof: FIBM document round-trip over the DocMap universe` (`Proof.Proved`) | proven |
| Documents can hold a rich-text value: `RichTextValue` merges commutatively (via `RichText.merge`), `RichTextValue.replica` re-binds it with the clock past every id it holds, `DocMap.merge` merges it, and the `FIBM` frame round-trips it | `fibrine.verify` `DocMap` convergence proof and `codec proof: FIBM document round-trip...` (universe: two rich-text values per replica — one with a tombstoned mark and a mark id both replicas replay with different payloads, one with a deleted node, two live marks and a pending RGA tombstone), `fibrine.richtext` `richtext value:` test, `fibrine.store` `docmap:` tests | proven |
| Log compaction: `OpLog.prune(log, stable)` drops exactly the records a causal stability frontier (the meet of the replicas' state vectors) covers, keeps the rest canonical, and a pruned log answers a newcomer with a snapshot (`OpLog.is_complete` false on a gap) | `fibrine.sync` `prune:` test + `fibrine.store` `pruned log` test | tested |
| Op-log columnar encoding is canonical (`encode(decode(encode(x))) == encode(x)`) | `fibrine.store` test | tested |
| Persistence: `fibrine.persist.save_log` / `load_log` over `pkg/kv` round-trips a log and surfaces corrupt bytes | `fibrine.persist` tests + seeded fuzz | tested |
| Compressed codec: `encode_log_compressed` / `decode_log_compressed` (Snappy) round-trips the canonical bytes and rejects malformed frames | `fibrine.store/compress_tests.blood` | tested |
| 5-replica sync converges under drops, duplicates, reordering, partitions and split messages; healed phase delivers < 10% of a full-broadcast payload and sends < 50% of its wire bytes | `fibrine.sync/chaos_tests.blood` (lines 367–368) | tested |
| Browser WASM demo: self-contained `fibrine.wasm/demo.html` runs `fibrine_demo_run()` (0 = converged) | headless Chrome + Node | tested |
| Local-aware undo/redo round-trips text edits | `fibrine.undo` tests | tested |
| Undo/redo round-trips an edit and cleans tombstones: restore drops the id from the sorted tombstone list, redo re-adds it sorted, `merge(s, s) == s` throughout (RGA + Fugue) | `fibrine.verify` seeded `undo invariants` tests + `fibrine.undo` tests | tested |
| End-to-end: two Fugue replicas converge after Merkle sync of their ops, and after a columnar store round-trip | `fibrine.sync` / `fibrine.store` e2e tests | tested |
| Fugue non-interleaving over 200 random seeds | `blood test --seeds 0:200 -k 'non-interleaving holds for random' fibrine.text` | tested |
| No `unsafe`, no FFI, no GC in library packages | `caps: []` in every `package.blood`; zero `unsafe` in sources | inspected |
| Linearizability of the sync protocol (append, absorb, sync_round) | `fibrine.verify` linearizability proofs | proven |
| Rich-text marks (Peritext-style, expand) merge laws + convergence | `fibrine.verify`: `rich-text marks` | proven |
| Differential: store codec, `missing_ops`, `Rga.merge`, `OrSet.merge`, `Fugue.merge` agree with naive oracles | `fibrine.verify` differential tests (128 seeded trials each) | tested |
| `OrSet.merge` equals the union/tombstone-filter/dedup/sort reference over random add/remove replica states | `fibrine.verify`: `OrSet.merge matches the union/tombstone-filter oracle` | tested |
| `Fugue.merge` char sequence equals incremental tree-rule integration in id order over random node sets | `fibrine.verify`: `Fugue.merge matches incremental tree-rule integration in id order` | tested |
| Adversarial: malformed store inputs, reversed/duplicate/dropped delivery, delete-before-insert, out-of-range positions | seeded fuzz + regression tests | tested |
| OR-Set merge throughput (release, n = 200): 492 307 ops/s; debug VM: 13 050 ops/s (2026-12-26 rows L13/L14; the 2026-12-25 baseline was 31 823 / 1 915) | `bench/ledger.jsonl`, `blood run --release fibrine.obs.main` | measured |
| Fugue at 1000 chars: append 41.7 ms (147× faster), prepend 39.3 ms (12.2×), 1020 seeded random edits 75.8 ms (6.7×); SLO ceilings 500 ms / 2 s / 500 ms | `bench/ledger.jsonl` rows L6/L17/L24, `bench/slo.toml`, `fibrine.text` perf tests | measured |
| A broken rich-text codec (a decoder that drops a mark) is caught by `verify.breaks` | `fibrine.verify`: `mutation gate: rich-text decoder that drops a mark is Caught by verify.breaks` | tested |
| A broken document codec (a decoder that drops an entry) is caught by `verify.breaks` | `fibrine.verify`: `mutation gate: document decoder that drops an entry is Caught by verify.breaks` | tested |
| A broken (non-commutative) merge model is caught (`Proof.Violated`) | `fibrine.verify` mutation gate test | tested |

## Reproduce

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood check
blood lint
blood test
# the convergence proofs alone (nine models):
blood test -k 'convergence proof' fibrine.verify
```

| coag property campaigns: merge laws, shuffled-delivery convergence, store round-trip, Merkle sync, document codec round-trip; each gate run ratchets coverage against the committed ledger | `fibrine.fuzz` tests + `fibrine.fuzz/ledger/*.jsonl` | tested |
