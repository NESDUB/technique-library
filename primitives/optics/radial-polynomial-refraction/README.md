# Radial Polynomial Refraction

Sample a live source through a bounded radial lens map with channel-dependent displacement.

## Computational mechanism
For normalized radius r, the Glass Marquee fitted scale is `1.00297 + .08524*r² - .87112*r⁴`; channel offsets are R `-.01364-.02821*r²`, G `0`, B `-.01785+.07060*r²`. Fisheye Lenses uses the same fitted coefficients with configurable refraction, dispersion and zoom. Keep scene motion, lens positions, masks and shading separate. The fit is in-sample, not physical ray tracing or independent validation.

## Ownership and reuse
The accepted implementation remains in [case source](../../../case-studies/lens-optics/experiments/release/glass-marquee/glass-marquee.html). This definition is a discovery and extraction boundary, not a second executable implementation. Promote an independently mountable or callable primitive only after behavior-preserving extraction and tests. No new runtime dependency is asserted.
