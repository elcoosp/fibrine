---
title: "Differential validation"
description: "Date: 2026-12-26. This run compares fibrine.text (TextReplica / RGA and FugueReplica / Fugue) against Yjs, Automerge and Loro on seeded random edit schedules where every correct te"
type: how-to
sidebar:
  order: 4
---
Date: 2026-12-26. This run compares `fibrine.text` (`TextReplica` / RGA and `FugueReplica` / Fugue)
against Yjs, Automerge and Loro on seeded random edit schedules where every correct text CRDT must
produce the same plain-text result.

## Versions

- Blood: 0.0.23 (`blood 0.0.23 (#d1b78d0b, store vintage #ce5d0f30)`); this run predates the 0.0.25 pin
- Node: v26.15.0; npm: 11.21.3 (packages were installed with npm)
- `yjs` 13.6.33
- `@automerge/automerge` 3.6.0
- `loro-crdt` 1.21.3
- fibrine sources copied unmodified into the scratch workspace (repo HEAD `bc81930`):
  - `fibrine.text/fugue.blood` sha1 `ea9373492c5392c7e6eb6dff43294a85cc5c9f91` (the working-tree
    version at test time; an earlier run against the checked-in `fugue.blood` sha1
    `3a6cdcc8952a665454d6f7a21aa01eee8a1f90b8` gave identical counts)
  - `fibrine.text/rga.blood` sha1 `15c6bf0154c5669de7febf85e26577cfb1ebc1b4`
  - `fibrine.core/clock.blood` sha1 `4188351d3de51ab10e1c6ea86d9680401b759659`

## Setup

Scratch workspace: `~/.capy/work/differential/`

- `harness.js`: seeded schedule generator and adapters for Yjs, Automerge, Loro and the Blood
  driver. Seeds are deterministic (`mulberry32`).
- `bfibrine/`: standalone Blood package (`package.blood`, `bfibrine.blood`) that reads a script of
  `I` (insert), `D` (delete) and `S` (sync-all) lines and drives both `TextReplica` and
  `FugueReplica`. It was compiled once (`blood build bfibrine.main -o bfibrine_bin`) and run per
  schedule. Because a path package outside a Blood workspace does not resolve to workspace members,
  `fibrine.core` and `fibrine.text` were copied verbatim into `vendor/` and listed in a scratch
  `workspace.blood`; the repository was not modified.
- Sync in the Blood driver applies the pending op batch of every replica to every replica
  (`TextReplica.apply` / `FugueReplica.apply`); the JS adapters exchange state/updates in the same
  sync steps (`Yjs.applyUpdate`, `Automerge.merge`, `LoroDoc.import`).

## Schedule kinds

100 seeds per kind per replica count, replica counts 2 and 3: 600 schedules in total.

- `sequential` (200): 4–11 random edits; each edit is made by one replica and followed by a full
  sync. Expected text is computed by the harness with plain JS string operations, starting from
  the empty string.
- `concurrent-regions` (200): a synced random base is split into 2 or 3 contiguous regions, with a
  guard `|` inserted between regions through synced edits. Each replica then makes 1–3 random
  edits confined to its own region without seeing the others, followed by one full sync. The
  expected text is the concatenation of the independently computed final region texts with the
  guards.
- `concurrent-deletes` (200): a synced random base is split into guarded regions as above; each
  replica deletes a random range within its own region, then one full sync. The expected text is
  the base with the union of those ranges removed.

Edits use a fixed BMP character pool (ASCII, accented Latin, Greek, Cyrillic, CJK, arrows and
symbols) with no whitespace, so JS UTF-16 indices and fibrine's Unicode scalar indices coincide.

### Exclusions

- Concurrent inserts at the same position and other overlapping concurrent edits are deliberately
  excluded: CRDT implementations legitimately differ in tie-breaking order for these
  (RGA/Fugue/Yjs/Automerge/Loro have different, valid orders). The guarded regions ensure no
  replica's operations overlap another replica's characters or gaps.
- No partial or reordered sync schedules, no state-based-only merge path (fibrine ops are broadcast
  as in the JS adapters), and BMP-only text are tested here.

## Results (primary run)

600 schedules. A schedule counts as a match for an implementation when every replica's final text
equals the harness's expected text.

| Implementation | Sequential (200) | Concurrent regions (200) | Concurrent deletes (200) | Total (600) |
|---|---:|---:|---:|---:|
| Yjs | 200 | 200 | 200 | 600 |
| Automerge | 200 | 200 | 200 | 600 |
| Loro | 200 | 200 | 200 | 600 |
| fibrine RGA (`TextReplica`) | 92 | 55 | 46 | 193 |
| fibrine Fugue (`FugueReplica`) | 125 | 79 | 80 | 284 |

Schedules where all five implementations matched the reference: 92 sequential, 55
concurrent-regions, 46 concurrent-deletes (193 / 600). All 600 mismatches are on the fibrine side;
Yjs, Automerge and Loro agreed with the reference and with each other in every schedule.

### Supplementary run: single-agent base

The same 600 seeds with the base of the concurrent schedules built only by replica 0 (so the only
multi-agent operations are the genuinely concurrent region edits / deletes):

| Implementation | Sequential (200) | Concurrent regions (200) | Concurrent deletes (200) | Total (600) |
|---|---:|---:|---:|---:|
| Yjs | 200 | 200 | 200 | 600 |
| Automerge | 200 | 200 | 200 | 600 |
| Loro | 200 | 200 | 200 | 600 |
| fibrine RGA | 92 | 200 | 200 | 492 |
| fibrine Fugue | 125 | 200 | 200 | 525 |

The concurrent schedules then pass for both fibrine sequences; only the sequential schedules
(which include causally ordered edits by different agents) still fail.

## Divergence found

Both fibrine sequences fail when a causally later operation has a lower agent id than an operation
it was created after, i.e. when replica 1 (agent 1) inserts after observing replica 2's (agent 2)
operations, in a position where causal order matters.

### Root cause

`fibrine.core.OpId` declares fields in the order `agent`, `time`, `seq` and uses `@derive(Ord)`
(`fibrine.core/clock.blood`), while its documentation and `ARCHITECTURE.md` specify the total
order `(time, agent, seq)`. In practice the derived comparison orders by `agent` first: a scratch
Blood test asserting `OpId.new(1, 5, 1) < OpId.new(2, 2, 1)` passes.

- **RGA** (`fibrine.text/rga.blood`, `canonical` / `integrate`): the integration rule places each
  node after its origin and relies on the origin's id being smaller than the node's id so the
  origin is already in the output. With agent-first ordering, a causally later node by a lower
  agent id can sort before its origin. `index_of(out, origin)` returns `None`, the insertion start
  resets to 0, and the new node is placed at the front of the text.
- **Fugue** (`fibrine.text/fugue.blood`, `fugue_canonical`): a node with a known left origin is a
  right child of that origin, and sibling subtrees are ordered by id descending. A causally later
  insertion made by a lower agent id sorts below an already observed sibling, so inserting before
  an existing character can land after it.

Both are deterministic order errors (not convergence failures): in the failing schedules the
fibrine replicas agree with each other but not with the expected text. The single-agent-base
supplementary run supports the causal-order diagnosis: with only one agent in the base and
disjoint concurrent edits, all 400 concurrent schedules pass for RGA and Fugue.

### Minimal failing schedule: RGA

```
N 2
I 0 0 a
S
I 1 1 b
S
I 0 2 c
S
```

Expected `abc`. Observed:

```
RGA 0 -> cab
FUG 0 -> abc
RGA 1 -> cab
FUG 1 -> abc
```

### Minimal failing schedule: Fugue

```
N 2
I 1 0 n.→s
S
I 1 0 wß
S
I 0 4 →ßñ
S
```

Expected `wßn.→ßñ→s`. Observed for both replicas: RGA and Fugue both produce
`wßn.→s→ßñ`.

### Reproduce

```sh
export PATH="$HOME/.blood/bin:$PATH"
cd ~/.capy/work/differential
./bfibrine_bin repro/rga-min.script
./bfibrine_bin repro/fugue-min.script
SEEDS=100 node harness.js
BASE_SINGLE_AGENT=1 OUT=results-single-base.json SEEDS=100 node harness.js
```

The harness writes full statistics to `results.json` (and the supplementary run to
`results-single-base.json`), including the first 20 mismatch schedules. The standalone driver and
its scratch workspace live under `~/.capy/work/differential/`.

## Post-fix rerun (2026-12-26)

After the `OpId` ordering fix (`fibrine.core.OpId` now derives `Ord` over `(time, agent, seq)`),
the vendored sources were refreshed and the same 600 schedules were re-run
(`results-postfix.json`):

| Implementation | Sequential (200) | Concurrent regions (200) | Concurrent deletes (200) | Total (600) |
|---|---:|---:|---:|---:|
| Yjs | 200 | 200 | 200 | 600 |
| Automerge | 200 | 200 | 200 | 600 |
| Loro | 200 | 200 | 200 | 600 |
| fibrine RGA (`TextReplica`) | 200 | 200 | 200 | 600 |
| fibrine Fugue (`FugueReplica`) | 200 | 200 | 200 | 600 |

All five implementations now agree with the reference on every schedule.
