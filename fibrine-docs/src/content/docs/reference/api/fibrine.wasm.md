---
title: "fibrine.wasm"
description: "Two replicas edit the same document concurrently, exchange operations, and converge."
type: reference
sidebar:
  order: 112
---
Two replicas edit the same document concurrently, exchange operations, and converge.

Source: [`fibrine.wasm/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.wasm)

## Functions

### `converge_demo`

```blood
pub fn converge_demo() -> bool { … }
```

Run the collaborative-document demonstration and report whether both replicas converged.

*Source: `fibrine.wasm/demo.blood:5`*

### `demo_text`

```blood
pub fn demo_text() -> str { … }
```

The demo's merged document text.

*Source: `fibrine.wasm/demo.blood:18`*

### `main`

```blood
pub fn main() -> u8 needs { … }
```

*Source: `fibrine.wasm/demo.blood:35`*
