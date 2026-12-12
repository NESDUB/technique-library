# Kinetic Identity Reconstruction

**Domain:** Procedural reconstruction

**Workflow position:** Step 2 of 2. A follow-up to [Mechanism-First Procedural Reverse Engineering](../mechanism-first-procedural-reverse-engineering/mechanism-first-procedural-reverse-engineering.md), for when the first implementation matches the composition but not the motion. For a single prompt covering both, use [Mechanism-First Reconstruction (One-Shot)](../mechanism-first-reconstruction-one-shot/mechanism-first-reconstruction-one-shot.md).

## Definition

The current implementation is missing the reference animation’s distinctive **motion dynamics, temporal choreography, and transition behavior**. Although the visual composition is similar, the movement lacks the same responsiveness, elasticity, and rhythmic precision.

Hyperfocus on reverse-engineering the underlying motion design principles rather than merely matching individual frames or visual positions.

Analyze and characterize:

- **Easing functions** — acceleration, deceleration, velocity profiles, and interpolation curves.
- **Spring dynamics** — stiffness, damping, inertia, overshoot, recoil, and settling time.
- **Temporal choreography** — transition onset, duration, sequencing, stagger intervals, synchronization, and overlap between animated elements.
- **Spatial choreography** — how elements reposition, change alignment, transition between layout states, and respond to structural changes.
- **Transition discontinuities** — distinguish instantaneous positional changes and abrupt state transitions from continuously interpolated movement.
- **Secondary motion** — residual oscillation, momentum, elastic recovery, and follow-through after primary transitions.
- **Motion hierarchy** — determine which elements move independently, which move collectively, and how their movements influence the overall composition.

Derive reusable, parameterized **animation transition recipes** from these observations. Quantitatively calibrate their parameters against the reference wherever possible, rather than relying on subjective approximations or generic easing presets.

Do not reproduce motion through recorded per-frame coordinates or excessive hardcoded animation states. Reconstruct the underlying mathematical functions, procedural behaviors, and temporal relationships responsible for the observed motion.

The objective is to reproduce the reference’s **kinetic identity** — not simply where elements appear, but how they arrive, how they respond, when they move, and how they settle.

## Evidence boundary

This methodology reconstructs evidenced motion; it does not prescribe a plausible animation for a still image. Apply the [Motion Inference Boundary and Static-First Admission](../mechanism-first-procedural-reverse-engineering/motion-inference-boundary.md). If temporal evidence is absent or insufficient, limit reconstruction to supported observations and defer unsupported motion recipes.
