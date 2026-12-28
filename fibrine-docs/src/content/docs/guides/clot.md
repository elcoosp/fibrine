---
title: "Persistence with clot"
description: "fibrine.clot stores a fibrine operation log in SQLite through clot, the struct-first Blood ORM."
type: how-to
sidebar:
  order: 2
---
`fibrine.clot` stores a fibrine operation log in SQLite through
[clot](https://github.com/elcoosp/clot), the struct-first Blood ORM. It is an alternative to the
`pkg/kv` store in `fibrine.persist`: the same `OpLog` value, one table, one transaction.

## Schema

One entity, `OpRow`, mapped to the `fibrine_ops` table:

| Column | Type | Meaning |
|---|---|---|
| `id` | `i64` primary key, auto-increment | row id |
| `log_key` | `str` | the document key the row belongs to |
| `agent` | `i64` | `OpId.agent` |
| `lamport` | `i64` | `OpId.time` |
| `seq` | `i64` | `OpId.seq` |
| `payload` | `Vec<u8>` (BLOB) | the operation payload |
| `created_at`, `updated_at`, `version` | `i64` | clot timestamps and optimistic version |

SQLite's INTEGER is signed 64 bits, so `save_log` refuses an op id whose `time` or `seq` does
not fit `i64` (`Error.OutOfRange`) before writing anything.

`fibrine.clot.tables()` returns the schema (`clot.TableDef.create_sql<OpRow>()`, i.e.
`CREATE TABLE IF NOT EXISTS`), and `install_schema()` applies it.

## API

```blood
fibrine.clot.install_schema()?                    // CREATE TABLE IF NOT EXISTS
fibrine.clot.save_log("doc-1", log)?              // replace the key's rows in one transaction
let back: fibrine.sync.OpLog = fibrine.clot.load_log("doc-1")?   // canonical order
```

Both run inside a `provide { sql.sqlite.Open(path, .{}) }` block (`sql.sqlite.Memory` in tests).
`save_log` reads the rows to replace before opening the transaction — a clot query builder
opened inside `sql.tx()` uses the outer connection and fails `sql.Error.Busy` — then
`destroy_in` / `create_many_in` in one `sql.tx()`.

## Pin

`fibrine.clot/package.blood` pins clot at the tag `v0.15.0` (GitHub, `path: "pkg/clot"`) plus
the `sql`, `sql.sqlite` and `spatter` packages it needs, with the caps `clot` and the SQLite
driver require. No local path, no vendoring.

## Tests

`blood test fibrine.clot` covers an `OpLog` round-trip (state equality + byte-identical
`encode_log`), two keys kept apart, an empty log replacing previous rows, idempotent saves, an
unknown key loading as an empty log, and a payload holding all 256 byte values.
