/* Integrated smoothstep rate ramp; unit-amplitude decaying response. */
function organicReleaseResponse(t,decay,attack){
  const u=Math.max(0,Math.min(1,t/attack));
  const travel=attack*(u*u*u-.5*u*u*u*u)+Math.max(0,t-attack);
  return Math.exp(-decay*travel);
}
