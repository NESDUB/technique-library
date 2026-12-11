/* Stateless time-response primitives. Time is in seconds; angles in radians. */
const analyticMotion = (()=>{
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,u)=>a+(b-a)*u;
const smooth=u=>{u=clamp(u);return u*u*(3-2*u)};
const ease=(t,a,b)=>smooth((t-a)/(b-a));
const settle=(t,a,k=12)=>1-Math.exp(-Math.max(0,t-a)*k);
function attackResponse(t,k,a){
  const u=Math.max(0,t),r=Math.min(u,a);
  return 1-Math.exp(-k*(r*r/(2*a)+Math.max(0,u-a)));
}
function recoil(t,amplitude,w,release,decay,w2,fadeStart,fadeEnd){
  const d=Math.max(0,t-release);
  return t<release?-amplitude*Math.cos(w*t):
    -amplitude*Math.cos(w*release)*Math.exp(-decay*d)*Math.cos(w2*d)*(1-ease(t,fadeStart,fadeEnd));
}
return Object.freeze({clamp,lerp,smooth,ease,settle,attackResponse,recoil});
})();
