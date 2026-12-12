/* Smooth periodic activation, with union response at intersections. */
function periodicGridResponse(u,v,width,amplitudeU,amplitudeV){
  const wrap=z=>z-Math.floor(z+.5);
  const a=wrap(u),b=wrap(v);
  const p=Math.exp(-.5*(a/width)**2)*amplitudeU*1.06;
  const q=Math.exp(-.5*(b/width)**2)*amplitudeV*1.06;
  return p+q-p*q;
}
