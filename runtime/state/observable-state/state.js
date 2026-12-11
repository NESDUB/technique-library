function createStateStore(initial, validate = value => value) {
  let value = Object.freeze({...validate({...initial})}), disposed = false;
  const listeners = new Set();
  function check(){ if(disposed) throw Error("State store disposed"); }
  function set(patch){
    check();
    const next = Object.freeze({...validate({...value,...patch})});
    if(Object.keys(next).length===Object.keys(value).length &&
       Object.keys(next).every(key=>Object.is(next[key],value[key]))) return value;
    value=next;
    for(const listener of [...listeners]) listener(value);
    return value;
  }
  return Object.freeze({get:()=>value,set,subscribe(listener){
    check(); listeners.add(listener); return ()=>listeners.delete(listener);
  },dispose(){disposed=true;listeners.clear();}});
}
