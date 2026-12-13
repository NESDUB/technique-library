/* Reuse the bare mount, host, parameters and timeline. No renderer duplication. */
function mountFullBleedHarness(container,definition,options={}){
 const bare=mountFullBleed(container,definition,{...options,playbackControl:false});
 const {shell,host}=bare,doc=shell.ownerDocument,view=doc.defaultView;
 const controller=new AbortController(),cleanups=[];
 const on=(n,t,f)=>n.addEventListener(t,f,{signal:controller.signal});
 const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 let disposed=false;
 function dispose(){if(disposed)return;disposed=true;controller.abort();const errors=[];for(const f of [...cleanups.reverse(),()=>bare.dispose()])try{f();}catch(e){errors.push(e);}if(errors.length)throw new AggregateError(errors,"Full-bleed disposal failed");}
 try{
  shell.classList.add("fb-harness");if(!options.height)shell.style.height="var(--fb-height)";
  const stage=host.stage;stage.tabIndex=0;stage.setAttribute("aria-description","Click or press E to edit; Escape closes.");
  const dialog=el("dialog","fb-editor"),head=el("header"),fields=el("div","fb-fields"),foot=el("footer"),status=el("span");
  dialog.setAttribute("aria-label",(options.title||"Specimen")+" calibration");status.setAttribute("role","status");
  const open=()=>{if(!dialog.open)dialog.showModal();},close=()=>{if(dialog.open)dialog.close();};
  const button=(label,fn)=>{const b=el("button","",label);b.type="button";on(b,"click",fn);return b;};
  head.append(el("h2","","Calibration"),button("Close",close));dialog.append(head,fields,foot);shell.append(dialog);
  const updates=[];
  for(const d of host.parameters.definitions.filter(d=>!options.parameters||options.parameters.includes(d.id))){
   const label=el("label"),caption=el("span","",d.label||d.id),out=el("output");let input;
   if(d.type==="enum"){input=el("select");for(const o of d.options){const n=el("option","",o.label);n.value=o.value;input.append(n);}}
   else{input=el("input");input.type=d.type==="boolean"?"checkbox":d.type==="text"?"text":Number.isFinite(d.min)&&Number.isFinite(d.max)&&d.max>d.min?"range":"number";
    if(d.type==="number"){if(d.min!==undefined)input.min=d.min;if(d.max!==undefined)input.max=d.max;input.step=d.step??"any";caption.append(out);}}
   input.setAttribute("aria-label",d.label||d.id);
   const sync=values=>{const v=values[d.id];if(d.type==="boolean")input.checked=v;else if(input.value!==String(v))input.value=v;if(d.type==="number")out.value=v.toFixed(d.decimals??2)+(d.unit||"");};updates.push(sync);
   on(input,input.type==="range"||d.type==="text"?"input":"change",()=>{const v=d.type==="boolean"?input.checked:d.type==="number"?input.valueAsNumber:input.value;if(d.type==="number"&&(!Number.isFinite(v)||!input.validity.valid)){sync(host.parameters.get());return;}host.parameters.set({[d.id]:v});});
   label.append(caption,input);fields.append(label);
  }
  const sync=v=>updates.forEach(f=>f(v));cleanups.push(host.parameters.subscribe(sync));sync(host.parameters.get());
  foot.append(status,button("Reset",()=>host.reset()));
  if(host.timeline){const play=button("Play",()=>toggleSpecimenPlayback(host));foot.append(play);const sync=s=>{play.textContent=s.playing?"Pause":"Play";play.setAttribute("aria-pressed",String(s.playing));};cleanups.push(host.timeline.subscribe(sync));sync(host.timeline.get());
   const clock=host.timeline.get();if(clock.seekable&&clock.duration!==null){const label=el("label","","Time"),range=el("input");range.type="range";range.min=0;range.max=clock.duration;range.step="any";label.append(range);fields.append(label);on(range,"input",()=>host.timeline.seek(range.valueAsNumber));const update=s=>{range.value=s.time;};cleanups.push(host.timeline.subscribe(update));update(clock);}}
  for(const format of definition.exports||[])if(host.export)foot.append(button("Export "+format.toUpperCase(),async()=>{try{const blob=await host.export(format);if(disposed)return;if(!(blob instanceof view.Blob))throw Error("Export must return a Blob");const url=view.URL.createObjectURL(blob),a=el("a");a.href=url;a.download=(options.filename||"specimen")+"."+format;a.click();view.setTimeout(()=>view.URL.revokeObjectURL(url),1000);status.textContent="Exported "+format.toUpperCase();}catch(e){if(!disposed)status.textContent=String(e.message||e);}}));
  on(stage,"click",e=>{if(!e.target.closest?.("button,input,select,a,[contenteditable]"))open();});
  on(doc,"keydown",e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const focused=shell.contains(doc.activeElement),sole=doc.activeElement===doc.body&&doc.querySelectorAll(".fb-harness").length===1;if(!focused&&!sole)return;if(e.key==="Escape"&&dialog.open){e.preventDefault();close();}else if(e.key.toLowerCase()==="e"&&!dialog.open&&!e.target.closest?.("input,textarea,select,[contenteditable]")){e.preventDefault();open();}});
  on(dialog,"close",()=>stage.focus({preventScroll:true}));
  return Object.freeze({shell,host,dispose,open,close});
 }catch(e){try{dispose();}catch(cleanup){throw new AggregateError([e,cleanup],"Full-bleed mount failed");}throw e;}
}
