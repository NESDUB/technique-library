# Mechanism-First Reconstruction (One-Shot)

**Domain:** Procedural reconstruction

**Workflow position:** A single prompt that combines [Mechanism-First Procedural Reverse Engineering](../mechanism-first-procedural-reverse-engineering/mechanism-first-procedural-reverse-engineering.md) (step 1) and [Kinetic Identity Reconstruction](../kinetic-identity-reconstruction/kinetic-identity-reconstruction.md) (step 2). Use it when the reference moves and you want motion fidelity from the first pass instead of as a follow-up.

## Definition

Treat the supplied reference as an observable **output of an underlying system**, not as a sequence of visual states to be manually reproduced.

The objective is to reverse-engineer the mechanisms responsible for producing the observed result and reconstruct those mechanisms through genuine procedural implementation. Reproduce not only the reference's visual composition but also its **kinetic identity** — not simply where elements appear, but how they arrive, how they respond, when they move, and how they settle.

Begin by analyzing the reference to identify its visual, spatial, temporal, mathematical, and behavioral characteristics. Use these observations to formulate hypotheses about the underlying algorithms, mathematical functions, simulation models, rendering techniques, and governing rules that could have generated them.

For each observable effect:

- **Identify the phenomenon** — determine what is occurring rather than merely describing its appearance.
- **Infer the generative mechanism** — establish what computational process, mathematical relationship, or behavioral rule could produce that phenomenon.
- **Isolate the governing parameters** — identify the variables, constraints, rates, thresholds, distributions, and relationships that influence the outcome.
- **Implement the mechanism** — construct a reusable procedural system capable of independently generating the observed behavior.
- **Calibrate the implementation** — compare its emergent output against the reference and refine the underlying parameters rather than manually correcting individual outputs.
- **Validate generalizability** — demonstrate that the mechanism continues to produce coherent results when its inputs, parameters, initial conditions, or random seeds change.

### Motion dynamics

Treat motion as a first-class mechanism, not as a finishing pass. A matching composition with the wrong responsiveness, elasticity, or rhythm is an incomplete reconstruction. Reverse-engineer the underlying motion design principles rather than merely matching individual frames or visual positions.

Analyze and characterize:

- **Easing functions** — acceleration, deceleration, velocity profiles, and interpolation curves.
- **Spring dynamics** — stiffness, damping, inertia, overshoot, recoil, and settling time.
- **Temporal choreography** — transition onset, duration, sequencing, stagger intervals, synchronization, and overlap between animated elements.
- **Spatial choreography** — how elements reposition, change alignment, transition between layout states, and respond to structural changes.
- **Transition discontinuities** — distinguish instantaneous positional changes and abrupt state transitions from continuously interpolated movement.
- **Secondary motion** — residual oscillation, momentum, elastic recovery, and follow-through after primary transitions.
- **Motion hierarchy** — determine which elements move independently, which move collectively, and how their movements influence the overall composition.

Derive reusable, parameterized **animation transition recipes** from these observations. Quantitatively calibrate their parameters against the reference wherever possible, rather than relying on subjective approximations or generic easing presets.

### Constraints

Do not substitute visual mimicry for reverse engineering. Avoid hardcoded frame states, recorded per-frame coordinates, excessive hardcoded animation states, predetermined random sequences, manually reconstructed trajectories, reference-specific geometry, or excessive conditional logic that exists solely to force a particular visual result.

Where randomness is observed, implement an appropriate stochastic or pseudorandom algorithm. Where physical behavior is observed, investigate suitable mathematical or physics-based models. Where structural changes occur, derive the layout rules, constraints, and state-transition mechanisms governing those changes. Where motion is observed, reconstruct the mathematical functions, procedural behaviors, and temporal relationships responsible for it.

Reference measurements may be used to calibrate a generative system, but they must not become a substitute for that system.

Prioritize architectural simplicity, computational efficiency, determinism where appropriate, parameterization, and generalizability. Prefer a small set of meaningful governing rules over a large collection of reference-specific instructions.

If multiple mechanisms could plausibly produce the observed result, experimentally evaluate them and select the mechanism that best balances visual fidelity, behavioral accuracy, computational efficiency, and procedural integrity. Clearly distinguish verified observations from inferred mechanisms.

### Visual mimicry vs. mechanism-first reconstruction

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

The final implementation should reproduce the reference's defining characteristics — its appearance and its kinetic identity — as a natural consequence of its underlying computational architecture.

**Reverse-engineer the process, not merely the product. Reconstruct the cause, rather than manually reproducing its consequences.**

## Conditional reference geometry isolation

When source geometry can be reliably separated from the effect, apply [Reference Geometry Isolation](../mechanism-first-procedural-reverse-engineering/reference-geometry-isolation.md) during mechanism calibration. Use recovered geometry only as controlled experimental evidence, then demonstrate generalization on independent inputs. Skip it when source boundaries are not reliably recoverable.

## Motion applicability

The motion portion applies to temporally evidenced reference behavior. For a still reference, follow the [Motion Inference Boundary and Static-First Admission](../mechanism-first-procedural-reverse-engineering/motion-inference-boundary.md); complete the static mechanism without inventing animation.
