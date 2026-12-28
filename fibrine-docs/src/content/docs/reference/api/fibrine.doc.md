---
title: "fibrine.doc"
description: "fibrine.doc — the collaborative document."
type: reference
sidebar:
  order: 102
---
fibrine.doc — the collaborative document.

A document is a `DocMap` from `str` to a `Value`. Scalars (`Bool`, `Int`, `Str`) are
last-writer-wins by the write's stamp; `Text` and `Map` merge recursively, so concurrent edits
inside them are preserved. `merge` is commutative, idempotent and associative by construction
(per-key LWW over a join semilattice, keys kept sorted).

Source: [`fibrine.doc/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.doc)

## Types

### `Value`

```blood
pub enum Value { … }
```

A value stored under a key.

*Source: `fibrine.doc/doc.blood:11`*

### `DocMap`

```blood
pub struct DocMap { … }
```

A collaborative map, sorted by key.

*Source: `fibrine.doc/doc.blood:29`*

### `Entry`

```blood
pub struct Entry { … }
```

One key: its value and the stamp of the write that set it.

*Source: `fibrine.doc/doc.blood:21`*

## Functions

### `DocMap.contains`

```blood
pub fn DocMap.contains(m: DocMap, key: str) -> bool { … }
```

Whether `key` is present.

*Source: `fibrine.doc/doc.blood:61`*

### `DocMap.get_int`

```blood
pub fn DocMap.get_int(m: DocMap, key: str) -> Option<i64> { … }
```

Read an integer, if the key holds one.

*Source: `fibrine.doc/doc.blood:99`*

### `DocMap.get_map`

```blood
pub fn DocMap.get_map(m: DocMap, key: str) -> Option<DocMap> { … }
```

Read the nested map, if the key holds one.

*Source: `fibrine.doc/doc.blood:115`*

### `DocMap.get_str`

```blood
pub fn DocMap.get_str(m: DocMap, key: str) -> Option<str> { … }
```

Read a string, if the key holds one.

*Source: `fibrine.doc/doc.blood:107`*

### `DocMap.get_text`

```blood
pub fn DocMap.get_text(m: DocMap, key: str) -> Option<fibrine.text.Rga> { … }
```

Read the collaborative text, if the key holds one.

*Source: `fibrine.doc/doc.blood:123`*

### `DocMap.len`

```blood
pub fn DocMap.len(m: DocMap) -> u64 { … }
```

Number of keys.

*Source: `fibrine.doc/doc.blood:69`*

### `DocMap.lookup`

```blood
pub fn DocMap.lookup(m: DocMap, key: str) -> Option<Entry> { … }
```

The entry held under `key`.

*Source: `fibrine.doc/doc.blood:53`*

### `DocMap.merge`

```blood
pub fn DocMap.merge(a: DocMap, b: DocMap) -> DocMap { … }
```

Pure merge of two maps: keys are unioned; for a key present on both sides, containers merge
and scalars go to the greater stamp (ties keep the same entry, which can only be the same
write). Keys come out sorted, so the result is identical in either argument order.

*Source: `fibrine.doc/doc.blood:152`*

### `DocMap.new`

```blood
pub fn DocMap.new() -> DocMap { … }
```

An empty document.

*Source: `fibrine.doc/doc.blood:34`*

### `DocMap.put`

```blood
pub fn DocMap.put(mut m: DocMap, key: str, move value: Value, stamp: fibrine.core.Stamp) { … }
```

Put `value` under `key`, keeping the existing entry when `stamp` is not newer.

*Source: `fibrine.doc/doc.blood:39`*

### `DocMap.set_bool`

```blood
pub fn DocMap.set_bool(mut m: DocMap, key: str, value: bool, stamp: fibrine.core.Stamp) { … }
```

Write a boolean under `key`.

*Source: `fibrine.doc/doc.blood:84`*

### `DocMap.set_int`

```blood
pub fn DocMap.set_int(mut m: DocMap, key: str, value: i64, stamp: fibrine.core.Stamp) { … }
```

Write an integer under `key`.

*Source: `fibrine.doc/doc.blood:74`*

### `DocMap.set_map`

```blood
pub fn DocMap.set_map(mut m: DocMap, key: str, nested: DocMap, stamp: fibrine.core.Stamp) { … }
```

Store a nested map under `key`.

*Source: `fibrine.doc/doc.blood:89`*

### `DocMap.set_str`

```blood
pub fn DocMap.set_str(mut m: DocMap, key: str, value: str, stamp: fibrine.core.Stamp) { … }
```

Write a string under `key`.

*Source: `fibrine.doc/doc.blood:79`*

### `DocMap.set_text`

```blood
pub fn DocMap.set_text(mut m: DocMap, key: str, rga: fibrine.text.Rga, stamp: fibrine.core.Stamp) { … }
```

Store a collaborative text under `key`.

*Source: `fibrine.doc/doc.blood:94`*

### `merge_value`

```blood
pub fn merge_value(a: Value, b: Value) -> Value { … }
```

Merge two values of the same kind: containers merge recursively; `b` wins a scalar conflict
(the caller already compared the entry stamps).

*Source: `fibrine.doc/doc.blood:132`*
