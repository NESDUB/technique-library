function mountSpecimen(container, definition, options={}) {
  if(!container?.ownerDocument || typeof definition?.create!=="function") throw Error("Invalid specimen mount");
  const parameters=createParameterStore(definition.parameters||[],options.initial||{});
  const controller=new AbortController(), cleanups=[];
  const view=container.ownerDocument.defaultView;
  const stage=container.ownerDocument.createElement("div");
  stage.className="specimen-stage"; stage.style.cssText="width:100%;min-width:0;position:relative";
  container.append(stage);
  let disposed=false, ready=false, engine=null, timeline=null;
  let viewport=Object.freeze({width:0,height:0,pixelRatio:view.devicePixelRatio||1});
  function check(){if(disposed)throw Error("Specimen disposed");}
  function render(reason="manual",delta=0){
    check();if(!ready)return;
    const time=timeline?.get().time||0;
    engine.render(Object.freeze({parameters:parameters.get(),viewport,time,delta,reason}));
  }
  function resize(){
    check();
    const r=container.getBoundingClientRect();
    const next={width:r.width,height:r.height,pixelRatio:view.devicePixelRatio||1};
    if(Object.keys(next).every(k=>next[k]===viewport[k]))return;
    viewport=Object.freeze(next);
    if(ready){engine.resize?.(viewport);render("resize");}
  }
  function dispose(){
    if(disposed)return;
    disposed=true;ready=false;
    const errors=[];
    for(const action of [()=>timeline?.dispose(),()=>parameters.dispose(),()=>controller.abort(),...cleanups.reverse(),()=>engine?.dispose?.(),()=>stage.remove()]){
      try{action();}catch(error){errors.push(error);}
    }
    if(errors.length)throw new AggregateError(errors,"Specimen disposal failed");
  }
  try{
    if(definition.timeline){
      if(typeof options.clockFactory!=="function")throw Error("An animated specimen requires an explicit clockFactory");
      timeline=options.clockFactory(definition.timeline);
    }
    engine=definition.create(Object.freeze({stage,parameters,signal:controller.signal,onDispose(fn){if(typeof fn!=="function")throw Error("Invalid cleanup");check();cleanups.push(fn);},invalidate(){if(ready&&!disposed)render("invalidate");}}));
    if(!engine||typeof engine.render!=="function")throw Error("Specimen must implement render(frame)");
    resize();ready=true;
    engine.resize?.(viewport);
    cleanups.push(parameters.subscribe(()=>render("parameters")));
    if(timeline)cleanups.push(timeline.subscribe(event=>{
      if(["tick","seek","reset"].includes(event.reason))render(event.reason,event.delta);
    }));
    if(options.observeResize!==false && typeof view.ResizeObserver==="function"){
      const observer=new view.ResizeObserver(()=>{if(!disposed)resize();});
      observer.observe(container);cleanups.push(()=>observer.disconnect());
    }
    render("mount");
  }catch(error){try{dispose();}catch(cleanupError){throw new AggregateError([error,cleanupError],"Specimen mount failed");}throw error;}
  return Object.freeze({stage,parameters,timeline,render,resize,reset(){
    check();timeline?.pause();engine.reset?.();parameters.reset();if(timeline)timeline.reset();else render("reset");
  },export:typeof engine.export==="function"?(...args)=>{check();return engine.export(...args);}:undefined,
  dispose,get disposed(){return disposed;}});
}
