/* Logical dimensions, output pixels and sampling are independent. */
function createRasterResolutionPolicy(W,H,{previewScale=4,previewSamples=3,exportScales=[4,6,8],exportSamples=2,defaultExport=8}={}){
  const positiveInt=n=>Number.isSafeInteger(n)&&n>0;
  if(![W,H,previewScale,previewSamples,exportSamples,...exportScales].every(positiveInt)
      ||new Set(exportScales).size!==exportScales.length||!exportScales.includes(defaultExport))
    throw Error("Invalid raster resolution policy");
  const dimensions=(scale,samples)=>Object.freeze({scale,samples,width:W*scale,height:H*scale,sampleWidth:W*scale*samples,sampleHeight:H*scale*samples});
  const choices=Object.freeze(exportScales.map(scale=>Object.freeze({value:String(scale),label:`${W*scale} × ${H*scale}`})));
  return Object.freeze({
    preview:dimensions(previewScale,previewSamples),
    choices,defaultExport:String(defaultExport),
    export(value){
      const scale=Number(value);
      if(!exportScales.includes(scale))throw Error("Unsupported export resolution");
      return dimensions(scale,exportSamples);
    }
  });
}

/* Default HD raster pipeline. Drawing remains a specimen responsibility.
   The caller owns frame snapshots, scheduling and simulation state. */
function createRasterExportParameter(policy){
  return {id:"exportResolution",label:"PNG resolution",type:"enum",
    default:policy.defaultExport,options:policy.choices,group:"Output"};
}
function createRasterRenderPipeline({canvas,policy,draw}){
  if(!canvas?.ownerDocument||typeof draw!=="function"||!policy?.preview)
    throw Error("Invalid raster pipeline");
  function evaluate(target,frame,size){
    if(target.width!==size.width)target.width=size.width;
    if(target.height!==size.height)target.height=size.height;
    return draw(target,frame,size);
  }
  return Object.freeze({
    renderPreview(frame){return evaluate(canvas,frame,policy.preview);},
    async exportPNG(frame,value=policy.defaultExport){
      const size=policy.export(value);
      const target=canvas.ownerDocument.createElement("canvas");
      try{
        await evaluate(target,frame,size);
        return await new Promise((resolve,reject)=>target.toBlob(
          blob=>blob?resolve(blob):reject(Error("PNG export failed")),"image/png"));
      }finally{target.width=target.height=0;}
    }
  });
}
