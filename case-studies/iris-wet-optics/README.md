# Iris Wet Optics

Folded procedural spectral caustics with a separate liquid-film refraction and directional sheen pass.

## Mechanism and limits
The first WebGL pass samples a folded OpenSimplex2S-derived field with spectral transfer. The second samples the scene texture using a time-varying surface gradient, directional trail, chromatic offsets, veiling glare and peak spill. The supplied default duration is 1.92 s. Preserve the independent film controls rather than treating the sheen as a Gaussian blur. The large GIF is stored as exact parts; run tools/restore-optical-previews.py to reconstruct.

## Accepted implementations
- [iris-wet-optics.html](experiments/release/iris-wet-optics.html) — SHA-256 `6d674248a927960a4d402af4892fda224b1ad648a6e026261c21904a6acd9ee2`

## Provenance and evidence
Supplied comparison images and GIF retained; current browser WebGL unavailable. No numerical reference-fit or browser pass claimed.

The supplied archive files are retained under `experiments/release/` with original relative paths and byte identity (large GIFs are stored as verified binary parts). The original HTML remains the accepted standalone implementation. It is not claimed to implement the mountable specimen contract. The gallery presents it in its isolated full-viewport preview and retains native controls. Reusable mechanism definitions are registered separately; no unverified extraction or duplicate executable renderer is introduced.

Original group: `iris-wet-optics`. Admission smoke test: Chromium 480×360, offline set_content, Canvas dimensions, H controls and screenshot change. This is not pixel-equivalence or exhaustive interaction verification.
