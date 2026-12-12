# Dynamic Textual Cartography

A dynamic two-column editorial composition in which selected words and phrases become an interconnected visual landscape. The reference moves from a close view to a wide view at 20/24 seconds. The selected phrase network, tonal contrast, relational lines, framing, and camera behavior together define the subject.

The source excerpt is ShieldFont-black-sequence.mp4 (1920×1080, 24 fps, 77 frames, 3.208333 s), from ShieldFont.mp4. The original footage is external provenance, never a renderer dependency. See provenance.json for source and historical artifact hashes.

## Mechanism-first findings

Native text metrics generate phrase candidates. A deterministic seeded stream selects non-overlapping weighted candidates, retaining a proportion of the previous state. A shuffled spanning tree guarantees connectivity when vertices exist; sampled extra edges target the requested density. The camera is independent of this graph generation. Connections are stochastic geometry, not semantic or factual relationships.

The early reconstruction stored per-frame state and was rejected as a canonical implementation. The generative revision replaced it with algorithmic selection and topology. The temporal revision changed graph transitions while investigating camera snappiness; it was not the desired remedy. The camera-refined version instead fitted a smoothstep-rate release envelope to the close pan and wide zoom, retaining the graph rules. This is the migration reference.

The complete specimen consumes canonical mechanisms and a separate calibrated Organic Release swatch. Document content, framing, camera amplitudes, pivots and specific styling remain case-specific. Historical implementations are evidence, not runtime inputs.

## Migration evidence

All 77 frame timestamps at 24 fps matched the previous camera-refined canvas exactly under identical Chromium font conditions. The shared integer mixer also retained all 63 frames of the previous Kinetic Editorial Typography reconstruction. A separate graph-law exercise over 12 seeds and 77 ticks (924 states) found zero disconnected, duplicate-edge, invalid-edge or overlapping-node states. That exercise did not impose the close-shot visibility constraint. Mean measured retention was 39.9153% and mean density 55.3340%; these are properties of that test, not guarantees of arbitrary input. These comparisons are against the reconstructed model, not proof of source-video pixel identity.

## Assembly

From repository root:
```sh
python3 tools/assemble.py --spec case-studies/dynamic-textual-cartography/showcase.json --output dist/dynamic-textual-cartography.html --report
```

Use the same specimen with any compatible presentation. See the specimen README for controls and font limitations.

## Phase 11 consolidation

Phase 11: the shared HD raster pipeline retains accepted 1920×1080 playback. Independent target-local evaluation supports 1920×1080, 3840×2160 (default), or 5760×3240 PNG, without changing timeline, graph history or preview. Native Canvas antialiasing and the existing logical 960×540 geometry are retained. See [consolidation results](../../tools/tests/phase11-consolidation-results.json) for testing scope. Historical evidence remains tied to its original revision.
