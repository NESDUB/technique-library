# Mechanism-First Procedural Reverse Engineering

**Domain:** Procedural reconstruction

**Workflow position:** Step 1 of 2. Use as the opening brief when recreating a reference (such as a video scene) in pure code. Follow up with [Kinetic Identity Reconstruction](../kinetic-identity-reconstruction/kinetic-identity-reconstruction.md) if the motion does not match. For a single prompt covering both, use [Mechanism-First Reconstruction (One-Shot)](../mechanism-first-reconstruction-one-shot/mechanism-first-reconstruction-one-shot.md).

## Definition

Treat the supplied reference as an observable **output of an underlying system**, not as a sequence of visual states to be manually reproduced.

The objective is to reverse-engineer the mechanisms responsible for producing the observed result and reconstruct those mechanisms through genuine procedural implementation.

Begin by analyzing the reference to identify its visual, spatial, temporal, mathematical, and behavioral characteristics. Use these observations to formulate hypotheses about the underlying algorithms, mathematical functions, simulation models, rendering techniques, and governing rules that could have generated them.

For each observable effect:

- **Identify the phenomenon** — determine what is occurring rather than merely describing its appearance.
- **Infer the generative mechanism** — establish what computational process, mathematical relationship, or behavioral rule could produce that phenomenon.
- **Isolate the governing parameters** — identify the variables, constraints, rates, thresholds, distributions, and relationships that influence the outcome.
- **Implement the mechanism** — construct a reusable procedural system capable of independently generating the observed behavior.
- **Calibrate the implementation** — compare its emergent output against the reference and refine the underlying parameters rather than manually correcting individual outputs.
- **Validate generalizability** — demonstrate that the mechanism continues to produce coherent results when its inputs, parameters, initial conditions, or random seeds change.

Do not substitute visual mimicry for reverse engineering. Avoid hardcoded frame states, predetermined random sequences, manually reconstructed trajectories, reference-specific geometry, or excessive conditional logic that exists solely to force a particular visual result.

Where randomness is observed, implement an appropriate stochastic or pseudorandom algorithm. Where physical behavior is observed, investigate suitable mathematical or physics-based models. Where structural changes occur, derive the layout rules, constraints, and state-transition mechanisms governing those changes.

Reference measurements may be used to calibrate a generative system, but they must not become a substitute for that system.

Prioritize architectural simplicity, computational efficiency, determinism where appropriate, parameterization, and generalizability. Prefer a small set of meaningful governing rules over a large collection of reference-specific instructions.

If multiple mechanisms could plausibly produce the observed result, experimentally evaluate them and select the mechanism that best balances visual fidelity, behavioral accuracy, computational efficiency, and procedural integrity. Clearly distinguish verified observations from inferred mechanisms.

The final implementation should reproduce the reference's defining characteristics as a natural consequence of its underlying computational architecture.

**Reverse-engineer the process, not merely the product. Reconstruct the cause, rather than manually reproducing its consequences.**

## Conditional reference geometry isolation

When the effect operates on recoverable source geometry, apply [Reference Geometry Isolation](reference-geometry-isolation.md) before calibrating the effect. Reference-specific geometry may be used as an explicitly bounded experimental fixture, never as a replacement for the generalized procedural mechanism. Skip this method when reliable geometry isolation is not possible or not relevant.

## Visual mimicry vs. mechanism-first reconstruction

| Visual mimicry | Mechanism-first reconstruction |
| --- | --- |
| Reproduces observed outputs | Reconstructs their generative causes |
| Records positions | Derives motion functions |
| Copies randomized sequences | Implements randomness algorithms |
| Recreates fluid-like shapes | Simulates fluid dynamics |
| Hardcodes geometry | Defines geometric construction rules |
| Corrects individual frames | Calibrates governing parameters |
| Optimizes for one reference | Builds a generalizable system |
| Asks what the result looks like | Asks what system could produce it |

The reference should function as empirical evidence for discovering and calibrating the mechanism, not as the blueprint for every generated output.

## Motion inference boundary

Apply [Motion Inference Boundary and Static-First Admission](motion-inference-boundary.md). When the reference is static, scope temporal claims to independently available evidence. An accepted static reconstruction can be complete without a timeline or animation recipe. Do not infer a time law from parameterizability alone; original motion synthesis is a separate creative activity.
