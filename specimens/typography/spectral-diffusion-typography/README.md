# Spectral Diffusion Typography

Static native-glyph alpha and five normalized finite Gaussian fields, spatial exposure interpolation, calibrated pigment palette and seeded material. A steady artistic scalar field, not a physical spatially varying diffusion PDE. The FFT evaluator accelerates the same convolution. Shared Xorshift32 retains the original logical grain lattice and paper point process; continuous interpolation changes subpixel variance.

The intrinsic 1810×620 logical calibration uses a bounded HD policy: 3620×1240 preview, PNG options 3620×1240, 5430×1860 and 7240×2480 (default). The diffusion field is sampled at 1810×620 for preview and up to 3620×1240 for export; mask-only mode uses target resolution. Continuous scalar interpolation supplies output coverage without a separate supersampling lattice. Export freshly evaluates the mechanism, not enlarged preview pixels. Sigmas and texture dimensions stay in logical units.

Each mount owns worker, canvas, mask, coalesced preview requests and independent snapshot export queue. Export jobs take priority over pending previews. No clock. The case-local studio adapter restores font import and +7919 reseed through shared harness and parameters. Imported fonts are local, with unique family per import retained until disposal; this protects queued snapshots. A face represents the weight selected at import. No font files packaged. Only one installed face tested. See case for evidence and limitations.

## Consolidation

Phase 11: direct and FFT Gaussian evaluators now share one normalized finite kernel definition, including the worker binding. The accepted HD field and material calibration are unchanged.
