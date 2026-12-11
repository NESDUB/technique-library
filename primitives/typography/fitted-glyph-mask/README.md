# Fitted Glyph Mask

rasterizeFittedGlyphMask(mc,QW,QH,p) uses native glyph metrics to fit tracked text into a normalized bounding rectangle. Supply word,font,weight,x,y,width,height,tracking; the context must have matching dimensions. Returns Float32 alpha. It uses per-character advances and is not a complex-script shaping engine.

## Whole-run aspect-fitted mask

drawAspectFittedTextMask(m,W,H,p,family) rasterizes the whole native text run using Canvas text metrics. p supplies text, weight, tracking (percent of base em), width/height/cx/cy (percent of target dimensions), and signed stroke correction in output pixels. family is the CSS font-family expression. Writes to the provided matching-size canvas context; empty text clears the mask. Unlike rasterizeFittedGlyphMask, this uses native whole-run metrics and a stroke/destination-out correction. The original per-character API remains unchanged; do not silently substitute one metric strategy for the other.
