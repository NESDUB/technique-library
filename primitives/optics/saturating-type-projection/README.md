# Saturating Type Projection

Map repeated typography through a saturating primary projection and displaced secondary reflection.

## Computational mechanism
Primary vertical coordinate: `(tanh(q)/a + tail*y^3)/pitch + bow*y*x^2`. Secondary coordinate: `atan(q*rs)/(a*rs*pitch) + reflectPhase`. Sample the repeated glyph mask using fractional phase and fill. Treat the fitted phase spline, wordmark and color calibration as case data, not part of the general mechanism. The mapping is a calibrated approximation, not a recovered optical law.

## Ownership and reuse
The accepted implementation remains in [case source](../../../case-studies/resene-refractive-typography/experiments/release/src/renderer.js). This definition is a discovery and extraction boundary, not a second executable implementation. Promote an independently mountable or callable primitive only after behavior-preserving extraction and tests. No new runtime dependency is asserted.
