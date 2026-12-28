---
title: "Security"
description: "Reporting a problem Report a vulnerability through a private GitHub security advisory on elcoosp/fibrine rather than in a public issue."
type: explanation
sidebar:
  order: 3
---
## Reporting a problem

Report a vulnerability through a private GitHub security advisory on
[elcoosp/fibrine](https://github.com/elcoosp/fibrine/security/advisories/new) rather than in a
public issue. Include the affected package (`fibrine.*`), the commit, and the smallest input that
shows the problem. Expect an acknowledgement within a few days; a fix and an advisory follow once
the report is confirmed.

## Supported versions

fibrine is pre-1.0 and has one supported line: the latest commit on `main`.

## Scope and trust boundary

- **No `unsafe`, no FFI, no GC** in the library packages: every member of the workspace declares
  `caps: []` except `fibrine.persist` (filesystem persistence over `pkg/kv`) and the browser demo
  package `fibrine.wasm` (one wasm export hook, `fibrine_demo_run`, so the browser can call the
  demo entry point).
- **Cryptography is not a security boundary.** `fibrine.store` (`log_digest`) and `pkg/merkle`
  use Blood's BLAKE3 for content addressing and Merkle hashing. Blood's own security policy states
  that its cryptography has not been audited, so treat these digests as checksums of public data,
  not as protection for secrets or as an authentication mechanism. Do not use fibrine to protect
  data whose integrity is attacked by an adversary without an audited layer in front.
- **Hostile input is rejected.** Wire and store decoders validate lengths, caps and framing and
  fail with typed errors instead of allocating or panicking; the seeded fuzz suites in
  `docs/fuzzing.md` cover them.
- **Out of scope:** vulnerabilities in the Blood toolchain or in `pkg/*` packages (report those to
  [anomalyco/blood](https://github.com/anomalyco/blood)), and denial of service from unbounded
  document sizes the embedder chooses to accept.
