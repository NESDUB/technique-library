/* Striped Extruded Typography — complete static reference-derived subject. */
const stripedExtrudedTypography=(()=>{
const W=600,H=450;
const quality=createRasterResolutionPolicy(W,H);
const parameters=[{"id":"text","label":"Specimen","type":"text","default":"Ba"},{"id":"font","label":"Typeface","type":"enum","default":"DejaVu Sans","options":["DejaVu Sans","Arial","Helvetica","Inter","Roboto","Noto Sans","FreeSans","Verdana","Georgia","monospace"]},{"id":"weight","label":"Weight","type":"enum","default":"400","options":["300","400","500","600","700","800","900"]},{"id":"view","label":"Display","type":"enum","default":"material","options":[{"value":"material","label":"Striped material"},{"value":"depth","label":"Depth field"},{"value":"mask","label":"Face mask"}]},{"id":"scale_x","label":"Horizontal scale","type":"number","default":0.849,"min":0.3,"max":1.4,"step":0.001,"decimals":3,"group":"Projection"},{"id":"scale_y","label":"Vertical scale","type":"number","default":1.186,"min":0.4,"max":1.8,"step":0.001,"decimals":3,"group":"Projection"},{"id":"tracking","label":"Tracking","type":"number","default":-5.9,"min":-45,"max":50,"step":0.1,"decimals":1,"group":"Projection"},{"id":"shear","label":"Face shear","type":"number","default":0.553,"min":-0.2,"max":1,"step":0.001,"decimals":3,"group":"Projection"},{"id":"depth_x","label":"Depth X","type":"number","default":96.6,"min":10,"max":180,"step":0.1,"decimals":1,"group":"Projection"},{"id":"depth_y","label":"Depth Y","type":"number","default":-52.8,"min":-120,"max":60,"step":0.1,"decimals":1,"group":"Projection"},{"id":"offset_x","label":"Offset X","type":"number","default":0,"min":-100,"max":100,"step":0.1,"decimals":1,"group":"Projection"},{"id":"offset_y","label":"Offset Y","type":"number","default":0,"min":-100,"max":100,"step":0.1,"decimals":1,"group":"Projection"},{"id":"stripe_count","label":"Stripe cycles","type":"number","default":periodicDepthStripeProfile.stripe_count,"min":1,"max":40,"step":0.01,"decimals":2,"group":"Material"},{"id":"gap_duty","label":"Gap fraction","type":"number","default":periodicDepthStripeProfile.gap_duty,"min":0.02,"max":0.85,"step":0.001,"decimals":3,"group":"Material"},{"id":"phase","label":"Stripe phase","type":"number","default":periodicDepthStripeProfile.phase,"min":0,"max":1,"step":0.001,"decimals":3,"group":"Material"},{"id":"roundness","label":"Corner smoothing","type":"number","default":0.22,"min":0,"max":6,"step":0.01,"decimals":2,"group":"Material"},{"id":"background","label":"Surface hex","type":"text","default":periodicDepthStripeProfile.background,"group":"Material"},{"id":"ink","label":"Ink hex","type":"text","default":periodicDepthStripeProfile.ink,"group":"Material"},{"id":"exportResolution","label":"PNG resolution","type":"enum","default":quality.defaultExport,"options":quality.choices,"group":"Output"}];
return Object.freeze({
  parameters,exports:["png"],
  create({stage,signal,invalidate}){
    const doc=stage.ownerDocument,canvas=doc.createElement("canvas");
    canvas.width=quality.preview.width;canvas.height=quality.preview.height;canvas.setAttribute("aria-label","Striped Extruded Typography");
    stage.append(canvas);
    const mask=doc.createElement("canvas"),mctx=mask.getContext("2d");
    let lastKey="",pending=null,frame=0,fontEpoch=0;
    const win=doc.defaultView;
    const validHex=(value,fallback)=>/^#[0-9a-f]{6}$/i.test(value)?value:fallback;
function cssFont(p){return `${p.weight} 256px ${p.font==='monospace'?'monospace':`"${p.font.replace(/["\\]/g,'')}"`}, Arial, sans-serif`}
function layout(p){mctx.font=cssFont(p);let advance=0,glyphs=[];for(const c of Array.from(p.text||' ')){let m=mctx.measureText(c);glyphs.push({c,advance,left:advance-m.actualBoundingBoxLeft,right:advance+m.actualBoundingBoxRight,top:-m.actualBoundingBoxAscent,bottom:m.actualBoundingBoxDescent});advance+=m.width+p.tracking}return glyphs}
function origin(p,glyphs){let sx=p.scale_x,sy=p.scale_y,k=p.shear;const bounds=(gx,gy)=>{let xs=[],ys=[];for(const g of glyphs){for(const x of [g.left,g.right])for(const y of [g.top,g.bottom]){xs.push(x*gx);ys.push(k*x*gx+y*gy)}}return [Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]};let b=bounds(sx,sy);let fit=Math.min(1,(W-64-p.depth_x)/Math.max(1,b[1]-b[0]),(H-42-Math.abs(p.depth_y))/Math.max(1,b[3]-b[2]));sx*=fit;sy*=fit;b=bounds(sx,sy);let x=301-(b[0]+b[1]+p.depth_x)/2+p.offset_x,y=221-(b[2]+b[3]+p.depth_y)/2+p.offset_y;return {x,y,sx,sy}}
function parseHex(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}

function draw(target,p,scale,aa){
  const glyphs=layout(p),o=origin(p,glyphs);
  const bg=parseHex(validHex(p.background,periodicDepthStripeProfile.background));
  const ink=parseHex(validHex(p.ink,periodicDepthStripeProfile.ink));
  const font=cssFont(p);
  const face={empty:!p.text.trim(),bounds(S,k){
  let xmin=Infinity,xmax=-Infinity,qmin=Infinity,qmax=-Infinity;
  for(const g of glyphs)for(const x of [g.left,g.right])for(const y of [g.top,g.bottom]){
    const X=S*(o.x+o.sx*x);
    const q=S*(o.y-k*o.x+(p.shear-k)*o.sx*x+o.sy*y);
    xmin=Math.min(xmin,X);xmax=Math.max(xmax,X);
    qmin=Math.min(qmin,q);qmax=Math.max(qmax,q);
  }
    return {xmin,xmax,qmin,qmax};
  },paint(m,S,k,left,q0,halo){
      m.font=font;m.textBaseline="alphabetic";m.fillStyle="#fff";
      m.setTransform(S*o.sx,S*(p.shear-k)*o.sx,0,S*o.sy,
                     S*o.x-left,S*(o.y-k*o.x)-q0+halo);
      for(const g of glyphs)m.fillText(g.c,g.advance,0);
  }};
  renderRaySpaceCoverage(doc,target,W,H,p,face,bg,ink,scale,aa,
    z=>periodicDepthStripeInk(z,p.stripe_count,p.gap_duty,p.phase));
}
function flush(){
  frame=0;
  if(signal.aborted||!pending)return;
  const p=pending;
  const {exportResolution,...visual}=p;
  const key=JSON.stringify([visual,fontEpoch]);
  if(key===lastKey)return;
  const t=performance.now();
  draw(canvas,p,quality.preview.scale,quality.preview.samples);
  lastKey=key;
  canvas.dataset.renderMs=String(Math.round(performance.now()-t));
  canvas.dataset.renderRevision=String(Number(canvas.dataset.renderRevision||0)+1);
}
function render({parameters:p}){
  pending={...p};
  if(!frame)frame=win.requestAnimationFrame(flush);
}
    doc.fonts?.ready.then(()=>{if(!signal.aborted){fontEpoch++;invalidate();}});
    return {render,async export(format){
      if(format!=="png")throw Error("Unsupported export format");
      const p={...pending},size=quality.export(p.exportResolution);
      const target=doc.createElement("canvas");
      // Fresh ray evaluation, not a scaled copy of the visible canvas.
      try{
        draw(target,p,size.scale,size.samples);
        return await new Promise((resolve,reject)=>target.toBlob(
          blob=>blob?resolve(blob):reject(Error("PNG export failed")),"image/png"));
      }finally{target.width=target.height=0;}
    },dispose(){if(frame)win.cancelAnimationFrame(frame);mask.width=mask.height=0;pending=null;}};
  }
});
})();
