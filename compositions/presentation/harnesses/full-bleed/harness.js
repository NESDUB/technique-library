/* Full-bleed interaction and layout over the canonical Editorial Tension controls. */
function mountFullBleedHarness(container,definition,options={}){
  const fit=options.fit??"cover";
  if(!["contain","cover","fill"].includes(fit))throw Error("Invalid viewport fit");
  const mounted=mountEditorialHarness(container,definition,{...options,mode:"overlay",fit},"fb-harness",{overlayStatus:true});
  const {shell,host}=mounted,doc=shell.ownerDocument;
  const controller=new AbortController(),on=(n,t,f)=>n.addEventListener(t,f,{signal:controller.signal});
  let disposed=false,dialog;
  function dispose(){
    if(disposed)return;disposed=true;controller.abort();
    try{if(dialog?.open)dialog.close();}finally{mounted.dispose();}
  }
  try{
    shell.style.height=options.height??"var(--fb-height)";
    const frame=shell.querySelector(":scope > .frame"),dock=shell.querySelector(":scope > .et-dock");
    if(!frame||!dock)throw Error("Editorial overlay anatomy unavailable");
    if(!frame.hasAttribute("tabindex"))frame.tabIndex=0;
    frame.setAttribute("aria-description","Click or press E to edit; Escape closes calibration.");
    dialog=doc.createElement("dialog");dialog.className="fb-editor";
    dialog.setAttribute("aria-label",(options.title||"Specimen")+" calibration");
    const closeButton=doc.createElement("button");closeButton.type="button";closeButton.className="glass-pill";
    const label=doc.createElement("span"),text=doc.createElement("span");
    label.className="pill-label";label.dataset.label="Close";text.className="pill-label-text";text.textContent="Close";
    label.append(text);closeButton.append(label);dock.append(closeButton);
    dialog.append(dock);shell.append(dialog);
    function open(){if(!disposed&&!dialog.open)dialog.showModal();}
    function close(){if(dialog.open){mounted.closeMenus();dialog.close();}}
    on(closeButton,"click",close);
    on(dialog,"close",()=>{if(!disposed){mounted.closeMenus();frame.focus({preventScroll:true});}});
    on(dialog,"click",e=>{if(e.target===dialog)close();});
    on(frame,"click",e=>{if(!e.target.closest?.("button,input,textarea,select,a,[contenteditable]"))open();});
    on(doc,"keydown",e=>{
      if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.isComposing)return;
      const focused=shell.contains(doc.activeElement),sole=doc.activeElement===doc.body&&doc.querySelectorAll(".fb-harness").length===1;
      if(!focused&&!sole)return;
      if(e.key.toLowerCase()==="e"&&!dialog.open&&!e.target.closest?.("input,textarea,select,[contenteditable]")){e.preventDefault();open();}
    });
    host.resize();
    return Object.freeze({shell,host,dispose,open,close,theme:mounted.theme});
  }catch(error){try{dispose();}catch(cleanup){throw new AggregateError([error,cleanup],"Full-bleed mount failed");}throw error;}
}
