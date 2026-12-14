# Seeded Spectral Membrane Field

Generate a periodic signed membrane field with seed-dependent perturbations and spectral response.

## Computational mechanism
Rotate the coordinate domain by `2πt` and drive the blend phase by `4πt`, where `t = mod(time,duration)/duration`. The signed field blends oval and dividing fields and adds seven seeded smooth plane waves. Use separate narrow and broad signed RGB responses. Seed changes perturbations, not topology schedule. The exact shader is the case source; seam and half-turn evidence is limited to three seeds and sampled times.

## Ownership and reuse
The accepted implementation remains in [case source](../../../case-studies/spectral-membrane/experiments/release/candidate.frag). This definition is a discovery and extraction boundary, not a second executable implementation. Promote an independently mountable or callable primitive only after behavior-preserving extraction and tests. No new runtime dependency is asserted.
