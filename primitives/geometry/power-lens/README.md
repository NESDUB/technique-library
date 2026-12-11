# Power Lens

createPowerLens(halfWidth,halfHeight,power) returns a Path2D centered at (.5,.5). Positive finite half dimensions and exponent define x=.5+halfWidth*u and y=.5 ± halfHeight*(1−u²)^power for u in [−1,1]. Each side is tessellated into 64 segments; the path closes. Transform it in the caller's coordinate system. The case-specific eye layers two such paths with clipped ellipses; those proportions belong to the complete specimen.
