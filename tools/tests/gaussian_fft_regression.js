/* Load both blur entrypoints before running this regression. */
(function(){
 let maxError=0,cases=0;
 for(const [w,h] of [[17,13],[64,32],[97,45]])for(const s of [.1,.2,1,4.3,12,31]){
  const a=Float32Array.from({length:w*h},(_,i)=>Math.sin(i*1.73)*.5+.5);
  const b=gaussianBlurFloat32(a,w,h,s),c=gaussianBlurFloat32FFT(a,w,h,s);
  for(let i=0;i<a.length;i++)maxError=Math.max(maxError,Math.abs(b[i]-c[i]));cases++;
 }
 if(maxError>1e-6)throw Error("Gaussian FFT regression: "+maxError);
 console.log({cases,maxError});
})();
