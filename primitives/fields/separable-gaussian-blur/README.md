# Separable Gaussian Blur

gaussianBlurFloat32(src,w,h,s) convolves a Float32 scalar field horizontally and vertically using a Gaussian kernel with radius ceil(3.7*s). Sigma is in field pixels. Edges use zero extension; s<0.2 returns a copy. Require finite nonnegative sigma and dimensions matching the source.

## Independent axis support

The same operator now accepts gaussianBlurFloat32(src,w,h,sigmaX,sigmaY=sigmaX,truncate=3.7). Ghost Spray uses truncate=4 to retain its calibrated finite support. Each axis below 0.2 pixels is a copy pass. Existing four-argument calls retain isotropic behavior and the original default support. A seven-sigma comparison on a deterministic Float32 field was bit-identical to the prior implementation; the entire previous specimen suite was not rerun.
