/* Sparse row switches and analytic horizontal settling, not sampled frames. */
function samplePhasedRowReflow(phases,g,t,attack=.075){
  const {settle,attackResponse,lerp}=analyticMotion;
  let p=phases[0],origin=p[2];
  for(let j=1;j<phases.length;j++){
    const q=phases[j];if(t<q[0])break;
    // A row-only reflow inherits the previous horizontal position.
    if(q[2]===null){
      p=[q[0],q[1],origin+(p[3]-origin)*settle(q[0],p[0],p[4]),q[3],q[4]];
    }else p=q;
    origin=p[2];
  }
  const u=p[5]==='attack'?attackResponse(t-p[0],p[4],attack):settle(t,p[0],p[4]);
  return [lerp(origin,p[3],u),g.top+p[1]*g.row];
}
