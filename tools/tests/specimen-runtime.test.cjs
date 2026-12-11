/* Node 18+ optional runtime tests; no DOM library needed. */
const fs=require("node:fs"), path=require("node:path");
const root=path.resolve(__dirname,"../..");
const scripts=["runtime/state/observable-state/state.js","runtime/parameters/parameter-store/parameters.js","runtime/time/timeline/timeline.js","runtime/lifecycle/specimen-host/host.js"];
const source=scripts.map(p=>fs.readFileSync(path.join(root,p),"utf8")).join("\n");
const api=new Function(source+"\nreturn {createStateStore,createParameterStore,createTimeline,mountSpecimen};")();
function runRuntimeChecks(api) {
  const {createStateStore,createParameterStore,createTimeline,mountSpecimen}=api;
  const checks=[];
  function check(name,test){if(!test)throw Error("FAIL: "+name);checks.push(name);}
  function throws(fn){try{fn();return false;}catch(error){return true;}}
  function scheduler(){
    let now=0,id=0;const work=new Map();
    return {now:()=>now,request:fn=>{work.set(++id,fn);return id;},cancel:key=>work.delete(key),advance(ms){now+=ms;const batch=[...work.values()];work.clear();batch.forEach(fn=>fn(now));},pending:()=>work.size};
  }
  const def=[{id:"amount",type:"number",default:64,min:0,max:110},{id:"mode",type:"enum",default:"a",options:["a","b"]}];
  const p=createParameterStore(def),q=createParameterStore(def);
  let notices=0;const unsubscribe=p.subscribe(()=>notices++);
  p.set({amount:80});check("parameter instance isolation",q.get().amount===64&&p.get().amount===80);
  check("atomic invalid patch rejection",throws(()=>p.set({amount:90,mode:"invalid"}))&&p.get().amount===80);
  check("unknown parameter rejected",throws(()=>p.set({unknown:1})));
  p.set({amount:80});check("no redundant notifications",notices===1);
  p.reset();check("default reset",p.get().amount===64);
  unsubscribe();p.set({amount:30});check("unsubscribe",notices===2);
  p.dispose();check("disposed parameter store rejects updates",throws(()=>p.set({amount:20})));
  const sch=scheduler(),clock=createTimeline({duration:2,seekable:true,scheduler:sch});
  clock.play();sch.advance(500);check("clock advances in seconds",clock.get().time===.5);
  clock.pause();sch.advance(500);check("pause stops scheduling",clock.get().time===.5&&sch.pending()===0);
  clock.seek(1.9);clock.play();sch.advance(500);check("finite timeline stops at end",clock.get().time===2&&!clock.get().playing);
  clock.reset();clock.setSpeed(2);clock.play();sch.advance(250);check("speed and reset",clock.get().time===.5);
  clock.dispose();check("clock disposal cancels RAF",sch.pending()===0);
  const looping=createTimeline({duration:1,loop:true,seekable:true,scheduler:sch});looping.play();sch.advance(1250);check("loop wraps time",looping.get().time===.25);looping.dispose();
  const noSeek=createTimeline({scheduler:sch});check("nonseekable clock rejects seek",throws(()=>noSeek.seek(1)));noSeek.dispose();
  const document={defaultView:{devicePixelRatio:2},createElement(){return {style:{},remove(){if(this.parent){this.parent.children=this.parent.children.filter(c=>c!==this);this.parent=null;}}};}};
  function container(){return {ownerDocument:document,children:[],width:100,height:80,append(child){child.parent=this;this.children.push(child);},getBoundingClientRect(){return {width:this.width,height:this.height};}};}
  const c1=container(),c2=container();let renders=[],cleaned=0,reset=0;
  const specimen={parameters:def,create({stage,onDispose}){const frames=[];renders.push(frames);onDispose(()=>cleaned++);return {render(frame){frames.push(frame);},reset(){reset++;}};}};
  const h1=mountSpecimen(c1,specimen),h2=mountSpecimen(c2,specimen);
  check("static mount requires no clock",h1.timeline===null&&renders[0].length===1);
  h1.parameters.set({amount:99});check("independent host render/state",renders[0].at(-1).parameters.amount===99&&renders[1].at(-1).parameters.amount===64);
  c1.width=200;h1.resize();check("resize viewport",renders[0].at(-1).viewport.width===200&&renders[0].at(-1).delta===0);
  h1.reset();check("host reset",reset===1&&h1.parameters.get().amount===64);
  h1.dispose();h1.dispose();check("idempotent independent disposal",c1.children.length===0&&c2.children.length===1&&cleaned===1);
  h2.dispose();check("all cleanup callbacks executed",cleaned===2);
  check("failed mount cleans stage",throws(()=>mountSpecimen(c1,{create(){throw Error("fixture");}}))&&c1.children.length===0);
  const animated=mountSpecimen(c1,{...specimen,timeline:{seekable:true}},{clockFactory:cfg=>createTimeline({...cfg,scheduler:sch})});
  animated.timeline.play();sch.advance(100);check("host renders clock delta",Math.abs(renders.at(-1).at(-1).delta-.1)<1e-8);
  animated.dispose();check("animated host cancels scheduler",sch.pending()===0&&c1.children.length===0);
  return checks;
}
const checks=runRuntimeChecks(api);for(const name of checks)console.log("PASS "+name);console.log(checks.length+" checks passed");
