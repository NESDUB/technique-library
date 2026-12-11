# Fitted Glyph Mask

rasterizeFittedGlyphMask(mc,QW,QH,p) uses native glyph metrics to fit tracked text into a normalized bounding rectangle. Supply word,font,weight,x,y,width,height,tracking; the context must have matching dimensions. Returns Float32 alpha. It uses per-character advances and is not a complex-script shaping engine.
