# Fuzzing with coag

`fibrine.fuzz` drives [coag](https://github.com/elcoosp/coag), the campaign engine for Blood's
property-testing stack, over the library's merge laws and codecs. The dependency is pinned at
coag `v0.2.1` (`29b4cf934f4919353815270153c313341fd7bd7a`) as a GitHub git dependency in
`fibrine.fuzz/package.blood`; `package.lock` pins the fetched bytes. Nothing is vendored or
local. Three direct deps (`coag.campaign`, `coag.corpus`, `coag.report`) plus one workspace
`Grant` (`coag.campaign → coag.fit`, `.Fs`) are declared; `verify` is a direct dep because the
targets name `verify.FailureId`.

## Campaigns

Seven targets implement `coag.campaign.Target`, each drawing its whole input from the trial tape:

| Target | Property |
|---|---|
| `MergeLaws` | `OrSet` merge is idempotent, commutative and associative; three merged replicas converge |
| `LwwMapLaws` | `LwwMap` merge is idempotent, commutative and associative |
| `TextDelivery` | RGA ops applied in a random order to every replica produce the same text |
| `FugueDelivery` | the same delivery property over `FugueReplica` |
| `StoreRoundTrip` | `encode_log` / `decode_log` round-trip a random op log; re-encoding is byte-identical; the Snappy frame codec round-trips too |
| `MerkleSync` | two independent logs converge after `sync_round`, and stay equal after a second round |
| `DocCodecRoundTrip` | a random `DocMap` encodes, decodes back equal and re-encodes byte-identically; random byte buffers are refused with a typed error or decode canonically |

A failing execution returns `coag.campaign.Coverage.fail` with a `verify.FailureId`
(`fibrine.<campaign>`, custom kind naming the broken law), so the witness shrinks to a `bt1_`
token that replays serially like any other coag failure.

## Running

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch
blood test fibrine.fuzz                  # gate: 512 executions per target, then the coverage ratchet
blood run fibrine.fuzz.main              # local fuzz gate: the seven targets at 2048 executions each
```

`blood run fibrine.fuzz.main` (`fibrine.fuzz/gate.blood`) is the local equivalent of the CI fuzz
job: GitHub Actions is billing-blocked for this repository, so the gate is a program run on the
host. It prints one summary line (`7 targets x 2048 execs, failures=N`) and exits non-zero on
any failure; raise `execs` in `gate.blood` for a release-night run.

Each test runs its campaign at 512 executions, writes the ledger under `.coag/fibrine/`, and
ranks it against the committed baseline in `fibrine.fuzz/ledger/` with
`coag.report.ratchet`: a drop in `edges`, `edge_buckets` or `milestones` fails the test.
The gate is part of `blood test`, so the CI `check` job runs it on every push.

Longer campaigns use the same targets; raise `max_execs` in `fibrine.fuzz/coag_gate_tests.blood`
(or write your own `coag.campaign.run<Target>` call). On 2026-12-27 the six targets ran at 4096
executions for three seed sets (42–47, 1042–1047 and 2042–2047): 73 728 executions, zero
failures. The largest tested bound is 4096 per target inside the 30 s per-test budget; 16384
times out on the store and sync targets.

## What the campaigns found

- The first run of the Merkle sync campaign reported a convergence failure when both logs were
  built from the same `(agent, seq)` range with independent payloads: two different operations
  can share an `(agent, seq)` key, and `OpLog` orders and dedupes by that key. Real replicas
  agree on one author's sequence numbers, so the harness now uses disjoint seq ranges for
  independent logs. Reported to COAG-1 as a fuzz-harness hazard.
- coag subpackage manifests declared `caps: []` while `coag.campaign.run` needs `.Clock`,
  `.Env`, `.Fs` and `.Scheduler`, so an external consumer could not grant them (`blood check`:
  "coag.campaign exceeds its package.blood edge"). Fixed upstream in coag `v0.1.0`
  (elcoosp/coag#2, #3): the per-subpackage caps are declared and the grants are documented in
  coag's `docs/consuming.md`.
- A campaign harness reaches `coag.campaign` (and its corpus/cov/fit/report deps) in one
  `blood pkg add`; naming `coag.corpus.EdgeBucket` or `coag.report.Verdict` in the harness
  additionally needs those two as direct deps, which is what `fibrine.fuzz/package.blood` does.

## Files

- `fibrine.fuzz/package.blood` — the pinned GitHub `coag.*` dependencies and their caps.
- `fibrine.fuzz/laws.blood`, `text_delivery.blood`, `store_sync.blood`, `codecs.blood` — the targets.
- `fibrine.fuzz/coag_gate_tests.blood` — the gate campaigns and the ratchet.
- `fibrine.fuzz/ledger/*.jsonl` — committed baseline ledger, one row per campaign.
