# Canvas-focused playback shortcut

Shared, theme-independent browser behavior extracted from Editorial Tension v1.0.1. Include the source in the consuming script's scope and call `const dispose = bindCanvasSpace(stage, playbackControl)`. Supply the actual artwork stage and canonical button or checkbox; no hardcoded IDs, global singleton, second playback state or renderer dependency. Call the returned function when unmounting. A stage should have one binding at a time.

Click or tap the artwork to focus it; keyboard users can Tab to it. Unmodified Space toggles once per press, suppresses scroll when handled and ignores key repeat. Interactive descendants, disabled controls, modifier combinations and focus outside the artwork retain normal behavior. Omit for static specimens. The same rule applies in studio, overlay, specimen boards and full bleed.

The original harness package is not yet integrated; this is the canonical extracted adapter for its subsequent migration. No visual stylesheet is required.
