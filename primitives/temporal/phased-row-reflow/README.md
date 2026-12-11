# Phased Row Reflow

Call samplePhasedRowReflow(phases,{top,row},time,attackDuration=.075). A nonempty time-sorted phase array contains [startSeconds,rowIndex,originX,targetX,rate,optionalResponse]. The first origin must be numeric. A later null origin inherits the prior exponential trajectory's position at the boundary. A row change is instantaneous; horizontal motion uses analyticMotion.settle or the optional "attack" response. For the null-origin branch, the previous phase must be exponential (the extracted model's supported case). Return [x,y] in caller units.

This is sparse semantic choreography, not a per-frame trajectory table. It does not infer layout transitions from input prose or guarantee smooth derivatives across explicit switches. Define phase times and targets in the consuming project. The original case uses this separation to explain snap reflow and secondary settling.
