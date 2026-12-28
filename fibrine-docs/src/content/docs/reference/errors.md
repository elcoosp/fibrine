---
title: "Errors"
description: "Every error fibrine raises at a boundary is a typed enum derived with thrombin: a stable code, a help line, a Show, and thrombin.render(error, handler) to a terminal report, compac"
type: reference
sidebar:
  order: 1
---
Every error fibrine raises at a boundary is a typed enum derived with
[thrombin](https://github.com/elcoosp/thrombin): a stable code, a help line, a `Show`, and
`thrombin.render(error, handler)` to a terminal report, compact line, JSON or GitHub annotation.

| Type | Codes | Raised by |
|---|---|---|
| `fibrine.store.StoreError` | `FIBC-001` bad magic, `FIBC-002` unsupported version, `FIBC-003` truncated, `FIBC-004` trailing bytes | `decode_log`, `decode_log_compressed` |
| `fibrine.sync.WireError` | `FIBW-001` truncated, `FIBW-002` trailing bytes, `FIBW-003` invalid tag, `FIBW-004` invalid op, `FIBW-005` overlong varint | `decode_sync_message`, `decode_fugue_op`, `decode_text_op` |
| `fibrine.clot.Error` | `FICL-001` op-id field out of SQLite `i64` range | `fibrine.clot.save_log` |

```blood
let compact: str = thrombin.render(fibrine.store.StoreError.BadMagic, thrombin.Handler.Compact)
let json: str = thrombin.render(fibrine.store.StoreError.BadMagic, thrombin.Handler.Json)
```

The derives replace the previous `Show`-only enums; the error payloads and the `fails` clauses
are unchanged, so callers keep handling the variants directly.
