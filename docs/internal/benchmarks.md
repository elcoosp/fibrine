> Internal document: competitor comparison. Kept out of the published docs site.

# Head-to-head benchmark: fibrine vs Yjs, Automerge, Loro

**Status: blocked — no timing numbers are claimed yet.** The measurement exists and runs, but the
host it must run on (`mac-mini-2`) is shared with the whole crew. On 2026-12-28 it never dropped
below a 1-minute load average of 47 during a 20-minute watch; on 2026-12-29 at 03:14 (the crew's
quiet window) the guard refused again at load 17.98, with the load rising to 23.3 in the following
45 seconds. On 2026-12-29 at 11:03 CET (right after a reboot) the run started at load 5.9 and other
threads' builds pushed it to 23-60 during the measured repetitions, so that run is not claimed
either (its raw JSON is in `~/.capy/work/bench-vs/results/`). Crew rule: a timing claim is published only from a host with a 1-minute load average
under 8, with the load recorded, the exact command, and the median of at least five interleaved
runs. The numbers measured under load are in the appendix below and are explicitly **not** a
claim.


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
