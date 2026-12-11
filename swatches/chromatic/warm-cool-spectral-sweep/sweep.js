/* Calibrated warm-to-cool sweep, with caller-supplied ink at both edges. */
const warmCoolSpectralSweep=(()=>{
  const palette=[[27,27,25],[27,27,25],[183,120,87],[176,143,109],[126,155,153],[65,148,212],[39,111,188],[27,27,25],[27,27,25]];
  const stops=[0,0.08,0.23,0.36,0.48,0.65,0.77,0.94,1];
  function fill(ctx,q,t,scale,ink,center=0,fit=1){
    const left=(-q.width*.94+q.speed*(t-q.start))/scale;
    const gradient=ctx.createLinearGradient((left-center)/fit,0,(left+q.width/scale-center)/fit,0);
    stops.forEach((s,j)=>gradient.addColorStop(s,j<=1||j>=7?ink:`rgb(${palette[j].join(',')})`));
    return gradient;
  }
  return Object.freeze({fill});
})();
