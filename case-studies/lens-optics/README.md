# Lens Optics

Three separate live-typography optical studies: annular ring, scrolling glass spheres and fisheye lens.

## Mechanism and limits
Annular Refraction uses a bounded curvature remap across a ring aperture, with radial spectral offsets and rim shading. Glass Marquee and Fisheye Lenses share a fitted radial polynomial and channel-specific offsets; their scene composition, motion and framing differ. Glass Marquee's 9.3 s reset is not seamless. Preserve the three variants, original fitting scripts and preview evidence.

## Accepted implementations
- [annular-refraction/annular-refraction.html](experiments/release/annular-refraction/annular-refraction.html) — SHA-256 `d7f3f9f14cc8bb496c9703c6016196700db1385feb083639d169db70d58ef051`
- [glass-marquee/glass-marquee.html](experiments/release/glass-marquee/glass-marquee.html) — SHA-256 `66c063ff7733e6461abb8eee3a2e8306a90111168e2223cec2fcdcbd3f2914c2`
- [fisheye-lenses/fisheye-lenses.html](experiments/release/fisheye-lenses/fisheye-lenses.html) — SHA-256 `a20efbdc9999fe59e9f6dcf59ba3f8bae04424ac421e5ff4120e0448ebfcec73`

## Provenance and evidence
Current Canvas smoke tests passed for all three. Glass Marquee release reports seven sampled frames, seek/reset, editable text and drag checks; no independent holdout or physical ray tracing.

The supplied archive files are retained under `experiments/release/` with original relative paths and byte identity (large GIFs are stored as verified binary parts). The original HTML remains the accepted standalone implementation. It is not claimed to implement the mountable specimen contract. The gallery presents it in its isolated full-viewport preview and retains native controls. Reusable mechanism definitions are registered separately; no unverified extraction or duplicate executable renderer is introduced.

Original group: `lens-optics`. Admission smoke test: Chromium 480×360, offline set_content, Canvas dimensions, H controls and screenshot change. This is not pixel-equivalence or exhaustive interaction verification.
