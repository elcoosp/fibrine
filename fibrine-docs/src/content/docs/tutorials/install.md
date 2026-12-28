---
title: "Install in one pass"
description: "Requires Blood 0.0.26 (Linux or macOS)."
type: tutorial
sidebar:
  order: 2
---
Requires [Blood](https://github.com/anomalyco/blood) 0.0.26 (Linux or macOS).

```bash
git clone https://github.com/elcoosp/fibrine
cd fibrine
export PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch
blood run quickstart.main
```

```text
fibrine: converged
```

Run the gates that guard every change:

```bash
blood check
blood lint
blood test
```

```text
ok: check
ok: 0 lint findings
ok listed=0 picked=198 executed=198 passed=198 failed=0 skipped=0 refused=0
```

Watch the prover itself, on the models alone:

```bash
blood test -k 'convergence proof' fibrine.verify
```

```text
ok listed=0 picked=9 executed=9 passed=9 failed=0 skipped=0 refused=0
```

<details>
<summary>The 30-second demo: concurrent edits converge, Merkle sync moves one op</summary>

```bash
blood run demo30.main
```

```text
1. concurrent edit: agent 1 appends " ships", agent 2 prepends "one "
2. merge: converged=true text="one fibrine ships"
3. merkle sync: 200-op log vs a peer missing 1 op -> sent=[0, 1] ops, logs equal=true
```

Source: [`examples/demo30`](https://github.com/elcoosp/fibrine/tree/main/examples/demo30).
</details>

<details>
<summary>Run the full stack: document, text, sync, undo and persistence</summary>

```bash
blood run collab_doc.main
```

```text
collab-doc: converged
title: Fibrine field notes (reviewed)
meta.revision: 2
body: steady note: Fibrine holds
notes: gammabetaalpha
```

The source is [`examples/collab-doc`](https://github.com/elcoosp/fibrine/tree/main/examples/collab-doc) and the walkthrough is
[`docs/quickstart.md`](/tutorials/quickstart//).
</details>
