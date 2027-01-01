# RESUME — fibrine

Head: `main` (latest wave X/Y docs sweep, 2027-01-01); tag
`v0.1.0` = `1f09406` (GitHub release created 2026-12-28). Toolchain Blood 0.0.30
(`workspace.blood`). Gates last run green at this tree: `blood check`, `blood lint` (0 findings),
`blood test` **306 test declarations**, all green (core 13, text 48, doc 8, sync 43, undo 17,
store 67, persist 23, richtext 9, clot 6, verify 60, fuzz 7, obs 2, wasm 1, collab-doc 4),
17 `Proof.Proved` models, differential 11/11, fuzz gate 7×2048 failures=0, demo30 converged.

## Where things stand (2027-01-01)

- **v0.1.0 tagged and released** — https://github.com/elcoosp/fibrine/releases/tag/v0.1.0
- **Toolchain 0.0.30**: `blood rewrite --to 0.0.30 --from 0.0.29 --apply` changed only `workspace.blood`; `blood pkg update` re-locked the seven `pkg` entries to `c28f09053cb2`; the version pins, badge and CI installer URLs were bumped by hand. No source change and no new lint finding. \`blood check\` ok, \`blood lint\` 0 findings, \`blood test\` **305 passed** on 0.0.30.
- **Toolchain 0.0.29**: `blood rewrite --to 0.0.29` changed no sources, `blood pkg update`
  re-locked the seven `pkg` entries to `e81cbcb1b714`. The 0.0.29 lint rules (`too_many_params`,
  `bool_param_flag`) flag nothing in fibrine.
- **Codecs and sync on `main`**: FIBL v2 op log, compact text payloads, FIBS snapshot, FIBD
  document container, FIBW v2 wire, FIBB snapshot bootstrap handshake (wave L), and
  `OpLog.prune(log, stable)` for log compaction by a stability frontier.
- **Proofs**: `blood test -k 'convergence proof' fibrine.verify` → 9 passed;
  `blood test -k 'linearizability proof' fibrine.verify` → 2 passed; two snapshot, two wire and
  two codec round-trip models at `Proof.Proved` (17 in all), with mutation gates for the codecs.
  CI runs them on every push.
- **30-second demo** `examples/demo30`: `blood run demo30.main` prints
  `converged=true text="one fibrine ships"` and `sent=[0, 1] ops` for a 200-op log vs one missing op.
- **CLAIMS.md** status column distinguishes `proven` / `tested` / `inspected`; **STATUS.md**
  handoff log is current through wave Y.
- Packages: core, text, richtext, doc, sync, undo, store, persist, clot, fuzz (coag), verify, obs,
  wasm + examples quickstart / collab-doc / demo30.
- External dogfoods pinned: coag (rev `29b4cf9`, lock version 0.2.0), clot v0.15.0, thrombin v0.1.0 (GitHub git deps, no local
  paths). `fibrine.clot` and `fibrine.fuzz` need `sql`/`spatter`/`coag.*` caps + workspace
  `grants` (see `workspace.blood`).

## Next actions after restart

1. `export PATH="$HOME/.blood/bin:$PATH" && export BLOOD_TOOLCHAIN=local && blood check && blood
   lint && blood test` — expect check ok, 0 findings, 306 passed. On a loaded host set
   `BLOOD_TEST_TIMEOUT_MS=240000`: at the 30 s default the heavy proof tests time out with no
   defect behind it.
2. `gh run list --workflow=ci.yml --limit 3` — confirm the latest run is green. CI is billing
   blocked on private repos, fibrine is public and green.
3. Backlog: tombstone GC beyond `OpLog.prune` (the text tombstone sets still only shrink through
   `undo`), rope/b-tree storage for O(log n) edits, and a quiet-host absolute-ms bench capture
   (Perf Demon holds the `~/.capy/work/bench-vs` harness; publish ratios only, absolute ms under
   load1 < 8).
4. Remember Louis's rules: Blood only, `pub`/`priv` everywhere, proofs are the gate, no
   `unsafe`/FFI/GC in library packages, pin GitHub deps by SHA/tag, never clone Louis's repos.
   Never `git add -A` in this tree: `fibrine-docs/` belongs to another thread.

## Open items

- CI queue latency has been ~15–25 min on this account; do not block on it.
- `awesome-blood` PR hashgraph-online/awesome-blood#60 is open and green (maintainer merge
  pending); build-on-blood/awesome-blood#18 is open, checks none (repo has no workflows).
