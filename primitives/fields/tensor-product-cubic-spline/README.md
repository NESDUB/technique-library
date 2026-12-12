# Tensor-Product Cubic Spline

Use cubicSplineBasis(t,knots,n) for clamped normalized coordinates, with open clamped cubic knots of length n+4. contractSplineRow(coefficients,weights,nx,ny) contracts the row-major y basis; evaluateSplineRow(row,weights) contracts the x basis. Supply finite coefficients and a valid nondecreasing knot vector. Independent of the halftone or reference.
