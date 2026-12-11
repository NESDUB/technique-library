/* Seeded weighted selection, retention and overlap rejection. */
const retainedWeightedSelection=(()=>{
function pick(pool,rand,phrase){
  let candidates=pool.filter(n=>phrase?n.n>1:n.n===1);
  if(!candidates.length)candidates=pool;
  if(!candidates.length)return null;
  let v=rand()*candidates.reduce((s,n)=>s+n.weight,0);
  for(const n of candidates){v-=n.weight;if(v<=0)return n}
  return candidates[candidates.length-1];
}
function nextRetainedSelection(tick,prev,seed,retain,density,candidates,options){
  const r=seededIntegerStream.rng(seed,tick),{overlaps,required,phraseProbability}=options;
  const count=options.minCount+(r()<.5?options.maxCount-options.minCount:0);
  let nodes=[];
  for(const n of prev?.nodes||[])if(r()<retain&&nodes.length<count&&!nodes.some(m=>overlaps(n,m)))nodes.push(n);
  // In the close-up, the camera reveals a local region of the global graph.
  // Ensure at least one visible highlight, but retain off-screen vertices.
  if(required&&!nodes.some(required)){
    const pool=candidates.filter(n=>required(n)&&!nodes.some(m=>overlaps(n,m)));
    const n=pick(pool,r,r()<phraseProbability);if(n)nodes.push(n);
  }
  while(nodes.length<count){
    const pool=candidates.filter(n=>!nodes.some(m=>n.id===m.id||overlaps(n,m)));
    const n=pick(pool,r,r()<phraseProbability);if(!n)break;nodes.push(n);
  }
  return {nodes,edges:sampleConnectedGraph(nodes.length,density,r)};
}
return Object.freeze({next:nextRetainedSelection});
})();
