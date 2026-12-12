# Kinetic Editorial Typography

## Subject

A sparse editorial composition in which words emerge, change characters and abruptly relocate between typographic rows while a moving warm-to-cool spectrum, an articulated eye, an arrow, microtext and a scan symbol form a unified identity. The final frame composition settles into a highly structured arrangement. The reference's incidental text and former working titles are not the canonical subject.

## Reference and scope

ShieldFont-intelligence-sequence.mp4: 1920×1080, 24 fps, 63 frames, 2.625 seconds. Source excerpt from ShieldFont.mp4. See provenance.json for exact hashes and retained historical names. The original video is a reference, not a runtime input. Footage is retained externally; this Git package contains its metadata and the original HTML experiment snapshots, not a copy of the video. No claim that the analytic model is the original author's implementation.

## Mechanism-first reconstruction

- Sparse discrete layout transitions and continuous horizontal settling are distinct mechanisms; a single smooth interpolation across the entire clip cannot reproduce the abrupt reflow.
- Character counts and locks depend on elapsed time. The integer hash makes unresolved characters repeatable across arbitrary seek order. Final-text metrics define stable glyph slots, avoiding locked-character drift caused by changing prefix width.
- The fitted spectral sweep travels through word-local coordinates. A power-law lens, clipped ellipses, sparse fixation targets and a damped response generate the eye; the arrow uses an attack-integrated exponential. Microtext and the final slight camera retreat complete the subject.
- Case-specific choreography remains in the specimen rather than pretending each word's timing or eye proportions are universal.

See [experiment history](experiments/README.md) and [extracted collection](collection.json). The former snapshots are evidence, not dependencies or canonical editable renderer sources. The final stable-glyph version is the behavioral migration reference.

## Presentation and assembly

The canonical full-subject specimen is specimen.typography.kinetic-editorial-typography. It consumes the extracted primitives and swatch, with independent state and the shared timeline. The approved subject-level showcase selects Editorial Tension; the artwork is independent of the presentation.

From the library root:
```sh
python3 tools/assemble.py --spec case-studies/kinetic-editorial-typography/showcase.json --output dist/kinetic-editorial-typography.html --report
```

Change only the presentation selection to generate another variant. See the specimen README for limitations including font fallback and differences in the standardized controls. Browser regression compares the assembled specimen with the historical stable-glyph snapshot, not with the original footage as a pixel-perfect reproduction.

## Phase 11 consolidation

Phase 11: the shared HD raster pipeline retains accepted 1920×1080 live playback and independently evaluates the current frame for PNG at 1920×1080, 3840×2160 (default), or 5760×3240. Native Canvas text/stroke coverage is appropriate to the analytic geometry. Export owns a target-local engine and does not change playback state or preview. See [consolidation results](../../tools/tests/phase11-consolidation-results.json) for testing scope. Historical evidence remains tied to its original revision.
