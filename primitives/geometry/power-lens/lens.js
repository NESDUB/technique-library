/* Normalized symmetric lens; geometry from power-law upper/lower envelopes. */
function createPowerLens(halfWidth,halfHeight,power){
  const path=new Path2D();
  for(let k=0;k<=64;k++){const u=-1+2*k/64,x=.5+halfWidth*u,y=.5-halfHeight*Math.pow(Math.max(0,1-u*u),power);if(k===0)path.moveTo(x,y);else path.lineTo(x,y)}
  for(let k=64;k>=0;k--){const u=-1+2*k/64;path.lineTo(.5+halfWidth*u,.5+halfHeight*Math.pow(Math.max(0,1-u*u),power))}
  path.closePath();return path;
}
