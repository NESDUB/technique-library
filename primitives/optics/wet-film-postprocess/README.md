# Wet-Film Optical Postprocess

Apply an independent refractive liquid-film pass to an already rendered scene texture.

## Computational mechanism
Use a time-varying surface gradient to displace scene sampling, derive a directional axis, sample chromatically displaced channels and accumulate a directional trail. Combine the core, veil, spill and peak-minus-core response using separate sheen and wet-dispersion controls. This is distinct from ordinary isotropic blur. Preserve the original two-pass framebuffer arrangement; current WebGL runtime is unverified.

## Ownership and reuse
The accepted implementation remains in [case source](../../../case-studies/iris-wet-optics/experiments/release/iris-wet-optics.html). This definition is a discovery and extraction boundary, not a second executable implementation. Promote an independently mountable or callable primitive only after behavior-preserving extraction and tests. No new runtime dependency is asserted.
