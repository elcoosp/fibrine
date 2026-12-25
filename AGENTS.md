# AGENTS.md — fibrine

fibrine is the reference CRDT library for Blood. Read
[`ARCHITECTURE.md`](ARCHITECTURE.md) before touching anything; it is the law.

## The five commands

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood check                                     # type + ownership, whole workspace
blood lint                                      # zero findings
blood test                                      # all packages
blood test -k 'convergence proof' fibrine.verify  # the proofs alone
blood store sync                                # after bulk edits, if needed
```

Toolchain is pinned to Blood **0.0.23** in `workspace.blood`.

## Non-negotiable rules

- **Blood only.** No `.rs`, `.py`, `.sh`, no hand-written YAML except thin CI.
- **`pub`/`priv` everywhere.** Every new item is `pub` (exported) or `priv` (hidden).
- **Canonical shapes.** Any mutation keeps sorted order and drops dead entries: otherwise the
  convergence proofs fail (`merge(s, s) != s`) and encodings stop being byte-identical.
- **Proofs are the gate.** Any CRDT type you add or change needs a `fibrine.verify` model and a
  `Proof.Proved`. `verify.Spec.explore` fails on `Bounded`/`Unknown` — never weaken it.
- **No reimplementation.** Use `pkg/merkle` for trees/hashing and `pkg/verify` for models. Do not
  copy them locally.
- **Zero `unsafe`, zero FFI, zero GC** in library packages (`caps: []`).
- **No back-compat** before 1.0: delete the old path, retarget tests.
- **Ratchet `STATUS.md`**: a gate moves from `open` to `green` and never back.

## Map

| Path | Contents |
|---|---|
| `fibrine.core/` | LWW, MV, OR-Set, PN-counter, LWW-map, clocks |
| `fibrine.text/` | RGA text sequence, `TextReplica` |
| `fibrine.doc/` | `DocMap` collaborative document |
| `fibrine.sync/` | state vector, `OpLog`, `MerkleIndex`, reconciliation, protocol |
| `fibrine.undo/` | local-aware undo/redo |
| `fibrine.store/` | columnar op-log encoding, BLAKE3 content address |
| `fibrine.verify/` | convergence models and proofs |
| `examples/quickstart/` | the five-line example, compiled |
| `docs/` | architecture, roadmap, claims, status |

## Pitfalls

- Locals are `let x = ...` (no `let mut`); pass `mut x` at the call site when a callee writes.
- `for e in vec` borrows elements: `.clone()` a field you keep.
- Params borrow by default; add `.clone()` or declare `move` when the callee consumes.
- A `fails` call must be handled (`try`, `catch`, `??`).
