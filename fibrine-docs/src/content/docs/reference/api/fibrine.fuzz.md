---
title: "fibrine.fuzz"
description: "Public API of fibrine.fuzz."
type: reference
sidebar:
  order: 103
---
Public API of the `fibrine.fuzz` package.

Source: [`fibrine.fuzz/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.fuzz)

## Types

### `FugueDelivery`

```blood
pub struct FugueDelivery { … }
```

The same property over `fibrine.text.FugueReplica`: random Fugue edits, random delivery
order to every replica, all visible texts must agree.

*Source: `fibrine.fuzz/text_delivery.blood:79`*

### `LwwMapLaws`

```blood
pub struct LwwMapLaws { … }
```

LWW-map campaign: three replicas write the same keys with random stamps; the merge must be
commutative, idempotent and associative, and the visible value must be the greatest stamp.

*Source: `fibrine.fuzz/laws.blood:64`*

### `MergeLaws`

```blood
pub struct MergeLaws { … }
```

Merge-law campaign over `fibrine.core.OrSet`: three random replicas built by random
add/remove/observe draws, then the four laws every state-based CRDT must satisfy —
idempotence, commutativity, associativity and convergence.

*Source: `fibrine.fuzz/laws.blood:7`*

### `MerkleSync`

```blood
pub struct MerkleSync { … }
```

Merkle range sync: two independently generated logs must converge after `sync_round`,
and the sync must be idempotent (a second round finds nothing left to send).

*Source: `fibrine.fuzz/store_sync.blood:103`*

### `StoreRoundTrip`

```blood
pub struct StoreRoundTrip { … }
```

Columnar store round-trip: a random op log encodes, decodes back to an equal log, and
re-encodes byte-identically; the Snappy frame codec must round-trip the same log too.

*Source: `fibrine.fuzz/store_sync.blood:49`*

### `TextDelivery`

```blood
pub struct TextDelivery { … }
```

Random RGA edits across replicas, then every op delivered in a random order to every
replica: all replicas must end with the same visible text.

*Source: `fibrine.fuzz/text_delivery.blood:23`*

## Functions

### `main`

```blood
pub fn main() -> u8 needs { … }
```

Runs the six campaigns at 2048 executions each and returns 1 if any target failed.

*Source: `fibrine.fuzz/gate.blood:28`*
