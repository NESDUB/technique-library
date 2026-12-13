# Full-Bleed Harness — default presentation

Owner-approved 2026-12-13, derived from the Morphogenic Lattice website banner. Default for new procedural graphics, typography, shaders, simulations and visual showcases unless another variant is explicitly requested.

Artwork occupies the viewport with zero margin, padding, frame, header, navigation, footer or visible controls. Click the artwork or press E to reveal calibration; Escape or Close restores the untainted composition without resetting state. Controls and export formats come from the specimen. Animated specimens use the shared clock and canvas-focused Space binding; static work does not acquire animation.

The single editable design token source is [styles/tokens.css](styles/tokens.css); [styles/layout.css](styles/layout.css) implements the visual anatomy. [harness.js](harness.js) wraps the bare mount and shared specimen host. The renderer owns geometry, colors, resolution and recipes. Fit defaults to cover; choose contain when clipping would compromise the subject. Prefer standalone offline HTML and deterministic recipes.

Select `composition.presentation.harness.full-bleed` (no mode) or call `mountFullBleedHarness(container, definition, options)`. Options: fit, height, artBackground, initial, title, filename, parameters, clockFactory, observeResize. The return contract is shell/host/dispose with optional open/close methods. Use a zero-margin viewport for standalone pages.

The [Editorial Tension studio](../editorial-tension/README.md) is preserved as an opt-in windowed variant; Compact Mono and [bare full bleed](../../layouts/full-bleed/README.md) remain available. No archived experiments are rewritten. The [approved banner](../../../../case-studies/morphogenic-lattice/experiments/website-banner-full-bleed.html) retains its project-specific controls. Generic adapter browser regression is not yet recorded.
