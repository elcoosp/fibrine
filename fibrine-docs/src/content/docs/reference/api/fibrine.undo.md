---
title: "fibrine.undo"
description: "fibrine.undo — local-aware undo/redo."
type: reference
sidebar:
  order: 110
---
fibrine.undo — local-aware undo/redo.

Each local edit is recorded as the ids it inserted and the ids it deleted. Undo inverts the
edit on the local replica: inserted characters are tombstoned, deleted characters are restored
(`deleted = false`). Remote edits are never touched, so undo stays local-aware.

Both sequence kinds are supported: RGA (`undo`/`redo` on a `TextReplica`) and Fugue
(`undo_fugue`/`redo_fugue` on a `FugueReplica`). Restoring a character also drops its id from
the sequence's sorted tombstone list, so a stale tombstone can never resurrect the delete after
a later merge; re-tombstoning re-inserts the id keeping the list sorted and deduplicated.

Source: [`fibrine.undo/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.undo)

## Types

### `UndoGroup`

```blood
pub struct UndoGroup { … }
```

One undoable local edit.

*Source: `fibrine.undo/undo.blood:15`*

### `UndoStack`

```blood
pub struct UndoStack { … }
```

The undo/redo stacks.

*Source: `fibrine.undo/undo.blood:22`*

## Functions

### `UndoStack.can_redo`

```blood
pub fn UndoStack.can_redo(s: UndoStack) -> bool { … }
```

Whether a redo is available.

*Source: `fibrine.undo/undo.blood:38`*

### `UndoStack.can_undo`

```blood
pub fn UndoStack.can_undo(s: UndoStack) -> bool { … }
```

Whether an undo is available.

*Source: `fibrine.undo/undo.blood:33`*

### `UndoStack.new`

```blood
pub fn UndoStack.new() -> UndoStack { … }
```

An empty stack.

*Source: `fibrine.undo/undo.blood:28`*

### `UndoStack.record`

```blood
pub fn UndoStack.record(mut s: UndoStack, group: UndoGroup) { … }
```

Record a local edit. A new edit clears the redo stack.

*Source: `fibrine.undo/undo.blood:43`*

### `UndoStack.record_fugue_delete`

```blood
pub fn UndoStack.record_fugue_delete(mut s: UndoStack, ops: Vec<fibrine.text.FugueOp>) { … }
```

Record a local Fugue delete batch as one undoable edit.

*Source: `fibrine.undo/undo.blood:133`*

### `UndoStack.record_fugue_insert`

```blood
pub fn UndoStack.record_fugue_insert(mut s: UndoStack, ops: Vec<fibrine.text.FugueOp>) { … }
```

Record a local Fugue insert batch as one undoable edit.

*Source: `fibrine.undo/undo.blood:120`*

### `UndoStack.record_rga_delete`

```blood
pub fn UndoStack.record_rga_delete(mut s: UndoStack, ops: Vec<fibrine.text.TextOp>) { … }
```

Record a local RGA delete batch as one undoable edit.

*Source: `fibrine.undo/undo.blood:107`*

### `UndoStack.record_rga_insert`

```blood
pub fn UndoStack.record_rga_insert(mut s: UndoStack, ops: Vec<fibrine.text.TextOp>) { … }
```

Record a local RGA insert batch as one undoable edit.

*Source: `fibrine.undo/undo.blood:94`*

### `UndoStack.redo`

```blood
pub fn UndoStack.redo(mut s: UndoStack, mut r: fibrine.text.TextReplica) -> Vec<fibrine.core.OpId> { … }
```

Redo the most recently undone edit. Returns the ids the redo touched.

*Source: `fibrine.undo/undo.blood:161`*

### `UndoStack.redo_fugue`

```blood
pub fn UndoStack.redo_fugue(mut s: UndoStack, mut r: fibrine.text.FugueReplica) -> Vec<fibrine.core.OpId> { … }
```

Redo the most recently undone edit on a Fugue replica. Returns the ids the redo touched.

*Source: `fibrine.undo/undo.blood:191`*

### `UndoStack.undo`

```blood
pub fn UndoStack.undo(mut s: UndoStack, mut r: fibrine.text.TextReplica) -> Vec<fibrine.core.OpId> { … }
```

Undo the most recent local edit. Returns the ids the undo touched.

*Source: `fibrine.undo/undo.blood:146`*

### `UndoStack.undo_fugue`

```blood
pub fn UndoStack.undo_fugue(mut s: UndoStack, mut r: fibrine.text.FugueReplica) -> Vec<fibrine.core.OpId> { … }
```

Undo the most recent local edit on a Fugue replica. Returns the ids the undo touched.

*Source: `fibrine.undo/undo.blood:176`*
