/* Spectral Diffusion Typography — HD scalar-field evaluation. */
const spectralDiffusionTypography=(()=>{
const W=1810,H=620;
// Intrinsic 1810×620 calibration: bounded scalar-field sampling, not
// the 600×450 geometry preset. Continuous field interpolation supplies coverage.
const quality=createRasterResolutionPolicy(W,H,{previewScale:2,previewSamples:1,exportScales:[2,3,4],exportSamples:1,defaultExport:4});
function spectralHDWorker(){
  const LW=1810,LH=620;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  function sample(a,w,h,x,y){
    x=clamp(x,0,w-1);y=clamp(y,0,h-1);
    const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
    const j=iy*w+ix,k=iy*w+Math.min(w-1,ix+1),d=Math.min(h-1,iy+1)*w;
    return (a[j]*(1-fx)+a[k]*fx)*(1-fy)+(a[d+ix]*(1-fx)+a[d+Math.min(w-1,ix+1)]*fx)*fy;
  }
  self.onmessage=({data:d})=>{
    try{
      const {id,p,w,h,W,H,stops,colors}=d;
      const start=performance.now(),mask=new Float32Array(d.mask);
      const field=p.view==="mask"?mask:spatialGaussianDiffusion(mask,w,h,LW,p);
      const pix=new Uint8ClampedArray(W*H*4);
      const heat=p.view==="heat",rnd=createXorshift32(p.seed,0);
      const norm=()=>(rnd()+rnd()+rnd()+rnd()-2)*1.73205;
      // Same seeded lattice and draw order as the calibrated material.
      // Bilinear interpolation makes these fixed-scale fields continuous.
      const pigment=heat?new Float32Array(LW*LH):null;
      const paper=heat?new Float32Array(LW*LH):null;
      const lut=new Float32Array(4096*3);
      if(heat){
        for(let i=0;i<pigment.length;i++){pigment[i]=norm();paper[i]=norm();}
        for(let i=0,j=0;i<4096;i++){
          const t=i/4095;
          while(j<stops.length-2&&t>stops[j+1])j++;
          const f=(t-stops[j])/(stops[j+1]-stops[j]);
          for(let k=0;k<3;k++)lut[i*3+k]=colors[j][k]*(1-f)+colors[j+1][k]*f;
        }
      }
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const c=clamp(sample(field,w,h,x*w/W,y*h/H)*(p.view==="mask"?1:p.gain)),i=4*(y*W+x);
        if(!heat){pix[i]=pix[i+1]=pix[i+2]=255*(1-c);}
        else{
          const lx=x*LW/W,ly=y*LH/H;
          const noiseWeight=Math.sqrt(clamp(c*8))*Math.sqrt(Math.max(.12,1-c));
          const v=clamp(c+sample(pigment,LW,LH,lx,ly)*p.grain*noiseWeight);
          const idx=Math.round(v*4095)*3;
          const grain=sample(paper,LW,LH,lx,ly)*(p.paperGrain+(4+80*p.grain)*noiseWeight);
          for(let k=0;k<3;k++)pix[i+k]=lut[idx+k]+(p.paper-248)*(1-clamp(v*10))+grain;
        }
        pix[i+3]=255;
      }
      if(heat){
        const clusters=Array.from({length:95},()=>[rnd()*LW,rnd()*LH,5+rnd()*40]);
        const sx=W/LW,sy=H/LH;
        for(let n=0;n<p.flecks;n++){
          let x=rnd()*LW,y=rnd()*LH;
          if(rnd()<p.cluster){const a=clusters[Math.floor(rnd()*clusters.length)];x=a[0]+norm()*a[2];y=a[1]+norm()*a[2];}
          const radius=.22+Math.pow(rnd(),5)*1.9,aspect=.5+rnd()*.8,opacity=.12+Math.pow(rnd(),2)*.7;
          for(let yy=Math.max(0,Math.floor((y-radius-1)*sy));yy<=Math.min(H-1,Math.ceil((y+radius+1)*sy));yy++){
            for(let xx=Math.max(0,Math.floor((x-radius-1)*sx));xx<=Math.min(W-1,Math.ceil((x+radius+1)*sx));xx++){
              const dist=Math.hypot(((xx+.5)/sx-x)/aspect,(yy+.5)/sy-y);
              const a=clamp(radius+.45-dist)*opacity,i=(yy*W+xx)*4;
              for(let k=0;k<3;k++)pix[i+k]*=1-a;
            }
          }
        }
      }
      self.postMessage({id,ms:performance.now()-start,pix:pix.buffer},[pix.buffer]);
    }catch(e){self.postMessage({id,error:String(e)});}
  };
}

const parameters=[
  {
    "id": "word",
    "label": "Text",
    "type": "text",
    "default": "GAUSSIAN"
  },
  {
    "id": "font",
    "label": "Typeface",
    "type": "enum",
    "default": "FreeSans",
    "options": [
      "FreeSans",
      "Arial",
      "Helvetica",
      "Roboto",
      "Inter",
      "Nimbus Sans",
      "DejaVu Sans",
      "Comfortaa",
      "Verdana",
      "Georgia",
      "Courier New",
      "sans-serif"
    ]
  },
  {
    "id": "weight",
    "label": "Weight",
    "type": "enum",
    "default": "700",
    "options": [
      "300",
      "400",
      "500",
      "600",
      "700",
      "800",
      "900"
    ]
  },
  {
    "id": "view",
    "label": "Display",
    "type": "enum",
    "default": "heat",
    "options": [
      {
        "value": "heat",
        "label": "Spectrum"
      },
      {
        "value": "field",
        "label": "Concentration"
      },
      {
        "value": "mask",
        "label": "Mask"
      }
    ]
  },
  {
    "id": "seed",
    "label": "Seed",
    "type": "number",
    "default": 51719,
    "min": 0,
    "max": 4294967295,
    "step": 1,
    "decimals": 0,
    "group": "Material"
  },
  {
    "id": "x",
    "label": "Horizontal position",
    "type": "number",
    "default": 0.49669161232179243,
    "min": 0.43,
    "max": 0.57,
    "step": 0.001,
    "decimals": 3,
    "group": "Composition"
  },
  {
    "id": "y",
    "label": "Vertical position",
    "type": "number",
    "default": 0.5169438120802466,
    "min": 0.4,
    "max": 0.6,
    "step": 0.001,
    "decimals": 3,
    "group": "Composition"
  },
  {
    "id": "width",
    "label": "Width",
    "type": "number",
    "default": 0.8348566925459784,
    "min": 0.35,
    "max": 0.93,
    "step": 0.001,
    "decimals": 3,
    "group": "Composition"
  },
  {
    "id": "height",
    "label": "Height",
    "type": "number",
    "default": 0.372103109586274,
    "min": 0.16,
    "max": 0.6,
    "step": 0.001,
    "decimals": 3,
    "group": "Composition"
  },
  {
    "id": "tracking",
    "label": "Tracking / em",
    "type": "number",
    "default": -0.04827052364232491,
    "min": -0.15,
    "max": 0.2,
    "step": 0.001,
    "decimals": 3,
    "group": "Composition"
  },
  {
    "id": "center",
    "label": "Core σ / px",
    "type": "number",
    "default": 8.520153097483124,
    "min": 1,
    "max": 35,
    "step": 0.1,
    "decimals": 3,
    "group": "Diffusion"
  },
  {
    "id": "edge",
    "label": "Outer σ / px",
    "type": "number",
    "default": 25.508542870525176,
    "min": 3,
    "max": 65,
    "step": 0.1,
    "decimals": 3,
    "group": "Diffusion"
  },
  {
    "id": "power",
    "label": "Exposure curvature",
    "type": "number",
    "default": 1.3587220159119946,
    "min": 0.4,
    "max": 5,
    "step": 0.01,
    "decimals": 3,
    "group": "Diffusion"
  },
  {
    "id": "axis",
    "label": "Exposure center",
    "type": "number",
    "default": 0.53,
    "min": 0.2,
    "max": 0.8,
    "step": 0.001,
    "decimals": 3,
    "group": "Diffusion"
  },
  {
    "id": "gain",
    "label": "Concentration",
    "type": "number",
    "default": 0.873050255447502,
    "min": 0.4,
    "max": 1.8,
    "step": 0.01,
    "decimals": 3,
    "group": "Diffusion"
  },
  {
    "id": "grain",
    "label": "Pigment grain",
    "type": "number",
    "default": 0.021,
    "min": 0,
    "max": 0.12,
    "step": 0.001,
    "decimals": 3,
    "group": "Material"
  },
  {
    "id": "paper",
    "label": "Paper brightness",
    "type": "number",
    "default": 249,
    "min": 225,
    "max": 255,
    "step": 1,
    "decimals": 0,
    "group": "Material"
  },
  {
    "id": "paperGrain",
    "label": "Paper grain",
    "type": "number",
    "default": 3.0,
    "min": 0,
    "max": 20,
    "step": 0.1,
    "decimals": 3,
    "group": "Material"
  },
  {
    "id": "flecks",
    "label": "Paper contamination",
    "type": "number",
    "default": 12000,
    "min": 0,
    "max": 13000,
    "step": 100,
    "decimals": 0,
    "group": "Material"
  },
  {
    "id": "cluster",
    "label": "Clustering",
    "type": "number",
    "default": 0.57,
    "min": 0,
    "max": 1,
    "step": 0.01,
    "decimals": 3,
    "group": "Material"
  }
,
  createRasterExportParameter(quality)
];
return Object.freeze({
  parameters,exports:["png"],
  create({stage,signal,invalidate}){
    const doc=stage.ownerDocument,canvas=doc.createElement("canvas");
    canvas.setAttribute("aria-label","Spectral Diffusion Typography");stage.append(canvas);
    const mask=doc.createElement("canvas"),mc=mask.getContext("2d",{willReadFrequently:true});
    const code=[createGaussianKernel,gaussianBlurFloat32FFT,spatialGaussianDiffusion,createXorshift32].map(f=>f.toString()).join("\n")+"\nconst gaussianBlurFloat32=gaussianBlurFloat32FFT;\n("+spectralHDWorker.toString()+")()";
    const url=URL.createObjectURL(new Blob([code],{type:"text/javascript"}));
    let worker;try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
    let active=null,pending=null,queue=[],serial=0,latest=null,disposed=false,failed=null,lastKey="",epoch=0;
    const abort=()=>new Error("Renderer disposed");
    function fail(e){
      failed=e;active?.reject(e);pending?.reject(e);for(const j of queue)j.reject(e);
      active=pending=null;queue=[];canvas.dataset.renderError=e.message;
    }
    function dispatch(){
      if(active||disposed||failed)return;
      const job=queue.shift()||pending;if(!job)return;
      if(job===pending)pending=null;active=job;
      try{
        const {size,p}=job;
        const fieldScale=p.view==="mask"?size.scale:size.scale/2;
        const w=Math.round(W*fieldScale),h=Math.round(H*fieldScale);
        mask.width=w;mask.height=h;
        const a=rasterizeFittedGlyphMask(mc,w,h,p);
        worker.postMessage({id:job.id,p,w,h,W:size.width,H:size.height,stops:pigmentSpectrum.stops,colors:pigmentSpectrum.colors,mask:a.buffer},[a.buffer]);
      }catch(e){fail(e);}
    }
    worker.onmessage=({data:d})=>{
      if(disposed||!active||d.id!==active.id)return;
      const job=active;active=null;
      if(d.error){job.reject(Error(d.error));fail(Error(d.error));return;}
      if(job.target!==canvas||job.frame.key===latest.key){
        job.target.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(d.pix),job.size.width,job.size.height),0,0);
        if(job.target===canvas){
          canvas.dataset.renderRevision=String(job.id);canvas.dataset.renderMs=String(Math.round(d.ms));
        }
      }
      job.resolve();dispatch();
    };
    worker.onerror=e=>fail(Error(e.message||"Diffusion worker failed"));
    const hd=createRasterRenderPipeline({canvas,policy:quality,draw(target,frame,size){
      if(disposed||failed)return Promise.reject(failed||abort());
      return new Promise((resolve,reject)=>{
        const job={id:++serial,target,frame,p:frame.p,size,resolve,reject};
        if(target===canvas){pending?.resolve();pending=job;}else queue.push(job);
        dispatch();
      });
    }});
    function render({parameters:p,reason}){
      if(failed)throw failed;
      const {exportResolution,...visual}=p;
      if(reason==="invalidate")epoch++;
      const key=JSON.stringify([visual,epoch]);
      latest=Object.freeze({p:Object.freeze({...visual}),exportResolution,key});
      // Export-only changes must not invalidate a pending preview.
      if(key===lastKey)return;
      lastKey=key;
      hd.renderPreview(latest).catch(e=>{if(!disposed)canvas.dataset.renderError=e.message;});
    }
    doc.fonts?.ready.then(()=>{if(!signal.aborted){epoch++;invalidate();}});
    return {render,export(format){
      if(format!=="png")throw Error("Unsupported export format");
      return hd.exportPNG(latest,latest.exportResolution);
    },dispose(){disposed=true;worker.terminate();fail(abort());mask.width=mask.height=0;canvas.width=canvas.height=0;}};
  }
});
})();
