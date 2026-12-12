/* Kinetic Editorial Typography — preserved case-specific choreography.
 * Derived from intelligence-stable-glyphs.html. No frame arrays, harness or clock implementation.
 */
const kineticEditorialTypography=(()=>{
// Native vector/text antialiasing; bounded playback pixel budget.
const quality=createRasterResolutionPolicy(960,540,{previewScale:2,previewSamples:1,exportScales:[2,4,6],exportSamples:1,defaultExport:4});
const SPEC={"duration":2.625,"fps":24,"width":960,"height":540,"grid":{"left":28,"right":932,"top":90,"row":80,"capHeight":59},"words":{"a":{"text":"A","x":28,"row":0,"start":0,"rate":24},"new":{"text":"NEW","x":932,"align":"right","row":0,"start":0.1675,"rate":8},"intelligence":{"text":"INTELLIGENCE","x":374,"row":1,"start":0.10118,"rate":20.125,"scramble":true,"lock":0.105},"has":{"text":"HAS","x":28,"row":2,"start":0.20917,"rate":16},"learned":{"text":"LEARNED","x":264,"row":2,"start":0.00083,"rate":12},"to":{"text":"TO","x":28,"row":3,"start":0.0425,"rate":6},"read":{"text":"READ","x":410,"row":3,"start":0.30781,"rate":6.625,"scramble":true,"lock":0.145},"too":{"text":"TOO","x":932,"align":"right","row":3,"start":0.08417,"rate":6}},"wave":{"intelligence":{"start":0.29,"speed":690,"width":534},"read":{"start":0.79,"speed":435,"width":525}},"eye":{"shape":[0.638147,0.808907,0.354864,0.797902,0.293218,0.517723,0.176153,0.328283],"x":202,"row":1,"width":102,"height":60,"recoil":[0.1596124997174292,12.129850252059823,0.25026001442232587,4.840138020920998,20.877565339518014],"fixations":[[0.333,0.417,0.37],[0.583,0.667,0.64],[0.833,0.917,0.492],[1.292,1.375,0.332],[1.792,1.917,0.631],[2.417,2.5,0.495]]},"seed":412,"motion":{"a":[[0,0,57,79,6,"attack"],[0.146,0,174,186,5.35],[0.521,0,26,27,12]],"learned":[[0.035,1,328,364,4.38],[0.146,2,254,267,4.45]],"to":[[0.075,2,96,107,10.07],[0.229,3,25,30,4.94]],"intelligence":[[0.12,2,452,491,6.67],[0.313,1,356,375,3.47]],"has":[[0.24,1,3,31,4.95],[0.646,2,null,31,4.95]],"new":[[0.2,1,693,701,12],[0.313,2,808,813,5],[0.479,0,616,619,5],[0.646,0,743,744,6]],"too":[[0.12,3,733,758,4.86]],"read":[[0.325,3,262,290,7],[0.479,3,397,416,3.27]]},"arrow":{"start":0.25,"from":158.8525966190719,"to":244.78996611855732,"rate":5.933251658108219,"attack":0.04706300226026409},"camera":{"start":2.375,"end":2.625,"amount":0.028,"power":2.7}};
const wordLimits={a:59,new:186,intelligence:558,has:164,learned:366,to:109,read:212,too:173};
const parameters=[
  {
    "id": "seed",
    "label": "Random seed",
    "type": "number",
    "default": 412,
    "min": 0,
    "step": 1,
    "decimals": 0,
    "group": "Temporal"
  },
  {
    "id": "rate",
    "label": "Scramble rate",
    "type": "number",
    "default": 24,
    "min": 8,
    "max": 48,
    "step": 1,
    "decimals": 0,
    "unit": " Hz",
    "group": "Temporal"
  },
  {
    "id": "font",
    "label": "Typeface",
    "type": "enum",
    "default": "Inter Display",
    "options": [
      "Inter Display",
      "Inter",
      "Arial",
      "Helvetica",
      "Roboto"
    ]
  },
  {
    "id": "weight",
    "label": "Weight",
    "type": "number",
    "default": 600,
    "min": 400,
    "max": 800,
    "step": 100,
    "decimals": 0,
    "group": "Typography"
  },
  {
    "id": "tracking",
    "label": "Tracking",
    "type": "number",
    "default": -0.04,
    "min": -0.09,
    "max": 0.04,
    "step": 0.005,
    "decimals": 3,
    "unit": " em",
    "group": "Typography"
  },
  {
    "id": "bg",
    "label": "Background hex",
    "type": "text",
    "default": "#f0f0ee",
    "group": "Material"
  },
  {
    "id": "ink",
    "label": "Ink hex",
    "type": "text",
    "default": "#1b1b19",
    "group": "Material"
  },
  {
    "id": "color",
    "label": "Spectral sweep",
    "type": "boolean",
    "default": true,
    "group": "Material"
  },
  {
    "id": "symbols",
    "label": "Symbols and microtext",
    "type": "boolean",
    "default": true,
    "group": "Material"
  }
,createRasterExportParameter(quality)];
return Object.freeze({
  parameters,
  timeline:{duration:SPEC.duration,seekable:true,loop:true},
  exports:["png"],
  create({stage,signal,invalidate}){
    const canvas=stage.ownerDocument.createElement("canvas");
    canvas.setAttribute("aria-label","Kinetic Editorial Typography");stage.append(canvas);
    function targetEngine(canvas){
    const ctx=canvas.getContext("2d",{alpha:false});
    const {clamp,lerp,ease,attackResponse}=analyticMotion;
    const {reveal}=seededCharacterResolution;
    const {applyFont,measure,glyphs,slotStates,drawSlots,clear}=createStableGlyphSlots(ctx);
    const position=(key,w,t)=>samplePhasedRowReflow(SPEC.motion[key],SPEC.grid,t);
    const validColor=(value,fallback)=>/^#[0-9a-f]{6}$/i.test(value)?value:fallback;
    let p;
function arrowPosition(t){
  const a=SPEC.arrow;
  return lerp(a.from,a.to,attackResponse(t-a.start,a.rate,a.attack));
}
const fontCache=new Map();
function typography(){
  const {font:family,weight,tracking}=p;
  const key=[family,weight,tracking].join('|');
  if(fontCache.has(key))return fontCache.get(key);
  ctx.font=`${weight} 100px "${family}", Arial, sans-serif`;
  const cap=ctx.measureText('H').actualBoundingBoxAscent||73;
  const size=100*SPEC.grid.capHeight/cap;
  const f={font:`${weight} ${size}px "${family}", Arial, sans-serif`,spacing:tracking*size,size};
  fontCache.set(key,f);return f;
}
function originalWordAt(key,w,t,stream,seed,rate,f){
  const text=reveal(w,t,stream,seed,rate);if(!text)return;
  const [anchor,y]=position(key,w,t);
  const full=measure(w.text,f),visible=measure(text,f);
  // Use native font metrics with a single slot-width constraint.
  // Reserve the final word width so scrambling cannot change the layout anchor.
  const fit=wordLimits[key]/Math.max(full,1);
  const scale=Math.min(fit,wordLimits[key]/Math.max(visible,1));
  const x=anchor;
  applyFont(f);const bearing=ctx.measureText(text).actualBoundingBoxLeft||0;
  ctx.save();ctx.translate(x+bearing*scale,y+SPEC.grid.capHeight);ctx.scale(scale,1);
  // The moving gradient is created in the same local space as the live text.
  ctx.fillStyle=p.ink;
  if(SPEC.wave[key]&&p.color&&t>=SPEC.wave[key].start)
    ctx.fillStyle=warmCoolSpectralSweep.fill(ctx,SPEC.wave[key],t,scale,p.ink);
  applyFont(f);glyphs(text,f,0,0);ctx.restore();
}

function wordAt(key,w,t,stream,seed,rate,f){
  if(!w.scramble)return originalWordAt(key,w,t,stream,seed,rate,f);
  const {layout,slots}=slotStates(w,t,stream,seed,rate,f,wordLimits[key]);
  if(!slots.length)return;
  const [anchor,y]=position(key,w,t),scale=layout.scale;
  ctx.save();
  ctx.translate(anchor+layout.bearing*scale,y+SPEC.grid.capHeight);
  ctx.scale(scale,1);
  ctx.fillStyle=p.ink;
  if(SPEC.wave[key]&&p.color&&t>=SPEC.wave[key].start)
    ctx.fillStyle=warmCoolSpectralSweep.fill(ctx,SPEC.wave[key],t,scale,p.ink);
  applyFont(f);
  if('letterSpacing' in ctx)ctx.letterSpacing='0px';
  drawSlots(slots,SPEC.wave[key]&&p.color&&t>=SPEC.wave[key].start
    ?(center,fit)=>warmCoolSpectralSweep.fill(ctx,SPEC.wave[key],t,scale,p.ink,center,fit):null);
  ctx.restore();
}
const outerLens=createPowerLens(.5,.5,SPEC.eye.shape[0]);
const innerLens=createPowerLens(SPEC.eye.shape[1]*.5,SPEC.eye.shape[2],SPEC.eye.shape[3]);
function eye(t){
  const e=SPEC.eye,[power,iw,ih,ip,rx,ry,px,py]=e.shape;
  // Continuous oscillator with an eased response envelope, no sampled gaze data.
  let gaze=.495;
  for(const [a,b,target] of e.fixations){
    if(t<a)break;
    gaze=lerp(gaze,target,ease(t,a,b));
  }
  const [amplitude,w,release,decay,w2]=e.recoil;
  const tilt=analyticMotion.recoil(t,amplitude,w,release,decay,w2,.62,.78);
  ctx.save();ctx.translate(e.x+28*tilt,SPEC.grid.top+e.row*SPEC.grid.row);ctx.scale(e.width,e.height);
  ctx.transform(1,tilt,0,1,0,-.5*tilt);
  ctx.fillStyle=p.ink;ctx.fill(outerLens);ctx.clip(outerLens);
  ctx.fillStyle=p.bg;ctx.fill(innerLens);
  ctx.fillStyle=p.ink;ctx.beginPath();ctx.ellipse(gaze,.5,rx,ry,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=p.bg;ctx.beginPath();ctx.ellipse(gaze,.5,px,py,0,0,Math.PI*2);ctx.fill();ctx.restore();
}
function arrow(t){
  if(t<.25)return;
  const x=arrowPosition(t);
  ctx.save();ctx.translate(x,330);ctx.strokeStyle=p.ink;ctx.lineWidth=9.6;ctx.lineJoin='miter';ctx.lineCap='butt';
  ctx.beginPath();ctx.moveTo(0,30);ctx.lineTo(53,30);ctx.moveTo(30,4);ctx.lineTo(57,30);ctx.lineTo(30,56);ctx.stroke();ctx.restore();
}
function footer(t){
  if(t<.65)return;
  ctx.save();ctx.fillStyle=p.ink;ctx.strokeStyle=p.ink;ctx.textAlign='center';ctx.textBaseline='middle';
  if('letterSpacing' in ctx)ctx.letterSpacing='0px';
  const n=Math.min(3,1+Math.floor((t-.65)*12));
  for(let j=0;j<n;j++){
    const x=39+j*19,y=439;
    ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(x,y,9.3,0,Math.PI*2);ctx.stroke();
    ctx.font='600 17px Arial,sans-serif';ctx.fillText('eve'[j],x,y+.2);
  }
  let remaining=Math.max(0,Math.floor((t-.70)*37));
  ctx.font='600 6.5px Arial,sans-serif';ctx.textBaseline='alphabetic';
  const lines=['BUILT ON OUR WORK,','TRAINED ON OUR VOICES,','AND SOLD BACK TO US'];
  for(let j=0;j<lines.length;j++){
    const str=lines[j].slice(0,remaining);remaining=Math.max(0,remaining-lines[j].length);
    if(str){ctx.fillStyle=t<1.6?'#5187b9':p.ink;ctx.fillText(str,87,195+7.5*j)}
  }
  if(t>.75){
    const x=904,y=440,w=38,h=12,z=3.4;
    ctx.strokeStyle=p.ink;ctx.lineWidth=1.2;ctx.beginPath();
    for(const [a,b,s,d] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){ctx.moveTo(a+s*z,b);ctx.lineTo(a,b);ctx.lineTo(a,b+d*z)}ctx.stroke();
    if(Math.sin((t-.75)*5.5)>.15||t>2.3){ctx.fillStyle=p.ink;ctx.font='600 11px Arial,sans-serif';ctx.fillText('SCAN',x+w/2,y+10)}
  }
  ctx.restore();
}
function render({parameters,time:t}){
  p={...parameters,bg:validColor(parameters.bg,'#f0f0ee'),ink:validColor(parameters.ink,'#1b1b19')};
  const time=clamp(t,0,SPEC.duration-1/240);
  const S=canvas.width/960;ctx.setTransform(S,0,0,S,0,0);ctx.fillStyle=p.bg;ctx.fillRect(0,0,960,540);
  // Single camera transformation instead of modifying every object's bounds.
  const c=SPEC.camera,zoom=1-c.amount*Math.pow(clamp((time-c.start)/(c.end-c.start)),c.power);
  ctx.translate(480,270);ctx.scale(zoom,zoom);ctx.translate(-480,-270);
  const f=typography(),seed=p.seed>>>0,rate=p.rate;
  let j=0;for(const [key,w] of Object.entries(SPEC.words))wordAt(key,w,time,j++,seed,rate,f);
  if(p.symbols){eye(time);arrow(time);footer(time)}
}

return {render,fontChanged(){fontCache.clear();clear();},dispose(){fontCache.clear();clear();}};
    }
    const preview=targetEngine(canvas);
    const hd=createRasterRenderPipeline({canvas,policy:quality,draw(target,frame){
      if(target===canvas)return preview.render(frame);
      const engine=targetEngine(target);
      try{return engine.render(frame);}finally{engine.dispose();}
    }});
    let latest=null;
    stage.ownerDocument.fonts?.ready.then(()=>{if(!signal.aborted){preview.fontChanged();invalidate();}});
    return {render(frame){latest=frame;hd.renderPreview(frame);},export(format){
      if(format!=="png")throw Error("Unsupported export format");
      return hd.exportPNG(latest,latest.parameters.exportResolution);
    },dispose(){preview.dispose();canvas.width=canvas.height=0;latest=null;}};
  }
});
})();
