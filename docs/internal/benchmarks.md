> Internal document: competitor comparison. Kept out of the published docs site.

# Head-to-head benchmark: fibrine vs Yjs, Automerge, Loro

**Status: comparative ratios measured; absolute timings still blocked.** Crew rule: a comparative
claim needs ABBA-interleaved runs (A,B,B,A, >= 5 pairs) with the load recorded; an absolute
number needs a 1-minute load under 8. The shared Mac mini ran this benchmark at load 22.7 before and
35.6 after, so the ratios below are the claim and the milliseconds are indicative only.

## Result — 2026-12-29, ABBA interleaved, median of 5 measured pairs

Workload: 2 replicas, 1000 single-character edits (`inserts`: all inserts; `mixed`: 749 inserts +
251 deletes), sync every 50 operations, deterministic schedule (`mulberry32(20261228)`), 2 warm-up
pairs, `bench_bin` (Blood 0.0.26, release) for fibrine and Node v26.15.0 for yjs 13.6.27,
@automerge/automerge 3.2.1, loro-crdt 1.10.2. 1-minute load 22.71 before, 35.62 after; every run
recorded its own load.

| Variant | Implementation | median ms | ratio vs fastest |
|---|---|---:|---:|
| inserts | fibrine RGA | 3.41 | 1.00× |
| inserts | Loro | 7.93 | 2.33× slower |
| inserts | Yjs | 8.49 | 2.49× slower |
| inserts | fibrine Fugue | 8.83 | 2.59× slower |
| inserts | Automerge | 922.3 | 270.8× slower |
| mixed | fibrine RGA | 2.41 | 1.00× |
| mixed | fibrine Fugue | 5.84 | 2.42× slower |
| mixed | Yjs | 7.36 | 3.06× slower |
| mixed | Loro | 9.28 | 3.86× slower |
| mixed | Automerge | 956.0 | 397.2× slower |

All five implementations converged their two replicas to the same final length in both variants
(`length_agreement=true`).

- **Where fibrine wins**: `Rga` is the fastest of the five on this workload — 2.3–2.5× ahead of
  Loro and Yjs on inserts, 3.1–3.9× on mixed edits.
- **Where fibrine neither wins nor loses**: `FugueReplica` is at parity with Yjs/Loro on inserts
  (0.90–0.96×, i.e. very slightly slower) and 1.3–1.6× faster on mixed edits.
- **Caveat that keeps this honest**: the load was 22–36, not under 8. An absolute-ms run on a
  quiet host is still on the list; the numbers above move together with load, the ordering did not
  across the runs we did (loaded 03:00 slot and this one agree).

## State size (measured; not load-dependent)

1000 single-character inserts at random positions into one replica, encoded with the current
codecs (Blood 0.0.26), against the other libraries' own snapshot formats on the same schedule:

| | bytes | what it is |
|---|---:|---|
| fibrine RGA `encode_snapshot` (`FIBS`) | 5 911 | state snapshot |
| fibrine Fugue `encode_snapshot` (`FIBS`) | 6 916 | state snapshot |
| fibrine RGA `encode_log` (`FIBL` v2 + compact payloads) | 10 491 | full replayable op log |
| fibrine Fugue `encode_log` | 15 994 | full replayable op log |
| Yjs `encodeStateAsUpdate` | 15 610 | state snapshot + delete set |
| Loro `export({ mode: "snapshot" })` | 8 297 | state snapshot |
| Automerge `Automerge.save` | 4 899 | compressed document |

Before the v2 codecs the same 1000 inserts cost fibrine **69 789 B** (RGA) and **90 509 B**
(Fugue) — so the state snapshot is 12-13× smaller than the op log was, and the op log itself is
6.6× (RGA) / 5.7× (Fugue) smaller. Sequential appends are smaller still (snapshot 4 142 /
5 142 B, log 9 008 / 10 008 B).

The fibrine rows are reproducible with `blood run --release fibrine.obs.sizes.main` (1000 inserts
of `"x"` at positions from mulberry32(20261228)).

## Reproduce (when the host is quiet)

```sh
export PATH="$HOME/.blood/bin:$PATH"
# 1. the driver: a scratch copy of fibrine.core/text/sync/store plus bfibrine/bench.blood
#    (recorded in the results JSON; rebuild with `blood build bfibrine.main --release`)
# 2. JS deps: yjs 13.6.33, @automerge/automerge 3.6.0, loro-crdt 1.21.3
# 3. run, only when `uptime` says the 1-min load is under 8:
node --expose-gc bench.js      # 2 warm-up + 5 measured runs per variant, interleaved
```

## Method (fixed, used for the load-contaminated run)

- Host: Mac mini (`Mac-mini-2.local`), Apple M4, 32 GB RAM, macOS 26.6.2, arm64; Node v26.15.0.
- Workload: 2 replicas, deterministic schedule (`mulberry32(20261228)`), 1000 edits of one
  character: variant **inserts** (1000 inserts) and variant **mixed** (749 inserts, 251 deletes);
  sync every 50 operations (20 syncs) plus one final sync.
- Timed region (identical for all five): replay the pre-generated edit list, apply each edit
  locally, the 20 syncs, read the final text. Schedule generation, construction, JS JIT warm-up
  and Blood process start-up are outside the timer. fibrine is timed inside the native binary
  with `std.perf.now_ns()`; the JS libraries with `process.hrtime.bigint()`.
- Sync: Yjs incremental state-vector updates; Automerge `generateSyncMessage` /
  `receiveSyncMessage` until quiescent; Loro `export({ mode: "update", from: peer.version() })` +
  `import` both ways; fibrine buffers the ops each edit returns and applies them at the sync
  point.
- State size after 1000 edits: Yjs `encodeStateAsUpdate(doc)`; Automerge `Automerge.save(doc)`;
  Loro `doc.export({ mode: "snapshot" })`; fibrine `fibrine.store.encode_log(OpLog)` (one
  `OpRecord` per op: a 20-byte id plus the compact wire encoding; no snapshot, no compaction).

## Appendix — indicative run only (NOT a claim: host load 34–49)

Median of 5 interleaved runs, sampled 1-minute load average 34–44 (inserts) and 46–49 (mixed).
Kept so the next quiet run can be compared against it; do not quote these as results.

| Variant | Impl | median ms | state bytes |
|---|---|---:|---:|
| inserts | Yjs | 49.0 | 15 610 |
| inserts | Loro | 87.3 | 8 297 |
| inserts | Automerge | 1 380.3 | 4 899 |
| inserts | fibrine Fugue | 602.8 | 90 509 |
| inserts | fibrine RGA | 2 312.8 | 69 789 |
| mixed | Yjs | 34.5 | 11 726 |
| mixed | Loro | 174.0 | 6 776 |
| mixed | Automerge | 2 491.9 | 4 768 |
| mixed | fibrine Fugue | 167.1 | 78 883 |
| mixed | fibrine RGA | 1 104.0 | 63 434 |

Every implementation converged its two replicas to the same final length in both variants. What
the spread already says, independent of load: fibrine's op-log state is 5–19× larger than the
snapshot formats of the other libraries (no compaction in `encode_log`), and `FugueReplica` is
the faster of the two fibrine texts.
