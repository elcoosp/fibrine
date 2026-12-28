---
title: "fibrine.store"
description: "fibrine.store — compressed op-log encoding on top of the canonical columnar layout."
type: reference
sidebar:
  order: 107
---
fibrine.store — compressed op-log encoding on top of the canonical columnar layout.

Layout (little-endian), one contiguous buffer:

```
"FIBC" | version u8 (1) | raw length u32 | compressed length u64 | snappy block
```

The raw columnar bytes produced by `encode_log` are compressed as a Snappy raw block. Decoding
validates the frame, enforces a 64 MiB output cap and exact payload length, then hands the
decoded columnar bytes to `decode_log`, so the compressed encoding is canonical as well.

Source: [`fibrine.store/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.store)

## Types

### `Snapshot`

```blood
pub enum Snapshot { … }
```

A decoded snapshot: either an RGA state or a Fugue state.

*Source: `fibrine.store/snapshot.blood:34`*

### `StoreError`

```blood
pub enum StoreError { … }
```

*Source: `fibrine.store/store.blood:25`*

### `Cursor`

```blood
pub struct Cursor { … }
```

A read cursor over a frame: `next_uleb` advances it.

*Source: `fibrine.store/store.blood:139`*

## Functions

### `decode_fugue_snapshot`

```blood
pub fn decode_fugue_snapshot(bytes: [u8]) -> fibrine.text.Fugue fails { … }
```

Decode a Fugue snapshot.

*Source: `fibrine.store/snapshot.blood:562`*

### `decode_log`

```blood
pub fn decode_log(bytes: [u8]) -> fibrine.sync.OpLog fails { … }
```

Decode a compact columnar log.

*Source: `fibrine.store/store.blood:150`*

### `decode_log_compressed`

```blood
pub fn decode_log_compressed(bytes: [u8]) -> fibrine.sync.OpLog fails { … }
```

Decode a compressed log frame back into a canonical log.

*Source: `fibrine.store/compress.blood:51`*

### `decode_rga_snapshot`

```blood
pub fn decode_rga_snapshot(bytes: [u8]) -> fibrine.text.Rga fails { … }
```

Decode an RGA snapshot.

*Source: `fibrine.store/snapshot.blood:555`*

### `decode_snapshot`

```blood
pub fn decode_snapshot(bytes: [u8]) -> Snapshot fails { … }
```

Decode either snapshot variant from its CRDT tag.

*Source: `fibrine.store/snapshot.blood:569`*

### `encode_fugue_snapshot`

```blood
pub fn encode_fugue_snapshot(f: fibrine.text.Fugue) -> Vec<u8> { … }
```

Encode a Fugue state as a canonical FIBS snapshot.

*Source: `fibrine.store/snapshot.blood:298`*

### `encode_log`

```blood
pub fn encode_log(log: fibrine.sync.OpLog) -> Vec<u8> { … }
```

Encode a log in the compact columnar layout.

*Source: `fibrine.store/store.blood:90`*

### `encode_log_compressed`

```blood
pub fn encode_log_compressed(log: fibrine.sync.OpLog) -> Vec<u8> { … }
```

Encode a log in the compressed frame layout.

*Source: `fibrine.store/compress.blood:35`*

### `encode_rga_snapshot`

```blood
pub fn encode_rga_snapshot(r: fibrine.text.Rga) -> Vec<u8> { … }
```

Encode an RGA state as a canonical FIBS snapshot.

*Source: `fibrine.store/snapshot.blood:278`*

### `encode_snapshot`

```blood
pub fn encode_snapshot(snap: Snapshot) -> Vec<u8> { … }
```

Encode either snapshot variant.

*Source: `fibrine.store/snapshot.blood:323`*

### `log_digest`

```blood
pub fn log_digest(log: fibrine.sync.OpLog) -> [u8; 32] { … }
```

The BLAKE3 digest of an encoded log: its content address.

*Source: `fibrine.store/store.blood:214`*

### `snapshot_state_vector`

```blood
pub fn snapshot_state_vector(bytes: [u8]) -> fibrine.sync.StateVector fails { … }
```

The base state vector carried by a snapshot frame (per-agent max seq over its node ids).

*Source: `fibrine.store/snapshot.blood:579`*
