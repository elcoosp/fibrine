# RESUME — fibrine

Head: `1f09406` on `main` (tag `v0.1.0` points at it; GitHub release created 2026-12-28).
Toolchain Blood 0.0.25 (`workspace.blood`). Gates last run green at this tree: `blood check`,
`blood lint` (0 findings), `blood test` (198 passed).

## Where things stand (2026-12-28, before Louis left)

- **v0.1.0 tagged and released** — https://github.com/elcoosp/fibrine/releases/tag/v0.1.0
- **CI** `.github/workflows/ci.yml`: `check`, `seeded` (0:200) and `wasm` green at `b708ce5`;
  `halyard` (dogfood of elcoosp/halyard `feat/blood-ecosystem`, `halyard plan --format json`)
  green and still `continue-on-error: true`. The run for `1f09406` may still be queued on the
  GitHub runner when the machine went down — check `gh run list --workflow=ci.yml`.
- **Proofs**: `blood test -k 'convergence proof' fibrine.verify` → 9 passed;
  `blood test -k 'linearizability proof' fibrine.verify` → 2 passed (README: ten `Proof.Proved`
  models). CI runs them on every push; README badges point at `ci.yml` (shields.io shows passing).
- **30-second demo** `examples/demo30`: `blood run demo30.main` prints
  `converged=true text="one fibrine ships"` and `sent=[0, 1] ops` for 200-op log vs one missing op.
- **CLAIMS.md** status column distinguishes `proven` / `tested` / `inspected`; **STATUS.md**
  handoff log is current through the thrombin + clot + demo work.
- Packages: core, text, richtext, doc, sync, undo, store, persist, clot, fuzz (coag), verify, obs,
  wasm + examples quickstart / collab-doc / demo30.
- External dogfoods pinned: coag v0.1.0, clot v0.15.0, thrombin v0.1.0 (GitHub git deps, no
  local paths). `fibrine.clot` and `fibrine.fuzz` need `sql`/`spatter`/`coag.*` caps + workspace
  `grants` (see `workspace.blood`).

## Next actions after restart

1. `export PATH="$HOME/.blood/bin:$PATH" && blood check && blood lint && blood test` — expect
   check ok, 0 findings, 198 passed.
2. `gh run list --workflow=ci.yml --limit 3` — confirm the `1f09406` run is green; if it is
   green, flip the `halyard` and `wasm` jobs to blocking (`continue-on-error: false`) once
   halyard is merged and the Linux `wasm-ld` matches LLVM 23.
3. Optional backlog: trabecule (ANN search over `fibrine.text`) only if it find a real case;
   glotte not applicable (no user-facing text in the library); keep hardening edge tests growing
   with each new API.
4. Remember Louis's rules: Blood only, `pub`/`priv` everywhere, proofs are the gate, no
   `unsafe`/FFI/GC in library packages, pin GitHub deps by SHA/tag, never clone Louis's repos.

## Open items

- CI queue latency has been ~15–25 min on this account; do not block on it.
- `awesome-blood` PR hashgraph-online/awesome-blood#60 is open and green (maintainer merge
  pending); build-on-blood/awesome-blood#18 is open, checks none (repo has no workflows).
