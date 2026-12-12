# Phase 11 — Library consolidation

## Scope and decisions

- 11A: Audit the 46-resource graph and executable entrypoints. No duplicate IDs, missing dependencies or dependency cycles observed at the starting revision. Consolidate the repeated normalized Gaussian kernel without merging distinct evaluators, PRNGs, fitting strategies or temporal responses. Preserve historical snapshots, case calibrations and subject identities.
- 11B: Adopt the existing raster pipeline in the two animation specimens and Ghost Spray. Preserve live animation resolution and native Canvas coverage; use a separate target-local engine for HD export. Preserve Ghost Spray's discrete calibrated lattice (1814×956), but independently evaluate its export. Spectral and striped HD policies remain unchanged. MFPRE and RGI remain conditional; no speculative experiments.
- 11C: Exercise the actual assembler and resolver, all five canonical showcases and a two-variant mixed board. Shared assets are included only once; playback instances remain independent.
- 11D: Add read-only search and inspection to library.py. No competing index or new resource ID.
- 11E: Reconcile manifests, collections, generated catalog, discovery docs and the Lattice navigation map. Leave owner-locked axioms, decisions, agent contracts and main unchanged. Particle Advection is excluded; the gallery is not implemented.

## Rendering policy

| Specimen | Preview | Default PNG | Maximum configured PNG |
| --- | --- | --- | --- |
| Kinetic Editorial Typography | 1920×1080 | 3840×2160 | 5760×3240 |
| Dynamic Textual Cartography | 1920×1080 | 3840×2160 | 5760×3240 |
| Spectral Diffusion Typography | 3620×1240 | 7240×2480 | 7240×2480 |
| Ghost Spray Typography | 1814×956 | 1814×956 | 1814×956 |
| Striped Extruded Typography | 2400×1800 | 4800×3600 | 4800×3600 |

## Executed evidence

See [phase11-consolidation-results.json](tools/tests/phase11-consolidation-results.json). Base revision: 211ec01bb00ed3dc9fa07ea7d1da65d2b4e517f6. All 46 catalog records matched their owning manifest blobs at the base revision; all 45 executable entrypoint bytes and the original five project descriptors were recovered and matched to Git blob IDs. The resolver and assembler source matched the base revision. Local candidate tests used an assembly mirror: 32 descriptive manifest bodies were projected from actual dependency/entrypoint/browser metadata and 34 non-executable definition documents were represented by explicit placeholders. These local projections and placeholders were not published. All five assembled candidates had repeatable build output, equal accepted default preview pixels in offline Chromium, independently exported PNG at tested default resolution, and no observed page errors or HTTP(S) requests. Ten animation seek comparisons, 144 kernel comparison configurations, mixed-board isolated playback, and five discovery assertions passed within that test scope. Tests did not establish cross-browser behavior, every output size, every parameter combination, or all full-checkout regressions.

## Full-checkout optional checks

```sh
python3 tools/library.py check
python3 tools/tests/test_library.py
python3 tools/tests/test_assembly.py
python3 tools/tests/phase11_consolidation.py
```

The last check requires Playwright, Pillow and Chromium. It is supplied for the actual checkout; it has not been run as a single script on a full private checkout. These are ordinary project checks, not Lattice prerequisites.

ASSUMED: retain accepted live animation backing sizes and native vector/text coverage; retain the Ghost Spray sampling lattice rather than changing its statistical model. Blast radius: visual specimen output policy and documentation. The gallery remains a separate future capability.
