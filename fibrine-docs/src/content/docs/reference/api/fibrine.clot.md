---
title: "fibrine.clot"
description: "Public API of fibrine.clot."
type: reference
sidebar:
  order: 100
---
Public API of the `fibrine.clot` package.

Source: [`fibrine.clot/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.clot)

## Types

### `Error`

```blood
pub enum Error { … }
```

What `fibrine.clot` refuses before touching SQLite.

*Source: `fibrine.clot/store.blood:26`*

### `OpRow`

```blood
pub struct OpRow { … }
```

One persisted operation row: the identity of an op-log record and its payload.

*Source: `fibrine.clot/store.blood:7`*

## Functions

### `install_schema`

```blood
pub fn install_schema() -> () needs { … }
```

Install the schema (idempotent: `CREATE TABLE IF NOT EXISTS`).

*Source: `fibrine.clot/store.blood:44`*

### `load_log`

```blood
pub fn load_log(log_key: str) -> fibrine.sync.OpLog needs { … }
```

Read the persisted log under `log_key`, in op-log canonical order.

*Source: `fibrine.clot/store.blood:77`*

### `save_log`

```blood
pub fn save_log(log_key: str, log: fibrine.sync.OpLog) -> () needs { … }
```

Replace the persisted log under `log_key` with `log`, in one transaction: a refused row or a
failed write leaves the previous log intact.

*Source: `fibrine.clot/store.blood:50`*

### `tables`

```blood
pub fn tables() -> Vec<clot.Table> { … }
```

The schema `fibrine.clot` installs: one table, one row per op-log record.

*Source: `fibrine.clot/store.blood:36`*
