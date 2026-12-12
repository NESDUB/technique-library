/* Dynamic Textual Cartography: case-specific score and instance-local renderer. */
const dynamicTextualCartography=(()=>{
// Native vector/text antialiasing; bounded playback pixel budget.
const quality=createRasterResolutionPolicy(960,540,{previewScale:2,previewSamples:1,exportScales:[2,4,6],exportSamples:1,defaultExport:4});
const SPEC={"duration":3.2083333333333335,"fps":24,"width":960,"height":540,"layout":{"left":37,"right":507,"baseline":46.7,"lineHeight":21.85,"columnWidths":[410,372],"fontSize":17.5,"paragraphGap":1},"camera":{"cut":0.8333333333333334,"closeScale":2.5486,"scaleDrift":-0.03193984962406164,"panX":[-38.65793426678185,94.69053268735883,5.957603193235496],"panY":[-397.75,8.67],"wideScale":[1.0162637894683009,0.16478573356420365,5.3236263511578565,-0.013310641086156844],"motionRecipe":{"pan":[-45.78073714133797,95.7953605350055,11.674484775366345],"zoom":[1.0191245882859072,0.15356879843976132,-0.014898025831184106],"pivot":[479.8805724164739,269.7450466768392]}},"graph":{"seed":412,"rate":24,"retention":0.385,"density":0.55,"count":[7,8],"phraseProbability":0.28,"maxPhraseWords":3},"ink":{"body":63,"highlight":255,"line":135,"stroke":0.65}};
const parameters=[
  {
    "id": "seed",
    "label": "Seed",
    "type": "number",
    "default": 412,
    "min": 0,
    "max": 4294967295,
    "step": 1,
    "group": "Sequence",
    "decimals": 0,
    "unit": ""
  },
  {
    "id": "rate",
    "label": "Refresh rate",
    "type": "number",
    "default": 24,
    "min": 2,
    "max": 48,
    "step": 1,
    "group": "Sequence",
    "decimals": 0,
    "unit": " Hz"
  },
  {
    "id": "retain",
    "label": "Node retention",
    "type": "number",
    "default": 39,
    "min": 0,
    "max": 100,
    "step": 1,
    "group": "Sequence",
    "decimals": 0,
    "unit": "%"
  },
  {
    "id": "cameraModel",
    "label": "Camera recipe",
    "type": "enum",
    "default": "refined",
    "options": [
      {
        "value": "refined",
        "label": "Organic Release"
      },
      {
        "value": "original",
        "label": "Previous exponential"
      }
    ],
    "group": "Sequence"
  },
  {
    "id": "cadence",
    "label": "Presentation cadence",
    "type": "enum",
    "default": "24",
    "options": [
      {
        "value": "24",
        "label": "24 FPS · Film"
      },
      {
        "value": "0",
        "label": "Display refresh · Live"
      }
    ],
    "group": "Sequence"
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
      "Roboto",
      "Work Sans"
    ],
    "group": "Typography"
  },
  {
    "id": "weight",
    "label": "Weight",
    "type": "number",
    "default": 400,
    "min": 300,
    "max": 600,
    "step": 100,
    "group": "Typography",
    "decimals": 0,
    "unit": ""
  },
  {
    "id": "body",
    "label": "Body ink",
    "type": "number",
    "default": 63,
    "min": 10,
    "max": 120,
    "step": 1,
    "group": "Typography",
    "decimals": 0,
    "unit": ""
  },
  {
    "id": "hi",
    "label": "Highlight ink",
    "type": "number",
    "default": 255,
    "min": 90,
    "max": 255,
    "step": 1,
    "group": "Typography",
    "decimals": 0,
    "unit": ""
  },
  {
    "id": "density",
    "label": "Graph density",
    "type": "number",
    "default": 55,
    "min": 15,
    "max": 100,
    "step": 1,
    "group": "Connections",
    "decimals": 0,
    "unit": "%"
  },
  {
    "id": "line",
    "label": "Line ink",
    "type": "number",
    "default": 135,
    "min": 20,
    "max": 255,
    "step": 1,
    "group": "Connections",
    "decimals": 0,
    "unit": ""
  },
  {
    "id": "width",
    "label": "Stroke width",
    "type": "number",
    "default": 0.65,
    "min": 0.15,
    "max": 1.8,
    "step": 0.01,
    "group": "Connections",
    "decimals": 2,
    "unit": ""
  },
  {
    "id": "rects",
    "label": "Rectangles",
    "type": "boolean",
    "default": true,
    "group": "Connections"
  },
  {
    "id": "links",
    "label": "Connections",
    "type": "boolean",
    "default": true,
    "group": "Connections"
  },
  {
    "id": "doc0",
    "label": "Column 1 (\\n for line break)",
    "type": "text",
    "default": "For most of modern history, technology lived in our hands. Then it moved to our pockets. Then it faded into our surroundings. Now, in the mid-21st century, it no longer feels accurate to say we “use” technology at all. We inhabit it.\\n\\nWhat researchers now call the Ambient Intelligence Era describes a world where computation is not a device, but a layer embedded into reality itself. Instead of interacting with screens, people interact with respond continuously in the background of daily life.\\n\\nThe most visible change is also the least visible: the systems that anticipate needs, interpret intent, and disappearance of traditional interfaces. Smartphones, once the center of personal computing, have largely become obsolete. Early versions were replaced by wearable neural bands and later by non-invasive bio-sensors that read subtle cognitive signals. These systems allow users to send messages.",
    "group": "Document"
  },
  {
    "id": "doc1",
    "label": "Column 2 (\\n for line break)",
    "type": "text",
    "default": "Urban environments have become active participants in this transformation. Roads, buildings, and utilities now operate through distributed AI networks that constantly negotiate between human behavior and environmental conditions.\\n\\nTraffic lights, for example, are no longer fixed systems. They are dynamic decision nodes that respond to pedestrian emotion patterns, vehicle density, emergency predictions, and even weather-driven mood shifts. Public transport has evolved into fluid routing systems that assemble on demand, rather than following rigid schedules.\\n\\nTo residents, this creates a strange sensation: The city feels less like a place and more like a responsive presence.",
    "group": "Document"
  }
,createRasterExportParameter(quality)];
return Object.freeze({
  parameters,
  timeline:{duration:SPEC.duration,seekable:true,loop:true},
  exports:["png"],
  create({stage,signal,invalidate}){
    const canvas=stage.ownerDocument.createElement("canvas");
    canvas.setAttribute("aria-label","Dynamic Textual Cartography");stage.append(canvas);
    function targetEngine(canvas){
    const ctx=canvas.getContext("2d",{alpha:false});
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const rgb=v=>`rgb(${v},${v},${v})`;
    let p,doc=null,layoutKey="",graphKey="",history=[];
    function setFont(){
      ctx.font=`${p.weight} ${SPEC.layout.fontSize}px "${p.font}", Arial, sans-serif`;
      ctx.textAlign="left";ctx.textBaseline="alphabetic";
    }
    function ensureDocument(){
      const key=JSON.stringify([p.font,p.weight,p.doc0,p.doc1]);
      if(doc&&key===layoutKey)return;
      setFont();
      doc=layoutTextPhrases(ctx,[p.doc0,p.doc1].map(s=>s.replaceAll("\\n","\n")),SPEC.layout,SPEC.graph.maxPhraseWords);
      layoutKey=key;graphKey="";history=[];
    }
function selectionCamera(t){
  const c=SPEC.camera;
  if(t<c.cut){
    const [base,amp,k]=c.panX;
    return [c.closeScale+c.scaleDrift*t,base+amp*Math.exp(-k*t),c.panY[0]+c.panY[1]*t];
  }
  const u=t-c.cut,[base,amp,k,drift]=c.wideScale;
  const s=base+amp*Math.exp(-k*u)+drift*u;
  // A single camera pivot makes pan and scale coherent.
  return [s,480*(1-s),270*(1-s)];
}

function cameraMotion(t,parameters){
  const [base,amplitude,drift]=parameters;
  return base+amplitude*organicReleaseResponse(t,organicReleaseProfile.decay,organicReleaseProfile.attack)+drift*t;
}
function camera(t){
  if(p.cameraModel==='original')return selectionCamera(t);
  const c=SPEC.camera,r=c.motionRecipe;
  if(t<c.cut)return [c.closeScale+c.scaleDrift*t,cameraMotion(t,r.pan),c.panY[0]+c.panY[1]*t];
  const zoom=cameraMotion(t-c.cut,r.zoom);
  return [zoom,r.pivot[0]*(1-zoom),r.pivot[1]*(1-zoom)];
}
function center(n){return [(n.b[0]+n.b[2])/2,(n.b[1]+n.b[3])/2]}
function overlaps(a,b){return a.line===b.line&&a.b[0]<b.b[2]+3&&b.b[0]<a.b[2]+3}
function visible(n,c){
  const [s,x,y]=c,[a,b,d,e]=n.b;
  return d*s+x>0&&a*s+x<960&&e*s+y>0&&b*s+y<540;
}

    function graphAt(t){
      const seed=p.seed>>>0,rate=p.rate,retain=p.retain/100,density=p.density/100;
      const key=JSON.stringify([seed,rate,retain,density]);
      if(key!==graphKey){history=[];graphKey=key;}
      const tick=Math.max(0,Math.floor(t*rate+1e-8));
      while(history.length<=tick){
        const k=history.length,u=k/rate;
        const required=u<SPEC.camera.cut?n=>visible(n,selectionCamera(u)):null;
        history.push(retainedWeightedSelection.next(k,history.at(-1),seed,retain,density,doc.nodes,{
          minCount:SPEC.graph.count[0],maxCount:SPEC.graph.count[1],overlaps,required,
          phraseProbability:SPEC.graph.phraseProbability
        }));
      }
      return history[tick];
    }
function footer(){
  ctx.save();ctx.strokeStyle='#e7e7e7';ctx.fillStyle='#e7e7e7';ctx.lineWidth=.6;
  ctx.strokeRect(509,450,9,12);
  for(let y=453;y<460;y+=3){ctx.beginPath();ctx.moveTo(511,y);ctx.lineTo(516,y);ctx.stroke()}
  ctx.font='600 5.7px Arial,sans-serif';ctx.fillText('John Smith in Article Writing',522,454);ctx.fillText('The Evolution',522,460);
  ctx.translate(939,298);ctx.rotate(-Math.PI/2);ctx.fillText('30 min read · Select',0,0);ctx.restore();
}
function render({parameters,time:t,reason}){
  p=parameters;
  const fps=Number(p.cadence);
  const shown=reason==='tick'&&fps?Math.floor(t*fps+1e-8)/fps:t;
  const time=clamp(shown,0,SPEC.duration-1/240);
  ensureDocument();
  const graph=graphAt(time),[s,x,y]=camera(time);
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,canvas.width,canvas.height);
  const S=canvas.width/960;ctx.setTransform(S*s,0,0,S*s,S*x,S*y);
  setFont();ctx.fillStyle=rgb(p.body);
  for(const l of doc.lines)ctx.fillText(l.text,l.x,l.y);
  footer();
  // Edges are actual graph geometry. The canvas viewport clips them.
  ctx.lineWidth=p.width;ctx.strokeStyle=rgb(p.line);
  if(p.links){
    ctx.beginPath();for(const [a,b] of graph.edges){
      const p=center(graph.nodes[a]),q=center(graph.nodes[b]);ctx.moveTo(...p);ctx.lineTo(...q)
    }ctx.stroke();
  }
  setFont();
  for(const n of graph.nodes){
    const [a,b,c,d]=n.b;
    ctx.fillStyle='#000';ctx.fillRect(a,b,c-a,d-b);
    ctx.save();ctx.beginPath();ctx.rect(a,b,c-a,d-b);ctx.clip();
    const l=doc.lines[n.line];ctx.fillStyle=rgb(p.hi);ctx.fillText(l.text,l.x,l.y);ctx.restore();
    if(p.rects){ctx.strokeStyle=rgb(p.line);ctx.strokeRect(a,b,c-a,d-b)}
  }
}

return {render,fontChanged(){doc=null;},dispose(){doc=null;history=[];}};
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
