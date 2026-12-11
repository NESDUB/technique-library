# Separable Gaussian Blur

gaussianBlurFloat32(src,w,h,s) convolves a Float32 scalar field horizontally and vertically using a Gaussian kernel with radius ceil(3.7*s). Sigma is in field pixels. Edges use zero extension; s<0.2 returns a copy. Require finite nonnegative sigma and dimensions matching the source.
