---
title: "fibrine.richtext"
description: "fibrine.richtext — rich-text marks over an RGA sequence."
type: reference
sidebar:
  order: 106
---
fibrine.richtext — rich-text marks over an RGA sequence.

A mark is an op-like span anchored on the first and last character it covers (`start`, `end`
as `OpId`s). Membership is decided by position in the canonical RGA order: any character whose
node falls between the two anchors is covered, so a character inserted concurrently inside the
span expands the mark. Marks live in a canonical set sorted by OpId; removal tombstones the
mark id. `merge` unions the sequence and the mark set, so it is commutative, idempotent and
associative.

Source: [`fibrine.richtext/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.richtext)

## Types

### `Mark`

```blood
pub enum Mark { … }
```

A rich-text mark kind. Extensible: add a variant and a `mark_rank` arm.

*Source: `fibrine.richtext/marks.blood:13`*

### `MarkOp`

```blood
pub struct MarkOp { … }
```

One mark operation: a mark anchored on the `start`..`end` character nodes, written at `stamp`.

*Source: `fibrine.richtext/marks.blood:22`*

### `RichText`

```blood
pub struct RichText { … }
```

A rich-text replica: the RGA sequence, its live marks (sorted by id), its tombstoned mark ids
(sorted), and the local bookkeeping used to mint new OpIds.

*Source: `fibrine.richtext/marks.blood:42`*

### `Span`

```blood
pub struct Span { … }
```

A resolved mark span over visible indices: half-open `[start, end)`.

*Source: `fibrine.richtext/marks.blood:32`*

## Functions

### `RichText.apply`

```blood
pub fn RichText.apply(mut rt: RichText, ops: Vec<fibrine.text.TextOp>) { … }
```

Apply a batch of remote text operations.

*Source: `fibrine.richtext/marks.blood:198`*

### `RichText.apply_mark`

```blood
pub fn RichText.apply_mark(mut rt: RichText, op: MarkOp) { … }
```

Integrate a remote mark operation: LWW by id, a tombstoned id is ignored. Useful to replay a
mark created elsewhere without minting a new id.

*Source: `fibrine.richtext/marks.blood:232`*

### `RichText.apply_op`

```blood
pub fn RichText.apply_op(mut rt: RichText, op: fibrine.text.TextOp) { … }
```

Apply one remote text operation, advancing the Lamport clock past it.

*Source: `fibrine.richtext/marks.blood:184`*

### `RichText.delete`

```blood
pub fn RichText.delete(mut rt: RichText, at: u64, count: u64) -> Vec<fibrine.text.TextOp> { … }
```

Delete `count` visible characters starting at visible index `at`. Returns the operations to
broadcast.

*Source: `fibrine.richtext/marks.blood:165`*

### `RichText.insert`

```blood
pub fn RichText.insert(mut rt: RichText, at: u64, text: str) -> Vec<fibrine.text.TextOp> { … }
```

Insert `text` at visible index `at`. Returns the operations to broadcast.

*Source: `fibrine.richtext/marks.blood:149`*

### `RichText.len`

```blood
pub fn RichText.len(rt: RichText) -> u64 { … }
```

Number of visible characters.

*Source: `fibrine.richtext/marks.blood:302`*

### `RichText.mark`

```blood
pub fn RichText.mark(mut rt: RichText, start_visible_index: u64, end_visible_index: u64, mark: Mark, stamp: fibrine.core.Stamp) -> Option<MarkOp> { … }
```

Mark the visible range `[start_visible_index, end_visible_index)`. Anchors on the first and
last covered character. Returns the created mark operation, or `None` if the range is empty or
out of bounds.

*Source: `fibrine.richtext/marks.blood:207`*

### `RichText.marks_at`

```blood
pub fn RichText.marks_at(rt: RichText, visible_index: u64) -> Vec<Mark> { … }
```

The live marks covering the character at visible index `visible_index`, in id order.

*Source: `fibrine.richtext/marks.blood:307`*

### `RichText.merge`

```blood
pub fn RichText.merge(a: RichText, b: RichText) -> RichText { … }
```

State-based merge: merge the sequences and union the mark sets (LWW by id, tombstones win).
Canonical output: marks sorted by id, tombstones sorted, no tombstoned mark kept live.

*Source: `fibrine.richtext/marks.blood:261`*

### `RichText.new`

```blood
pub fn RichText.new() -> RichText { … }
```

An empty rich-text value for agent 0.

*Source: `fibrine.richtext/marks.blood:52`*

### `RichText.new_agent`

```blood
pub fn RichText.new_agent(agent: u32) -> RichText { … }
```

An empty rich-text value for `agent`.

*Source: `fibrine.richtext/marks.blood:57`*

### `RichText.same`

```blood
pub fn RichText.same(a: RichText, b: RichText) -> bool { … }
```

Whether two rich texts hold the same replicated state (sequence, marks and tombstones). Local
bookkeeping — replica agent, clock and sequence counter — is ignored.

*Source: `fibrine.richtext/marks.blood:292`*

### `RichText.spans`

```blood
pub fn RichText.spans(rt: RichText) -> Vec<Span> { … }
```

Every live mark as a resolved visible span, in mark id order. Marks with no visible covered
character are omitted.

*Source: `fibrine.richtext/marks.blood:334`*

### `RichText.text`

```blood
pub fn RichText.text(rt: RichText) -> str { … }
```

The visible text.

*Source: `fibrine.richtext/marks.blood:297`*

### `RichText.unmark`

```blood
pub fn RichText.unmark(mut rt: RichText, mark_id: fibrine.core.OpId) -> bool { … }
```

Remove the mark with `mark_id` (tombstone). Returns whether a live mark was removed.

*Source: `fibrine.richtext/marks.blood:240`*
