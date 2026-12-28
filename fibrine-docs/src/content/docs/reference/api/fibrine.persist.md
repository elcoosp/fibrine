---
title: "fibrine.persist"
description: "fibrine.persist — durable op-log persistence on pkg.kv (LSM key/value engine)."
type: reference
sidebar:
  order: 105
---
fibrine.persist — durable op-log persistence on `pkg.kv` (LSM key/value engine).

`save_log` stores the canonical `fibrine.store` columnar encoding under a key in the `pkg.kv`
database rooted at `dir`; `load_log` decodes it back or reports the key absent.

Source: [`fibrine.persist/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.persist)

## Functions

### `load_log`

```blood
pub fn load_log(dir: str, key: str) -> Option<fibrine.sync.OpLog> needs { … }
```

Load the log stored under `key`, or `.None` when the key is absent.
Corrupt stored bytes fail with `fibrine.store.StoreError`.

*Source: `fibrine.persist/persist.blood:30`*

### `save_log`

```blood
pub fn save_log(dir: str, key: str, log: fibrine.sync.OpLog) -> () needs { … }
```

Persist `log` under `key` in the kv database rooted at `dir` (created if missing).
The stored bytes are exactly `fibrine.store.encode_log(log)`.

*Source: `fibrine.persist/persist.blood:9`*
