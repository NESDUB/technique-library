# Technique Library — executable baseline

## Governing principle

Every reusable responsibility has one canonical owner. Other resources reference, configure, compose or explicitly adapt it rather than independently reproduce it. Reusability is an optimization, not a prerequisite for participation. Compatible project-local and bespoke implementations remain first-class composition inputs without mandatory registration, generalization, shared runtime or presentation.

## Responsibility boundaries

| Location | Canonical responsibility |
| --- | --- |
| methodologies/ | Investigation and execution approaches |
| techniques/ | Operational procedures |
| primitives/ | Computational mechanisms |
| swatches/ | Data, calibrated parameters and portable stylistic specimens |
| compositions/ | Combinations, including presentation systems |
| case-studies/ | Empirical history and extracted collections; not runtime dependencies |
| specimens/ | Independently mountable implementations |
| runtime/ | Optional, style-independent execution infrastructure |
| schemas/ | Shared resource and integration conventions |
| registry/ | Generated discovery indexes |
| tools/ | Discovery, resolution, assembly tooling |
| gallery/ | Optional browsing presentation |
| dist/ (build output) | Generated deliverables, not editable source |

Do not create directories or general-purpose abstractions solely to fill this map. Retain simple techniques as simple scripts. Existing knowledge definitions are preserved.

## Open composition

Discover → reuse → configure → extend → implement locally → evaluate optional promotion.

Canonical resources can depend on other canonical IDs. Projects may consume canonical resources, adapted configurations, local files or no library resources at all. A project-local resource cannot silently replace a canonical ID. Each local resource is scoped to its own project. Dependency resolution deduplicates by ID, orders dependencies before dependents, and rejects cycles and missing references.

Resource manifests are authoritative; indexes are generated. Do not independently maintain generated inventories. For assets that require multiple representations, designate a single editable source and generate derived representations. Preserve released standalone HTML snapshots when useful; do not edit them instead of their sources.

## Methodology applicability

Choose the appropriate process using the [methodology applicability standard](methodologies/README.md#methodology-applicability-standard). MFPRE is the standard for reference-driven mechanism discovery, not known deterministic operations or routine migration. Limit investigation to the requested objective and preserve adequately supported mechanisms with their limitations.

## Subject identity

The [subject-centric naming standard](schemas/naming.md) separates the complete visual subject from implementation mechanisms, presentation choices, and experimental history. Keep canonical identities stable across refinements and preserve original working names as provenance.

## Renderer–presentation decoupling

A specimen owns its rendering, parameters, simulation state and capabilities. Presentation owns arrangement, control representation and styling, not project logic. The implemented [specimen contract](schemas/specimen.md) supports instance-scoped mount, resize, render, parameter updates, reset, dispose and optional playback, seek and export. Static implementations do not require clocks. A renderer can be project-local, canonical, or entirely standalone. A parameter contract is authoritative for defaults, valid ranges, units and reset behavior. Multiple views must not duplicate parameter state.

Presentation can be a harness, layout, showcase or specimen board. Harness variants own their layout; visual styling and component anatomy may be inherited from a canonical source. Full-Bleed inherits Editorial Tension's original tokens, CSS and controls directly, adding only full-viewport geometry and on-demand dialog placement. The [Full-Bleed Harness](compositions/presentation/harnesses/full-bleed/README.md) is the default for new visual showcases: full viewport, no visible chrome, click/E for calibration and Escape to close. The previous windowed studio remains an explicit variant. This default is a presentation policy, not a mandatory renderer dependency. The [Editorial Tension variant](compositions/presentation/harnesses/editorial-tension/README.md) uses the shared specimen host and focus-scoped Space shortcut, with optional timeline injection. The [Compact Mono variant](compositions/presentation/harnesses/compact-mono/README.md) inherits its control anatomy and overrides tokens. The [explicit selection registry](compositions/presentation/shared/selection/README.md) also accepts structurally distinct project-local adapters. Bare full bleed and grid specimen boards compose the same independent host contract. CSS tokens are the authoritative editable styling source, not parallel manually maintained token data.

## Resolution quality

The [HD rendering baseline](schemas/rendering-quality.md) is the default for new or revised procedural visual specimens. The shared raster-resolution resource owns dimension policy, output control and independent preview/PNG evaluation; the specimen owns the actual mechanism, sample integration and scheduling. Explicitly document domain- or device-specific adaptations. Preserve open composition and accepted legacy behavior; no indiscriminate allocation or runtime injection.

## Current delivery boundary

Implemented: package-local manifests, generated catalog, scoped dependency planning; instance-scoped specimen host; observable state, parameters, optional timeline; shared canvas-focus playback; first Editorial Tension harness with studio/overlay and an example of two independent instances. The resolver remains read-only; the phase 8 assembler consumes its scoped dependency plan, manifest browser metadata and project JSON to embed selected classic JS/CSS once in a standalone HTML artifact. Direct HTML/script integration remains valid. The lifecycle contract is provisional. Phase 7 adds explicit variant selection, a second derived skin, bare full bleed and a mixed-variant grid board. Selection is mount-time; remounting starts a fresh instance and does not promise lossless simulation-state migration. Phase 8 adds deterministic standalone HTML assembly for canonical/local specimens, selected harnesses, bare full bleed, mixed boards and entirely bespoke markup/scripts. See [assembly contract](schemas/assembly.md). No general ESM/npm linker or arbitrary asset packer is promised. Phase 9A integrates Kinetic Editorial Typography through the standardized specimen and assembly contracts; [case evidence](case-studies/kinetic-editorial-typography/README.md) remains distinct from its extracted resources. Phase 9B integrates Dynamic Textual Cartography, separating seeded graph generation, native phrase layout and calibrated Organic Release from its subject-specific choreography. Both case studies share a canonical integer mixer. Phase 10A migrates the earlier Gaussian field renderer as Spectral Diffusion Typography, with instance-owned asynchronous workers and independently reusable field and glyph-mask primitives. Phase 10B integrates Ghost Spray Typography after the owner accepted its MFPRE reconstruction, sharing extended Gaussian and glyph-mask primitives with the earlier spectral specimen and separating the clustered optical-deposition model from its calibration. Phase 10C integrates Striped Extruded Typography, the generic ray-space coverage kernel, calibrated periodic depth material and the default shared HD raster pipeline. Its RGI fixture and alternate calibration are historical evidence, not runtime inputs. Other earlier projects remain separate reconciliation passes.

Run optional tests in tools/tests as ordinary project checks, not Lattice prerequisites.

## Consolidated execution baseline

Phase 11 reconciles all five registered specimens with the shared raster-resolution pipeline. Keep the two animation engines at accepted live resolution and render independent target-local PNG frames; keep the intrinsic Ghost Spray lattice as an explicit calibrated exception. The shared finite Gaussian kernel is owned by the Gaussian blur resource, with direct and FFT evaluation strategies. `library.py search` and `inspect` derive from the same authoritative manifest generator. See [consolidation report](CONSOLIDATION.md). No new public resource schema was introduced during consolidation.

## Optional human-facing gallery

Phase 12 adds a [manifest-driven gallery](gallery/README.md). The generator consumes the existing resource generator, dependency planner and standalone assembler. It embeds read-only definitions and entrypoints, dependency inspection and explicitly assembled case/presentation variants. The selected preview runs the existing specimen host and controls in an isolated iframe; no renderer, parameter store or linker is duplicated. The headless library has no dependency on the gallery. Generated distribution bytes are not canonical source. Live edits stay in their mounted instance; project exports preserve the selected assembly's initial configuration.
