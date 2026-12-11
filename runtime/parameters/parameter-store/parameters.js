function createParameterStore(definitions = [], initial = {}) {
  const specs = new Map(), defaults = Object.create(null);
  function normalize(d, value) {
    if(d.type==="number"){
      if(typeof value!=="number" || !Number.isFinite(value)) throw Error("Invalid number: "+d.id);
      if((d.min!==undefined && value<d.min)||(d.max!==undefined && value>d.max)) throw Error("Out of range: "+d.id);
      return value;
    }
    if(d.type==="boolean" && typeof value==="boolean") return value;
    if(d.type==="text" && typeof value==="string") return value;
    if(d.type==="enum" && d.options.some(o=>o.value===value)) return value;
    throw Error("Invalid parameter: "+d.id);
  }
  for(const raw of definitions){
    const d={...raw};
    if(typeof d.id!=="string" || !/^[a-zA-Z][\w-]*$/.test(d.id) || specs.has(d.id) || ["constructor","prototype","__proto__"].includes(d.id)) throw Error("Invalid or duplicate parameter ID");
    if(!["number","boolean","text","enum"].includes(d.type)) throw Error("Invalid parameter type: "+d.id);
    if(d.type==="number"){
      for(const k of ["min","max","step"]) if(d[k]!==undefined && !Number.isFinite(d[k])) throw Error("Invalid bound: "+d.id);
      if(d.min!==undefined && d.max!==undefined && d.min>d.max || d.step!==undefined && d.step<=0) throw Error("Invalid interval: "+d.id);
      if(d.decimals!==undefined && (!Number.isInteger(d.decimals)||d.decimals<0||d.decimals>12)) throw Error("Invalid decimals: "+d.id);
    }
    if(d.type==="enum"){
      if(!Array.isArray(d.options)||!d.options.length) throw Error("Missing options: "+d.id);
      d.options=Object.freeze(d.options.map(o=>Object.freeze(typeof o==="string"?{value:o,label:o}:{...o})));
      if(d.options.some(o=>typeof o.value!=="string"||typeof o.label!=="string")||new Set(d.options.map(o=>o.value)).size!==d.options.length) throw Error("Invalid options: "+d.id);
    }
    Object.freeze(d); specs.set(d.id,d); defaults[d.id]=normalize(d,d.default);
  }
  const validate=values=>{
    for(const [key,value] of Object.entries(values)){
      if(!specs.has(key)) throw Error("Unknown parameter: "+key);
      normalize(specs.get(key),value);
    }
    return values;
  };
  const store=createStateStore({...defaults,...initial},validate);
  return Object.freeze({definitions:Object.freeze([...specs.values()]),get:store.get,set:store.set,
    reset:()=>store.set(defaults),subscribe:store.subscribe,dispose:store.dispose});
}
