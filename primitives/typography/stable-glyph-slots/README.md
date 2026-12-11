# Stable Glyph Slots

Create a canvas-local instance with createStableGlyphSlots(ctx). finalLayout(word,typography,width) derives slots from the final text, using Canvas 2D prefix metrics, ink bearings, font and spacing (pixels). slotStates(word,t,stream,seed,rate,typography,width) adds deterministic character resolution. Treat layouts as read-only. In word-local coordinates translate by layout.bearing*layout.scale plus the anchor, scale x by layout.scale, apply the font, set letterSpacing to zero when supported, then call drawSlots(states.slots, optionalUnresolvedFill). Locked glyphs retain their origin; unresolved glyphs are centered and compressed only as needed. The optional fill callback receives center and fit. applyFont, measure and glyphs also support ordinary text. clear() invalidates cached font metrics.

ASCII-oriented segmentation and approximated prefix kerning; complex shaping and cross-font pixel identity are not supported. Cache ownership is per canvas instance.
