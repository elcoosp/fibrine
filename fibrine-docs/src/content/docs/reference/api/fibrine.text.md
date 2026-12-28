---
title: "fibrine.text"
description: "fibrine.text — Fugue sequence: maximal non-interleaving collaborative text."
type: reference
sidebar:
  order: 109
---
fibrine.text — Fugue sequence: maximal non-interleaving collaborative text.

Each character carries its left and right origins (the neighbours of the insertion point). The
sequence is the in-order traversal of a tree derived from those origins:

* a node with a known left origin is a **right child** of that origin;
* a node with no left origin but a known right origin is a **left child** of that origin;
* a node with neither origin is a **root**.

Siblings are ordered by id descending. A block typed at a position is a chain of right children,
so concurrent blocks stay contiguous: the merged text is one block then the other, never their
characters interleaved.

The tree and its traversal depend only on the set of nodes, so the canonical order is
independent of arrival order — `merge` is commutative, idempotent and associative, and
`fibrine.verify` proves it.

Source: [`fibrine.text/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.text)

## Types

### `FugueOp`

```blood
pub enum FugueOp { … }
```

One Fugue operation.

*Source: `fibrine.text/fugue.blood:31`*

### `TextOp`

```blood
pub enum TextOp { … }
```

One text operation.

*Source: `fibrine.text/rga.blood:21`*

### `Fugue`

```blood
pub struct Fugue { … }
```

A Fugue sequence, always in canonical order.

*Source: `fibrine.text/fugue.blood:38`*

### `FugueChar`

```blood
pub struct FugueChar { … }
```

One Fugue character node.

*Source: `fibrine.text/fugue.blood:21`*

### `FugueReplica`

```blood
pub struct FugueReplica { … }
```

A collaborative Fugue replica: sequence + agent id + Lamport clock + local sequence counter.

*Source: `fibrine.text/fugue.blood:311`*

### `Rga`

```blood
pub struct Rga { … }
```

A character-level RGA sequence.

*Source: `fibrine.text/rga.blood:28`*

### `RgaChar`

```blood
pub struct RgaChar { … }
```

One character node.

*Source: `fibrine.text/rga.blood:12`*

### `TextReplica`

```blood
pub struct TextReplica { … }
```

A collaborative text replica: the sequence, the replica's agent id, its fibrine.core.Lamport clock and its
local sequence counter.

*Source: `fibrine.text/rga.blood:237`*

## Functions

### `Fugue.apply`

```blood
pub fn Fugue.apply(mut f: Fugue, op: FugueOp) { … }
```

Apply one operation.

*Source: `fibrine.text/fugue.blood:249`*

### `Fugue.duplicate`

```blood
pub fn Fugue.duplicate(f: Fugue) -> Fugue { … }
```

An owned copy of `f` (all fields cloned).

*Source: `fibrine.text/fugue.blood:50`*

### `Fugue.integrate`

```blood
pub fn Fugue.integrate(mut f: Fugue, c: FugueChar) { … }
```

Integrate one node. Idempotent: a node already present only propagates its tombstone.

Fast path: when `c` is a fresh id greater than every existing id, it is the first among its
siblings (siblings sort by id descending), so the tree rule places it directly:

* with a present left origin `l` it is the first right child of `l`, immediately after `l`;
* otherwise with a right origin at the front of the sequence it goes at the front (first left
  child of the first node);
* with no present origins it is the first root, also at the front.

The precondition also requires that no existing node names `c.id` as an origin (otherwise
adding `c` re-parents that node). Anything else falls back to the canonical rebuild.

*Source: `fibrine.text/fugue.blood:200`*

### `Fugue.len`

```blood
pub fn Fugue.len(f: Fugue) -> u64 { … }
```

Number of visible characters.

*Source: `fibrine.text/fugue.blood:273`*

### `Fugue.merge`

```blood
pub fn Fugue.merge(a: Fugue, other: Fugue) -> Fugue { … }
```

State-based merge: the canonical order of the union of both node sets.

*Source: `fibrine.text/fugue.blood:263`*

### `Fugue.new`

```blood
pub fn Fugue.new() -> Fugue { … }
```

An empty sequence.

*Source: `fibrine.text/fugue.blood:45`*

### `Fugue.set_deleted`

```blood
pub fn Fugue.set_deleted(mut f: Fugue, id: fibrine.core.OpId, deleted: bool) { … }
```

Set the tombstone of one node (used by undo).

*Source: `fibrine.text/fugue.blood:437`*

### `Fugue.text`

```blood
pub fn Fugue.text(f: Fugue) -> str { … }
```

The visible text.

*Source: `fibrine.text/fugue.blood:301`*

### `FugueReplica.apply`

```blood
pub fn FugueReplica.apply(mut r: FugueReplica, ops: Vec<FugueOp>) { … }
```

Apply a batch of remote operations.

*Source: `fibrine.text/fugue.blood:415`*

### `FugueReplica.apply_op`

```blood
pub fn FugueReplica.apply_op(mut r: FugueReplica, op: FugueOp) { … }
```

Apply one remote operation, advancing the Lamport clock past it.

*Source: `fibrine.text/fugue.blood:401`*

### `FugueReplica.delete`

```blood
pub fn FugueReplica.delete(mut r: FugueReplica, at: u64, count: u64) -> Vec<FugueOp> { … }
```

Delete `count` visible characters starting at visible index `at`.

*Source: `fibrine.text/fugue.blood:382`*

### `FugueReplica.insert`

```blood
pub fn FugueReplica.insert(mut r: FugueReplica, at: u64, text: str) -> Vec<FugueOp> { … }
```

Insert `text` at visible index `at`. Returns the operations to broadcast.

*Source: `fibrine.text/fugue.blood:333`*

### `FugueReplica.len`

```blood
pub fn FugueReplica.len(r: FugueReplica) -> u64 { … }
```

Number of visible characters.

*Source: `fibrine.text/fugue.blood:432`*

### `FugueReplica.merge_from`

```blood
pub fn FugueReplica.merge_from(mut r: FugueReplica, other: Fugue) { … }
```

State-based merge from another replica's sequence.

*Source: `fibrine.text/fugue.blood:422`*

### `FugueReplica.new`

```blood
pub fn FugueReplica.new(agent: u32) -> FugueReplica { … }
```

A fresh replica for `agent`.

*Source: `fibrine.text/fugue.blood:319`*

### `FugueReplica.text`

```blood
pub fn FugueReplica.text(r: FugueReplica) -> str { … }
```

The replica's visible text.

*Source: `fibrine.text/fugue.blood:427`*

### `FugueReplica.visible_ids`

```blood
pub fn FugueReplica.visible_ids(r: FugueReplica) -> Vec<fibrine.core.OpId> { … }
```

The visible character ids, left to right.

*Source: `fibrine.text/fugue.blood:324`*

### `is_scalar`

```blood
pub fn is_scalar(cp: u32) -> bool { … }
```

Whether `cp` is a Unicode scalar value: at most U+10FFFF and outside the surrogate range.

*Source: `fibrine.text/scalar.blood:7`*

### `Rga.apply`

```blood
pub fn Rga.apply(mut r: Rga, op: TextOp) { … }
```

Apply one operation.

*Source: `fibrine.text/rga.blood:168`*

### `Rga.duplicate`

```blood
pub fn Rga.duplicate(r: Rga) -> Rga { … }
```

An owned copy of `r` (all fields cloned).

*Source: `fibrine.text/rga.blood:40`*

### `Rga.integrate`

```blood
pub fn Rga.integrate(mut r: Rga, c: RgaChar) { … }
```

Integrate one node into the sequence. Idempotent: a node already present only propagates its
tombstone. Deterministic: the resulting order depends on the node set alone.

Fast path: when `c.id` is greater than every existing id, `c` is processed last by the canonical
fold, so no later sibling can be skipped and it lands directly after its origin (or at the
front when its origin is absent). Anything else falls back to the canonical rebuild.

*Source: `fibrine.text/rga.blood:126`*

### `Rga.is_empty`

```blood
pub fn Rga.is_empty(r: Rga) -> bool { … }
```

Whether the sequence has no visible character.

*Source: `fibrine.text/rga.blood:204`*

### `Rga.len`

```blood
pub fn Rga.len(r: Rga) -> u64 { … }
```

Number of visible characters.

*Source: `fibrine.text/rga.blood:195`*

### `Rga.merge`

```blood
pub fn Rga.merge(a: Rga, other: Rga) -> Rga { … }
```

State-based merge: integrate every node of `other`. Merge is commutative, idempotent and
associative because integration is a pure function of the node set.

*Source: `fibrine.text/rga.blood:183`*

### `Rga.new`

```blood
pub fn Rga.new() -> Rga { … }
```

An empty sequence.

*Source: `fibrine.text/rga.blood:35`*

### `Rga.position`

```blood
pub fn Rga.position(r: Rga, id: fibrine.core.OpId) -> Option<u64> { … }
```

Index of the node with `id`, if the replica holds it.

*Source: `fibrine.text/rga.blood:61`*

### `Rga.text`

```blood
pub fn Rga.text(r: Rga) -> str { … }
```

The visible text.

*Source: `fibrine.text/rga.blood:226`*

### `scalar_or_replacement`

```blood
pub fn scalar_or_replacement(cp: u32) -> u32 { … }
```

The code point a replica stores for a remote one: valid scalar values pass through, anything
else (a surrogate or a value above U+10FFFF) becomes U+FFFD, so the merged text is always
valid UTF-8 and every replica stores the same code point.

*Source: `fibrine.text/scalar.blood:16`*

### `TextReplica.apply`

```blood
pub fn TextReplica.apply(mut r: TextReplica, ops: Vec<TextOp>) { … }
```

Apply a batch of remote operations.

*Source: `fibrine.text/rga.blood:315`*

### `TextReplica.apply_op`

```blood
pub fn TextReplica.apply_op(mut r: TextReplica, op: TextOp) { … }
```

Apply one remote operation, advancing the fibrine.core.Lamport clock past it.

*Source: `fibrine.text/rga.blood:301`*

### `TextReplica.delete`

```blood
pub fn TextReplica.delete(mut r: TextReplica, at: u64, count: u64) -> Vec<TextOp> { … }
```

Delete `count` visible characters starting at visible index `at`. Returns the operations to
broadcast.

*Source: `fibrine.text/rga.blood:282`*

### `TextReplica.id_before`

```blood
pub fn TextReplica.id_before(r: TextReplica, at: u64) -> Option<fibrine.core.OpId> { … }
```

The id of the visible character just before visible position `at`, i.e. the origin of an
insert made at `at`.

*Source: `fibrine.text/rga.blood:251`*

### `TextReplica.insert`

```blood
pub fn TextReplica.insert(mut r: TextReplica, at: u64, text: str) -> Vec<TextOp> { … }
```

Insert `text` at visible index `at`. Returns the operations to broadcast.

*Source: `fibrine.text/rga.blood:265`*

### `TextReplica.len`

```blood
pub fn TextReplica.len(r: TextReplica) -> u64 { … }
```

Number of visible characters.

*Source: `fibrine.text/rga.blood:332`*

### `TextReplica.merge_from`

```blood
pub fn TextReplica.merge_from(mut r: TextReplica, other: Rga) { … }
```

State-based merge from another replica's sequence.

*Source: `fibrine.text/rga.blood:322`*

### `TextReplica.new`

```blood
pub fn TextReplica.new(agent: u32) -> TextReplica { … }
```

A fresh replica for `agent`.

*Source: `fibrine.text/rga.blood:245`*

### `TextReplica.text`

```blood
pub fn TextReplica.text(r: TextReplica) -> str { … }
```

The replica's visible text.

*Source: `fibrine.text/rga.blood:327`*
