# Separable Gaussian Blur

gaussianBlurFloat32(src,w,h,s) convolves a Float32 scalar field horizontally and vertically using a Gaussian kernel with radius ceil(3.7*s). Sigma is in field pixels. Edges use zero extension; s<0.2 returns a copy. Require finite nonnegative sigma and dimensions matching the source.

## Independent axis support

The same operator now accepts gaussianBlurFloat32(src,w,h,sigmaX,sigmaY=sigmaX,truncate=3.7). Ghost Spray uses truncate=4 to retain its calibrated finite support. Each axis below 0.2 pixels is a copy pass. Existing four-argument calls retain isotropic behavior and the original default support. A seven-sigma comparison on a deterministic Float32 field was bit-identical to the prior implementation; the entire previous specimen suite was not rerun.

## FFT evaluation

`gaussianBlurFloat32FFT(src,w,h,sigmaX,sigmaY=sigmaX,truncate=3.7)` evaluates the same normalized finite separable Gaussian kernel using zero-padded FFT convolution. Packs two real scanlines into one complex transform. Retains zero extension and the small-sigma copy behavior. The direct implementation is unchanged. Require positive integer dimensions, matching finite Float32 input and finite nonnegative sigmas. Numerical equivalence is not a universal bitwise guarantee. 18 deterministic direct/FFT comparisons returned maximum Float32 error 0. At 1810×620, sigma 25.5, one local Node comparison measured 1396 ms direct and 157 ms FFT. Memory and performance depend on dimensions and environment.

## Shared kernel definition

`createGaussianKernel(sigma, truncate=3.7)` in `blur.js` is the canonical finite normalized Float32 kernel constructor for both direct and FFT evaluators. Load `blur.js` before `fft.js`. When serializing either evaluator into a worker, include the constructor explicitly. The evaluators remain distinct strategies; no approximation or recalibration was introduced.
