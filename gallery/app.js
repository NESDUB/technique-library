(()=>{
"use strict";
const data=JSON.parse(document.getElementById("gallery-data").textContent);
const catalog=data.resources,records=new Map(catalog.map(r=>[r.id,r]));
const specimens=catalog.filter(r=>data.cases[r.id]);
const $=id=>document.getElementById(id),frame=$("preview"),chrome=$("chrome");
const labels={all:"All",specimen:"Visuals",primitive:"Primitives",swatch:"Swatches",composition:"Compositions",runtime:"Runtime",technique:"Techniques",methodology:"Methodologies","case-study":"Cases"};
const fullBleed="composition.presentation.harness.full-bleed";
let selected=specimens.find(r=>r.id==="specimen.typography.morphogenic-lattice")?.id||specimens[0]?.id||catalog[0]?.id;
let kind="specimen",query="",tab="Definition",variant=0,quiet=false,toastTimer,mountToken=0,ready=false,calibrating=false;
const current=()=>records.get(selected);
function caseFor(r=current()){return r&&(data.cases[r.id]||Object.values(data.cases).find(c=>c.case===r.id));}
function visualId(r=current()){return r?.kind==="specimen"&&data.cases[r.id]?r.id:Object.keys(data.cases).find(id=>data.cases[id].case===r?.id);}
function currentVariant(){return caseFor()?.variants[variant];}
function isFullBleed(v=currentVariant()){return v?.project.presentation?.resource===fullBleed;}
function isStandalone(v=currentVariant()){return v?.project.standalone===true;}
function node(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
function btn(txt,fn,cls="pill"){const e=node("button",txt,cls);e.type="button";e.onclick=fn;return e;}
function announce(txt){$("toast").textContent=txt;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,2200);}
function panel(name,on){$(name).hidden=!on;$({index:"browseBtn",inspect:"inspectBtn"}[name]).setAttribute("aria-expanded",String(on));if(name==="index")$("specimenBtn").setAttribute("aria-expanded",String(on));}
function closePanels(){["index","inspect"].forEach(n=>panel(n,false));}
function showChrome(on){quiet=!on;chrome.classList.toggle("quiet",quiet);chrome.inert=quiet||calibrating;if(!on){closePanels();$("stage").focus({preventScroll:true});}}
function togglePanel(name){showChrome(true);const open=$(name).hidden;if(open&&innerWidth<=700)panel(name==="index"?"inspect":"index",false);panel(name,open);if(open&&name==="index")$("search").focus();}
function setCalibrating(on){calibrating=on;chrome.classList.toggle("calibrating",on);chrome.inert=on||quiet;$("calBtn").setAttribute("aria-expanded",String(on));}
function defaultVariant(){const i=caseFor()?.variants.findIndex(isFullBleed)??-1;return Math.max(0,i);}
function select(id){if(!records.has(id))return;selected=id;variant=defaultVariant();tab="Definition";update();if(innerWidth<=700)panel("index",false);}
function cycle(d){if(!specimens.length)return;const i=specimens.findIndex(r=>r.id===visualId());select(specimens[i<0?(d>0?0:specimens.length-1):(i+d+specimens.length)%specimens.length].id);}
function renderIndex(){const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);const list=catalog.filter(r=>(kind==="all"||r.kind===kind||(kind==="specimen"&&data.cases[r.id]))&&terms.every(t=>[r.name,r.id,r.kind,r.domain,r.applicability,...r.tags].join(" ").toLowerCase().includes(t)));$("resultCount").textContent=String(list.length).padStart(2,"0")+" / "+catalog.length+" RESOURCES";$("filters").replaceChildren(...Object.entries(labels).map(([k,v])=>{const b=btn(v,()=>{kind=k;renderIndex()});b.setAttribute("aria-pressed",String(k===kind));return b;}));$("results").replaceChildren(...list.map(r=>{const b=btn("",()=>select(r.id),"result"+(r.id===selected?" selected":""));b.setAttribute("aria-pressed",String(r.id===selected));const main=node("div");main.append(node("div",r.name,"name"),node("span",r.id.split(".").slice(0,-1).join(" / ").toUpperCase(),"sub"));const right=node("span",undefined,"right");if(r.id===selected)right.append(node("span",undefined,"bead"));right.append(node("span",caseFor(r)?"↗":"→"));b.append(node("span",String(catalog.indexOf(r)+1).padStart(2,"0"),"number"),main,right);return b;}));if(!list.length)$("results").append(node("p","No matching resources.","muted"));}
function depLink(id){return records.has(id)?btn(records.get(id).name,()=>select(id),"dependency"):node("p",id,"identifier");}
function section(title,children){const s=node("section",undefined,"section");s.append(node("h3",title),...children);return s;}
function links(ids,empty="None"){return ids.length?ids.map(depLink):[node("p",empty,"muted")];}
function field(label,input){const l=node("label",undefined,"field");l.append(node("span",label),input);return l;}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=node("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function exportZip(v){download(visualId().split(".").at(-1)+"-project.zip",Uint8Array.from(atob(v.package),c=>c.charCodeAt(0)),"application/zip");}
function renderInspector(){const r=current(),v=currentVariant(),c=caseFor();$("insKind").textContent=r.kind.toUpperCase()+" / "+r.domain.toUpperCase();$("insName").textContent=r.name;
const names=["Definition","Dependencies",...(v?["Assembly"]:[]),"Source"];if(!names.includes(tab))tab="Definition";$("tabs").replaceChildren(...names.map(n=>{const b=btn(n,()=>{tab=n;renderInspector()});b.setAttribute("aria-pressed",String(n===tab));return b;}));const out=$("insBody");out.replaceChildren();
if(tab==="Definition"){out.append(node("p",r.applicability),section("CANONICAL ID",[node("p",r.id,"identifier")]),section("DEFINITION",[node("div",r.definition,"definition")]),section("DEFINITION PATH",[node("p",r.path,"identifier")]),section("EVIDENCE",[node("p",r.evidence,"muted")]),section("CASE EVIDENCE",links(r.origin.cases,"No linked case")));}
else if(tab==="Dependencies"){out.append(section("DIRECT DEPENDENCIES",links(r.dependencies)),section("TRANSITIVE CLOSURE",links(r.closure)),section("USED BY",links(r.usedBy,"No direct consumers")));}
else if(tab==="Assembly"&&v){const sel=node("select");sel.setAttribute("aria-label","Presentation");c.variants.forEach((item,i)=>{const o=node("option",item.label);o.value=String(i);sel.append(o);});sel.value=String(variant);sel.onchange=()=>{variant=Number(sel.value);renderInspector();mountPreview();};
const actions=node("div",undefined,"assembly-actions");actions.append(btn("Export HTML ↗",()=>download(visualId().split(".").at(-1)+".html",v.html,"text/html"),"pill solid"),btn(isStandalone(v)?"Standalone ZIP ↗":"Project ZIP ↗",()=>exportZip(v)));out.append(field("Presentation",sel),actions,node("p",isStandalone(v)?"Original byte-preserved HTML. ZIP contains the standalone implementation and launch instructions; full analysis and evidence are in the case directory. Native H controls are retained.":"Exact assembled configuration. Live edits stay in the specimen; exports here use assembly defaults. Use the specimen controls to export current artwork.","muted"),node("pre",JSON.stringify(v.project,null,2)),section("RESOLVED RESOURCES",links(v.report.resources)),node("p",v.report.bytes.toLocaleString()+" bytes · SHA-256 "+v.report.sha256,"identifier"));}
else{for(const s of r.sources){out.append(node("p",s.path,"identifier"),node("pre",s.text));}if(!r.sources.length)out.append(node("p","Documentary resource; no executable entrypoint.","muted"));}}

/* Preview-only bridge. The original assembler output and exported bytes are unchanged.
   Sandboxed child has no same-origin access; only a small, source-checked message protocol. */
function previewBridge(token,full,standalone){
  const channel="technique-library-gallery";
  const send=(type,value)=>parent.postMessage({channel,token,type,value},"*");
  const dialog=full?document.querySelector(".fb-editor"):null;
  const interactive=e=>e.target.closest?.("button,input,textarea,select,a,[contenteditable],[role=button]");
  if(standalone){
    const panel=document.getElementById("panel");
    const report=()=>send("calibration",!!panel&&!panel.hidden);
    if(panel)new MutationObserver(report).observe(panel,{attributes:true,attributeFilter:["hidden"]});
    const toggle=()=>document.body.dispatchEvent(new KeyboardEvent("keydown",{key:"h",code:"KeyH",bubbles:true,cancelable:true}));
    window.addEventListener("message",e=>{if(e.source===parent&&e.data?.channel===channel&&e.data.token===token&&e.data.type==="calibrate"&&panel?.hidden)toggle();});
    document.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.defaultPrevented||interactive(e))return;const k=e.key.toLowerCase();if(panel&&!panel.hidden){if(k==="escape"){e.preventDefault();e.stopImmediatePropagation();toggle();}return;}if(!["e","i","/","escape"].includes(k))return;e.preventDefault();e.stopImmediatePropagation();send("key",k);},true);
    send("ready",!!panel);return;
  }
  if(dialog){
    const report=()=>send("calibration",dialog.open);
    new MutationObserver(report).observe(dialog,{attributes:true,attributeFilter:["open"]});
    dialog.addEventListener("close",report);
    window.addEventListener("message",e=>{
      if(e.source!==parent||e.data?.channel!==channel||e.data.token!==token)return;
      if(e.data.type==="calibrate"&&!dialog.open)dialog.showModal();
    });
    document.addEventListener("click",e=>{
      if(dialog.open||interactive(e)||!e.target.closest?.(".frame"))return;
      e.stopImmediatePropagation();send("art-click");
    },true);
  }
  document.addEventListener("keydown",e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.defaultPrevented||dialog?.open||interactive(e))return;
    const k=e.key.toLowerCase();
    if(!["e","i","c","/","escape","arrowleft","arrowright","arrowup","arrowdown"].includes(k))return;
    e.preventDefault();e.stopImmediatePropagation();send("key",k);
  },true);
  send("ready",!!dialog);
}
function mountPreview(){const r=current(),v=currentVariant();ready=false;setCalibrating(false);mountToken++;
  $("docStage").hidden=!!v;frame.hidden=!v;$("calBtn").disabled=!v;
  if(!v){frame.removeAttribute("srcdoc");$("docKind").textContent=r.kind.toUpperCase()+" / "+r.domain.toUpperCase();$("docTitle").textContent=r.name;$("docText").textContent=r.applicability;$("docId").textContent=r.id;return;}
  frame.title=r.name+" interactive showcase";
  const marker=v.html.lastIndexOf("</body>");
  if(marker<0){announce("Invalid assembled preview");frame.srcdoc=v.html;return;}
  const bridge="<script>("+previewBridge.toString()+")("+mountToken+","+JSON.stringify(isFullBleed(v))+","+JSON.stringify(isStandalone(v))+");<"+"/script>";
  frame.srcdoc=v.html.slice(0,marker)+bridge+v.html.slice(marker);
}
function calibrate(){if(!currentVariant())return;closePanels();if((isFullBleed()||isStandalone())&&ready){frame.focus();frame.contentWindow.postMessage({channel:"technique-library-gallery",token:mountToken,type:"calibrate"},"*");}else{showChrome(true);tab="Assembly";renderInspector();panel("inspect",true);announce(isFullBleed()||isStandalone()?"Preview controls are loading":"Use the selected presentation's own controls");}}
function artClick(){if(quiet)showChrome(true);else if(!$("index").hidden||!$("inspect").hidden)closePanels();else showChrome(false);}
function handleKey(k){if(k==="escape"){if(!$("index").hidden||!$("inspect").hidden){closePanels();$("stage").focus();}else showChrome(false);}else if(k==="e")showChrome(quiet);else if(k==="/"){showChrome(true);if(innerWidth<=700)panel("inspect",false);panel("index",true);$("search").focus();}else if(["arrowleft","arrowup","arrowright","arrowdown"].includes(k))cycle(["arrowleft","arrowup"].includes(k)?-1:1);else if(k==="i")togglePanel("inspect");else if(k==="c")calibrate();}
window.addEventListener("message",e=>{const m=e.data;if(e.source!==frame.contentWindow||m?.channel!=="technique-library-gallery"||m.token!==mountToken)return;if(m.type==="ready")ready=m.value===true;else if(m.type==="calibration")setCalibrating(m.value===true);else if(m.type==="art-click")artClick();else if(m.type==="key"&&typeof m.value==="string")handleKey(m.value);});
function update(){const r=current(),v=visualId(),i=specimens.findIndex(s=>s.id===v);$("selectedName").textContent=r.name;$("position").textContent=i>=0?String(i+1).padStart(2,"0")+"/"+String(specimens.length).padStart(2,"0"):r.kind.toUpperCase();$("inventory").textContent=catalog.length+" resources / "+specimens.length+" visual groups";renderIndex();renderInspector();mountPreview();}
$("browseBtn").onclick=()=>togglePanel("index");$("specimenBtn").onclick=()=>{kind="specimen";query="";$("search").value="";renderIndex();togglePanel("index");};$("inspectBtn").onclick=()=>togglePanel("inspect");$("calBtn").onclick=calibrate;$("prev").onclick=()=>cycle(-1);$("next").onclick=()=>cycle(1);$("hide").onclick=()=>showChrome(false);$("theme").onclick=()=>{const root=document.documentElement,light=root.classList.toggle("surface--light");root.classList.toggle("surface--dark",!light);};$("search").oninput=e=>{query=e.target.value;renderIndex();};document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>panel(b.dataset.close,false));$("stage").onclick=artClick;
$("copyId").onclick=async()=>{try{await navigator.clipboard.writeText(selected);announce("Canonical ID copied");}catch(error){const t=node("textarea");t.value=selected;document.body.append(t);t.select();let ok=false;try{ok=document.execCommand("copy");}finally{t.remove();}announce(ok?"Canonical ID copied":"Clipboard unavailable");}};
window.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.defaultPrevented)return;const k=e.key.toLowerCase();if(k!=="escape"&&e.target.closest?.("input,textarea,select,[contenteditable]"))return;if(["escape","e","/","arrowleft","arrowright","arrowup","arrowdown","i","c"].includes(k)){e.preventDefault();handleKey(k);}});
window.addEventListener("resize",()=>{if(innerWidth<=700&&!$("index").hidden&&!$("inspect").hidden)panel("inspect",false);});
variant=defaultVariant();update();
})();
