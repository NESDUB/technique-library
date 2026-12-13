# Editorial Tension — harness variant

Preserved opt-in windowed studio/overlay variant migrated from the Gaussian studio and local v1.0.1 package. The [Full-Bleed Harness](../full-bleed/README.md) is the default for new showcases. The original token values, frosted pills, zero-jitter labels, menu geometry, selection beads, sliders, hairlines, dual surface polarity and typography are retained; styling is scoped to a mounted harness rather than document-wide. The renderer remains independent. The original Gaussian palette and renderer are not included. CSS @scope and color-mix require a modern browser; Work Sans and Roboto Mono are optional external/local fonts.

The single editable token source is styles/tokens.css (34 global design tokens plus polarity formulas); CSS custom properties can be read from the mounted shell with getComputedStyle. No independently maintained token JSON. styles/components.css and styles/layout.css implement visual anatomy, not project state. The harness uses the shared parameter store, specimen host and focus-scoped Space adapter. Supply createTimeline explicitly for animated specimens. There is no variant-specific playback clock, parameter state or keyboard shortcut.

Load dependency scripts in dependency order, then harness.js and the three stylesheets. See [the working example](../../../../tools/examples/editorial-runtime-demo/index.html). Mount with:

```js
const presentation = mountEditorialHarness(container, definition, {
  title:"Specimen", subtitle:"Procedural field", mode:"studio",
  theme:"dark", clockFactory:createTimeline
});
presentation.host.parameters.set({amplitude:80});
presentation.dispose();
```

Options: mode studio or overlay, theme dark or light, initial parameter patch, title/subtitle/kicker/footer, artBackground, fit, parameters (visible IDs), toolbar (parameter IDs), details ({title,text}), filename and observeResize. The overlay occupies its container with a viewport-height minimum and a compact dock; no header or parameter grid. For full bleed without a harness, mount the same definition directly with mountSpecimen or run the renderer independently. Studio Showcase hides its own chrome; Escape/double-click restores it. Space toggles the canonical Play/Pause button only while that artwork stage has focus. Static specimens omit playback.

Controls are generated from the specimen's parameter definitions. Enum controls use the original frosted menu treatment with parameter-store selection as authority; text, boolean and numeric controls bind to the same store. Finite seekable timelines expose a scrubber. Export buttons are generated only for declared formats with a renderer export method; the engine returns a Blob. No global document IDs or shared instance state.

Phase 6 is this first mounted variant. Phase 7 adds explicit variant dispatch, the derived Compact Mono skin, full-bleed presentation and a grid specimen board. The original styling files remain unchanged. Standalone HTML assembly remains phase 8. Direct script loading is intentionally supported now. Browser test instructions are in the example guide; do not infer pixel-identical Gaussian migration or cross-browser validation from the extracted CSS.

The optional fourth argument to mountEditorialHarness is an internal trusted skin class used by derived variants. For normal consumers, choose the appropriate adapter through the presentation registry. The base template is shared rather than copied.

Full-Bleed Harness derives from this exact token/component source and overlay implementation. The optional internal fifth integration argument enables overlay export status and menu cleanup for the full-bleed wrapper; normal studio and overlay mounts retain their original behavior and styling.
