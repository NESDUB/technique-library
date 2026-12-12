/* Static specimen; no timeline or inferred motion. */
const deformedLatticeHalftone=(()=>{
  const config=deformedLatticeCalibration;
  const [W,H]=config.size;
  const policy=createRasterResolutionPolicy(W,H,{previewScale:2,previewSamples:1,exportScales:[2,3,4],exportSamples:1,defaultExport:4});
  const parameters=[
    ...[["warp","Deformation",0,1.5,.01,1],["pitch","Dot pitch",.6,1.8,.01,1],
      ["width","Line width",.5,1.8,.01,1],["gain","Intensity",.3,1.8,.01,1],
      ["dot","Dot radius",.5,1.5,.01,1],["grain","Substrate grain",0,2,.01,1],
      ["seed","Seed",0,9999,1,71]].map(([id,label,min,max,step,value])=>({
        id,label,type:"number",min,max,step,default:value,decimals:step===1?0:2,group:"Field / material"})),
    createRasterExportParameter(policy)
  ];
  return Object.freeze({parameters,exports:["png"],create({stage}){
    const doc=stage.ownerDocument,canvas=doc.createElement("canvas");
    canvas.setAttribute("aria-label","Deformed Lattice Halftone");stage.append(canvas);
    const code=[cubicSplineBasis,contractSplineRow,evaluateSplineRow,periodicGridResponse,renderFixedScreenHalftone]
      .map(f=>f.toString()).join("\n")+`\nself.onmessage=({data})=>{try{
      const r=renderFixedScreenHalftone(data.config,data.options,data.scale);
      self.postMessage({id:data.id,...r},[r.pix.buffer]);
    }catch(e){self.postMessage({id:data.id,error:String(e)});}}`;
    const url=URL.createObjectURL(new Blob([code],{type:"text/javascript"}));
    let worker;try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
    let active=null,pending=null,queue=[],serial=0,latest=null,key="",disposed=false,failed=null;
    function fail(error){
      failed=error;active?.reject(error);pending?.reject(error);
      for(const job of queue)job.reject(error);
      active=pending=null;queue=[];
      if(!disposed)canvas.dataset.renderError=error.message;
    }
    function dispatch(){
      if(active||disposed||failed)return;
      const job=queue.shift()||pending;if(!job)return;
      if(job===pending)pending=null;active=job;
      try{worker.postMessage({id:job.id,config,options:job.frame.options,scale:job.size.scale});}
      catch(e){fail(e);}
    }
    worker.onmessage=({data:r})=>{
      if(disposed||!active||r.id!==active.id)return;
      const job=active;active=null;
      try{
        if(r.error)throw Error(r.error);
        if(job.target!==canvas||job.frame.key===latest.key){
          if(r.width!==job.size.width||r.height!==job.size.height)throw Error("Unexpected render dimensions");
          job.target.getContext("2d").putImageData(new ImageData(r.pix,r.width,r.height),0,0);
          if(job.target===canvas)canvas.dataset.renderRevision=String(job.id);
        }
        job.resolve();dispatch();
      }catch(e){job.reject(e);fail(e);}
    };
    worker.onerror=e=>fail(Error(e.message||"Field worker failed"));
    const hd=createRasterRenderPipeline({canvas,policy,draw(target,frame,size){
      if(disposed||failed)return Promise.reject(failed||Error("Renderer disposed"));
      return new Promise((resolve,reject)=>{
        const job={id:++serial,target,frame,size,resolve,reject};
        if(target===canvas){pending?.resolve();pending=job;}else queue.push(job);
        dispatch();
      });
    }});
    return {render({parameters:p}){
      const {exportResolution,...options}=p;
      const next=JSON.stringify(options);
      latest=Object.freeze({options:Object.freeze(options),key:next,exportResolution});
      if(next===key)return;key=next;
      hd.renderPreview(latest).catch(e=>{if(!disposed)canvas.dataset.renderError=e.message;});
    },export(format){
      if(format!=="png")throw Error("Unsupported export format");
      return hd.exportPNG(latest,latest.exportResolution);
    },dispose(){
      disposed=true;worker.terminate();fail(Error("Renderer disposed"));
      canvas.width=canvas.height=0;latest=null;
    }};
  }});
})();
