# Compact Mono

An illustrative second harness variant, not an extraction of Stratos or another reference. The skin has independent editable overrides in styles/tokens.css: monochrome surfaces, monospace labels, compact spacing, rounded control corners and circular slider thumbs. The base anatomy and all parameter, dropdown, export and playback binding logic are inherited from Editorial Tension. No copied renderer or control runtime.

Load Editorial Tension styles and scripts first, then this variant's CSS and harness.js. Register `mountCompactMonoHarness` with id compact-mono, type harness and modes studio/overlay, or call it directly. It accepts the same options and specimen contract as Editorial Tension.

The variant intentionally demonstrates skin inheritance. A future structurally different harness may implement its own adapter without inheriting these styles. Its shared runtime should remain independent. This visual choice is provisional and can be replaced.
