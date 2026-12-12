function morphogenicInputMask(p,source,logo){
  const W=520,H=650;
  const c=document.createElement("canvas");c.width=W;c.height=H;
  const ctx=c.getContext("2d",{willReadFrequently:true}),sw=W*p.width,sh=H*p.height;
  ctx.fillStyle="white";
  if(p.text==="8" && source!=="import" && source!=="Logo"){
    ctx.scale(W/736,H/920);ctx.fill(new Path2D("M367.500 88.500C529.237 88.500 654.500 149.491 654.500 313.000C654.500 363.627 632.500 402.541 632.500 439.000C632.500 485.814 674.500 525.774 674.500 598.000C674.500 770.781 529.682 830.500 367.500 830.500C205.318 830.500 60.500 770.781 60.500 598.000C60.500 525.774 102.500 485.814 102.500 439.000C102.500 402.541 80.500 363.627 80.500 313.000C80.500 149.491 205.763 88.500 367.500 88.500ZM367.500 220.500C427.638 220.500 492.500 232.289 492.500 299.000C492.500 368.120 429.856 384.500 367.500 384.500C305.144 384.500 242.500 368.120 242.500 299.000C242.500 232.289 307.362 220.500 367.500 220.500ZM367.500 521.500C412.479 521.500 514.000 533.734 514.000 598.000C514.000 672.709 433.958 693.500 367.500 693.500C301.042 693.500 221.000 672.709 221.000 598.000C221.000 533.734 322.521 521.500 367.500 521.500Z"),"evenodd");
  }else
  if(p.fixture && morphogenicGlyphFixtures[p.text] && source!=="import" && source!=="Logo"){
    const f=morphogenicGlyphFixtures[p.text];
    ctx.translate((W-sw)/2,(H-sh)/2);ctx.scale(sw/f.width,sh/f.height);
    ctx.fill(new Path2D(f.path),"evenodd");
  }else
  if(source==="import"&&logo){
    const s=Math.min(sw/logo.width,sh/logo.height);
    ctx.drawImage(logo,(W-logo.width*s)/2,(H-logo.height*s)/2,logo.width*s,logo.height*s);
  }else if(source==="Logo"){
    ctx.translate(W/2,H/2);ctx.scale(sw/2,sh/2);
    ctx.fill(new Path2D("M-1 0 A1 .72 0 1 0 1 0 A1 .72 0 1 0 -1 0 Z M-.68 0 A.68 .43 0 1 1 .68 0 A.68 .43 0 1 1 -.68 0 Z"),"evenodd");
    ctx.fill(new Path2D("M-.65 .58 L.12 -.73 L.48 -.68 L-.12 .02 L.49 .01 L-.17 .72 L-.02 .25 Z"));
  }else{
    const s=p.text.trim().slice(0,12)||"8";
    ctx.font=`${p.weight} 200px Arial,sans-serif`;ctx.textBaseline="alphabetic";
    const m=ctx.measureText(s),tw=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,th=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
    ctx.translate(W/2,H/2);ctx.scale(sw/Math.max(1,tw),sh/Math.max(1,th));
    ctx.fillText(s,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  }
  const data=ctx.getImageData(0,0,W,H).data,raw=new Float32Array(W*H);
  for(let i=0;i<raw.length;i++)raw[i]=data[i*4+3]/255;
  return raw;
}

/* Canonical host adapter: fixed recipe values, independent text and palette overrides. */
const morphogenicLattice={
 parameters:[
   {id:"recipe",label:"Recipe",type:"enum",default:"baseline",options:morphogenicRecipeBook.map(r=>({value:r.id,label:r.name})),group:"Design"},
   {id:"text",label:"Input",type:"text",default:"8",group:"Design"},
   {id:"fixture",label:"Use supplied glyphs",type:"boolean",default:true,group:"Design"},
   {id:"ink",label:"Ink override (hex)",type:"text",default:"",group:"Palette"},
   {id:"paper",label:"Paper override (hex)",type:"text",default:"",group:"Palette"}
 ],
 exports:["svg"],
 create({stage}){
   const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),
     bg=document.createElementNS(ns,"rect"),path=document.createElementNS(ns,"path");
   svg.setAttribute("viewBox","0 0 520 650");
   svg.setAttribute("aria-label","Morphogenic lattice");
   svg.style.cssText="display:block;width:100%;height:100%;max-height:100%;max-width:100%";
   bg.setAttribute("width","520");bg.setAttribute("height","650");
   path.setAttribute("fill-rule","evenodd");
   svg.append(bg,path);stage.append(svg);
   const engine=createMorphogenicLattice(520,650);
   let prior="",lastPath="";
   const color=(v,fallback)=>/^#[0-9a-f]{6}$/i.test(v)?v:fallback;
   function draw(parameters){
     const recipe=morphogenicRecipeBook.find(r=>r.id===parameters.recipe);
     if(!recipe)throw new Error("Unknown morphogenic recipe");
     const p={...recipe.parameters,text:parameters.text,fixture:parameters.fixture};
     const key=JSON.stringify([parameters.recipe,p.text,p.fixture]);
     if(key!==prior){
       lastPath=engine.path(engine.buildFields(morphogenicInputMask(p,"Custom",null),p),p,recipe.mode);
       path.setAttribute("d",lastPath);prior=key;
     }
     bg.setAttribute("fill",color(parameters.paper,p.bg));
     path.setAttribute("fill",color(parameters.ink,p.fg));
   }
   return {
     render({parameters}){draw(parameters)},
     export(format){
       if(format!=="svg")throw new Error("Unsupported format: "+format);
       const out=svg.cloneNode(true);
       out.removeAttribute("style");
       out.setAttribute("width","2080");out.setAttribute("height","2600");
       return new Blob([new XMLSerializer().serializeToString(out)],{type:"image/svg+xml"});
     },
     dispose(){svg.remove()}
   };
 }
};
