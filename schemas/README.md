# Resource conventions

The internal catalog is generated from package manifests; it is not a published API. A manifest owns the resource ID, name, kind, domain, tags, canonical repository-relative path, entrypoints with path and runtime, applicability, origin with type and case IDs, dependency IDs, status and evidence. Paths must resolve within the owning package. Dependencies are acyclic; provenance case IDs resolve to case-study entries and are not runtime dependencies. Nested example manifests are not independently registered.

The six knowledge classes remain methodology, technique, primitive, swatch, composition and case-study. Runtime and specimen are additional executable resource kinds, not replacements for that taxonomy. The distinction between knowledge classification and execution responsibility is intentional.

Status vocabulary: documented (instructions/data only), implementation-present (code exists; no new test claim), experimental (candidate mechanism), tested (state scope and actual results). A simple palette can be data-only. For parameterized resources record units, defaults, valid range, limitations and input/output contract. For cases retain source locator/hash when available, observations, hypotheses, experiments including rejected approaches, implementation and evidence; extracted collections reference canonical IDs plus instance-specific overrides.

## Methodology selection

Follow the [methodology applicability standard](../methodologies/README.md#methodology-applicability-standard). Apply reconstruction methodologies to unresolved generating mechanisms, not to every visual resource or deterministic technique. Record relevant evidence and limitations using existing resource conventions.

## Naming

Use the [subject-centric naming standard](naming.md) for case studies, specimens, showcases and extracted resources. Preserve original filenames and working labels as provenance rather than canonical subject identities.

## Open composition

A project can refer to canonical resources and/or provide its own files. The provisional dependency-plan contract uses a project JSON file with `requires` (array of root resource IDs) and optional `local` (array of local descriptors: id, path, runtime, dependencies). Local IDs start with `local.` and are scoped to that project. Local paths are relative to the project file's directory; canonical paths are relative to the library root. Neither scope may escape its root. Local files are not registered or generalized automatically. Canonical resources never depend on project-local files. See [the executable resolver](../tools/library.py).

A dependency plan reports dependency-first order, scoped paths, entrypoints and file digests. Resolution is read-only, does not execute source, and does not itself link or bundle HTML. The separate [assembly contract](assembly.md) consumes the plan. Optional browser metadata describes the specimen, adapter or board role and its classic-script symbol. No library dependencies are mandatory for a one-off project.

## Ownership

One canonical owner per reusable responsibility. Reuse or configure when appropriate, explicitly adapt when necessary, and implement bespoke behavior when no suitable resource exists. Do not introduce an abstraction merely to avoid a few repeated lines. Preserve observable behavior and independent instance state.

The presentation/specimen lifecycle and assembly interfaces remain provisional internal contracts despite their exercised end-to-end implementation. See [architecture](../ARCHITECTURE.md).

## Rendering quality

Follow the [HD rendering baseline](rendering-quality.md) by default for new or revised procedural visual specimens. Use the shared resolution and preview/export implementation where compatible, and explicitly document appropriate adaptations. Preserve intended fidelity rather than enforce a fixed library-wide pixel count.
