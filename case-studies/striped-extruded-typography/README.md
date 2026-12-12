# Striped Extruded Typography

Annotation-free, high-contrast neon-yellow and dark striped extruded letterforms. The subject is the complete visual geometry and depth-dependent material, not the original editorial caption.

## Reference and MFPRE investigation

The historical isometric reference and its calibration preceded Reference Geometry Isolation (RGI). The owner subsequently selected `reference/subject.webp` as the new reference: an annotation-free generated derivative, not a pixel-preserving crop or the original artwork. Keep historical audit measurements tied to the earlier reference. The current reference is evidence, not a runtime asset.

The accepted renderer uses native glyph metrics and directional visible-depth intersection. A periodic ink function of that depth produces the side bands. It is an oblique orthographic extrusion approximation, not a general mesh or exact isometric projection. MFPRE audit established a genuine generative mechanism; the original artist's exact implementation and font are unknown.

RGI traced the projected front faces manually from the old 600×450 reference. In the controlled fixture the 3× browser weighted darkness loss fell from 0.0200522 to 0.00395602 (80.3%). Transferring the fitted effect to the substitute font increased the native-image comparison loss from 0.0163727 to 0.0192116 (17.3%). The traced SVG is therefore experimental evidence only. The geometry-isolated profile remains in `experiments/geometry-isolation/calibration.json`; the accepted native-typeface profile remains the production default. These figures are not measurements against the replacement reference.

## Accepted resolution correction

The old binary 1800×1350 raster aliased face and stripe edges. The accepted HD renderer integrates projected subpixel coverage with tiled masks. Logical 600×450; preview 2400×1800 (3× samples per output axis); independent PNG export up to 4800×3600 (2× samples). Annotation and its control were deleted. Geometry, coverage, periodic material, resolution policy and the subject-specific adapter are separate responsibilities. Neither source image nor extracted paths enter the production renderer.

## Migration evidence

Twelve local offline Chromium checks passed when comparing the accepted HD page with the same presentation/runtime fixture containing the newly separated modules: exact preview and default 4800×3600 PNG, replacement text, reset, resolution selection policy, rejection of invalid resolution, arbitrary rectangle input, absence of annotation/timeline and no network or JS errors. The previous HD correction also measured 397 distinct RGB levels in the preview edge crop and 370 in export versus two in the binary baseline. Counts illustrate fractional coverage; they are not general quality metrics. No cross-browser or source-reference pixel identity claim. Full repository assembly was not exercised in the local fixture tests. See migration-results.json.

## Build

```sh
python3 tools/assemble.py --spec case-studies/striped-extruded-typography/showcase.json --output dist/striped-extruded-typography.html --report
```

The [HD rendering baseline](../../schemas/rendering-quality.md) now uses this accepted specimen as its worked implementation and defaults to independent preview/export rendering for new or revised visual specimens. The investigation is closed at the owner's accepted HD result; no speculative refitting is required.

## Shared HD baseline follow-up

The common resolution selector and preview/export evaluation now reside in the raster-resolution runtime. Eleven additional local offline Chromium fixture checks passed, including pixel-identical approved preview and 4800×3600 PNG, independent output dimensions, fresh export evaluation, sample descriptors, temporary canvas release after success and failure, asynchronous draw completion, standard parameter and no observed JS errors. This fixture compared exact source modules, not a new full repository assembly run.

## Phase 11 consolidation

Phase 11: the existing shared HD pipeline remains unchanged. The canonical showcase was assembled and tested together with the other four specimens. See [consolidation results](../../tools/tests/phase11-consolidation-results.json) for testing scope. Historical evidence remains tied to its original revision.
