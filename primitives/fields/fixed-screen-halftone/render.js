function renderFixedScreenHalftone(config, options, scale) {
  const [W,H]=config.size, w=W*scale,h=H*scale;
  const {nx,ny,tx,ty,u,v,amplitudeU,amplitudeV}=config.basis;
  const pitchX=config.screen.pitch[0]*options.pitch,pitchY=config.screen.pitch[1]*options.pitch;
  const [ox,oy]=config.screen.origin;
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));

  function hash(i,j,s){
    let n=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(s,1597334677);
    n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;
  }
  const minX=Math.round(-ox/pitchX),maxX=Math.round(((w-1)/scale-ox)/pitchX);
  const minY=Math.round(-oy/pitchY),maxY=Math.round(((h-1)/scale-oy)/pitchY);
  const cols=maxX-minX+1,rows=maxY-minY+1;
  const bx=Array.from({length:cols},(_,i)=>cubicSplineBasis(((i+minX)*pitchX+ox)/(W-1),tx,nx));
  const by=Array.from({length:rows},(_,i)=>cubicSplineBasis(((i+minY)*pitchY+oy)/(H-1),ty,ny));
  const drive=new Float32Array(cols*rows),radius=new Float32Array(cols*rows);
  function transfer(z){
    const a=config.drive.input,b=config.drive.output;
    let i=1;while(i<a.length-1&&z>a[i])i++;
    return b[i-1]+(b[i]-b[i-1])*clamp((z-a[i-1])/Math.max(1e-9,a[i]-a[i-1]));
  }
  const sig=z=>1/(1+Math.exp(-z));
  for(let j=0;j<rows;j++){
    const y=clamp((j+minY)*pitchY+oy,0,H-1);
    // Contract y once per row, keeping the two-dimensional field separable.
    const rr=[u,v,amplitudeU,amplitudeV].map(c=>contractSplineRow(c,by[j],nx,ny));
    for(let i=0;i<cols;i++){
      const x=clamp((i+minX)*pitchX+ox,0,W-1);
      const z=rr.map(row=>evaluateSplineRow(row,bx[i]));
      const s=clamp(transfer(clamp(periodicGridResponse(
        x*config.carrier[0]+z[0]*options.warp,y*config.carrier[1]+z[1]*options.warp,
        config.width*options.width,sig(z[2]),sig(z[3]))))*options.gain);
      const id=j*cols+i;
      drive[id]=clamp(s*(.94+.12*hash(i+minX,j+minY,options.seed))+.012*hash(i,j,options.seed+1));
      radius[id]=(config.radial[0]+config.radial[1]*drive[id]**config.radial[2])*options.dot;
    }
  }
  const xIdx=new Int32Array(w),xDist=new Float32Array(w);
  for(let x=0;x<w;x++){
    const lx=x/scale,i=Math.round((lx-ox)/pitchX);
    xIdx[x]=i-minX;xDist[x]=(lx-(i*pitchX+ox))**2;
  }
  const pix=new Uint8ClampedArray(w*h*4),bg=config.background,ink=config.ink;
  for(let y=0;y<h;y++){
    const ly=y/scale,j=Math.round((ly-oy)/pitchY),r0=(ly-(j*pitchY+oy))**2;
    for(let x=0;x<w;x++){
      const id=(j-minY)*cols+xIdx[x],r=Math.sqrt(xDist[x]+r0);
      const a=drive[id]*Math.exp(-.5*(r/Math.max(.05,radius[id]))**config.radial[3]);
      const lx=x/scale,ix=Math.floor(lx),iy=Math.floor(ly),fx=lx-ix,fy=ly-iy;
      const h0=hash(ix,iy,options.seed+7)*(1-fx)+hash(ix+1,iy,options.seed+7)*fx;
      const h1=hash(ix,iy+1,options.seed+7)*(1-fx)+hash(ix+1,iy+1,options.seed+7)*fx;
      const noise=(h0*(1-fy)+h1*fy-.5)*.045*options.grain;
      const k=(y*w+x)*4;
      for(let c=0;c<3;c++)pix[k+c]=255*(bg[c]+a*(ink[c]-bg[c])+noise);
      pix[k+3]=255;
    }
  }
  return {width:w,height:h,pix};
}
