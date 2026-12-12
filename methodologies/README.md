# Methodologies

Governing approaches to investigation and execution. Use only when applicable. Existing definitions migrated unchanged:

- [Mechanism-First Procedural Reverse Engineering](procedural-reconstruction/mechanism-first-procedural-reverse-engineering/mechanism-first-procedural-reverse-engineering.md)
- [Kinetic Identity Reconstruction](procedural-reconstruction/kinetic-identity-reconstruction/kinetic-identity-reconstruction.md)
- [Mechanism-First Reconstruction (One-Shot)](procedural-reconstruction/mechanism-first-reconstruction-one-shot/mechanism-first-reconstruction-one-shot.md)

Simple operations invoke techniques directly.

## Methodology applicability standard

Select the process according to the task's objective and unresolved uncertainty, not merely because its output is visual or because it belongs to a particular resource class. Methodologies are investigation and execution guidance, not mandatory runtime dependencies or universal repository verification gates.

| Task | Appropriate process |
| --- | --- |
| Known deterministic operation (e.g. Alpha Bounding Box Cropping, resizing, conversion) | Invoke the applicable technique or implement the specified operation directly. Check its actual input/output contract as appropriate. MFPRE is unnecessary. |
| Reference-driven reconstruction with an unknown generating mechanism (e.g. Ghost Spray typography, unknown liquid deformation, unfamiliar kinetic typography) | Apply MFPRE as the standard reconstruction approach. Use the reference as evidence, infer and implement mechanisms, calibrate the output and demonstrate generalization. |
| Reference-driven motion that needs additional temporal calibration | Use Kinetic Identity Reconstruction as the applicable follow-up to MFPRE, or the combined one-shot methodology. |
| Original design or a specified mathematical/physical model | Implement the intended mechanism directly. Use targeted experimentation if uncertainty warrants it; do not pretend an original design is reverse engineering. |
| Legacy migration or reuse of an established implementation | Preserve intended behavior and audit procedural integrity where relevant. Invoke MFPRE only for unresolved reference-driven mechanism questions. Do not repeat an entire investigation solely because a resource is being reorganized. |
| Mixed task | Apply the relevant methodology to the uncertain subproblem and ordinary techniques to the known operations. Do not extend reconstruction analysis to unrelated components. |

### Conditional reference geometry isolation

For applicable MFPRE investigations, [Reference Geometry Isolation](procedural-reconstruction/mechanism-first-procedural-reverse-engineering/reference-geometry-isolation.md) separates recoverable input geometry from the effect being calibrated. This is a conditional experimental technique, not a requirement for every visual reconstruction or deterministic operation.

### MFPRE scope and stopping rule

For applicable reconstruction work, distinguish observable evidence, plausible mechanisms, calibrated assumptions and limitations. Investigate alternatives when they could materially affect the requested result, rather than treating every possible alternative as a new mandatory phase.

Match the depth of investigation to the user's objective. Establish what constitutes sufficient visual fidelity, behavioral accuracy and procedural integrity in context; use meaningful comparisons and counterfactual inputs where helpful. Prefer the simplest adequately supported generative model. An inferred mechanism need not be proven to be the original author's exact implementation. Do not claim physical causation when the evidence supports only a plausible procedural reconstruction.

Stop refining when the requested objective is adequately met, the owner accepts the result, or further experimentation lacks a material benefit within the agreed scope. Record residual discrepancies, rejected alternatives and untested hypotheses as evidence or optional follow-up research. Acceptance does not turn an unverified hypothesis into a fact. Do not continue speculative experiments without a material reason or an expanded objective.

### Application to standardization

An applicable MFPRE audit determines whether a legacy reference-driven implementation is genuinely generative or merely reproduces observed outputs. Preserve adequate implementations and improve only consequential deficiencies. Architectural standardization, canonical resource extraction and research refinement are distinct activities: an accepted, useful mechanism may be integrated with its stated scope and limitations, without claiming a universal physical model. Generalize only independently reusable responsibilities; preserve subject-specific calibration and project-local behavior.

A deterministic operation such as Alpha Bounding Box Cropping is already defined by its alpha threshold and bounding rectangle. Its correctness concerns the crop contract, not discovery of a visual generating mechanism.

This convention does not alter Lattice, introduce a mandatory test/proof gate, require new manifest fields, or force every project to use a particular methodology.

### Motion inference boundary

Follow the [Motion Inference Boundary and Static-First Admission](procedural-reconstruction/mechanism-first-procedural-reverse-engineering/motion-inference-boundary.md). A still reference supports static reconstruction but does not determine a time law. Static procedural specimens may be admitted independently of animation. Do not invoke Kinetic Identity Reconstruction or the motion portion of the one-shot methodology to invent unsupported temporal behavior. Original motion synthesis is a separate creative activity; its canonical methodology is not yet established.
