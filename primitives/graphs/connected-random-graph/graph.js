/* Connected undirected graph: spanning tree followed by sampled extra edges. */
function sampleConnectedGraph(count,density,r){
  // Sample an undirected connected graph: random spanning tree, then
  // uniformly sampled extra edges until the desired density is reached.
  const edges=[],seen=new Set(),pairs=[];
  function connect(a,b){if(a>b)[a,b]=[b,a];const key=a+':'+b;if(seen.has(key))return;seen.add(key);edges.push([a,b])}
  const order=Array.from({length:count},(_,i)=>i);
  for(let j=order.length-1;j>0;j--){const k=Math.floor(r()*(j+1));[order[j],order[k]]=[order[k],order[j]]}
  for(let j=1;j<order.length;j++)connect(order[j],order[Math.floor(r()*j)]);
  for(let a=0;a<count;a++)for(let b=a+1;b<count;b++)if(!seen.has(a+':'+b))pairs.push([a,b]);
  for(let j=pairs.length-1;j>0;j--){const k=Math.floor(r()*(j+1));[pairs[j],pairs[k]]=[pairs[k],pairs[j]]}
  const target=Math.max(count-1,Math.round(density*count*(count-1)/2));
  for(const [a,b] of pairs){if(edges.length>=target)break;connect(a,b)}
  return edges;
}
