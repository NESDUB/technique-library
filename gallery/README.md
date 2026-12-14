# Technique Library — Gallery

Phase 12 adds an optional, offline, human-facing consumer of the canonical library. It is not a second renderer, parameter store, registry or linker.

## Build

From the Technique Library checkout:

```sh
python3 gallery/build.py
```

Open `dist/gallery.html` in a browser. Python 3.9+ standard library only; no service, network or package manager is needed. The gallery consumes `tools/library.py` and `tools/assemble.py`; resource metadata, source entrypoints and documentation come from owning packages. Generated HTML is a distribution artifact, not editable source.

## Full-Bleed Gallery — owner-approved direction (2026-12-13)

The default gallery is an edge-to-edge specimen archive. Its floating dock and on-demand index/inspector follow the approved mockup; the canonical Editorial Tension tokens are read from their owning package at build time. Gallery CSS owns only its layout and local optical surface overrides. The interface is visible initially, and artwork is unobstructed when hidden.

- **E** toggles gallery chrome; **Escape** closes panels, then hides chrome.
- **/** opens resource search; **Left/Right** cycle specimens; **I** opens the inspector.
- **C** opens the actual Full-Bleed Harness calibration dialog when available. Other presentation variants retain their own controls; the inspector's Assembly tab selects variants and exports the exact original assembly HTML or project ZIP.
- Click a full-bleed artwork to hide/reveal the gallery interface. While the specimen calibration dialog is open, gallery chrome is concealed.

The gallery selects the canonical Full-Bleed Harness variant first where available, preserving the case's renderer, options and aspect ratio. The mockup's illustrative renderers and simulated controls are not production sources. Original and alternative presentation variants remain selectable. Nonvisual resources use a full-viewport documentary surface with complete definition and source inspection in the inspector.

The preview-only message bridge forwards a bounded set of UI shortcuts and opens the actual native calibration dialog; it checks message source and per-mount token. The iframe sandbox remains scripts/downloads only, without same-origin permission. The bridge is not included in exported HTML or project ZIP. The existing assembler, dependency resolver, canonical renderer files and manifest contracts are unchanged.

ASSUMED: the gallery uses the canonical specimen geometry rather than substituting the mockup's illustrative artwork; the default selection is Morphogenic Lattice. Blast radius: gallery UI only.

## Usage

- Filter by knowledge class or search resource names, IDs, domains, tags and applicability.
- Inspect definition, executable source, direct/transitive dependencies, reverse consumers and linked case evidence.
- Open a registered case's complete interactive specimen; switch between its original presentation and canonical harness/overlay/full-bleed configurations.
- Use the specimen's existing controls, timeline, Space shortcut and PNG export where available.
- Export HTML for the selected assembly configuration, or download a project ZIP containing its descriptor and required case-local sources. Extract the ZIP and run `python3 tools/assemble.py --spec path/to/showcase.json --output dist/showcase.html` from a library checkout.

The gallery uses the existing assembler for the configurations derived from the registered case descriptors. The Deformed Lattice Halftone admission adds five configurations; the earlier local build exposed six specimens and 31 configurations. It does not infer arbitrary compatibility between computational primitives or invent new specimen implementations. Non-specimen resources have source/definition inspection rather than synthetic interactive demonstrations. The current case mapping assumes one canonical case descriptor per specimen. Changing presentation remounts a new preview. Live parameter edits stay inside that preview; HTML and project exports use the selected configuration's initial defaults. The original Spectral Diffusion case retains its local font-import adapter; canonical alternatives use only the selected adapter's capabilities.

The preview iframe runs trusted assembled sources with scripts and downloads allowed but without same-origin access to the parent. This is isolation for the gallery, not a security guarantee for arbitrary untrusted code. Documentation and code are displayed as text. The gallery is generated as one portable HTML file; duplicated bytes across embedded distribution variants are intentional, not separate canonical implementations. Only one preview is mounted at a time.

## Evidence

See `gallery/test-results.json`. The following evidence predates the full-bleed gallery redesign. The local tests used the actual hash-matched Phase 11 resolver/assembler and canonical executable sources in an assembly mirror; some descriptive manifest bodies and documentation were unavailable. The generated local preview identifies that scope. Production generation reads actual checkout files. All five canonical cases and 26 variant descriptors assembled in the mirror. Twelve gallery interaction checks passed in offline Chromium, including a worker-backed preview, project ZIP integrity, actual HTML download, search and source inspection. Exhaustive per-variant runtime testing was interrupted and is not claimed. No cross-browser or full-checkout execution claim.

ASSUMED: an offline, generated single-file gallery is the initial implementation; it intentionally does not introduce a server, database, new manifest schema or independent dependency resolver. Blast radius: gallery UI and build output only.

The static admission regression is recorded in [Deformed Lattice Halftone migration results](../case-studies/deformed-lattice-halftone/migration-results.json); no gallery implementation changes were necessary.

The Full-Bleed Gallery redesign has not yet been executed against a complete checkout in a browser; the earlier mockup interaction tests do not establish production integration correctness.

## Standalone optical studies

The gallery also accepts case-owned `Standalone HTML` entrypoints, without claiming they implement the specimen mount contract. The four optical groups expose six original HTML variants; Lens Optics keeps its three variants in the Assembly selector. The gallery uses the existing sandbox and full-viewport stage. Native H controls and pointer/arrow interactions remain intact; C invokes H through the source-checked preview bridge when the native panel is available. The standalone ZIP contains the exact HTML and launch instructions, not the complete case evidence archive. The original case files, analysis and previews remain in the repository. Two large GIFs are stored as binary parts and can be restored with `python3 tools/restore-optical-previews.py`.

The standalone preview bridge does not alter exported HTML. Canonical mountable specimen adapters and the assembler are unchanged. The standalone controls have not been restyled into the shared mountable harness; that requires a separate renderer/parameter-contract extraction. Browser integration of the revised gallery is not yet verified.
