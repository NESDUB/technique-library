# Glass / Marquee — MFPRE reconstruction

Open `glass-marquee.html` directly in a browser. H reveals controls; space pauses; arrows seek; drag spheres. The video is generated from the same HTML at 30 fps, not from the reference frames.

## Reference and mechanism
720 × 900, 279 decoded frames, 30 fps, 9.3 s. Local timestamps start at decoded frame 0 (container PTS offset 0.1 s). Four stationary circular footprints: (24,308,91), (269,360,91), (137,524,70), (716,308,130), in reference pixels. Coordinates estimated visually. Text layer translates left by approximately 3388 px. Adjacent-frame alignment outside sphere masks estimates travel. Integrated trapezoidal velocity with fitted 3.688 s ramp, 517.62 px/s plateau component, 55.25 px/s drift component. The runtime normalizes this to measured travel and clip length. Position fit RMSE 4.79 px versus cosine 12.57 and smoothstep 18.76 (in sample, against accumulated registration, not ground truth).

Optics: for normalized radius r, sample source at center + displacement * (1.00297 + 0.08524 r² - 0.87112 r⁴). Channel-specific adjustments: R = -0.01364 - 0.02821 r²; G = 0; B = -0.01785 + 0.07060 r². Optical fitting uses an offline mosaic of the moving text as a measurement instrument, never as a runtime texture. Mask objective (MSE plus 0.05 missing-sample penalty): constant scale 0.12206, polynomial 0.05234, reciprocal square-root 0.05383, square-root 0.05633. Polynomial selected for lower in-sample error and bounded behavior. Hemisphere shading is an artistic approximation. Text uses native browser Helvetica Neue / Arial fallback, manually typeset with shared tracking/space width; exact original font unknown. No reference frames, font files, or recorded trajectories included. Loop resets to start; not seamless. No original audio.

## Reproduce
Python dependencies: numpy, scipy, opencv-python, Pillow, playwright; Chromium and FFmpeg. Scripts use `/usr/bin/chromium` (adjust for your installation). From `analysis/`, run `python fit.py /absolute/path/to/reference.mp4`, then `python optics.py`, `python chromafit.py /absolute/path/to/reference.mp4`, and optionally `python typefit.py` (exploratory font comparison, requires fontconfig). Intermediate motion.npz can be large. These scripts fit the original source; source video intentionally not bundled. From the package root, run `python verify.py` and `python render_video.py`. Verification is limited to headless Chromium, native font substitution and the sampled cases. Not physical ray tracing; no independent holdout fit. Optical rim, glyph shapes and individual distortions remain approximate.

## Verified HTML
SHA256: 66c063ff7733e6461abb8eee3a2e8306a90111168e2223cec2fcdcbd3f2914c2
7 sampled frames, exact seek/reset, editable text, RGB dispersion, pointer drag, responsive aspect ratio; no browser page errors. Median CPU render call 8.90 ms, p95 10.90 ms in one headless Chromium run (not end-to-end frame latency).
