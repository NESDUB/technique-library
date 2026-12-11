# Ghost — reference-driven typography fitting harness

This calibration uses live fonts. The reference is input to the optimizer only; the HTML renderer does not embed reference pixels or font files.

## Reproduction

Requires Python 3, Fontconfig (`fc-list`), Chromium, and installed fonts. On macOS, Fontconfig may be installed via Homebrew; point CHROMIUM to the actual Chrome/Chromium executable. For comparable rankings, install the same candidate fonts; Roboto Medium (500) was the winning face in this Linux run. The browser will use a fallback if Roboto is unavailable; import the desired local font in the studio to restore the intended face.

```sh
python -m pip install -r requirements.txt
export CHROMIUM=/usr/bin/chromium  # change if needed
python fit.py reference.webp --out . --top 8
cp results.json isotropic-results.json
python refine_fast.py reference.webp --out .
python build_studio.py previous-studio.html calibrated-studio.html
python browser_refine.py reference.webp calibrated-studio.html --out .
python browser_check.py reference.webp previous-studio.html calibrated-studio.html --out .
```

To expand the font search, use repeated `--font /path/to/your-font.ttf` arguments on fit.py. The font search uses actual outline fonts (no synthetic glyph tracing). Screening is constrained to named candidate families, with upright faces and weights >= 400. Eight finalists were optimized in the initial run and three in the bounded directional pass. The script is calibrated for the word `ghost` and 1814×956 output; the studio itself supports arbitrary editable text.

## Scoring and evidence

- Screening: 75 faces, 12 geometry combinations each.
- Numerical loss: mean squared darkness error plus edge-gradient error and a soft silhouette penalty. Fit on downsampled imagery to avoid matching particular random flecks.
- Stage 1: bounded Powell search over width, height, position, tracking, core/near/far Gaussian radii and gains, and signed stroke correction.
- Stage 2: directional Gaussian refinement on the top three faces, with checkpointed results.
- Stage 3: browser-in-the-loop coordinate search: 61 measurements including baseline, accepting only reductions in the browser's downsampled objective.
- Final verification: capture native-resolution Canvas outputs and independently score both with OpenCV area downsampling. SSIM is computed on smoothed 520-pixel-wide images. Browser search uses Canvas downsampling, so its score differs slightly from the independent verification score.
- Grain: robust high-pass variance by local darkness; fleck count estimated from clear paper. Fleck geometry and grain positions remain stochastic. This is a statistical reproduction, not a physical airbrush simulation or a pixel-perfect reconstruction.

`results.json` contains candidate scores, parameters, evaluation counts and accepted numerical improvements. `browser-refinement.json` contains browser search results; `browser-report.json` contains independent final scores and interaction checks. `ranking.csv` records the initial ranking. `isotropic-results.json` retains the first pass. `refine.py` is an optional larger directional search; the full run exceeded the execution limit, so its partial results are not used in the delivered preset. The bounded `refine_fast.py` run completed.

## Final measured results

Previous studio: loss 0.06721379, normalized RMSE 0.23356, SSIM 0.56378.
Final calibrated: loss 0.00903347, normalized RMSE 0.08153, SSIM 0.71841.
A reduction in loss is not a percent pixel-perfect similarity. The selected font is the best among evaluated candidates, not an identification of the original typeface. Exported PNG pixels matched the rendered Canvas exactly in Chromium; text, font, parameter changes, reset and showcase checks passed, with no page errors.
