# HD rendering baseline

The HD pipeline established in Striped Extruded Typography is the default implementation for new or revised procedural visual specimens, including precision typography, geometry, and raster presentations. Begin with this baseline, not a low-resolution preview that is enlarged later. Existing accepted specimens are migrated deliberately, not silently changed.

## Canonical implementation

Use `runtime.rendering.raster-resolution` as the default shared resource for resolution-sensitive canvas rendering and PNG export. Declare it explicitly in the resource or local dependency graph. It supplies the resolution policy, output parameter definition and common preview/export pipeline. The renderer supplies the actual mechanism, sampling and immutable frame inputs. The presentation supplies display and controls, never its own rendering-quality logic.

| Responsibility | Default |
| --- | --- |
| Logical geometry | Resolution-independent coordinate system and parameters |
| Display | Responsive CSS layout, independent of logical dimensions |
| Preview backing | 4× logical dimensions in the reference profile |
| Preview sampling | 3× samples per output axis in the reference profile |
| PNG sizes | 4×, 6×, 8× logical dimensions |
| Default PNG size | 8× |
| Export sampling | 2× samples per output axis in the reference profile |
| Export | Fresh offscreen evaluation, no enlarged preview capture |
| Control | Canonical PNG resolution enum derived from the policy |

The reference profile applied to 600×450 logical units yields a 2400×1800 preview, a 7200×5400 preview sampling lattice, and a default 4800×3600 PNG sampled at 9600×7200. These factors are the starting preset, not a mandate to allocate 16× or 64× the pixels of a large intrinsic simulation. Choose appropriate logical units, antialiasing, sample counts and bounded resource budgets for each mechanism and device. A renderer must actually honor the output and sample descriptors: the shared pipeline cannot automatically antialias arbitrary drawing code.

## Implementation procedure

1. Keep logical coordinates and simulation units independent of backing size. Account for intended display density.
2. Resolve the preview/export descriptors through the shared policy. Use the generated export control where PNG output is offered.
3. Supply one mechanism-specific draw callback that evaluates the supplied frame on the target at the requested dimensions and sample factor. Use coverage-aware antialiasing, analytic integration, vector rasterization, GPU multisampling or another appropriate mechanism. Do not interpolate categorical depth or occupancy sentinels as physical values.
4. Use the same draw callback for preview and independently rendered export. For stateful work capture an immutable state/frame snapshot; never advance or reset the visible simulation merely to export it. Asynchronous draw callbacks must complete only when their target is ready. The specimen owns scheduling, cancellation, and ordering of previews; the shared pipeline does not introduce a clock, worker, mutable singleton or independent parameter store.
5. Release temporary render resources. The shared PNG export releases its target on success or failure. The specimen owns its preview surface and other allocations.
6. Compare actual rendered crops at matched logical magnification where edge quality matters. Distinguish measured output dimensions, sampling and fidelity; never claim vector equivalence or infinite zoom for PNG.

## Explicit adaptations

Do not silently fall back to an aliased low-resolution baseline. If the reference profile is unsuitable, state the alternative and reason in the specimen documentation. Interactive simulations may choose a bounded preview sample budget while preserving the ability to export a higher-quality frame; a physically calibrated raster may retain its intrinsic sampling lattice; intentional pixel art may require nearest-neighbor sampling; native SVG/vector output may retain exact geometry without raster oversampling. Simple image processing such as Alpha Bounding Box Cropping must preserve source pixels rather than resample them. These are deliberate domain-specific adaptations, not exemptions from preserving intended fidelity.

The library's open-composition principle remains intact. A compatible project-local or renderer-native pipeline may implement equivalent behavior without consuming the shared Canvas helper, and entirely bespoke nonvisual work need not load it. Do not inject this runtime into every assembled artifact automatically. Legacy specimens retain their accepted behavior until their individual reconciliation pass.

This is an implementation standard, not a new Lattice proof gate, public schema change or universal pixel allocation. Striped Extruded Typography is the executable reference.
