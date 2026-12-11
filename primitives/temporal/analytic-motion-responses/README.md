# Analytic Motion Responses

Stateless motion functions in seconds and radians, extracted from the stable-glyph investigation. Load responses.js and call analyticMotion.settle(t,start,k), attackResponse(t,k,a), or recoil(t,amplitude,w,release,decay,w2,fadeStart,fadeEnd). Inputs are finite; k and decay are positive rates per second, a is a positive attack duration, fadeEnd > fadeStart, angular frequencies are radians per second. clamp, lerp, smooth and ease are shared helper functions.

Settle is 1−exp(−k max(0,t−start)). Attack integrates a linear ramp of the effective rate over a, then settles exponentially. Recoil begins as a cosine response and transitions at release to a damped cosine with a smooth fade envelope. It is an analytic fitted response, not a numerical spring simulator. Do not conflate the linear-rate attack with other envelope shapes. Case-specific parameter fits belong to the consuming specimen.

Use these functions for translation, scale, rotation, opacity or other scalar outputs. They do not require rendering, animation clocks or a presentation.
