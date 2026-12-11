/* Bare presentation: same host, no harness CSS or control chrome required. */
function mountFullBleed(container,definition,options={}){
  if(!container?.ownerDocument)throw Error("Invalid full-bleed mount");
  const fit=options.fit??"cover";
  if(!["contain","cover","fill"].includes(fit))throw Error("Invalid viewport fit");
  const doc=container.ownerDocument,shell=doc.createElement("section");
  shell.className="specimen-bare";
  shell.style.height=options.height??"100dvh";
  shell.style.setProperty("--bare-fit",fit);
  if(options.artBackground)shell.style.background=options.artBackground;
  const viewport=doc.createElement("div");viewport.className="specimen-bare-viewport";shell.append(viewport);
  container.append(shell);
  let host,disposed=false;
  const cleanups=[];
  function dispose(){
    if(disposed)return;disposed=true;
    const errors=[];
    for(const action of [...cleanups.reverse(),()=>host?.dispose(),()=>shell.remove()]){
      try{action();}catch(error){errors.push(error);}
    }
    if(errors.length)throw new AggregateError(errors,"Full-bleed disposal failed");
  }
  try{
    host=mountSpecimen(viewport,definition,{initial:options.initial,clockFactory:options.clockFactory,observeResize:options.observeResize});
    if(host.timeline){
      const button=doc.createElement("button");button.type="button";
      button.className="specimen-bare-play";
      button.hidden=options.playbackControl!==true;
      const click=()=>toggleSpecimenPlayback(host);
      button.addEventListener("click",click);
      cleanups.push(()=>button.removeEventListener("click",click));
      const sync=state=>{button.textContent=state.playing?"Pause":"Play";button.setAttribute("aria-pressed",String(state.playing));};
      cleanups.push(host.timeline.subscribe(sync));sync(host.timeline.get());
      shell.append(button);
      host.stage.setAttribute("aria-label","Artwork; Space toggles playback");
      cleanups.push(bindCanvasSpace(host.stage,button));
    }
    host.resize();
  }catch(error){try{dispose();}catch(cleanupError){throw new AggregateError([error,cleanupError],"Full-bleed mount failed");}throw error;}
  return Object.freeze({shell,host,dispose});
}
