# Annular Curvature Refraction

Refract a live source through a ring with independently controlled aperture and spectral offsets.

## Computational mechanism
Normalize ring radius to `z = 2*clamp((r-inner)/(outer-inner),0,1)-1`; curvature is `z/sqrt(max(.025,1-(.988*z)^2))`. The fitted projection is `k*(112.7-bend*curvature)` and spectral offset is `disp*(.8+.55*abs(z))`. Sample along the radial axis with a three-tap .25/.5/.25 kernel and blend using antialiased inner/outer masks. Constants are case calibration, not universal physical parameters.

## Ownership and reuse
The accepted implementation remains in [case source](../../../case-studies/lens-optics/experiments/release/annular-refraction/annular-refraction.html). This definition is a discovery and extraction boundary, not a second executable implementation. Promote an independently mountable or callable primitive only after behavior-preserving extraction and tests. No new runtime dependency is asserted.
