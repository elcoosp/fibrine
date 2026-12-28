---
title: "fibrine.sync"
description: "fibrine.sync — auditable inclusion proofs over the operation log, reusing pkg/merkle."
type: reference
sidebar:
  order: 108
---
fibrine.sync — auditable inclusion proofs over the operation log, reusing `pkg/merkle`.

An `OpLog` is canonically sorted by `(agent, seq)`. Each agent's operations form a
domain-separated BLAKE3 Merkle tree whose leaf `i` is `hash_leaf(payload)` of the agent's
`i`-th operation — the same leaf sequence `MerkleIndex` builds — so an inclusion proof
produced here verifies against that agent's `agent_head` (or the root of the matching
`MerkleIndex` tree). `log_head` is one content root over the whole log in canonical
order. No Merkle logic is reimplemented: leaves, roots, proofs and verification all come
from `pkg/merkle`.

Source: [`fibrine.sync/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.sync)

## Types

### `WireError`

```blood
pub enum WireError { … }
```

*Source: `fibrine.sync/wire.blood:23`*

### `AgentClock`

```blood
pub struct AgentClock { … }
```

One agent's high-water mark: every operation with `seq <= seq` has been seen.

*Source: `fibrine.sync/state_vector.blood:9`*

### `AgentTree`

```blood
pub struct AgentTree { … }
```

The Merkle tree of one agent's operations: leaf `i` is `hash_leaf(payload(seq = i + 1))`.

*Source: `fibrine.sync/reconcile.blood:11`*

### `MerkleIndex`

```blood
pub struct MerkleIndex { … }
```

The Merkle index of a log: one tree per agent, sorted by agent.

*Source: `fibrine.sync/reconcile.blood:21`*

### `OpLog`

```blood
pub struct OpLog { … }
```

The operation log, sorted by `(agent, seq)`.

*Source: `fibrine.sync/state_vector.blood:81`*

### `OpRange`

```blood
pub struct OpRange { … }
```

A half-open range `[from, to)` of operation sequence numbers for `agent`.

*Source: `fibrine.sync/reconcile.blood:27`*

### `OpRecord`

```blood
pub struct OpRecord { … }
```

One logged operation: its id and its opaque payload.

*Source: `fibrine.sync/state_vector.blood:74`*

### `StateVector`

```blood
pub struct StateVector { … }
```

A state vector: per-agent high-water marks, sorted by agent.

*Source: `fibrine.sync/state_vector.blood:16`*

### `SyncMessage`

```blood
pub struct SyncMessage { … }
```

One sync message: the sender's state vector and the operations it sends.

*Source: `fibrine.sync/protocol.blood:9`*

## Functions

### `absorb`

```blood
pub fn absorb(mut log: OpLog, msg: SyncMessage) { … }
```

Absorb a message into a log. Idempotent: an operation already present is ignored.

*Source: `fibrine.sync/protocol.blood:30`*

### `agent_head`

```blood
pub fn agent_head(log: OpLog, agent: u32) -> merkle.TreeHead { … }
```

The committed `TreeHead` of `agent`'s tree: one leaf per operation of `agent` in
log order, each `hash_leaf(payload)`. An agent with no operations has the empty tree
(`tree_size == 0`, root = the BLAKE3 empty root).

*Source: `fibrine.sync/audit.blood:60`*

### `AgentTree.same_root`

```blood
pub fn AgentTree.same_root(a: AgentTree, b: AgentTree) -> bool { … }
```

Whether two trees are equal at the root.

*Source: `fibrine.sync/reconcile.blood:71`*

### `decode_fugue_op`

```blood
pub fn decode_fugue_op(record_id: fibrine.core.OpId, bytes: [u8]) -> fibrine.text.FugueOp fails { … }
```

Decode one Fugue operation whose log record id is `record_id`.

*Source: `fibrine.sync/fugue_wire.blood:143`*

### `decode_sync_message`

```blood
pub fn decode_sync_message(bytes: [u8]) -> SyncMessage fails { … }
```

Decode a sync message, rejecting malformed frames with a typed `WireError`.

*Source: `fibrine.sync/wire.blood:77`*

### `decode_text_op`

```blood
pub fn decode_text_op(record_id: fibrine.core.OpId, bytes: [u8]) -> fibrine.text.TextOp fails { … }
```

Decode one RGA text operation whose log record id is `record_id`.

*Source: `fibrine.sync/fugue_wire.blood:196`*

### `encode_fugue_op`

```blood
pub fn encode_fugue_op(record_id: fibrine.core.OpId, op: fibrine.text.FugueOp) -> Vec<u8> { … }
```

Encode one Fugue operation against the id of its log record.

*Source: `fibrine.sync/fugue_wire.blood:119`*

### `encode_sync_message`

```blood
pub fn encode_sync_message(msg: SyncMessage) -> Vec<u8> { … }
```

Encode a sync message in the canonical wire layout.

*Source: `fibrine.sync/wire.blood:55`*

### `encode_text_op`

```blood
pub fn encode_text_op(record_id: fibrine.core.OpId, op: fibrine.text.TextOp) -> Vec<u8> { … }
```

Encode one RGA text operation against the id of its log record.

*Source: `fibrine.sync/fugue_wire.blood:176`*

### `log_head`

```blood
pub fn log_head(log: OpLog) -> merkle.Digest { … }
```

A single content root over every operation of `log` in canonical log order (`(agent, seq)`).

One leaf per operation, `hash_leaf(payload)` under BLAKE3 with the same `pkg/merkle` domain
separation as `MerkleIndex`, folded by `merkle.root_from_leaf_hashes`. The empty log hashes
to the BLAKE3 empty root. Two logs with the same operations in the same order (and only
those) have the same digest; any change of payload, count or order changes it.

*Source: `fibrine.sync/audit.blood:76`*

### `log_ops`

```blood
pub fn log_ops(mut log: OpLog, ops: Vec<fibrine.text.FugueOp>) { … }
```

Append a batch of Fugue ops to a log.

*Source: `fibrine.sync/fugue_wire.blood:237`*

### `log_text_ops`

```blood
pub fn log_text_ops(mut log: OpLog, ops: Vec<fibrine.text.TextOp>) { … }
```

Append a batch of RGA text ops to a log.

*Source: `fibrine.sync/fugue_wire.blood:245`*

### `logs_equal`

```blood
pub fn logs_equal(a: OpLog, b: OpLog) -> bool { … }
```

Whether two logs hold the same set of operations.

*Source: `fibrine.sync/protocol.blood:46`*

### `MerkleIndex.from_log`

```blood
pub fn MerkleIndex.from_log(log: OpLog) -> MerkleIndex { … }
```

Build the Merkle index of a log.

*Source: `fibrine.sync/reconcile.blood:39`*

### `MerkleIndex.tree`

```blood
pub fn MerkleIndex.tree(index: MerkleIndex, agent: u32) -> AgentTree { … }
```

The tree for `agent`, or an empty tree when the index has none.

*Source: `fibrine.sync/reconcile.blood:57`*

### `missing_ops`

```blood
pub fn missing_ops(local: OpLog, remote: OpLog) -> Vec<OpRecord> { … }
```

The operations `local` has that `remote` lacks, using Merkle range reconciliation.

*Source: `fibrine.sync/reconcile.blood:167`*

### `op_inclusion_proof`

```blood
pub fn op_inclusion_proof(log: OpLog, id: fibrine.core.OpId) -> Option<merkle.Proof> fails { … }
```

Inclusion proof for the operation `id` of `log`: the agent's leaf sequence in log order is
`[hash_leaf(payload)]`, and the returned `Proof` binds `id`'s leaf to that agent's
tree. Returns `Option.None` when `log` holds no operation with exactly that id (agent, time
and seq all match). Fails only on a `merkle` structural error, which cannot occur for an
index inside the tree.

*Source: `fibrine.sync/audit.blood:17`*

### `OpLog.agent_ops`

```blood
pub fn OpLog.agent_ops(log: OpLog, agent: u32) -> Vec<OpRecord> { … }
```

`agent`'s operations, ascending by `seq`.

*Source: `fibrine.sync/state_vector.blood:192`*

### `OpLog.agents`

```blood
pub fn OpLog.agents(log: OpLog) -> Vec<u32> { … }
```

Every agent that has at least one operation, ascending.

*Source: `fibrine.sync/state_vector.blood:182`*

### `OpLog.append`

```blood
pub fn OpLog.append(mut log: OpLog, id: fibrine.core.OpId, move payload: Vec<u8>) { … }
```

Append an operation, keeping the log sorted by `(agent, seq)` and ignoring a duplicate id.
Binary search for the first record whose key is `>= id`, reject an exact id duplicate in that
equal-key run, then shift the tail right and place the record at the insertion point.

*Source: `fibrine.sync/state_vector.blood:101`*

### `OpLog.merge`

```blood
pub fn OpLog.merge(a: OpLog, b: OpLog) -> OpLog { … }
```

Merge two logs: the union of their operations, deduplicated by id and sorted. Both inputs are
canonical (sorted by `(agent, seq)`), so the union is a linear two-pointer merge.

*Source: `fibrine.sync/state_vector.blood:146`*

### `OpLog.new`

```blood
pub fn OpLog.new() -> OpLog { … }
```

An empty log.

*Source: `fibrine.sync/state_vector.blood:86`*

### `OpLog.since`

```blood
pub fn OpLog.since(log: OpLog, remote: StateVector) -> Vec<OpRecord> { … }
```

Every operation the holder of `remote` has not seen, in log order.

*Source: `fibrine.sync/state_vector.blood:134`*

### `OpLog.state_vector`

```blood
pub fn OpLog.state_vector(log: OpLog) -> StateVector { … }
```

The log's state vector.

*Source: `fibrine.sync/state_vector.blood:125`*

### `pull`

```blood
pub fn pull(sender: OpLog, peer_index: MerkleIndex) -> SyncMessage { … }
```

What `sender` sends to a peer holding `peer_index`: exactly the operations the peer's Merkle
roots say it lacks.

*Source: `fibrine.sync/protocol.blood:21`*

### `range_root`

```blood
pub fn range_root(leaves: [merkle.Digest], from: u64, to: u64) -> merkle.Digest { … }
```

Root of the Merkle tree over `leaves[from..to]` (the empty range hashes to the empty root).

*Source: `fibrine.sync/reconcile.blood:34`*

### `reconcile`

```blood
pub fn reconcile(local: MerkleIndex, remote: MerkleIndex) -> Vec<OpRange> { … }
```

Every range of `local` that `remote` lacks, found by comparing roots and bisecting.

*Source: `fibrine.sync/reconcile.blood:134`*

### `replay`

```blood
pub fn replay(mut r: fibrine.text.FugueReplica, log: OpLog) { … }
```

Apply every decodable Fugue operation of a log to a replica, in log order.

*Source: `fibrine.sync/fugue_wire.blood:253`*

### `replay_text`

```blood
pub fn replay_text(mut r: fibrine.text.TextReplica, log: OpLog) { … }
```

Apply every decodable RGA text operation of a log to a replica, in log order.

*Source: `fibrine.sync/fugue_wire.blood:270`*

### `StateVector.covers`

```blood
pub fn StateVector.covers(sv: StateVector, id: fibrine.core.OpId) -> bool { … }
```

Whether `id` is covered by the vector.

*Source: `fibrine.sync/state_vector.blood:68`*

### `StateVector.get`

```blood
pub fn StateVector.get(sv: StateVector, agent: u32) -> u64 { … }
```

The greatest `seq` seen for `agent` (0 when none). Clocks are sorted by agent: binary search.

*Source: `fibrine.sync/state_vector.blood:26`*

### `StateVector.merge`

```blood
pub fn StateVector.merge(a: StateVector, b: StateVector) -> StateVector { … }
```

Pointwise maximum of two state vectors.

*Source: `fibrine.sync/state_vector.blood:59`*

### `StateVector.new`

```blood
pub fn StateVector.new() -> StateVector { … }
```

The empty state vector (nothing seen).

*Source: `fibrine.sync/state_vector.blood:21`*

### `StateVector.observe`

```blood
pub fn StateVector.observe(mut sv: StateVector, agent: u32, seq: u64) { … }
```

Record that `seq` of `agent` has been seen (the mark only moves forward). Clocks stay sorted by
agent: binary search for the slot, then shift the tail right.

*Source: `fibrine.sync/state_vector.blood:39`*

### `sync_round`

```blood
pub fn sync_round(mut a: OpLog, mut b: OpLog) -> Vec<u64> { … }
```

One anti-entropy round between two peers: each sends the other what its summary lacks.

*Source: `fibrine.sync/protocol.blood:37`*

### `SyncMessage.empty`

```blood
pub fn SyncMessage.empty() -> SyncMessage { … }
```

An empty message (nothing to send).

*Source: `fibrine.sync/protocol.blood:15`*

### `take_ranges`

```blood
pub fn take_ranges(log: OpLog, ranges: Vec<OpRange>) -> Vec<OpRecord> { … }
```

The operations of `log` lying in `ranges`, ascending.

*Source: `fibrine.sync/reconcile.blood:149`*

### `verify_op_inclusion`

```blood
pub fn verify_op_inclusion(log_head: merkle.TreeHead, proof: merkle.Proof, leaf_index: u64, payload: [u8]) -> bool { … }
```

Verifies that `payload` is the leaf at `leaf_index` in the tree committed by `log_head`,
using the strict `merkle.Proof.verify_at` (alg, tree_size, index pin, canonical depth and
root equality). Returns `false` on any error — a malformed, truncated or forged proof is
rejected, never trapped.

*Source: `fibrine.sync/audit.blood:39`*
