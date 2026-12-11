/* Explicit, instance-local presentation selection. No implicit registration. */
function createPresentationRegistry(entries) {
  const adapters=new Map();
  const valid=value=>typeof value==="string"&&/^[a-z][a-z0-9-]*$/.test(value);
  if(!Array.isArray(entries))throw Error("Expected presentation adapters");
  for(const raw of entries){
    if(!valid(raw?.id)||!valid(raw.type)||typeof raw.mount!=="function"||adapters.has(raw.id))throw Error("Invalid or duplicate presentation adapter");
    const modes=raw.modes||[];
    if(!Array.isArray(modes)||!modes.every(valid)||new Set(modes).size!==modes.length)throw Error("Invalid presentation modes");
    adapters.set(raw.id,Object.freeze({id:raw.id,type:raw.type,modes:Object.freeze([...modes]),mount:raw.mount}));
  }
  function resolve(selection){
    if(!selection||!valid(selection.type)||!valid(selection.variant))throw Error("Explicit presentation type and variant required");
    const adapter=adapters.get(selection.variant);
    if(!adapter||adapter.type!==selection.type)throw Error("Unknown or incompatible presentation: "+selection.variant);
    const mode=selection.mode??adapter.modes[0];
    if(mode!==undefined&&!adapter.modes.includes(mode))throw Error("Unsupported presentation mode: "+mode);
    return {adapter,mode};
  }
  return Object.freeze({
    list:()=>Object.freeze([...adapters.values()].map(({id,type,modes})=>Object.freeze({id,type,modes}))),
    mount(container,definition,selection,options={}){
      const {adapter,mode}=resolve(selection);
      if(Object.hasOwn(options,"mode"))throw Error("Declare mode in presentation selection only");
      const mounted=adapter.mount(container,definition,{...options,...(mode===undefined?{}:{mode})});
      if(!mounted?.shell||!mounted.host||typeof mounted.dispose!=="function"){
        mounted?.dispose?.();throw Error("Adapter must return shell, host and dispose");
      }
      return mounted;
    }
  });
}
