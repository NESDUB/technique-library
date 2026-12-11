/* Explicitly supply loaded adapters; the local renderer definition is shared. */
const registry=createPresentationRegistry([
  {id:"editorial-tension",type:"harness",modes:["studio","overlay"],mount:mountEditorialHarness},
  {id:"compact-mono",type:"harness",modes:["studio","overlay"],mount:mountCompactMonoHarness},
  {id:"bare",type:"full-bleed",mount:mountFullBleed}
]);
const preview=document.getElementById("preview"),variant=document.getElementById("variant"),mode=document.getElementById("mode");
let mounted;
function selectPresentation(){
  mounted?.dispose();
  const options={clockFactory:createTimeline,artBackground:"#F0EFE9",title:"Specimen",subtitle:"Procedural field",footer:"ONE RENDERER / LIVE PARAMETERS"};
  mode.disabled=variant.value==="board"||variant.value==="bare";
  if(variant.value==="board"){
    mounted=mountSpecimenBoard(preview,registry,[
      {label:"01 / EDITORIAL TENSION",definition,presentation:{type:"harness",variant:"editorial-tension",mode:"studio"},options},
      {label:"02 / COMPACT MONO",definition,presentation:{type:"harness",variant:"compact-mono",mode:"studio"},options:{...options,initial:{amplitude:92}}}
    ],{columns:2});
  }else if(variant.value==="bare"){
    mounted=registry.mount(preview,definition,{type:"full-bleed",variant:"bare"},{...options,height:"calc(100dvh - 70px)",fit:"contain",playbackControl:true});
  }else{
    mounted=registry.mount(preview,definition,{type:"harness",variant:variant.value,mode:mode.value},options);
  }
}
variant.addEventListener("change",selectPresentation);
mode.addEventListener("change",selectPresentation);
selectPresentation();
