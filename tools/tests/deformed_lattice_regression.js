/* Node regression: load the accepted renderField function and the four
   canonical JS entrypoints before this test. No reference image required. */
(function(){
  const p={warp:1,pitch:1,width:1,gain:1,dot:1,grain:1,seed:71};
  for(const [scale,opts] of [[2,p],[1,{...p,warp:0}],[1,{...p,pitch:1.4,width:.8,seed:111}],[4,p]]){
    const a=renderField(deformedLatticeCalibration,opts,scale);
    const b=renderFixedScreenHalftone(deformedLatticeCalibration,opts,scale);
    if(!Buffer.from(a.pix.buffer).equals(Buffer.from(b.pix.buffer)))throw Error("Pixel mismatch");
    console.log(`${a.width} × ${a.height}: identical`);
  }
})();
