# Standalone HTML assembly (provisional v1)

`python3 tools/assemble.py --spec project.json --output dist/showcase.html --report`

The builder consumes the existing project descriptor and canonical manifests. It generates one UTF-8 HTML file, embedding explicitly declared classic JavaScript and CSS in dependency order, each physical file once. It does not execute source at build time, fetch remote resources, install packages or require a build framework. The report records resolved IDs, included scoped file paths and SHA-256 digests, output size and output digest. Build output is not editable source.

For visual-subject deliverables, follow the [subject-centric naming standard](naming.md): use the subject's approved title in the descriptor and visible presentation, and the subject slug for the generated HTML filename. Presentation selection and experiment history do not redefine the subject. The generic command above remains a usage example.

## Mounted specimen

```json
{
  "title": "Procedural field",
  "local": [{
    "id": "local.wave",
    "path": "definition.js",
    "runtime": "Browser JavaScript",
    "dependencies": ["runtime.time.timeline"],
    "browser": {"role": "specimen", "symbol": "definition"}
  }],
  "specimen": "local.wave",
  "presentation": {
    "resource": "composition.presentation.harness.full-bleed",
    "options": {"initial": {"amplitude": 64}}
  }
}
```

A canonical specimen may instead be selected by its resource ID; its manifest supplies the same browser metadata. The existing specimen definition owns defaults, parameters, capabilities and renderer. If a definition declares a timeline, its resource must explicitly depend on runtime.time.timeline (directly or transitively). The builder injects the loaded createTimeline factory; static definitions need no clock. Options are JSON data, not executable expressions. mode and clockFactory are reserved in presentation options. Other options are interpreted by the selected adapter.

The selected adapter's manifest owns the browser role, symbol, registry id, type and supported modes. For new visual showcases explicitly select composition.presentation.harness.full-bleed (no mode), the default presentation standard, inheriting the original Editorial Tension style and controls. Editorial Tension studio/overlay remains opt-in; existing descriptors are not silently rewritten. Compact Mono inherits Editorial Tension resources. Bare full bleed uses composition.presentation.layout.full-bleed with no mode and no harness dependency. An omitted harness mode defaults to its first declared mode. Local adapters use the same browser metadata without library registration.

## Board

Select composition.presentation.board.grid as the top-level presentation resource, give its options (e.g. columns), and provide a nonempty items array. Each item supplies specimen, presentation and optional label. Do not supply a top-level specimen or board mode. Shared sources are included once; instances remain independent. See [board.json](../tools/examples/editorial-runtime-demo/board.json).

## Entirely bespoke page

Omit presentation, specimen and items. Use optional body (a project-relative HTML fragment file) and requires to select declared local or canonical browser JS/CSS resources. Scripts execute after the body. No specimen host, registry, clock or harness is automatically added. Markup, code and dependencies belong to the project.

## Metadata and limits

Optional manifest/local descriptor field browser:
- specimen: role specimen, symbol naming a definition object.
- adapter: role adapter, symbol naming a mount function, id, type, modes (array, empty for mode-less adapters).
- board: role board, symbol naming a board mount function.

Symbols are plain identifiers declared in classic script scope, not arbitrary expressions. Use unique names across sources. The builder resolves the transitive graph, rejects missing resources, path escapes, invalid role/mode combinations and unsupported browser entrypoints. CSS and JS are embedded as authored; literal closing script/style tags in sources are rejected. The builder escapes JSON configuration and title text. The body must be a fragment, not a document or an alternative script/style delivery mechanism.

This is a trusted-source assembler, not a sandbox, minifier, ESM/npm linker, arbitrary binary/media packer or network-isolation guarantee. Authored code may make its own network requests; relative external assets are not rewritten. For genuinely offline output, use embedded/procedural assets and self-contained source (including inline data URIs for applicable media). No remote fonts are automatically loaded. Source symbol collisions, JavaScript errors and renderer-specific options require browser tests. Unselected libraries are not bundled. Do not generalize a project merely to assemble it.

## Regression checks

```sh
python3 tools/tests/test_assembly.py
# Optional; requires Playwright and Chromium installed separately:
python3 tools/tests/browser_assembly.py
```

The browser check uses an offline Chromium context; set CHROMIUM to your executable path if necessary. These are ordinary project checks, not Lattice gates.

## Default rendering quality

Visual specimens follow the [HD rendering baseline](rendering-quality.md). Declare the shared raster-resolution resource as an explicit dependency where applicable. The assembler includes declared sources only; it does not automatically insert rendering code or alter specimen resolution. Native vector and compatible project-local pipelines may implement equivalent quality directly.
