# Technique Library — Gallery

Phase 12 adds an optional, offline, human-facing consumer of the canonical library. It is not a second renderer, parameter store, registry or linker.

## Build

From the Technique Library checkout:

```sh
python3 gallery/build.py
```

Open `dist/gallery.html` in a browser. Python 3.9+ standard library only; no service, network or package manager is needed. The gallery consumes `tools/library.py` and `tools/assemble.py`; resource metadata, source entrypoints and documentation come from owning packages. Generated HTML is a distribution artifact, not editable source.

## Usage

- Filter by knowledge class or search resource names, IDs, domains, tags and applicability.
- Inspect definition, executable source, direct/transitive dependencies, reverse consumers and linked case evidence.
- Open a registered case's complete interactive specimen; switch between its original presentation and canonical harness/overlay/full-bleed configurations.
- Use the specimen's existing controls, timeline, Space shortcut and PNG export where available.
- Export HTML for the selected assembly configuration, or download a project ZIP containing its descriptor and required case-local sources. Extract the ZIP and run `python3 tools/assemble.py --spec path/to/showcase.json --output dist/showcase.html` from a library checkout.

The gallery uses the existing assembler for the configurations derived from the registered case descriptors. The Deformed Lattice Halftone admission adds five configurations; the local build now exposes six specimens and 31 configurations. It does not infer arbitrary compatibility between computational primitives or invent new specimen implementations. Non-specimen resources have source/definition inspection rather than synthetic interactive demonstrations. The current case mapping assumes one canonical case descriptor per specimen. Changing presentation remounts a new preview. Live parameter edits stay inside that preview; HTML and project exports use the selected configuration's initial defaults. The original Spectral Diffusion case retains its local font-import adapter; canonical alternatives use only the selected adapter's capabilities.

The preview iframe runs trusted assembled sources with scripts and downloads allowed but without same-origin access to the parent. This is isolation for the gallery, not a security guarantee for arbitrary untrusted code. Documentation and code are displayed as text. The gallery is generated as one portable HTML file; duplicated bytes across embedded distribution variants are intentional, not separate canonical implementations. Only one preview is mounted at a time.

## Evidence

See `gallery/test-results.json`. The local tests used the actual hash-matched Phase 11 resolver/assembler and canonical executable sources in an assembly mirror; some descriptive manifest bodies and documentation were unavailable. The generated local preview identifies that scope. Production generation reads actual checkout files. All five canonical cases and 26 variant descriptors assembled in the mirror. Twelve gallery interaction checks passed in offline Chromium, including a worker-backed preview, project ZIP integrity, actual HTML download, search and source inspection. Exhaustive per-variant runtime testing was interrupted and is not claimed. No cross-browser or full-checkout execution claim.

ASSUMED: an offline, generated single-file gallery is the initial implementation; it intentionally does not introduce a server, database, new manifest schema or independent dependency resolver. Blast radius: gallery UI and build output only.

The static admission regression is recorded in [Deformed Lattice Halftone migration results](../case-studies/deformed-lattice-halftone/migration-results.json); no gallery implementation changes were necessary.
