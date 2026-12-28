# fibrine.wasm build notes

Toolchain: Blood 0.0.25 (`workspace.blood`), LLD 23.1.8 (installed via Homebrew `lld`).

```sh
export PATH="$HOME/.blood/bin:$PATH"
```

## Build commands

```sh
# Browser cdylib (self-contained, no imports; memory, blood_alloc, blood_free,
# __wasm_call_ctors, __blood_last_trap_ptr and fibrine_demo_run are exported)
blood build fibrine.wasm.main --target wasm32-unknown-unknown --emit cdylib -o fibrine.wasm

# WASI preview 1 (runs under Node WASI)
blood build fibrine.wasm.main --target wasm32-wasip1 -o fibrine_wasi.wasm

# Plain wasm32 executable
blood build fibrine.wasm.main --target wasm32 -o fibrine_plain.wasm
```

All three build in ~2–3 s and need no linker flags beyond the defaults.

## Target outputs

| Target | File | Bytes |
|---|---|---|
| `wasm32-unknown-unknown --emit cdylib` | `fibrine.wasm` | 54 144 |
| `wasm32-wasip1` | `fibrine_wasi.wasm` | 59 381 |
| `wasm32` | `fibrine_plain.wasm` | 55 989 |

cdylib sha256: `0285583a48d510f6127aeecc528e5188efc93e2fc2ed5154322b5923e4dd1e8a`.

Fresh build at Blood 0.0.25 (2026-12-28): `blood build fibrine.wasm.main --target wasm32-unknown-unknown --emit cdylib` → **53 710 B**, sha256 `3b8122e90bc9a3d541a4bc506d1eda7d41c33f4372ec2638be77b090b2cf55d7`. The sizes above and the demo page's reported size are the 0.0.23 build.

cdylib exports: `memory`, `memory.__wasm_call_ctors`, `blood_alloc`, `blood_free`,
`__blood_last_trap_ptr`, `fibrine_demo_run`. Imports: none.

(`STATUS.md` G6 records an older, smaller wasm from an earlier revision of the demo; the
numbers above are from the current sources.)

## Browser page: `fibrine.wasm/demo.html`

One self-contained HTML file (75 996 bytes, ~76 KB). The cdylib bytes are embedded as a
base64 string in an inline `<script>`; no sibling file, no fetch, no network, works from
`file://`. The page:

1. decodes the base64 into a `Uint8Array`;
2. `WebAssembly.instantiate(bytes, {})` (the module has no imports);
3. calls `__wasm_call_ctors()` if exported, then `_initialize()` if exported;
4. calls `fibrine_demo_run()` and renders its `u32` status (`0` = converged) plus the
   embedded wasm byte size and the export list.

Styling is light/dark neutral via `prefers-color-scheme`; no external assets.

## Verification

Node (loads the same flags path the page uses):

```sh
node -e '
const fs = require("fs");
const m = new WebAssembly.Module(fs.readFileSync("/tmp/fibrine-wasm-build/fibrine.wasm"));
console.log("exports:", WebAssembly.Module.exports(m).map(e => e.name + ":" + e.kind).join(", "));
console.log("imports:", WebAssembly.Module.imports(m).length);
const i = new WebAssembly.Instance(m, {});
if (i.exports.__wasm_call_ctors) i.exports.__wasm_call_ctors();
const r = i.exports.fibrine_demo_run();
console.log("fibrine_demo_run ->", r, "(u32:", r >>> 0, ")");
'
```

Output:

```
exports: memory:memory, __wasm_call_ctors:function, blood_alloc:function, blood_free:function, __blood_last_trap_ptr:function, fibrine_demo_run:function
imports: 0
fibrine_demo_run -> 0 (u32: 0 )
```

The merged document text produced inside the demo (`demo_text()`) is
`The fibrine CRDT`; the export only reports convergence status, so the page shows the
status (`0 (converged)`) rather than re-printing the text.

Headless Chrome (`--headless=new --dump-dom file://.../fibrine.wasm/demo.html`):

```html
<span id="badge" class="badge ok">converged</span>
<dd id="ret">0 (converged)</dd>
<dd id="size">54,144 B</dd>
<dd id="exports">memory, __wasm_call_ctors, blood_alloc, blood_free, __blood_last_trap_ptr, fibrine_demo_run</dd>
```

Screenshot: rendered page shows the green "converged" badge and the rows above.

## Gates

```sh
blood check fibrine.wasm        # ok: check
blood lint fibrine.wasm         # ok: 0 lint findings
blood test fibrine.wasm         # passed=1 failed=0 (cached=1)
```
