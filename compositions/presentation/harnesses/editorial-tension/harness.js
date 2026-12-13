function mountEditorialHarness(container, definition, options={}, skinClass="", integration={}) {
  if(!container?.ownerDocument)throw Error("Invalid harness mount");
  const mode=options.mode||"studio", initialTheme=options.theme||"dark";
  if(!["studio","overlay"].includes(mode)||!["dark","light"].includes(initialTheme))throw Error("Invalid presentation options");
  const doc=container.ownerDocument,view=doc.defaultView;
  const controller=new AbortController(), signal=controller.signal, cleanups=[];
  const el=(tag,cls="",text)=>{const node=doc.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
  const listen=(node,type,fn)=>node.addEventListener(type,fn,{signal});
  const shell=el("section","et-harness et-"+mode+" surface--"+initialTheme);
  if(options.artBackground)shell.style.setProperty("--et-art-bg",options.artBackground);
  if(options.fit)shell.style.setProperty("--et-fit",options.fit);
  // A derived skin reuses this template without changing the renderer or its bindings.
  if(skinClass){if(!/^[a-z][a-z0-9-]*$/.test(skinClass))throw Error("Invalid skin class");shell.classList.add(skinClass);}
  container.append(shell);
  let host,disposed=false,status,themeButton,openMenu=null;
  const updates=[];
  function label(text){const outer=el("span","pill-label"),inner=el("span","pill-label-text",text);outer.dataset.label=text;outer.append(inner);return outer;}
  function setLabel(button,text){button.replaceChildren(label(text));}
  function button(text,action,primary=false){const b=el("button","glass-pill"+(primary?" glass-pill--solid":""));b.type="button";setLabel(b,text);listen(b,"click",action);return b;}
  const frame=el("div","frame");
  frame.setAttribute("aria-label",options.title?options.title+" artwork":"Artwork");
  function closeMenu(focus=false){if(openMenu){const close=openMenu;openMenu=null;close(focus);}}
  function theme(value){
    if(!["dark","light"].includes(value))throw Error("Invalid theme");
    shell.classList.toggle("surface--light",value==="light");
    shell.classList.toggle("surface--dark",value==="dark");
    shell.style.colorScheme=value;
    if(themeButton){
      setLabel(themeButton,view.getComputedStyle(shell).getPropertyValue(value==="light"?"--surface-light":"--surface-dark").trim());
      themeButton.setAttribute("aria-label","Switch surface to "+(value==="light"?"dark":"light"));
    }
  }
  function showcase(value){
    if(mode!=="studio")return;
    closeMenu();shell.classList.toggle("showcase",Boolean(value));
    if(value){if(!frame.hasAttribute("tabindex"))frame.tabIndex=0;frame.focus({preventScroll:true});}
    host?.resize();
  }
  function dropdown(d){
    const wrap=el("div","et-dropdown");wrap.dataset.open="false";
    const title=d.label||d.id;
    const trigger=button("",()=>wrap.dataset.open==="true"?closeMenu(true):open());
    trigger.classList.add("is-active");trigger.setAttribute("aria-haspopup","listbox");trigger.setAttribute("aria-expanded","false");
    const menu=el("div","glass-menu");menu.setAttribute("role","listbox");menu.setAttribute("aria-label",title);
    let id="et-menu",i=0;while(doc.getElementById(id))id="et-menu-"+(++i);
    // The button and menu are attached before the next dropdown is created.
    menu.id=id;trigger.setAttribute("aria-controls",id);
    const items=d.options.map(o=>{
      const item=el("button","menu-item");item.type="button";item.tabIndex=-1;item.setAttribute("role","option");
      item.append(label(o.label),el("span","optical-bead"));
      listen(item,"click",()=>{host.parameters.set({[d.id]:o.value});closeMenu(true);});
      return {item,option:o};
    });
    menu.append(el("div","menu-section-label",title+" · Select"),...items.map(x=>x.item));
    wrap.append(trigger,menu);
    const sync=values=>{
      const selected=d.options.find(o=>o.value===values[d.id]);
      setLabel(trigger,selected.label);
      trigger.insertAdjacentHTML("beforeend",'<svg aria-hidden="true" class="pill-chevron" viewBox="0 0 10 10" fill="none"><path d="M2.25 3.75L5 6.5L7.75 3.75" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      trigger.setAttribute("aria-label",title+": "+selected.label);
      for(const {item,option} of items){const active=option.value===selected.value;item.classList.toggle("is-selected",active);item.setAttribute("aria-selected",String(active));}
    };
    function close(focus){wrap.dataset.open="false";trigger.setAttribute("aria-expanded","false");if(focus)trigger.focus();}
    function open(){
      closeMenu();openMenu=close;wrap.dataset.open="true";trigger.setAttribute("aria-expanded","true");
      menu.style.left="";menu.style.right="";
      if(menu.getBoundingClientRect().right>view.innerWidth-8){menu.style.left="auto";menu.style.right="0";}
      if(menu.getBoundingClientRect().left<8){menu.style.right="auto";menu.style.left=(8-wrap.getBoundingClientRect().left)+"px";}
      items.find(x=>x.option.value===host.parameters.get()[d.id])?.item.focus();
    }
    listen(trigger,"keydown",e=>{if(["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();open();}});
    items.forEach(({item},index)=>listen(item,"keydown",e=>{
      let target;
      if(e.key==="ArrowDown")target=(index+1)%items.length;
      else if(e.key==="ArrowUp")target=(index+items.length-1)%items.length;
      else if(e.key==="Home")target=0;
      else if(e.key==="End")target=items.length-1;
      else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeMenu(true);return;}
      else if(e.key==="Tab"){closeMenu(true);return;}
      else return;
      e.preventDefault();items[target].item.focus();
    }));
    updates.push(sync);return wrap;
  }
  function control(d){
    const name=d.label||d.id;
    if(d.type==="enum")return dropdown(d);
    const input=el("input");input.setAttribute("aria-label",name);
    if(d.type==="boolean"){
      input.type="checkbox";input.className="et-toggle";
      const wrap=el("label","et-toggle-label");wrap.append(input,doc.createTextNode(name));
      listen(input,"change",()=>host.parameters.set({[d.id]:input.checked}));
      updates.push(values=>input.checked=values[d.id]);return wrap;
    }
    if(d.type==="text"){
      input.type="text";input.className="et-text";
      listen(input,"input",()=>host.parameters.set({[d.id]:input.value}));
      updates.push(values=>{if(input.value!==values[d.id])input.value=values[d.id];});return input;
    }
    const field=el("div","field"),lab=el("label","",name),out=el("output");
    const range=Number.isFinite(d.min)&&Number.isFinite(d.max)&&d.max>d.min;
    input.type=range?"range":"number";
    if(!range)input.className="et-text";
    if(d.min!==undefined)input.min=d.min;if(d.max!==undefined)input.max=d.max;
    input.step=d.step??"any";lab.append(out);field.append(lab,input);
    listen(input,range?"input":"change",()=>{
      const v=input.valueAsNumber;
      if(!Number.isFinite(v)||(d.min!==undefined&&v<d.min)||(d.max!==undefined&&v>d.max)){input.value=host.parameters.get()[d.id];return;}
      host.parameters.set({[d.id]:v});
    });
    updates.push(values=>{input.value=values[d.id];out.value=Number(values[d.id]).toFixed(d.decimals??2)+(d.unit||"");});
    return field;
  }
  async function exportFile(format){
    try{
      const blob=await host.export(format);
      if(disposed)return;
      if(!(blob instanceof view.Blob))throw Error("Export must return a Blob");
      const url=view.URL.createObjectURL(blob),link=el("a");link.href=url;link.download=(options.filename||"specimen")+"."+format;link.click();view.setTimeout(()=>view.URL.revokeObjectURL(url),1000);
      if(status)status.textContent="Exported "+format.toUpperCase();
    }catch(error){if(status)status.textContent=String(error.message||error);else throw error;}
  }
  function dispose(){
    if(disposed)return;disposed=true;closeMenu();controller.abort();
    const errors=[];
    for(const action of [...cleanups.reverse(),()=>host?.dispose(),()=>shell.remove()])try{action();}catch(error){errors.push(error);}
    if(errors.length)throw new AggregateError(errors,"Harness disposal failed");
  }
  try{
    let toolbar,groups,footer;
    if(mode==="studio"){
      const header=el("header","et-header"),identity=el("div","identity"),h1=el("h1","",options.title||"Specimen"),right=el("div","header-right");
      h1.append(doc.createTextNode(" "),el("span","",options.subtitle||""));
      identity.append(el("small","rail",options.kicker||"01 · PROCEDURAL SPECIMEN"),h1);
      status=el("small","rail","Ready");status.setAttribute("role","status");
      themeButton=button("",()=>theme(shell.classList.contains("surface--light")?"dark":"light"));
      right.append(status,themeButton);header.append(identity,right);
      const main=el("main","et-main");toolbar=el("div","bar");groups=el("div","controls");footer=el("div","footer");footer.append(el("small","rail",options.footer||"LIVE PARAMETERS"),el("small","rail",""));
      main.append(toolbar,frame,footer,groups);shell.append(header,main);
      if(options.details){const details=el("details");details.append(el("summary","",options.details.title||"Rendering model"),el("p","",options.details.text||""));main.append(details);}
    }else{toolbar=el("nav","et-dock");toolbar.setAttribute("aria-label","Showcase controls");shell.append(frame,toolbar);
      if(integration.overlayStatus){status=el("small","rail","");status.setAttribute("role","status");toolbar.append(status);}}
    host=mountSpecimen(frame,definition,{initial:options.initial,clockFactory:options.clockFactory,observeResize:options.observeResize});
    const selected=host.parameters.definitions.filter(d=>!options.parameters||options.parameters.includes(d.id));
    const panels=new Map();
    for(const d of selected){
      const inBar=mode==="overlay"||d.type==="enum"||d.type==="text"||options.toolbar?.includes(d.id);
      if(inBar){toolbar.append(control(d));continue;}
      const group=d.group||"Parameters";
      if(!panels.has(group)){
        const section=el("section","group"),heading=el("h2");
        heading.append(el("span","rail",String(panels.size+1).padStart(2,"0")),doc.createTextNode(group));
        section.append(heading);groups.append(section);panels.set(group,section);
      }
      panels.get(group).append(control(d));
    }
    if(groups){groups.hidden=panels.size===0;groups.style.setProperty("--et-columns",panels.size||1);}
    if(mode==="studio")toolbar.append(el("span","bar-spacer"),el("span","tool-divider"));
    if(host.timeline){
      const clock=host.timeline;
      const play=button("Play",()=>toggleSpecimenPlayback(host));
      toolbar.append(play);
      cleanups.push(bindCanvasSpace(frame,play));
      let scrub,output;
      if(clock.get().seekable&&clock.get().duration!==null){
        const field=el("div","field et-time"),lab=el("label","","Time"),range=el("input");
        range.type="range";range.min=0;range.max=clock.get().duration;range.step="any";range.setAttribute("aria-label","Time");
        output=el("output");lab.append(output);field.append(lab,range);scrub=range;
        listen(range,"input",()=>clock.seek(range.valueAsNumber));toolbar.append(field);
      }
      const syncClock=state=>{const next=state.playing?"Pause":"Play";if(play.textContent!==next)setLabel(play,next);play.classList.toggle("is-active",state.playing);play.setAttribute("aria-pressed",String(state.playing));if(scrub){scrub.value=state.time;output.value=state.time.toFixed(3)+" s";}};
      cleanups.push(clock.subscribe(syncClock));syncClock(clock.get());
    }
    toolbar.append(button("Reset",()=>host.reset()));
    if(mode==="studio")toolbar.append(button("Showcase",()=>showcase(true)));
    for(const format of definition.exports||[])if(host.export)toolbar.append(button("Export "+format.toUpperCase(),()=>exportFile(format),true));
    const sync=values=>updates.forEach(fn=>fn(values));
    cleanups.push(host.parameters.subscribe(sync));sync(host.parameters.get());
    listen(doc,"pointerdown",e=>{if(!shell.contains(e.target)||!e.target.closest?.(".et-dropdown"))closeMenu();});
    listen(shell,"keydown",e=>{if(e.key==="Escape"){if(openMenu){e.preventDefault();closeMenu(true);}else showcase(false);}});
    listen(frame,"dblclick",e=>{if(!e.target.closest?.("button,input,select,a"))showcase(!shell.classList.contains("showcase"));});
    theme(initialTheme);host.resize();
  }catch(error){try{dispose();}catch(cleanupError){throw new AggregateError([error,cleanupError],"Harness mount failed");}throw error;}
  return Object.freeze({shell,host,theme,showcase,dispose,...(integration.overlayStatus?{closeMenus:()=>closeMenu()}: {})});
}
