# Resolution-independent rendering standard (conditional)

For geometry, typography and other precision-dependent visual specimens, keep logical coordinates, display size, output pixel dimensions and internal sampling resolution distinct. Apply this convention when edge fidelity or scalable export matters; deliberately pixelated artwork, intrinsically sampled simulations and simple image operations may use their own appropriate policy.

- Preserve logical geometry and parameter units across preview and export. A responsive display does not redefine the geometry.
- Derive actual backing dimensions and sample counts explicitly; account for intended display density. Use coverage-aware antialiasing or equivalent sampling appropriate to the phenomenon rather than a cosmetic blur or image enlargement.
- Do not interpolate categorical depth/occupancy sentinels as physical values. Integrate material coverage across samples when appropriate.
- For resolution-sensitive raster export, reevaluate the mechanism at the requested output resolution and integrate coverage. Do not merely upscale the preview. Choose quality and memory/time budgets appropriate to the project.
- Keep output options and defaults in one resolution policy. Existing optional `runtime.rendering.raster-resolution` generates choices and descriptors; use or adapt it where appropriate. Do not impose it on unrelated resources.
- Compare real rendered crops at matched logical magnification; report dimensions, sampling, mechanism fidelity and limitations separately. Never claim infinite zoom or vector equivalence for PNG output.
- Keep resolution-specific implementation details in the renderer or reusable rendering primitive, not in a harness. Export is an existing optional specimen capability; no new global state or mandatory runtime service.

Striped Extruded Typography is the worked example. This is an internal rendering-quality convention, not a new Lattice proof gate, a universal fixed resolution, or a new mandatory public contract.
