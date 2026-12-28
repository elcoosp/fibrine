---
title: "Benchmarks"
description: "Status: blocked — no timing numbers are claimed yet."
type: how-to
sidebar:
  order: 1
---
**Status: blocked — no timing numbers are claimed yet.** The measurement exists and runs, but the
host it must run on (`mac-mini-2`) was shared with the whole crew and never dropped below a
1-minute load average of 47 during a 20-minute watch on 2026-12-28. Crew rule: a timing claim is
published only from a host with 1-minute load average under 8, with the load recorded, the exact
command, and the median of at least five interleaved runs. The numbers measured under load are in
the appendix below and are explicitly **not** a claim.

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
