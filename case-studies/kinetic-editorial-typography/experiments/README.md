# Reconstruction history

The original filenames are retained for provenance; none of these documents is a canonical subject-level showcase.

| Artifact | Experiment | Outcome |
| --- | --- | --- |
| intelligence-procedural-studio.html | Reconstruct from measured per-frame layout and glyph states | Useful observations and comparison baseline; rejected as canonical generation because it serializes frame states. |
| intelligence-generative-studio.html | Replace recorded states with procedural reveal and analytic geometry | Generative baseline, but temporal reflow and symbolic motion needed refinement. |
| intelligence-motion-recipes.html and intelligence-motion-recipes.json | Fit sparse layout transitions, settling, arrow attack and eye recoil/gaze | Refined temporal model; changing unresolved glyph widths could still shift resolved letters. |
| intelligence-stable-glyphs.html | Reserve final glyph slots, fit unresolved glyphs locally | Final pre-migration implementation and behavioral regression oracle. |

The historical source files are preserved byte-for-byte. The canonical renderer consumes no historical HTML or measured frame states. Fitted phase events are sparse choreography, not a reproduction of every frame. The case is a mechanism reconstruction, not a claim of exact identity with the original font or animation production pipeline.
