---
title: "fibrine.verify"
description: "fibrine.verify — convergence models for the fibrine.core CRDTs."
type: reference
sidebar:
  order: 111
---
fibrine.verify — convergence models for the `fibrine.core` CRDTs.

Each model holds two replicas `a` and `b` plus two one-bit delivery flags: `a_got_b` means a
merged in everything b had, `b_got_a` the mirror. Every local operation clears the other
replica's flag; every merge sets its own. The invariant `a_got_b && b_got_a => a == b` is the
convergence statement, checked on every explored state.

Source: [`fibrine.verify/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.verify)

## Types

### `DocAct`

```blood
pub enum DocAct { … }
```

*Source: `fibrine.verify/doc_models.blood:52`*

### `FugueAct`

```blood
pub enum FugueAct { … }
```

*Source: `fibrine.verify/fugue_models.blood:44`*

### `LogOp`

```blood
pub enum LogOp { … }
```

One protocol call with the set it answered.

*Source: `fibrine.verify/sync_models.blood:21`*

### `LwwAct`

```blood
pub enum LwwAct { … }
```

*Source: `fibrine.verify/core_models.blood:239`*

### `MapAct`

```blood
pub enum MapAct { … }
```

*Source: `fibrine.verify/core_models.blood:447`*

### `MvAct`

```blood
pub enum MvAct { … }
```

*Source: `fibrine.verify/core_models.blood:145`*

### `OrSetAct`

```blood
pub enum OrSetAct { … }
```

One step: a local add/remove on one replica, or a merge in one direction.

*Source: `fibrine.verify/core_models.blood:24`*

### `PnAct`

```blood
pub enum PnAct { … }
```

*Source: `fibrine.verify/core_models.blood:335`*

### `RichTextAct`

```blood
pub enum RichTextAct { … }
```

*Source: `fibrine.verify/richtext_models.blood:49`*

### `TextAct`

```blood
pub enum TextAct { … }
```

*Source: `fibrine.verify/text_models.blood:43`*

### `BrokenFugueModel`

```blood
pub struct BrokenFugueModel { … }
```

*Source: `fibrine.verify/mutation_models.blood:399`*

### `BrokenMapModel`

```blood
pub struct BrokenMapModel { … }
```

*Source: `fibrine.verify/mutation_models.blood:241`*

### `BrokenMvModel`

```blood
pub struct BrokenMvModel { … }
```

*Source: `fibrine.verify/mutation_models.blood:89`*

### `BrokenOrSetModel`

```blood
pub struct BrokenOrSetModel { … }
```

*Source: `fibrine.verify/mutation_models.blood:18`*

### `BrokenPnModel`

```blood
pub struct BrokenPnModel { … }
```

*Source: `fibrine.verify/mutation_models.blood:171`*

### `BrokenRgaModel`

```blood
pub struct BrokenRgaModel { … }
```

*Source: `fibrine.verify/mutation_models.blood:320`*

### `DocModel`

```blood
pub struct DocModel { … }
```

*Source: `fibrine.verify/doc_models.blood:66`*

### `DocState`

```blood
pub struct DocState { … }
```

*Source: `fibrine.verify/doc_models.blood:44`*

### `FugueModel`

```blood
pub struct FugueModel { … }
```

*Source: `fibrine.verify/fugue_models.blood:54`*

### `FugueState`

```blood
pub struct FugueState { … }
```

*Source: `fibrine.verify/fugue_models.blood:36`*

### `LogModel`

```blood
pub struct LogModel { … }
```

The sequential specification of the op-log: a set of operations, grown by union.

*Source: `fibrine.verify/sync_models.blood:29`*

### `LwwModel`

```blood
pub struct LwwModel { … }
```

*Source: `fibrine.verify/core_models.blood:247`*

### `LwwState`

```blood
pub struct LwwState { … }
```

*Source: `fibrine.verify/core_models.blood:231`*

### `MapModel`

```blood
pub struct MapModel { … }
```

*Source: `fibrine.verify/core_models.blood:455`*

### `MapState`

```blood
pub struct MapState { … }
```

*Source: `fibrine.verify/core_models.blood:439`*

### `MvModel`

```blood
pub struct MvModel { … }
```

*Source: `fibrine.verify/core_models.blood:153`*

### `MvState`

```blood
pub struct MvState { … }
```

Two replicas of an MV-register; `time` doubles as the written value so one stamp never
carries two values.

*Source: `fibrine.verify/core_models.blood:137`*

### `OrSetModel`

```blood
pub struct OrSetModel { … }
```

*Source: `fibrine.verify/core_models.blood:34`*

### `OrSetState`

```blood
pub struct OrSetState { … }
```

Two replicas of an add-wins OR-Set over `{0, 1}` plus delivery flags.

*Source: `fibrine.verify/core_models.blood:15`*

### `PnModel`

```blood
pub struct PnModel { … }
```

*Source: `fibrine.verify/core_models.blood:345`*

### `PnState`

```blood
pub struct PnState { … }
```

*Source: `fibrine.verify/core_models.blood:327`*

### `RichTextModel`

```blood
pub struct RichTextModel { … }
```

*Source: `fibrine.verify/richtext_models.blood:63`*

### `RichTextState`

```blood
pub struct RichTextState { … }
```

*Source: `fibrine.verify/richtext_models.blood:41`*

### `TextModel`

```blood
pub struct TextModel { … }
```

*Source: `fibrine.verify/text_models.blood:53`*

### `TextState`

```blood
pub struct TextState { … }
```

*Source: `fibrine.verify/text_models.blood:35`*

## Constants

### `SYNC_OP_COUNT`

```blood
pub const SYNC_OP_COUNT: u8 = …
```

The operation universe: four operations, two for each of two agents, contiguous by agent.

*Source: `fibrine.verify/sync_models.blood:12`*

## Functions

### `doc_check`

```blood
pub fn doc_check(s: DocState, mut broken: Vec<verify.FailureId>) { … }
```

*Source: `fibrine.verify/doc_models.blood:165`*

### `doc_choices`

```blood
pub fn doc_choices(mut out: Vec<DocAct>) { … }
```

*Source: `fibrine.verify/doc_models.blood:144`*

### `doc_step`

```blood
pub fn doc_step(s: DocState, a: DocAct) -> Option<DocState> { … }
```

*Source: `fibrine.verify/doc_models.blood:85`*

### `fugue_check`

```blood
pub fn fugue_check(s: FugueState, mut broken: Vec<verify.FailureId>) { … }
```

*Source: `fibrine.verify/fugue_models.blood:106`*

### `fugue_node`

```blood
pub fn fugue_node(n: u8) -> fibrine.text.FugueChar { … }
```

Node `n` of the fixed four-node universe: a root, its right child, its left child, and a
child anchored to both a left and a right origin.

*Source: `fibrine.verify/fugue_models.blood:6`*

### `fugue_step`

```blood
pub fn fugue_step(s: FugueState, a: FugueAct) -> Option<FugueState> { … }
```

*Source: `fibrine.verify/fugue_models.blood:69`*

### `idempotent_history`

```blood
pub fn idempotent_history() -> Vec<verify.Call<LogOp>> { … }
```

A history where the same message is absorbed twice and both peers re-sync from an identical
state: every call answers with the single operation the log already holds.

*Source: `fibrine.verify/sync_models.blood:163`*

### `lww_check`

```blood
pub fn lww_check(s: LwwState, mut broken: Vec<verify.FailureId>) { … }
```

*Source: `fibrine.verify/core_models.blood:289`*

### `lww_step`

```blood
pub fn lww_step(s: LwwState, a: LwwAct) -> Option<LwwState> { … }
```

*Source: `fibrine.verify/core_models.blood:264`*

### `map_check`

```blood
pub fn map_check(s: MapState, mut broken: Vec<verify.FailureId>) { … }
```

*Source: `fibrine.verify/core_models.blood:495`*

### `map_step`

```blood
pub fn map_step(s: MapState, a: MapAct) -> Option<MapState> { … }
```

*Source: `fibrine.verify/core_models.blood:468`*

### `mask_of_log`

```blood
pub fn mask_of_log(log: fibrine.sync.OpLog) -> u64 { … }
```

The set of operations held by a log.

*Source: `fibrine.verify/sync_models.blood:95`*

### `mask_of_records`

```blood
pub fn mask_of_records(records: Vec<fibrine.sync.OpRecord>) -> u64 { … }
```

The set of operations carried by a list of records.

*Source: `fibrine.verify/sync_models.blood:104`*

### `mv_check`

```blood
pub fn mv_check(s: MvState, mut broken: Vec<verify.FailureId>) { … }
```

*Source: `fibrine.verify/core_models.blood:193`*

### `mv_step`

```blood
pub fn mv_step(s: MvState, a: MvAct) -> Option<MvState> { … }
```

*Source: `fibrine.verify/core_models.blood:166`*

### `orset_check`

```blood
pub fn orset_check(s: OrSetState, mut broken: Vec<verify.FailureId>) { … }
```

*Source: `fibrine.verify/core_models.blood:99`*

### `orset_step`

```blood
pub fn orset_step(s: OrSetState, a: OrSetAct) -> Option<OrSetState> { … }
```

*Source: `fibrine.verify/core_models.blood:62`*

### `pn_check`

```blood
pub fn pn_check(s: PnState, mut broken: Vec<verify.FailureId>) { … }
```

*Source: `fibrine.verify/core_models.blood:401`*

### `pn_step`

```blood
pub fn pn_step(s: PnState, a: PnAct) -> Option<PnState> { … }
```

*Source: `fibrine.verify/core_models.blood:360`*

### `protocol_history`

```blood
pub fn protocol_history() -> Vec<verify.Call<LogOp>> { … }
```

A completed history of real `fibrine.sync` calls over three client replicas: two concurrent
appends, a sync round, an absorb of the message that round enables, two concurrent appends
after the round, a second sync round and an idempotent absorb on the third replica.

*Source: `fibrine.verify/sync_models.blood:115`*

### `rtext_check`

```blood
pub fn rtext_check(s: RichTextState, mut broken: Vec<verify.FailureId>) { … }
```

*Source: `fibrine.verify/richtext_models.blood:175`*

### `rtext_mark_op`

```blood
pub fn rtext_mark_op() -> fibrine.richtext.MarkOp { … }
```

The fixed mark operation: bold, anchored on nodes 0 and 1.

*Source: `fibrine.verify/richtext_models.blood:28`*

### `rtext_node`

```blood
pub fn rtext_node(n: u8) -> fibrine.text.TextOp { … }
```

Character node `n` of the fixed three-node universe.

*Source: `fibrine.verify/richtext_models.blood:10`*

### `rtext_step`

```blood
pub fn rtext_step(s: RichTextState, a: RichTextAct) -> Option<RichTextState> { … }
```

*Source: `fibrine.verify/richtext_models.blood:93`*

### `sync_bit`

```blood
pub fn sync_bit(id: u8) -> u64 { … }
```

The bit representing operation `id` (0-based, below `SYNC_OP_COUNT`).

*Source: `fibrine.verify/sync_models.blood:15`*

### `sync_op_record`

```blood
pub fn sync_op_record(id: u8) -> fibrine.sync.OpRecord { … }
```

The real `OpRecord` for operation bit `id` (`0..4`): agent 1 owns bits 0 and 1, agent 2 owns
bits 2 and 3, with contiguous sequence numbers 1 and 2 per agent.

*Source: `fibrine.verify/sync_models.blood:79`*

### `text_check`

```blood
pub fn text_check(s: TextState, mut broken: Vec<verify.FailureId>) { … }
```

*Source: `fibrine.verify/text_models.blood:105`*

### `text_node`

```blood
pub fn text_node(n: u8) -> fibrine.text.RgaChar { … }
```

Node `n` of the fixed four-node universe.

*Source: `fibrine.verify/text_models.blood:9`*

### `text_step`

```blood
pub fn text_step(s: TextState, a: TextAct) -> Option<TextState> { … }
```

*Source: `fibrine.verify/text_models.blood:68`*
