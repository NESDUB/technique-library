/* Spectral Diffusion Typography. Original numerical field and material model,
 * migrated to the instance-scoped specimen lifecycle. */
const spectralDiffusionTypography=(()=>{
const W=1810,H=620,QW=905,QH=310;
function spectralWorker(){
function clamp(x,a=0,b=1){return Math.max(a,Math.min(b,x))}
self.onmessage=({data:d})=>{let start=performance.now(),{id,p,seed,view,w,h,W,H,stops,colors}=d,mask=new Float32Array(d.mask),field=view==='mask'?mask:spatialGaussianDiffusion(mask,w,h,W,p);let state=seed>>>0||1;function rnd(){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296}function norm(){return (rnd()+rnd()+rnd()+rnd()-2)*1.73205}const lut=new Float32Array(4096*3);for(let i=0,j=0;i<4096;i++){let t=i/4095;while(j<stops.length-2&&t>stops[j+1])j++;let f=(t-stops[j])/(stops[j+1]-stops[j]);for(let k=0;k<3;k++)lut[i*3+k]=colors[j][k]*(1-f)+colors[j+1][k]*f}const pix=new Uint8ClampedArray(W*H*4);for(let y=0;y<H;y++){let sy=y*h/H,iy=Math.min(h-2,Math.floor(sy)),fy=sy-iy;for(let x=0;x<W;x++){let sx=x*w/W,ix=Math.min(w-2,Math.floor(sx)),fx=sx-ix,k=iy*w+ix;let c=(field[k]*(1-fx)+field[k+1]*fx)*(1-fy)+(field[k+w]*(1-fx)+field[k+w+1]*fx)*fy;c=clamp(c*(view==='mask'?1:p.gain));let i=(y*W+x)*4;if(view!=='heat'){let v=255*(1-c);pix[i]=pix[i+1]=pix[i+2]=v}else{let n=norm(),noiseWeight=Math.sqrt(clamp(c*8))*Math.sqrt(Math.max(.12,1-c));let v=clamp(c+n*p.grain*noiseWeight),idx=Math.round(v*4095)*3;let grain=norm()*(p.paperGrain+(4+80*p.grain)*noiseWeight);for(let k=0;k<3;k++)pix[i+k]=lut[idx+k]+(p.paper-248)*(1-clamp(v*10))+grain}pix[i+3]=255}}
// A seeded spatial point process, with clustered micro-particles, generates paper contamination.
if(view==='heat'){let clusters=Array.from({length:95},()=>[rnd()*W,rnd()*H,5+rnd()*40]);for(let n=0;n<p.flecks;n++){let x=rnd()*W,y=rnd()*H;if(rnd()<p.cluster){let a=clusters[Math.floor(rnd()*clusters.length)];x=a[0]+norm()*a[2];y=a[1]+norm()*a[2]}let radius=.22+Math.pow(rnd(),5)*1.9,aspect=.5+rnd()*.8,opacity=.12+Math.pow(rnd(),2)*.7;for(let yy=Math.floor(y-radius-1);yy<=Math.ceil(y+radius+1);yy++)for(let xx=Math.floor(x-radius-1);xx<=Math.ceil(x+radius+1);xx++){if(xx<0||xx>=W||yy<0||yy>=H)continue;let dist=Math.hypot((xx+.5-x)/aspect,yy+.5-y),a=clamp(radius+.45-dist)*opacity,i=(yy*W+xx)*4;for(let k=0;k<3;k++)pix[i+k]*=1-a}}}
self.postMessage({id,ms:performance.now()-start,pix:pix.buffer},[pix.buffer])}}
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
];
return Object.freeze({
  parameters,
  exports:["png"],
  create({stage,signal,invalidate}){
    const doc=stage.ownerDocument;
    const canvas=doc.createElement("canvas");canvas.width=W;canvas.height=H;
    canvas.setAttribute("aria-label","Spectral Diffusion Typography");
    stage.append(canvas);
    const ctx=canvas.getContext("2d");
    const mask=doc.createElement("canvas");mask.width=QW;mask.height=QH;
    const mc=mask.getContext("2d",{willReadFrequently:true});
    const source=[gaussianBlurFloat32.toString(),spatialGaussianDiffusion.toString(),"("+spectralWorker.toString()+")()"].join("\n");
    const url=URL.createObjectURL(new Blob([source],{type:"text/javascript"}));
    let worker;
    try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
    let revision=0,shown=0,busy=false,pending=null,disposed=false,failed=null,waiters=[];
    function rejectAll(error){for(const waiter of waiters.splice(0))waiter.reject(error);}
    function dispatch(){
      if(busy||disposed||failed||!pending)return;
      const {id,p}=pending;pending=null;busy=true;
      const a=rasterizeFittedGlyphMask(mc,QW,QH,p);
      worker.postMessage({id,p,seed:p.seed>>>0,view:p.view,w:QW,h:QH,W,H,stops:pigmentSpectrum.stops,colors:pigmentSpectrum.colors,mask:a.buffer},[a.buffer]);
    }
    worker.onmessage=({data:d})=>{
      if(disposed)return;
      busy=false;
      if(d.id===revision){
        ctx.putImageData(new ImageData(new Uint8ClampedArray(d.pix),W,H),0,0);shown=d.id;
        for(const waiter of waiters.splice(0))waiter.resolve();
      }
      dispatch();
    };
    worker.onerror=e=>{busy=false;failed=new Error(e.message||"Diffusion worker failed");rejectAll(failed);};
    function render({parameters:p}){
      if(failed)throw failed;
      pending={id:++revision,p:{...p}};dispatch();
    }
    function ready(){
      if(disposed)return Promise.reject(Error("Renderer disposed"));
      if(failed)return Promise.reject(failed);
      if(shown===revision&&shown>0)return Promise.resolve();
      return new Promise((resolve,reject)=>waiters.push({resolve,reject}));
    }
    doc.fonts?.ready.then(()=>{if(!signal.aborted)invalidate();});
    return {render,async export(format){
      if(format!=="png")throw Error("Unsupported export format");
      // Await the latest visible generation, not a superseded worker response.
      do{await ready();}while(shown!==revision);
      return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("PNG export failed")),"image/png"));
    },dispose(){disposed=true;pending=null;worker.terminate();rejectAll(Error("Renderer disposed"));}};
  }
});
})();
