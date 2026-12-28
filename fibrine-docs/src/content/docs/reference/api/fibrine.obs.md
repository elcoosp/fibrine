---
title: "fibrine.obs"
description: "fibrine.obs — merge throughput workload."
type: reference
sidebar:
  order: 104
---
fibrine.obs — merge throughput workload.

Source: [`fibrine.obs/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.obs)

## Functions

### `fugue_append_workload`

```blood
pub fn fugue_append_workload(n: u64) -> u64 { … }
```

Append single characters to a FugueReplica until `n` visible characters; returns the visible
length (a deterministic checksum of the workload).

*Source: `fibrine.obs/bench.blood:37`*

### `fugue_edit_workload`

```blood
pub fn fugue_edit_workload(n: u64, edits: u64, seed: u64) -> u64 { … }
```

Insert `edits` seeded random single characters into a document grown to `n` characters;
returns the visible length.

*Source: `fibrine.obs/bench.blood:55`*

### `main`

```blood
pub fn main() -> u8 needs { … }
```

*Source: `fibrine.obs/bench.blood:21`*

### `merge_workload`

```blood
pub fn merge_workload(n: u64) -> u64 { … }
```

Run `n` OR-Set merges over a growing state and return a checksum (deterministic across
engines: same input → same number).

*Source: `fibrine.obs/bench.blood:6`*
