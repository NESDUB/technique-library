function mountSpectralStudio(container,definition,options={}){
  const doc=container.ownerDocument,win=doc.defaultView;
  const controller=new AbortController(),signal=controller.signal;
  let face=null,importEpoch=0,mounted;const faces=new Set();
  const family="SpectralImport-"+Array.from(win.crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16)).join("-");
  const fallback=definition.parameters.find(d=>d.id==="font").default;
  const adapted={...definition,
    parameters:definition.parameters.map(d=>d.id==="font"?{...d,options:[...d.options,{value:"Imported font",label:"Imported font"}]}:d),
    create(context){
      const engine=definition.create(context);
      return {...engine,render(frame){
        const p=frame.parameters;
        engine.render(p.font==="Imported font"?{...frame,parameters:{...p,font:face?face.family:fallback}}:frame);
      }};
    }
  };
  mounted=mountEditorialHarness(container,adapted,options);
  try{
    const bar=mounted.shell.querySelector(".bar,.et-dock");
    const status=doc.createElement("small");status.setAttribute("role","status");status.className="rail";
    const file=doc.createElement("input");file.type="file";file.accept=".ttf,.otf,.woff,.woff2";file.hidden=true;
    function button(label,action){
      const b=doc.createElement("button");b.type="button";b.className="glass-pill";
      const wrap=doc.createElement("span");wrap.className="pill-label";wrap.dataset.label=label;
      const text=doc.createElement("span");text.className="pill-label-text";text.textContent=label;wrap.append(text);b.append(wrap);
      b.addEventListener("click",action,{signal});return b;
    }
    const imp=button("Import font",()=>file.click()),reseed=button("Reseed",()=>{
      mounted.host.parameters.set({seed:(mounted.host.parameters.get().seed+7919)>>>0});
    });
    const divider=bar.querySelector(".bar-spacer");
    bar.insertBefore(imp,divider);bar.insertBefore(reseed,divider);bar.append(file,status);
    file.addEventListener("change",async()=>{
      const selected=file.files[0];if(!selected)return;
      const revision=++importEpoch;
      try{
        const next=new FontFace(family+"-"+revision,await selected.arrayBuffer(),{weight:mounted.host.parameters.get().weight});
        await next.load();
        if(signal.aborted||revision!==importEpoch)return;
        doc.fonts.add(next);faces.add(next);face=next;
        mounted.host.parameters.set({font:"Imported font"});
        mounted.host.render("invalidate");
        status.textContent=selected.name+" loaded";
      }catch(e){if(!signal.aborted)status.textContent="Font import failed: "+e.message;}
      finally{file.value="";}
    },{signal});
  }catch(e){controller.abort();mounted.dispose();throw e;}
  return Object.freeze({...mounted,dispose(){controller.abort();for(const font of faces)doc.fonts.delete(font);faces.clear();mounted.dispose();}});
}
