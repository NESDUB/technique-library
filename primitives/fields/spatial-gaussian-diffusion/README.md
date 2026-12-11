# Spatial Gaussian Diffusion

spatialGaussianDiffusion(mask,w,h,W,p) combines five Gaussian layers. The calibrated exposure axis and power select triangular interpolation weights across the layers. center/edge are sigmas at output width W; axis is normalized and power positive. This is a spatially varying diffusion approximation, not a time-integrated PDE solver.
