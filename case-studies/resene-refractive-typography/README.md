# Resene Refractive Typography

Calibrated refractive type projection with periodic phase, secondary reflection and optical diffusion.

## Mechanism and limits
The source wordmark is a traced vector, not a reference video frame. The primary projection uses tanh saturation plus a cubic outer tail; the secondary optical image uses arctangent displacement. The 4.8667 s phase spline and color calibration belong to this case. See release README and tests. The large GIF is stored as exact parts; run tools/restore-optical-previews.py to reconstruct.

## Accepted implementations
- [resene-mfpre.html](experiments/release/resene-mfpre.html) — SHA-256 `33cf6309fb62606339f00f1d03e6c834d12b5eeddaac7119647f6b1afeb07b4e`

## Provenance and evidence
Original release reports 146-frame Chromium verification and fitted calibration; current Canvas smoke test passed. Reference mechanism and repeat count remain ambiguous; no independent holdout.

The supplied archive files are retained under `experiments/release/` with original relative paths and byte identity (large GIFs are stored as verified binary parts). The original HTML remains the accepted standalone implementation. It is not claimed to implement the mountable specimen contract. The gallery presents it in its isolated full-viewport preview and retains native controls. Reusable mechanism definitions are registered separately; no unverified extraction or duplicate executable renderer is introduced.

Original group: `resene-mfpre`. Admission smoke test: Chromium 480×360, offline set_content, Canvas dimensions, H controls and screenshot change. This is not pixel-equivalence or exhaustive interaction verification.
