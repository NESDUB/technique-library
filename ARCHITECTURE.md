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

## Renderer–presentation decoupling

A specimen owns its rendering, parameters, simulation state and capabilities. Presentation owns arrangement, control representation and styling, not project logic. The target lifecycle is instance-scoped mount, resize, render, get/set parameters, reset, dispose and optional playback, seek and export. Static implementations do not require clocks. A renderer can be project-local, canonical, or entirely standalone. A parameter contract is authoritative for defaults, valid ranges, units and reset behavior. Multiple views must not duplicate parameter state.

A presentation can be a harness, layout, showcase or specimen board. Harness variants own design tokens and component anatomy. Shared interaction conventions do not belong to any variant. The target harness hierarchy is compositions/presentation/harnesses/<variant>/, with Editorial Tension as the first candidate; full-bleed need not use a harness. The existing local Editorial Tension package requires migration to the shared interface, not a second rewrite of its styling. The mandatory focus-scoped Space shortcut is already extracted under runtime/interaction/canvas-space/.

## Current delivery boundary

Implemented in this baseline: package-local manifests, generated catalog, local/canonical dependency planning, shared canvas-focus playback adapter and directory responsibilities. No general HTML linker, multi-instance specimen host, shared parameter store, timeline, component factory or harness variant has been integrated yet. Those are subsequent implementation steps, not claims of working capabilities. Do not pre-populate future abstractions. Both video case studies remain deferred.
