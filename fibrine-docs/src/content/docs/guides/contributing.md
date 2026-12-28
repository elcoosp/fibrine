---
title: "Contributing"
description: "Read ARCHITECTURE.md first — it is the law."
type: how-to
sidebar:
  order: 7
---
Read [`ARCHITECTURE.md`](/explanation/architecture//) first — it is the law. [`AGENTS.md`](https://github.com/elcoosp/fibrine/blob/main/AGENTS.md) holds
the short form.

## The five commands

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood check                                     # type + ownership, whole workspace
blood lint                                      # zero findings
blood test                                      # all packages
blood test -k 'convergence proof' fibrine.verify  # the proofs alone
blood store sync                                # after bulk edits, if needed
```

The toolchain is pinned to Blood **0.0.26** in `workspace.blood`. Do not run heavy builds for a
docs-only change.

## Non-negotiable rules

- **Blood only.** No `.rs`, `.py`, `.sh`, no hand-written YAML except thin CI.
- **`pub`/`priv` everywhere.** Every item is `pub` (exported) or `priv` (hidden).
- **Canonical shapes.** Any mutation keeps sorted order and drops dead entries; otherwise the
  convergence proofs fail (`merge(s, s) != s`) and encodings stop being byte-identical.
- **Proofs are the gate.** A new or changed CRDT needs a `fibrine.verify` model and a
  `Proof.Proved`. `verify.Spec.explore` fails on `Bounded`/`Unknown` — never weaken it.
- **No reimplementation.** Use `pkg/merkle` for trees/hashing and `pkg/verify` for models.
- **Zero `unsafe`, zero FFI, zero GC** in library packages (`caps: []`).
- **No back-compat** before 1.0: delete the old path, retarget tests.
- **Ratchet `STATUS.md`**: a gate moves from `open` to `green` and never back.

## How to add a CRDT

1. **Model + implementation.** Add the type to its layer (`fibrine.core`, `fibrine.text`, …) with
   `pub`/`priv` on every item, canonical state ordering, and a `package.blood` that declares
   `caps: []`.
2. **Proof.** Add a `verify.Model` in `fibrine.verify/` (one file per family: `core_models.blood`,
   `text_models.blood`, `doc_models.blood`, `richtext_models.blood`, `sync_models.blood`,
   `fugue_models.blood`) — state is two replicas plus delivery flags, actions are local ops and
   merges in either direction, and the invariant asserts commutativity, idempotence, associativity
   and convergence. The test must require `Proof.Proved`.
3. **Fuzz.** Add a seeded suite (`*_fuzz_tests.blood`, signature `(seed: u64)`) in the owning
   package so the type is exercised under shuffled, duplicated and dropped delivery.
4. **Ratchet `STATUS.md`.** Add a gate row naming the proof/test evidence, move it to `green`, and
   add the matching claim to `CLAIMS.md` with where it is checked. Run the five commands above;
   `blood test --seeds 0:200` for the seeded sweep.

## Where the proofs live

| File (`fibrine.verify/`) | Covers |
|---|---|
| `core_models.blood` | `Lww`, `Mv`, `OrSet`, `PnCounter`, `LwwMap` |
| `core_proof_tests.blood` | convergence tests for the core models |
| `text_models.blood` / `text_proof_tests.blood` | `Rga` text sequence |
| `fugue_models.blood` / `fugue_proof_tests.blood` | `Fugue` text sequence |
| `doc_models.blood` / `doc_proof_tests.blood` | `DocMap` |
| `richtext_models.blood` / `richtext_proof_tests.blood` | Peritext-style marks |
| `sync_models.blood` / `linear_tests.blood` | sync protocol linearizability |
| `differential_tests.blood` | differential oracles (`verify.compare`) |
| `mutation_models.blood` / `mutation_*_tests.blood` | mutation gate: broken models must be caught |

Run them with `blood test -k 'convergence proof' fibrine.verify` or the whole package with
`blood test fibrine.verify`. A regression fails with the shortest witness trace.
