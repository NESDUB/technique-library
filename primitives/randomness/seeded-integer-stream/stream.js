/* Deterministic uint32 mixing and independently keyed random streams. */
const seededIntegerStream=(()=>{
function hash(n){n=n>>>0;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0}
function rng(seed,tick,stream=0){let s=hash(seed^Math.imul(tick+1,0x9e3779b1)^Math.imul(stream+1,0x85ebca6b));return ()=>{s=(s+0x9e3779b9)>>>0;return hash(s)/4294967296}}
return Object.freeze({hash,rng});
})();
