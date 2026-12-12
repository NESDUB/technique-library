# Morphogenic Lattice Carrier

`createMorphogenicLattice(W=520,H=650)` returns a local evaluator. Supply a row-major Float32 alpha mask in [0,1] and a validated recipe parameter object: `fields = engine.buildFields(raw,p)` and `path = engine.path(fields,p,"ridge")`. The path is an SVG path-data string using even-odd fill. Modes ridge, density and carrier select curvature-aware, density-only or unmodulated carrier behavior.

The accepted mechanism uses finite Gaussian convolution (three-sigma support, Float64 kernel, clamped boundary, Float32 pass output), bilinear sampling, Hessian ridge attenuation, staggered carrier placement (24 relaxed fixed-point iterations), actual neighbor-spacing compensation, independently sampled rectangle sides, coordinate-compressed Boolean union, and circular corner fillets. It is not a physical fluid simulation or strange attractor. No reference output pixels or hand-placed holes are used. No canvas/DOM dependency in the evaluator. The separate mask adapter is responsible for obtaining the input mask.

Use the supported parameter values in the specimen recipe book. Logical units are independent of SVG output dimensions; maintain the accepted 520×650 field for exact preset reproduction. Very large grids increase union memory quadratically in distinct edges. The existing canonical Gaussian primitive has different zero-extension, kernel precision and support semantics; substituting it would change the accepted output. Retain this evaluator's local convolution rather than claim equivalence.

See the case record for exact path hashes and limitations.
