---
title: "fibrine.core"
description: "fibrine.core — logical clocks and operation identity."
type: reference
sidebar:
  order: 101
---
fibrine.core — logical clocks and operation identity.

Every operation in fibrine carries an `OpId`: the replica that made it, its Lamport time, and
that replica's local sequence number. The triple is globally unique and totally ordered, which
is what makes every merge below a pure function of its inputs.

Source: [`fibrine.core/`](https://github.com/elcoosp/fibrine/tree/main/fibrine.core)

## Types

### `Dot`

```blood
pub struct Dot { … }
```

Identity of one add: `agent`'s `seq`-th operation.

*Source: `fibrine.core/orset.blood:15`*

### `Lamport`

```blood
pub struct Lamport { … }
```

One replica's Lamport clock.

*Source: `fibrine.core/clock.blood:26`*

### `Lww`

```blood
pub struct Lww<V> { … }
```

A register holding one value written at `stamp`.

*Source: `fibrine.core/lww.blood:9`*

### `LwwMap`

```blood
pub struct LwwMap<K, V> { … }
```

A last-writer-wins map.

*Source: `fibrine.core/lwwmap.blood:18`*

### `MapEntry`

```blood
pub struct MapEntry<K, V> { … }
```

One key's current write.

*Source: `fibrine.core/lwwmap.blood:10`*

### `Mv`

```blood
pub struct Mv<V> { … }
```

A register keeping every concurrent write.

*Source: `fibrine.core/mv.blood:17`*

### `MvEntry`

```blood
pub struct MvEntry<V> { … }
```

One write in an MV register.

*Source: `fibrine.core/mv.blood:10`*

### `OpId`

```blood
pub struct OpId { … }
```

Globally unique identity of one operation.

Ordered by `(time, agent, seq)`: Lamport causality first, then a stable tiebreak between
concurrent operations.

*Source: `fibrine.core/clock.blood:13`*

### `OrPair`

```blood
pub struct OrPair<E> { … }
```

One add: element `elem` was introduced by `dot`.

*Source: `fibrine.core/orset.blood:27`*

### `OrSet`

```blood
pub struct OrSet<E> { … }
```

An add-wins observed-remove set over `E`.

*Source: `fibrine.core/orset.blood:47`*

### `PnCounter`

```blood
pub struct PnCounter { … }
```

A positive-negative counter.

*Source: `fibrine.core/pncounter.blood:17`*

### `PnEntry`

```blood
pub struct PnEntry { … }
```

One replica's share of a PN-counter.

*Source: `fibrine.core/pncounter.blood:9`*

### `Stamp`

```blood
pub struct Stamp { … }
```

A timestamp used by the last-writer-wins structures: Lamport time plus the replica that wrote.

*Source: `fibrine.core/clock.blood:49`*

## Functions

### `Dot.new`

```blood
pub fn Dot.new(agent: u32, seq: u64) -> Dot { … }
```

A fresh dot.

*Source: `fibrine.core/orset.blood:21`*

### `Lamport.new`

```blood
pub fn Lamport.new() -> Lamport { … }
```

A clock at zero.

*Source: `fibrine.core/clock.blood:31`*

### `Lamport.observe`

```blood
pub fn Lamport.observe(mut c: Lamport, remote: u64) -> Lamport { … }
```

Observe a remote time (`max(local, remote) + 1`).

*Source: `fibrine.core/clock.blood:42`*

### `Lamport.tick`

```blood
pub fn Lamport.tick(mut c: Lamport) -> Lamport { … }
```

Advance for a local operation and return the new time.

*Source: `fibrine.core/clock.blood:36`*

### `Lww.merge`

```blood
pub fn Lww.merge<V: std.Clone + std.Ord>(a: Lww<V>, b: Lww<V>) -> Lww<V> { … }
```

Pure merge: the write with the greater stamp survives. Two writes with the same stamp (a state
no correct replica produces, since one agent's Lamport clock never repeats) are broken by the
greater value, so the merge is commutative on any pair of states.

*Source: `fibrine.core/lww.blood:27`*

### `Lww.new`

```blood
pub fn Lww.new<V>(move value: V, stamp: Stamp) -> Lww<V> { … }
```

Write `value` at `stamp`.

*Source: `fibrine.core/lww.blood:15`*

### `Lww.winner`

```blood
pub fn Lww.winner<V>(a: Lww<V>, b: Lww<V>) -> Stamp { … }
```

The winning stamp between two writes (`a` on a tie, which can only be the same write).

*Source: `fibrine.core/lww.blood:20`*

### `LwwMap.contains`

```blood
pub fn LwwMap.contains<K: std.Eq, V>(m: LwwMap<K, V>, key: K) -> bool { … }
```

Whether `key` is present.

*Source: `fibrine.core/lwwmap.blood:50`*

### `LwwMap.len`

```blood
pub fn LwwMap.len<K, V>(m: LwwMap<K, V>) -> u64 { … }
```

Number of keys.

*Source: `fibrine.core/lwwmap.blood:58`*

### `LwwMap.lookup`

```blood
pub fn LwwMap.lookup<K: std.Eq + std.Clone, V: std.Clone>(m: LwwMap<K, V>, key: K) -> Option<MapEntry<K, V>> { … }
```

The write held for `key`, if any.

*Source: `fibrine.core/lwwmap.blood:42`*

### `LwwMap.merge`

```blood
pub fn LwwMap.merge<K: std.Clone + std.Eq + std.Ord, V: std.Clone + std.Ord>(a: LwwMap<K, V>, b: LwwMap<K, V>) -> LwwMap<K, V> { … }
```

Pure merge: per key the greater stamp wins. Output is sorted by key so the merge of two
replicas holding the same writes is byte-identical.

*Source: `fibrine.core/lwwmap.blood:64`*

### `LwwMap.new`

```blood
pub fn LwwMap.new<K, V>() -> LwwMap<K, V> { … }
```

An empty map.

*Source: `fibrine.core/lwwmap.blood:23`*

### `LwwMap.put`

```blood
pub fn LwwMap.put<K: std.Eq + std.Clone + std.Ord, V>(mut m: LwwMap<K, V>, key: K, move value: V, stamp: Stamp) { … }
```

Write `value` under `key` at `stamp` if that stamp is newer than the key's current one.

*Source: `fibrine.core/lwwmap.blood:28`*

### `Mv.assign`

```blood
pub fn Mv.assign<V>(mut r: Mv<V>, move value: V, stamp: Stamp) { … }
```

Add a write, keeping the existing one if the same stamp is already present.

*Source: `fibrine.core/mv.blood:48`*

### `Mv.has`

```blood
pub fn Mv.has<V>(r: Mv<V>, stamp: Stamp) -> bool { … }
```

Whether a write with `stamp` is already held.

*Source: `fibrine.core/mv.blood:32`*

### `Mv.merge`

```blood
pub fn Mv.merge<V: std.Clone>(a: Mv<V>, b: Mv<V>) -> Mv<V> { … }
```

Merge two registers: the union of their writes, deduplicated by stamp.

*Source: `fibrine.core/mv.blood:56`*

### `Mv.new`

```blood
pub fn Mv.new<V>() -> Mv<V> { … }
```

An empty register.

*Source: `fibrine.core/mv.blood:22`*

### `Mv.single`

```blood
pub fn Mv.single<V>(move value: V, stamp: Stamp) -> Mv<V> { … }
```

A register with a single write.

*Source: `fibrine.core/mv.blood:27`*

### `Mv.values`

```blood
pub fn Mv.values<V: std.Clone>(r: Mv<V>) -> Vec<V> { … }
```

The concurrent frontier: every value whose write carries the register's greatest Lamport time,
oldest stamp first. Deterministic for a given state.

*Source: `fibrine.core/mv.blood:72`*

### `OpId.new`

```blood
pub fn OpId.new(agent: u32, time: u64, seq: u64) -> OpId { … }
```

A fresh operation id for `agent` at Lamport time `time`.

*Source: `fibrine.core/clock.blood:20`*

### `OrSet.add`

```blood
pub fn OrSet.add<E: std.Eq + std.Clone>(mut s: OrSet<E>, elem: E, dot: Dot) { … }
```

Add `elem` under `dot`. A pair that is already tombstoned is ignored: the add carried by this
dot has been observed and removed.

*Source: `fibrine.core/orset.blood:69`*

### `OrSet.contains`

```blood
pub fn OrSet.contains<E: std.Eq>(s: OrSet<E>, elem: E) -> bool { … }
```

Whether `elem` is in the set: at least one of its adds is live.

*Source: `fibrine.core/orset.blood:93`*

### `OrSet.elements`

```blood
pub fn OrSet.elements<E: std.Clone + std.Eq>(s: OrSet<E>) -> Vec<E> { … }
```

The live elements, in first-add order (by dot).

*Source: `fibrine.core/orset.blood:101`*

### `OrSet.has_pair`

```blood
pub fn OrSet.has_pair<E: std.Eq>(s: OrSet<E>, elem: E, dot: Dot) -> bool { … }
```

Whether one live pair `(elem, dot)` is already held.

*Source: `fibrine.core/orset.blood:63`*

### `OrSet.len`

```blood
pub fn OrSet.len<E: std.Clone + std.Eq>(s: OrSet<E>) -> u64 { … }
```

Number of live elements.

*Source: `fibrine.core/orset.blood:112`*

### `OrSet.merge`

```blood
pub fn OrSet.merge<E: std.Clone + std.Eq + std.Ord>(a: OrSet<E>, b: OrSet<E>) -> OrSet<E> { … }
```

Pure merge: union of live pairs and tombstones. A pair tombstoned in either input is dropped;
the result is sorted by `(dot, element)`, so `merge(a, b) == merge(b, a)` as state equality
even when a dot appears on two elements.

*Source: `fibrine.core/orset.blood:238`*

### `OrSet.new`

```blood
pub fn OrSet.new<E>() -> OrSet<E> { … }
```

An empty set.

*Source: `fibrine.core/orset.blood:53`*

### `OrSet.remove`

```blood
pub fn OrSet.remove<E: std.Eq + std.Clone>(mut s: OrSet<E>, elem: E) { … }
```

Remove every pair this replica has observed for `elem`.

*Source: `fibrine.core/orset.blood:77`*

### `OrSet.tombstoned`

```blood
pub fn OrSet.tombstoned<E: std.Eq>(s: OrSet<E>, elem: E, dot: Dot) -> bool { … }
```

Whether `(elem, dot)` has been tombstoned.

*Source: `fibrine.core/orset.blood:58`*

### `PnCounter.dec`

```blood
pub fn PnCounter.dec(mut c: PnCounter, agent: u32, n: u64) { … }
```

Add `n` to `agent`'s decrements.

*Source: `fibrine.core/pncounter.blood:42`*

### `PnCounter.entry`

```blood
pub fn PnCounter.entry(c: PnCounter, agent: u32) -> PnEntry { … }
```

`agent`'s entry, or a zero entry when it has never written.

*Source: `fibrine.core/pncounter.blood:27`*

### `PnCounter.inc`

```blood
pub fn PnCounter.inc(mut c: PnCounter, agent: u32, n: u64) { … }
```

Add `n` to `agent`'s increments.

*Source: `fibrine.core/pncounter.blood:35`*

### `PnCounter.merge`

```blood
pub fn PnCounter.merge(a: PnCounter, b: PnCounter) -> PnCounter { … }
```

Pure merge: per replica, the greater of each total. The entries come out sorted by agent so
two replicas that have seen the same updates hold byte-identical state.

*Source: `fibrine.core/pncounter.blood:74`*

### `PnCounter.new`

```blood
pub fn PnCounter.new() -> PnCounter { … }
```

A counter at zero.

*Source: `fibrine.core/pncounter.blood:22`*

### `PnCounter.put`

```blood
pub fn PnCounter.put(mut c: PnCounter, e: PnEntry) { … }
```

Insert or replace `e`'s replica entry.

*Source: `fibrine.core/pncounter.blood:49`*

### `PnCounter.value`

```blood
pub fn PnCounter.value(c: PnCounter) -> i64 { … }
```

The counter's value: increments minus decrements, signed.

*Source: `fibrine.core/pncounter.blood:62`*

### `Stamp.new`

```blood
pub fn Stamp.new(time: u64, agent: u32) -> Stamp { … }
```

A stamp for `agent` at Lamport time `time`.

*Source: `fibrine.core/clock.blood:60`*

### `Stamp.zero`

```blood
pub fn Stamp.zero() -> Stamp { … }
```

The zero stamp, smaller than every real write.

*Source: `fibrine.core/clock.blood:55`*
