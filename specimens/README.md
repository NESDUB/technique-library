# Specimens

Portable independently mountable implementations. A specimen owns actual rendering and state, not harness styling. Project-local specimens are equally valid and need not be registered here.

Use the implemented [specimen lifecycle contract](../schemas/specimen.md) where appropriate. The [local wave example](../tools/examples/editorial-runtime-demo/README.md) demonstrates two independent instances without registering the project-local renderer. The first full-subject specimen is [Kinetic Editorial Typography](typography/kinetic-editorial-typography/README.md). [Dynamic Textual Cartography](typography/dynamic-textual-cartography/README.md) is the second full-subject specimen.

Follow the [subject-centric naming standard](../schemas/naming.md). A full-subject specimen describes the visual being reconstructed; partial specimens describe their own scope rather than inheriting an entire case's identity.

[Spectral Diffusion Typography](typography/spectral-diffusion-typography/README.md) is a static, worker-backed specimen migrated in Phase 10A.

[Ghost Spray Typography](typography/ghost-spray-typography/README.md) is the static clustered-deposition specimen migrated in Phase 10B.

[Striped Extruded Typography](typography/striped-extruded-typography/README.md) is the static ray-space coverage specimen, with separate preview and PNG output resolutions.

The [HD rendering baseline](../schemas/rendering-quality.md) applies by default to new and revised visual specimens. Striped Extruded Typography is its worked implementation; keep specimen-specific mechanisms and resource budgets separate from shared preview/export orchestration.

## Consolidated baseline

All six canonical visual specimens consume the shared raster pipeline. The two animations retain 1920×1080 preview with independent up to 5760×3240 PNG; Spectral Diffusion and Striped Extruded Typography retain their approved HD policies. Ghost Spray explicitly preserves its intrinsic particle lattice and freshly evaluates native-size export. See [Phase 11 report](../CONSOLIDATION.md).

## Static-first admission

A static specimen can be complete without any temporal capability. See the [Motion Inference Boundary](../methodologies/procedural-reconstruction/mechanism-first-procedural-reverse-engineering/motion-inference-boundary.md). Static parameter exploration and independent HD exports remain supported; omit timeline and motion recipes unless a separately justified motion scope applies.

[Deformed Lattice Halftone](fields/deformed-lattice-halftone/README.md) is the static-first worked example: two spline carriers, fixed optical sampling, independent 2940 × 5072 PNG output, and no timeline.
