# Resene refractive typography — MFPRE
Open resene-mfpre.html. H reveals controls, Space toggles playback, Esc closes controls. The default logo is a vector outline traced from the central reference word, not a video frame; custom text uses live font rendering. Tanh projection, cubic outer tail and a displaced arctangent reflection are calibrated approximations. Motion uses a periodic phase spline fitted to the first 146 frames; 14 inferred repeats are ambiguous under 30 FPS sampling. Optical color and halo tints are calibrated temporal parameters. The second recorded cycle is a repetition, not independent source footage. Geometry-only holdout scores allow phase fitting and should not be interpreted as end-to-end holdout validation. Final browser rendering and controls were tested in Chromium at 192x240 and 320x400; native HD real-time performance is untested. The GIF is a quantized preview; MP4 preserves 30 FPS. No video or raster reference assets are embedded in HTML. Residuals include outer reflection placement, softness, color and glyph outline accuracy. The actual original mechanism is not uniquely determined.

## Release contents
Only the accepted implementation and its final verification tests are included. `src/renderer.js` is the exact embedded script; `src/calibration.json` records its fitted model. Previews are final renders or an optics-disabled diagnostic. `tests/measurements.json` contains accepted calibration and final measured results only. The source video and discarded experiments are excluded.

## Run tests
From the project directory:
```sh
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
python tests/verify.py
node --check src/renderer.js
```
The browser runner uses CHROMIUM_PATH if set, otherwise system Chromium/Chrome if available, otherwise Playwright Chromium. Generated test captures go into tests/output/ (excluded from the release). No source video is required to run the final behavior tests. The original reference-fit measurements are retained evidence, not recalculated by this test.
