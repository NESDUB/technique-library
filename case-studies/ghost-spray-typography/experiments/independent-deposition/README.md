# Ghost Spray Typography — Stochastic deposition experiment

Phase 10B.1, provisional and project-local. The original source reference is not embedded in the renderer.
The browser specimen is assembled using the existing Technique Library `tools/assemble.py` and the Editorial Tension harness. No clock is needed.

Run from a Technique Library checkout:
```
python3 tools/assemble.py --spec /path/to/project.json --output dist/ghost-spray-deposition-experiment.html --report
```

Native glyph geometry supplies a spatial source. Two normalized anisotropic Gaussian fields determine particle arrival rates. Independent Poisson counts are sampled on a discrete pixel lattice and convolved with fixed optical-depth footprints. The transmitted intensity is 1+(paper-1)*exp(-optical_depth). The expected-transmission view uses the Poisson Laplace functional, not simply exponentiating mean optical depth. Changing footprint or dose changes the same deposition model, not a separate grain curve. The calibration converts attenuation gains to count rates once; changing particle depth and spread thereafter does not renormalize the arrival rate. Optional legacy flecks are independently generated and are off by default.

The Python numerical experiments used full-resolution fields; the browser computes the fields at half resolution and bilinearly upsamples before full-resolution sampling. These are statistical comparisons, not identical random samples. The reference and geometry were already used in earlier fitting, so the right region is a spatial transfer diagnostic rather than a clean independent validation set. `measurements.json` retains the quantitative results.

The simpler shared-footprint candidate is preferred for this prototype because two distinct footprints gave nearly the same transfer RMSE and drove one footprint to both parameter bounds. The candidate has not established the original physical process and still underpredicts midtone variance. This is an experiment, not a canonical resource.
