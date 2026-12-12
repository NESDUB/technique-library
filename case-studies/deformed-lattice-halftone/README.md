# Deformed Lattice Halftone

**Scope:** Static procedural reconstruction. Owner accepted the visual result. Canonical package integration pending. Animation intentionally excluded.

## Visual subject

A continuously warped luminous rectilinear grid sampled by a fixed, pale-green Cartesian dot screen against a granular dark substrate. Its visual identity is the complete deformed grid and optical sampling pattern, not a particular calibration procedure or harness.

## MFPRE investigation

Spatial frequency analysis and subpixel correlation strongly support a fixed screen, with measured pitch 5.34967488 px horizontally and 5.35147207 px vertically in the 735 × 1268 reference. The grid envelope varies independently of these screen positions. Directional Fourier demodulation and wrapped phase observations were used to initialize two continuous spline coordinate fields; joint fitting refined the grid and material response. The deformation model uses 17 × 29 cubic spline control coefficients per field. Separate smooth amplitude fields, a global monotone intensity response, fitted radial dot response and seeded substrate grain produce the accepted appearance.

The calibrated coefficients are reference-specific static parameters, not a recovered physical deformation law, per-dot lookup table or recorded frame sequence. The screen stays fixed as deformation changes. No source pixels are used in the accepted HTML runtime. Neither the precise original topology nor the original artist's process has been established. The fit and quantitative observations are from the same still reference, not independent validation. Owner acceptance closes the current static visual objective without implying pixel identity.

The earlier 11 × 18 joint field fit reduced the regularized normalized envelope objective per sample from 0.15764 to 0.13359; its positive local Jacobian fraction was 99.737%. Those measurements apply to that earlier candidate, not the final 17 × 29 model. A radial intensity-profile fit yielded normalized RMSE 0.0260149. Do not compare these different metrics as if they measured the same quantity.

## Accepted implementation and evidence

[Accepted standalone HTML](experiments/accepted-static-showcase.html) is preserved byte-for-byte. It provides editable deformation, dot pitch, line width, intensity, dot radius, grain and seed. The worker evaluates a continuous field and the optical dot response on the requested raster grid. Prior offline Chromium tests observed a 1470 × 2536 preview, a fresh 2940 × 5072 PNG export, deformation control, deterministic reset, unchanged preview after export and no page errors. The accepted artifact has its own provisional controls and export orchestration; it is not yet migrated to the canonical host or HD helper.

The still reference and comparison are held in the original conversation/local evidence bundle. See provenance.json for source identity; no binary reference has been copied into this commit. These assets are evidence, not runtime dependencies.

## Canonical admission mapping

The subject slug is deformed-lattice-halftone. Use the established subject-centric naming convention:

- Case: case-study.visual.deformed-lattice-halftone
- Full-subject specimen: specimen.fields.deformed-lattice-halftone
- Showcase: deformed-lattice-halftone.html

The planned specimen package is specimens/fields/deformed-lattice-halftone/. Use the existing manifest, lifecycle and assembly conventions. Candidate reusable responsibilities are tensor-product spline evaluation, periodic field-to-grid response and fixed-screen optical sampling. A luminous-dot material profile may be a reusable swatch if its independent applicability is demonstrated. Do not automatically promote every helper: keep fitted field coefficients, spatial amplitudes and reference-specific response settings as subject calibration. Reuse existing randomness and rendering infrastructure only where compatible with the accepted visual behavior; preserve the accepted algorithm if substituting a different RNG would alter it.

The next package migration must preserve accepted appearance and controls, use runtime.rendering.raster-resolution with a documented bounded resolution profile appropriate to the 735 × 1268 logical domain, use instance-scoped worker and export state, supply a static definition without timeline, and assemble through the existing presentation system. Register actual packages only after they exist; regenerate the catalog from manifests. The gallery consumes the resulting canonical case descriptor rather than a second implementation.

## Motion intentionally deferred

The reference is a still. It does not establish a temporal deformation law or kinetic identity. No animation recipe, speculative simulation, playback control or timeline is admitted. Future motion work must follow the [Motion Inference Boundary](../../methodologies/procedural-reconstruction/mechanism-first-procedural-reverse-engineering/motion-inference-boundary.md). Static parameter exploration remains in scope.

This case does not reopen Spectral Star Diffusion or the abandoned Chromatic Ribbon Diffusion study.
