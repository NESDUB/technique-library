# Ghost Spray Typography — Clustered deposition experiment

Experimental, project-local specimen, not a canonical Technique Library resource.

Build from a Technique Library checkout:
```
python3 tools/assemble.py --spec /path/to/project.json --output dist/ghost-spray-clustered-deposition.html --report
```

The native glyph mask drives two fixed anisotropic Gaussian arrival fields from the preceding deposition experiment. Independent Poisson arrivals and Poisson parent arrivals are mixed by effective attenuation share, normalized at the calibration footprint. Each parent produces a fixed number of children; each child independently remains at its parent location or moves one output pixel in a cardinal direction. Their optical-depth footprints accumulate and transmitted intensity is exponential in accumulated depth. The expected-transmission mode uses the parent-cluster Laplace functional. It approximates the finite-image edge behavior of the clipped child process. Set cluster share to 0 to recover the previous independent model.

The provisional interactive default (four children, 10% attenuation share, 65% probability of one-pixel child displacement) was selected by simulated left-region texture error, not by manually sculpting reference glyphs. It offers a modest spatial correlation improvement, but does not recover the reference's full variance profile. Strong clustering overcorrects the fitting region. Neither candidate establishes the original physical process.

The numerical results in measurements.json use full-resolution arrival fields and NumPy sampling; the browser uses half-resolution fields and its own deterministic PRNG. Reference geometry was calibrated in the earlier experiments, so the right-side evaluation is a spatial transfer diagnostic, not independent validation. The original reference and calibrated baseline remain in ghost-calibration-harness.zip. No reference pixels enter the browser renderer.

Optional legacy dust is disabled by default. No source extraction or repository changes were made.
