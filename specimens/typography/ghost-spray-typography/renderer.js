/* Ghost Spray Typography — accepted clustered optical-deposition specimen. */
const ghostSprayTypography=(()=>{
const W=1814,H=956;
const config=clusteredPigmentProfile;
const quality=createRasterResolutionPolicy(W,H,{previewScale:1,previewSamples:1,exportScales:[1],exportSamples:1,defaultExport:1});
const parameters=[{"id": "text", "label": "Text", "type": "text", "default": "ghost"}, {"id": "font", "label": "Typeface", "type": "enum", "default": "Roboto", "options": ["Roboto", "Arial", "Inter", "Helvetica", "Georgia", "Courier New"]}, {"id": "weight", "label": "Weight", "type": "enum", "default": "500", "options": ["300", "400", "500", "600", "700", "800", "900"]}, {"id": "view", "label": "Model output", "type": "enum", "default": "particles", "options": [{"value": "particles", "label": "Particle deposition"}, {"value": "mean", "label": "Expected transmission"}, {"value": "mask", "label": "Glyph source"}]}, {"id": "width", "label": "Ink width", "type": "number", "default": 82.65, "min": 10, "max": 95, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "height", "label": "Ink height", "type": "number", "default": 60.62, "min": 10, "max": 90, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "cx", "label": "Horizontal center", "type": "number", "default": 49.65, "min": 15, "max": 85, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "cy", "label": "Vertical center", "type": "number", "default": 55.41, "min": 15, "max": 85, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "tracking", "label": "Tracking", "type": "number", "default": -5.65, "min": -15, "max": 25, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "stroke", "label": "Stroke correction", "type": "number", "default": 0.13, "min": -15, "max": 25, "step": 0.01, "group": "Typography", "unit": "", "decimals": 2}, {"id": "dose", "label": "Arrival dose", "type": "number", "default": 1, "min": 0, "max": 2, "step": 0.01, "group": "Deposition", "unit": "", "decimals": 2}, {"id": "depth", "label": "Particle optical depth", "type": "number", "default": config.particleDepth, "min": 0.01, "max": 0.5, "step": 0.001, "group": "Deposition", "unit": "", "decimals": 3}, {"id": "footprint", "label": "Particle spread", "type": "number", "default": config.particleSigma, "min": 0.15, "max": 1.2, "step": 0.001, "group": "Deposition", "unit": " px", "decimals": 3}, {"id": "spread", "label": "Dispersion scale", "type": "number", "default": 1, "min": 0.25, "max": 2, "step": 0.01, "group": "Deposition", "unit": "", "decimals": 2}, {"id": "direction", "label": "Vertical dispersion multiplier", "type": "number", "default": 1, "min": 0.5, "max": 2, "step": 0.01, "group": "Deposition", "unit": "", "decimals": 2}, {"id": "seed", "label": "Seed", "type": "number", "default": 2654677362, "min": 0, "max": 4294967295, "step": 1, "group": "Material", "unit": "", "decimals": 0}, {"id": "paper", "label": "Paper brightness", "type": "number", "default": 247, "min": 200, "max": 255, "step": 1, "group": "Material", "unit": "", "decimals": 0}, {"id": "dust", "label": "Legacy substrate flecks", "type": "number", "default": 0, "min": 0, "max": 5000, "step": 1, "group": "Material", "unit": "", "decimals": 0}, {"id": "clusterShare", "label": "Cluster attenuation share", "type": "number", "default": config.clusterShare, "min": 0, "max": 100, "step": 1, "decimals": 0, "unit": "%", "group": "Clustering"}, {"id": "children", "label": "Particles per cluster", "type": "enum", "default": config.children, "options": ["2", "4", "8"], "group": "Clustering"}, {"id": "displacement", "label": "Child displacement probability", "type": "number", "default": config.displacement, "min": 0, "max": 100, "step": 1, "decimals": 0, "unit": "%", "group": "Clustering"}];

function depositionWorker(){
  const W=1814,H=956,LW=907,LH=478;
  // Explicit finite Gaussian convolution, zero extension, normalized kernels.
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
      const calibrationArea=opticalFootprintArea(config.particleDepth,config.particleSigma);
      if(key!==cachedKey){
        const a=new Float32Array(LW*LH);
        for(const [sigma,aspect,gain] of config.populations){
          const f=gaussianBlurFloat32(alpha,LW,LH,sigma*p.spread/2,sigma*aspect*p.spread*p.direction/2,4);
          for(let i=0;i<a.length;i++)a[i]+=f[i]*gain/calibrationArea;
        }
        cachedRate=resample(a);cachedKey=key;
      }
      
      const {pixels,count,mean}=depositClusteredOpticalField(cachedRate,W,H,p,config);
      self.postMessage({id,pix:pixels.buffer,count,mean},[pixels.buffer]);
    }catch(e){self.postMessage({id,error:String(e)});}
  };
}

return Object.freeze({
  parameters,exports:["png"],
  create({stage,signal,invalidate}){
    const doc=stage.ownerDocument,canvas=doc.createElement("canvas");
    canvas.setAttribute("aria-label","Ghost Spray Typography");stage.append(canvas);
    function targetEngine(canvas){
    const ctx=canvas.getContext("2d",{alpha:false});
    const mask=doc.createElement("canvas");mask.width=W;mask.height=H;
    const m=mask.getContext("2d",{willReadFrequently:true});
    const small=doc.createElement("canvas");small.width=W/2;small.height=H/2;
    const sm=small.getContext("2d",{willReadFrequently:true});
    let family;

    const url=URL.createObjectURL(new Blob([[createGaussianKernel.toString(),gaussianBlurFloat32.toString(),createXorshift32.toString(),opticalFootprint.toString(),opticalFootprintArea.toString(),depositClusteredOpticalField.toString(),"("+depositionWorker.toString()+")()"].join("\n")],{type:"text/javascript"}));
    let worker;try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
    let revision=0,shown=0,busy=false,pending=null,waiters=[],lastKey=null,fontEpoch=0,disposed=false,error=null;
    function reject(e){error=e;for(const w of waiters.splice(0))w.reject(e);}
    function finish(id){
      shown=id;canvas.dataset.renderRevision=String(id);
      for(const w of waiters.splice(0))w.resolve();
    }
    function legacyDust(p){
      // Retained independently from the archived substrate model.
      const rand=createXorshift32(p.seed^0xafd21c43,0);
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
      family='"'+p.font.replace(/["\\\n\r]/g,'')+'", sans-serif';drawAspectFittedTextMask(m,W,H,p,family);
      if(p.view==="mask"){
        ctx.fillStyle="#111";ctx.fillRect(0,0,W,H);ctx.drawImage(mask,0,0);finish(id);return;
      }
      sm.clearRect(0,0,W/2,H/2);sm.drawImage(mask,0,0,W/2,H/2);
      const data=sm.getImageData(0,0,W/2,H/2).data,a=new Float32Array(W*H/4);
      for(let i=0;i<a.length;i++)a[i]=data[4*i+3]/255;
      const key=JSON.stringify([p.text,p.font,p.weight,p.width,p.height,p.cx,p.cy,p.tracking,p.stroke,p.spread,p.direction,fontEpoch]);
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
      try{dispatch();}catch(e){reject(e);}
    };
    worker.onerror=e=>reject(Error(e.message||"Worker failed"));
    function render({parameters:p}){
      if(error)throw error;
      const key=JSON.stringify(p);
      if(key===lastKey)return;lastKey=key;
      pending={id:++revision,p:{...p}};try{dispatch();}catch(e){reject(e);}
    }

    function ready(){
      if(disposed)return Promise.reject(Error("Renderer disposed"));
      if(error)return Promise.reject(error);
      if(shown===revision&&shown>0)return Promise.resolve();
      return new Promise((resolve,reject)=>waiters.push({resolve,reject}));
    }
    return {render,async ready(){
      do{await ready();}while(shown!==revision);
    },fontChanged(){fontEpoch++;lastKey=null;},dispose(){
      disposed=true;pending=null;worker.terminate();reject(Error("Renderer disposed"));
      mask.width=mask.height=small.width=small.height=0;
    }};

    }
    const preview=targetEngine(canvas),exports=new Set();
    let latest=null;
    const hd=createRasterRenderPipeline({canvas,policy:quality,async draw(target,frame){
      if(target===canvas){preview.render(frame);return preview.ready();}
      const engine=targetEngine(target);exports.add(engine);
      try{engine.render(frame);await engine.ready();}
      finally{if(exports.delete(engine))engine.dispose();}
    }});
    doc.fonts?.ready.then(()=>{if(!signal.aborted){preview.fontChanged();invalidate();}});
    return {render(frame){
      latest=frame;
      hd.renderPreview(frame).catch(e=>{if(!signal.aborted)canvas.dataset.renderError=e.message;});
    },export(format){
      if(format!=="png")throw Error("Unsupported export format");
      return hd.exportPNG(latest);
    },dispose(){
      preview.dispose();for(const engine of exports)engine.dispose();exports.clear();
      canvas.width=canvas.height=0;latest=null;
    }};
  }
});
})();
