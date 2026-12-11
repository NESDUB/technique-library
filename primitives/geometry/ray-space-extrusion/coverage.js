/* Supersampled ray-space rendering with bounded-height tiles.
   Geometry stays in logical units; pixels integrate projected coverage. */
function renderRaySpaceCoverage(doc,target,W,H,p,face,bg,ink,scale,aa,materialInk){
  const w=W*scale,h=H*scale,S=scale*aa,nw=w*aa,nh=h*aa;
  const k=p.depth_y/p.depth_x,D=p.depth_x*S;
  const coverage=new Float32Array(w*h);
  const shade=p.view==="depth"?new Float32Array(w*h):null;
  const sigma=p.roundness*S,halo=Math.ceil(4*sigma)+4;
  const pad=halo+4;
  // Conservative bounds in the actual ray coordinates, not the screen axes.
  const {xmin,xmax,qmin,qmax}=face.bounds(S,k);
  const left=Math.floor(xmin-pad),right=Math.min(nw,Math.ceil(xmax+D+pad));
  const top=Math.floor(qmin-pad),bottom=Math.ceil(qmax+pad);
  const tileWidth=Math.max(0,Math.min(right,Math.ceil(xmax+pad))-left);
  const mask=doc.createElement("canvas"),filtered=doc.createElement("canvas");
  const m=mask.getContext("2d",{willReadFrequently:true});
  const f=filtered.getContext("2d",{willReadFrequently:true});
  // Precompute the vertical projection of each ray column. Fractional
  // coverage is distributed between neighboring sample rows.
  const xStart=Math.max(0,left);
  const shifts=new Int32Array(Math.max(0,right-xStart));
  const frac=new Float32Array(shifts.length),cols=new Int32Array(shifts.length);
  for(let j=0;j<shifts.length;j++){
    const x=xStart+j,v=k*(x+.5);
    shifts[j]=Math.floor(v);frac[j]=v-shifts[j];cols[j]=Math.floor(x/aa);
  }
  const tileRows=128;
  if(tileWidth>0&&right>xStart&&!face.empty){
    for(let q0=top;q0<bottom;q0+=tileRows){
      const rows=Math.min(tileRows,bottom-q0),height=rows+2*halo;
      mask.width=filtered.width=tileWidth;mask.height=filtered.height=height;
      face.paint(m,S,k,left,q0,halo);
      f.filter=sigma>0?`blur(${sigma}px)`:"none";f.drawImage(mask,0,0);
      f.filter="none";
      const alpha=f.getImageData(0,halo,tileWidth,rows).data;
      for(let r=0;r<rows;r++){
        const q=q0+r,base=r*tileWidth;
        let edge=-Infinity;
        for(let x=left;x<right;x++){
          const u=x-left;
          const a=u<tileWidth?alpha[4*(base+u)+3]/255:0;
          let z=2;
          if(a>=.5){
            const next=u+1<tileWidth?alpha[4*(base+u+1)+3]/255:0;
            edge=x+(next<.5?Math.min(1,(a-.5)/Math.max(a-next,1e-6)):0);
            z=0;
          }else if(x-edge<=D){z=(x-edge)/D;}
          if(x<xStart||z>1)continue;
          if(p.view==="mask"&&z!==0)continue;
          if(p.view==="material"&&!materialInk(z))continue;
          const j=x-xStart,y=q+shifts[j],v=frac[j],col=cols[j];
          // Integrate sample coverage after shear; do not round the depth
          // lookup or interpolate between the empty sentinel and real depth.
          const a0=1-v,a1=v;
          if(y>=0&&y<nh){
            const index=Math.floor(y/aa)*w+col;
            coverage[index]+=a0;if(shade)shade[index]+=a0*(1-z);
          }
          if(y+1>=0&&y+1<nh&&a1>0){
            const index=Math.floor((y+1)/aa)*w+col;
            coverage[index]+=a1;if(shade)shade[index]+=a1*(1-z);
          }
        }
      }
    }
  }
  mask.width=mask.height=filtered.width=filtered.height=0;
  target.width=w;target.height=h;
  const ctx=target.getContext("2d",{alpha:false}),im=ctx.createImageData(w,h),out=im.data;
  const norm=1/(aa*aa);
  for(let i=0;i<coverage.length;i++){
    const c=Math.min(1,Math.max(0,coverage[i]*norm)),j=i*4;
    if(shade){
      const v=255*shade[i]*norm;
      out[j]=bg[0]*(1-c)+v;out[j+1]=bg[1]*(1-c)+v;out[j+2]=bg[2]*(1-c)+v;
    }else{
      out[j]=bg[0]+(ink[0]-bg[0])*c;
      out[j+1]=bg[1]+(ink[1]-bg[1])*c;
      out[j+2]=bg[2]+(ink[2]-bg[2])*c;
    }
    out[j+3]=255;
  }
  ctx.putImageData(im,0,0);
}
