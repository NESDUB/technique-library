# Organic Release

organicReleaseResponse(t,decay,attack) returns a unit-amplitude response. Time is seconds, decay is a positive inverse-seconds rate, attack is a positive duration. The integrated rate during attack is attack*(u³−u⁴/2), u=clamp(t/attack,0,1); after attack it increases linearly. Response = exp(−decay*travel). Use base+amplitude*response+drift*t for a fitted scalar trajectory. This is not the linear-rate attack primitive or a physical spring model.
