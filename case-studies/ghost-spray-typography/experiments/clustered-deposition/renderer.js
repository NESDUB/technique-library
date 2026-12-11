/* Experimental parent/child pigment deposition. No reference pixels in this specimen. */
const ghostClusterExperiment=(()=>{
const W=1814,H=956;
const config={"populations": [[11.1361273304992, 0.8973469984994527, 2.638846342322561], [22.93542251731794, 1.8836657887952664, 1.3891324760429518]], "particleDepth": 0.08250224168235211, "particleSigma": 0.35715993348803093};
const parameters=[{"id": "text", "label": "Text", "type": "text", "default": "ghost"}, {"id": "font", "label": "Typeface", "type": "enum", "default": "Roboto", "options": ["Roboto", "Arial", "Inter", "Helvetica", "Georgia", "Courier New"]}, {"id": "weight", "label": "Weight", "type": "enum", "default": "500", "options": ["300", "400", "500", "600", "700", "800", "900"]}, {"id": "view", "label": "Model output", "type": "enum", "default": "particles", "options": [{"value": "particles", "label": "Particle deposition"}, {"value": "mean", "label": "Expected transmission"}, {"value": "mask", "label": "Glyph source"}]}, {"id": "width", "label": "Ink width", "type": "number", "default": 82.65, "min": 10, "max": 95, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "height", "label": "Ink height", "type": "number", "default": 60.62, "min": 10, "max": 90, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "cx", "label": "Horizontal center", "type": "number", "default": 49.65, "min": 15, "max": 85, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "cy", "label": "Vertical center", "type": "number", "default": 55.41, "min": 15, "max": 85, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "tracking", "label": "Tracking", "type": "number", "default": -5.65, "min": -15, "max": 25, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "stroke", "label": "Stroke correction", "type": "number", "default": 0.13, "min": -15, "max": 25, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "dose", "label": "Arrival dose", "type": "number", "default": 1, "min": 0, "max": 2, "step": 0.01, "group": "Deposition", "unit": "", "decimals": 2}, {"id": "depth", "label": "Particle optical depth", "type": "number", "default": 0.08250224168235211, "min": 0.01, "max": 0.5, "step": 0.001, "group": "Deposition", "unit": "", "decimals": 3}, {"id": "footprint", "label": "Particle spread", "type": "number", "default": 0.35715993348803093, "min": 0.15, "max": 1.2, "step": 0.001, "group": "Deposition", "unit": " px", "decimals": 3}, {"id": "spread", "label": "Dispersion scale", "type": "number", "default": 1, "min": 0.25, "max": 2, "step": 0.01, "group": "Deposition", "unit": "", "decimals": 2}, {"id": "direction", "label": "Vertical dispersion multiplier", "type": "number", "default": 1, "min": 0.5, "max": 2, "step": 0.01, "group": "Deposition", "unit": "", "decimals": 2}, {"id": "seed", "label": "Seed", "type": "number", "default": 2654677362, "min": 0, "max": 4294967295, "step": 1, "group": "Material", "unit": "", "decimals": 0}, {"id": "paper", "label": "Paper brightness", "type": "number", "default": 247, "min": 200, "max": 255, "step": 1, "group": "Material", "unit": "", "decimals": 0}, {"id": "dust", "label": "Legacy substrate flecks", "type": "number", "default": 0, "min": 0, "max": 5000, "step": 1, "group": "Material", "unit": "", "decimals": 0}, {"id": "clusterShare", "label": "Cluster attenuation share", "type": "number", "default": 10, "min": 0, "max": 100, "step": 1, "decimals": 0, "unit": "%", "group": "Clustering"}, {"id": "children", "label": "Particles per cluster", "type": "enum", "default": "4", "options": ["2", "4", "8"], "group": "Clustering"}, {"id": "displacement", "label": "Child displacement probability", "type": "number", "default": 65, "min": 0, "max": 100, "step": 1, "decimals": 0, "unit": "%", "group": "Clustering"}];

function depositionWorker(){
  const W=1814,H=956,LW=907,LH=478;
  // Explicit finite Gaussian convolution, zero extension, normalized kernels.
  function blur(src,w,h,sigmaX,sigmaY){
    function pass(src,sigma,vertical){
      const r=Math.ceil(4*sigma),weights=new Float32Array(2*r+1);
      let total=0;
      for(let j=-r;j<=r;j++){const z=Math.exp(-.5*(j/sigma)**2);weights[j+r]=z;total+=z;}
      for(let j=0;j<weights.length;j++)weights[j]/=total;
      const out=new Float32Array(src.length);
      if(vertical){
        for(let y=0;y<h;y++){
          const lo=Math.max(-r,-y),hi=Math.min(r,h-1-y);
          for(let x=0;x<w;x++){let sum=0;for(let k=lo;k<=hi;k++)sum+=src[(y+k)*w+x]*weights[k+r];out[y*w+x]=sum;}
        }
      }else{
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          let sum=0;const lo=Math.max(-r,-x),hi=Math.min(r,w-1-x);
          for(let k=lo;k<=hi;k++)sum+=src[y*w+x+k]*weights[k+r];out[y*w+x]=sum;
        }
      }
      return out;
    }
    return pass(pass(src,sigmaX,false),sigmaY,true);
  }
  function kernel(d,s){
    const r=Math.max(1,Math.ceil(4*s)),k=[];
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
      const v=d*Math.exp(-(x*x+y*y)/(2*s*s));
      k.push({x,y,v,b:-Math.expm1(-v)});
    }
    return k;
  }
  function random(seed){let x=seed>>>0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return ((x>>>0)+.5)/4294967296;}}
  // Exact Poisson sampling via inter-arrival exponential waiting times.
  function poisson(lambda,rng){let sum=0,n=0;while((sum-=Math.log(rng()))<=lambda)n++;return n;}

  function clusterKernel(K,k,r){
    const shifts=[[0,0,1-r],[1,0,r/4],[-1,0,r/4],[0,1,r/4],[0,-1,r/4]];
    const map=new Map();
    for(const a of K)for(const [dx,dy,p] of shifts){
      const x=a.x+dx,y=a.y+dy,key=x+","+y;
      let cell=map.get(key);
      if(!cell){cell={x,y,u:0};map.set(key,cell);}
      cell.u+=p*a.b;
    }
    return [...map.values()].map(a=>({x:a.x,y:a.y,b:-Math.expm1(k*Math.log1p(-a.u))}));
  }
  function accumulateClusters(parents,children,r,rng,out){
    // Sample the child displacements conditional on each shared parent count.
    // No post-render noise. Particles crossing the finite image boundary leave it.
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const n=parents[y*W+x]*children;
      for(let j=0;j<n;j++){
        const u=rng();
        let xx=x,yy=y;
        if(u<r){
          const d=Math.floor(u/r*4);
          if(d===0)xx++;else if(d===1)xx--;else if(d===2)yy++;else yy--;
        }
        if(xx>=0&&xx<W&&yy>=0&&yy<H)out[yy*W+xx]++;
      }
    }
  }
  function resample(src){
    const out=new Float32Array(W*H);
    for(let y=0;y<H;y++){
      const fy=Math.max(0,Math.min(LH-1,(y+.5)*LH/H-.5)),y0=Math.floor(fy),y1=Math.min(LH-1,y0+1),dy=fy-y0;
      for(let x=0;x<W;x++){
        const fx=Math.max(0,Math.min(LW-1,(x+.5)*LW/W-.5)),x0=Math.floor(fx),x1=Math.min(LW-1,x0+1),dx=fx-x0;
        out[y*W+x]=(src[y0*LW+x0]*(1-dx)+src[y0*LW+x1]*dx)*(1-dy)+(src[y1*LW+x0]*(1-dx)+src[y1*LW+x1]*dx)*dy;
      }
    }return out;
  }
  let cachedKey=null,cachedRate=null;
  self.onmessage=({data:{id,p,source,key,config}})=>{
    try{
      const alpha=new Float32Array(source);
      const calibrationArea=kernel(config.particleDepth,config.particleSigma).reduce((s,k)=>s+k.b,0);
      if(key!==cachedKey){
        const a=new Float32Array(LW*LH);
        for(const [sigma,aspect,gain] of config.populations){
          const f=blur(alpha,LW,LH,sigma*p.spread/2,sigma*aspect*p.spread*p.direction/2);
          for(let i=0;i<a.length;i++)a[i]+=f[i]*gain/calibrationArea;
        }
        cachedRate=resample(a);cachedKey=key;
      }
      
      const rng=random(p.seed),K=kernel(p.depth,p.footprint);
      const children=Number(p.children),share=p.clusterShare/100,r=p.displacement/100;
      const B=clusterKernel(K,children,r);
      const baseClusterArea=clusterKernel(kernel(config.particleDepth,config.particleSigma),children,r).reduce((s,k)=>s+k.b,0);
      const arrivals=new Float32Array(W*H),parents=new Float32Array(W*H),pixels=new Uint8ClampedArray(W*H*4);
      const expected=p.view==="mean";
      let count=0,mean=0;
      for(let i=0;i<arrivals.length;i++){
        const rate=cachedRate[i]*p.dose;
        const singles=rate*(1-share),clusters=rate*share*calibrationArea/baseClusterArea;
        arrivals[i]=expected?singles:poisson(singles,rng);
        parents[i]=expected?clusters:(share>0?poisson(clusters,rng):0);
        count+=arrivals[i]+parents[i]*children;
      }
      if(!expected&&share>0)accumulateClusters(parents,children,r,rng,arrivals);
      // The sampled image sums child optical depths. The expectation instead
      // sums the single and cluster parent Laplace cumulants.
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        let tau=0;
        for(const k of K){
          const xx=x-k.x,yy=y-k.y;
          if(xx>=0&&xx<W&&yy>=0&&yy<H)tau+=arrivals[yy*W+xx]*(expected?k.b:k.v);
        }
        if(expected&&share>0)for(const k of B){
          const xx=x-k.x,yy=y-k.y;
          if(xx>=0&&xx<W&&yy>=0&&yy<H)tau+=parents[yy*W+xx]*k.b;
        }
        const v=1+(p.paper-1)*Math.exp(-tau);
        mean+=v;
        const j=(y*W+x)*4;
        pixels[j]=pixels[j+1]=pixels[j+2]=v;pixels[j+3]=255;
      }
      self.postMessage({id,pix:pixels.buffer,count,mean:mean/(W*H)},[pixels.buffer]);
    }catch(e){self.postMessage({id,error:String(e)});}
  };
}

return Object.freeze({
  parameters,exports:["png"],
  create({stage,signal,invalidate}){
    const doc=stage.ownerDocument,canvas=doc.createElement("canvas");
    canvas.width=W;canvas.height=H;canvas.setAttribute("aria-label","Experimental pigment deposition");
    stage.append(canvas);
    const ctx=canvas.getContext("2d",{alpha:false});
    const mask=doc.createElement("canvas");mask.width=W;mask.height=H;
    const m=mask.getContext("2d",{willReadFrequently:true});
    const small=doc.createElement("canvas");small.width=W/2;small.height=H/2;
    const sm=small.getContext("2d",{willReadFrequently:true});
    let family;
function drawMask(p){m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,W,H);const text=p.text;if(!text.trim())return;
 const base=240;m.font=`${p.weight} ${base}px ${family}`;m.textBaseline='alphabetic';m.textAlign='left';if('letterSpacing' in m)m.letterSpacing=`${base*p.tracking/100}px`;
 const t=m.measureText(text),left=-t.actualBoundingBoxLeft,right=t.actualBoundingBoxRight,top=-t.actualBoundingBoxAscent,bottom=t.actualBoundingBoxDescent;const gw=Math.max(1,right-left),gh=Math.max(1,bottom-top);
 // Width and height independently fitted; each word still comes from real font glyphs.
 const sx=W*p.width/100/gw,sy=H*p.height/100/gh;m.setTransform(sx,0,0,sy,W*p.cx/100-(left+right)*sx/2,H*p.cy/100-(top+bottom)*sy/2);m.fillStyle='#fff';m.strokeStyle='#fff';m.lineJoin='round';m.fillText(text,0,0);
 if(p.stroke>0){m.lineWidth=2*p.stroke/Math.sqrt(sx*sy);m.strokeText(text,0,0);}else if(p.stroke<0){m.globalCompositeOperation='destination-out';m.lineWidth=-2*p.stroke/Math.sqrt(sx*sy);m.strokeText(text,0,0);m.globalCompositeOperation='source-over';}m.setTransform(1,0,0,1,0,0);
}

    const url=URL.createObjectURL(new Blob(["("+depositionWorker.toString()+")()"],{type:"text/javascript"}));
    let worker;try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
    let revision=0,shown=0,busy=false,pending=null,waiters=[],lastKey=null,disposed=false,error=null;
    function reject(e){error=e;for(const w of waiters.splice(0))w.reject(e);}
    function finish(id){
      shown=id;canvas.dataset.renderRevision=String(id);
      for(const w of waiters.splice(0))w.resolve();
    }
    function legacyDust(p){
      // Retained independently from the archived substrate model.
      let x=(p.seed^0xafd21c43)>>>0||1;
      const rand=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};
      for(let i=0;i<Math.round(p.dust);i++){
        const x=rand()*W,y=rand()*H,sz=.35+Math.pow(rand(),1.7)*3.25,ang=rand()*Math.PI*2,st=.32+rand()*.78;
        ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(1,st);
        ctx.fillStyle=`rgba(15,15,12,${.08+Math.pow(rand(),1.45)*.82})`;ctx.beginPath();
        const n=4+Math.floor(rand()*5);
        for(let k=0;k<n;k++){const a=k/n*Math.PI*2,r=sz*(.45+rand()*.75);k?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
        ctx.closePath();ctx.fill();ctx.restore();
      }
    }
    let active;
    function dispatch(){
      if(busy||!pending||disposed||error)return;
      const {id,p}=pending;pending=null;active={id,p};
      family='"'+p.font.replace(/["\\\n\r]/g,'')+'", sans-serif';drawMask(p);
      if(p.view==="mask"){
        ctx.fillStyle="#111";ctx.fillRect(0,0,W,H);ctx.drawImage(mask,0,0);finish(id);return;
      }
      sm.clearRect(0,0,W/2,H/2);sm.drawImage(mask,0,0,W/2,H/2);
      const data=sm.getImageData(0,0,W/2,H/2).data,a=new Float32Array(W*H/4);
      for(let i=0;i<a.length;i++)a[i]=data[4*i+3]/255;
      const key=JSON.stringify([p.text,p.font,p.weight,p.width,p.height,p.cx,p.cy,p.tracking,p.stroke,p.spread,p.direction]);
      busy=true;worker.postMessage({id,p,source:a.buffer,key,config},[a.buffer]);
    }
    worker.onmessage=({data:d})=>{
      if(disposed)return;busy=false;
      if(d.error){reject(Error(d.error));return;}
      if(d.id===revision){
        ctx.putImageData(new ImageData(new Uint8ClampedArray(d.pix),W,H),0,0);
        legacyDust(active.p);
        canvas.dataset.particleCount=String(Math.round(d.count));
        canvas.dataset.mean=String(d.mean);finish(d.id);
      }
      dispatch();
    };
    worker.onerror=e=>reject(Error(e.message||"Worker failed"));
    function render({parameters:p}){
      if(error)throw error;
      const key=JSON.stringify(p);
      if(key===lastKey)return;lastKey=key;
      pending={id:++revision,p:{...p}};dispatch();
    }
    doc.fonts?.ready.then(()=>{if(!signal.aborted){lastKey=null;invalidate();}});
    return {render,async export(format){
      if(format!=="png")throw Error("Unsupported export format");
      do{if(error)throw error;if(shown===revision&&shown>0)break;
        await new Promise((resolve,reject)=>waiters.push({resolve,reject}));}while(shown!==revision);
      return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("PNG export failed")),"image/png"));
    },dispose(){disposed=true;worker.terminate();reject(Error("Disposed"));}};
  }
});
})();
