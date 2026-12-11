/* Canvas-local layout cache; geometry depends on final typography, never random glyphs. */
function createStableGlyphSlots(ctx){
function applyFont(f){ctx.font=f.font;ctx.textBaseline='alphabetic';ctx.textAlign='left';if('letterSpacing' in ctx)ctx.letterSpacing=f.spacing+'px'}
function measure(text,f){
  applyFont(f);
  if('letterSpacing' in ctx)return ctx.measureText(text).width;
  return [...text].reduce((a,c)=>a+ctx.measureText(c).width,0)+Math.max(0,text.length-1)*f.spacing;
}
function glyphs(text,f,x,baseline){
  if('letterSpacing' in ctx){ctx.fillText(text,x,baseline);return}
  for(const c of text){ctx.fillText(c,x,baseline);x+=ctx.measureText(c).width+f.spacing}
}

const slotCache=new Map();
function finalLayout(w,f,width){
  const cacheKey=JSON.stringify([w.text,f.font,f.spacing,width]);
  if(slotCache.has(cacheKey))return slotCache.get(cacheKey);
  const full=measure(w.text,f);
  const scale=width/Math.max(full,1);
  applyFont(f);
  const bearing=ctx.measureText(w.text).actualBoundingBoxLeft||0;
  // Measure each prefix in the final typography, not the scrambled text.
  if('letterSpacing' in ctx)ctx.letterSpacing='0px';
  const chars=Array.from(w.text);
  const slots=chars.map((char,j)=>{
    const prefix=chars.slice(0,j+1).join('');
    const m=ctx.measureText(char);
    const origin=ctx.measureText(prefix).width-m.width+j*f.spacing;
    return {char,origin,left:-m.actualBoundingBoxLeft,
      right:m.actualBoundingBoxRight,advance:m.width};
  });
  const result={slots,scale,bearing};
  slotCache.set(cacheKey,result);
  return result;
}
function slotStates(w,t,stream,seed,rate,f,width){
  const layout=finalLayout(w,f,width);
  const text=seededCharacterResolution.reveal(w,t,stream,seed,rate);
  const age=t-w.start;
  return {layout,slots:Array.from(text).map((char,j)=>{
    const target=layout.slots[j];
    const locked=seededCharacterResolution.isLocked(w,age,j);
    return {...target,display:locked?target.char:char,locked};
  })};
}
function drawSlots(slots,unresolvedFill){
  // A fully resolved word uses exactly the same per-glyph layout as
  // a partially resolved word, so the final lock cannot introduce a jump.
  for(const slot of slots){
    if(slot.locked){
      ctx.fillText(slot.char,slot.origin,0);
    }else{
      const m=ctx.measureText(slot.display);
      const width=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight);
      const available=Math.max(1,slot.right-slot.left);
      const fit=Math.min(1,available/width);
      const center=slot.origin+(slot.left+slot.right)/2;
      ctx.save();
      ctx.translate(center,0);ctx.scale(fit,1);
      if(unresolvedFill)ctx.fillStyle=unresolvedFill(center,fit);
      ctx.fillText(slot.display,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,0);
      ctx.restore();
    }
  }
}
return Object.freeze({applyFont,measure,glyphs,finalLayout,slotStates,drawSlots,clear:()=>slotCache.clear()});
}
