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
