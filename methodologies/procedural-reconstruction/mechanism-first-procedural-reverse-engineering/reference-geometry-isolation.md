# Reference Geometry Isolation (RGI)

Conditional experimental method within Mechanism-First Procedural Reverse Engineering (MFPRE).

## Purpose

When an effect acts on independently recoverable input geometry, separate that geometry from the effect before calibrating the mechanism. Incorrect input geometry (such as a substitute font) can bias comparison losses and cause optimization to compensate for the wrong variable.

## Procedure

1. Identify the effect being investigated and the geometry upon which it acts. Decide whether the geometry is sufficiently observable independently of the effect.
2. Recover a controlled input fixture, such as an SVG silhouette, path, alpha mask or other appropriate geometric representation. Preserve the source locator, coordinate system, extraction procedure and uncertainty. Distinguish observed boundaries from inferred or occluded portions; do not represent a traced approximation as exact source geometry.
3. Freeze the fixture and calibrate the effect's parameters against the reference. Exclude unrelated regions and unreliable boundaries where justified; record the comparison metric, regions, baseline, assumptions and residual discrepancies. Do not silently optimize the fixture jointly with effect parameters.
4. Compare the fixture-driven mechanism against the original input-driven implementation to isolate geometry confounding. Any improved score is evidence about the chosen fixture and model, not proof of the original author's implementation.
5. Remove the reference-specific fixture from the generalized production path. Drive the same mechanism with native typography, arbitrary geometry or another independently supplied input. Test generalization on changed inputs without per-reference corrections.

## Applicability and limits

Use RGI when the input geometry is meaningfully separable and recoverable, for example visible extrusion front caps, bevels or directional shadows. Do not force SVG extraction where boundaries are obscured (e.g. diffuse spray, strong blur or turbulence); use an appropriate alternative controlled input, uncertainty mask, or skip RGI and state why. RGI is unnecessary for known deterministic operations such as alpha bounding box cropping. A trace may be useful evidence without being a reliable recovery of the exact original typeface or path.

The fixture is case-specific experimental evidence, not a canonical primitive, production dependency, or substitute for procedural generation. If the fixture is already projected, calibrate only identifiable downstream parameters; do not claim independent recovery of pre-projection font geometry or projection transforms. Preserve inferred portions and limitations rather than artificially closing the comparison gap. Stop under the existing MFPRE applicability and stopping criteria.

## Example

For striped extruded typography, isolate the visible front-cap geometry of the reference letters as an SVG (including counters). Keep it fixed while estimating extrusion direction, length and depth-band material. Then run the calibrated effect on editable native text. A closer substitute font is not a prerequisite for effect identification.
