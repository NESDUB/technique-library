(()=>{
"use strict";
const data=JSON.parse(document.getElementById("gallery-data").textContent);
const records=new Map(data.resources.map(r=>[r.id,r]));
const $=id=>document.getElementById(id);
const labels={"specimen":"Specimens","primitive":"Primitives","swatch":"Swatches","composition":"Compositions","runtime":"Runtime","technique":"Techniques","methodology":"Methodologies","case-study":"Case studies"};
let kind="specimen",query="",selected=data.resources.find(r=>r.kind==="specimen")?.id||data.resources[0]?.id,tab="Preview",variant=0;
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function button(text,action,cls){const n=el("button",text,cls);n.type="button";n.addEventListener("click",action);return n;}
function replace(node,...children){node.replaceChildren(...children);}
function section(title,children){const s=el("section",undefined,"section");s.append(el("div",title,"eyebrow"),...children);return s;}
function link(id){const r=records.get(id);return button(r?.name||id,()=>select(id,true),"link");}
function select(id,resetFilter=false){
  if(!records.has(id))return;
  if(resetFilter){kind=records.get(id).kind;query="";$("search").value="";}
  selected=id;variant=0;tab=previewFor(records.get(id))?"Preview":"Definition";render();
}
function previewFor(r){
  if(!r)return null;
  if(data.cases[r.id])return data.cases[r.id];
  return Object.values(data.cases).find(c=>c.case===r.id)||null;
}
function filtered(){
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return data.resources.filter(r=>(kind==="all"||r.kind===kind)&&terms.every(t=>
    [r.name,r.id,r.kind,r.domain,r.applicability,...r.tags].join(" ").toLowerCase().includes(t)));
}
function renderNav(){
  const ks=["all",...Object.keys(labels)];
  replace($("filters"),...ks.map(k=>{
    const n=button("",()=>{kind=k;const list=filtered();if(!list.some(r=>r.id===selected)&&list.length){selected=list[0].id;variant=0;tab=previewFor(list[0])?"Preview":"Definition";render();}else renderNav();},"filter");
    n.setAttribute("aria-pressed",String(kind===k));
    n.append(el("span",labels[k]||"All resources"),el("span",String(data.resources.filter(r=>k==="all"||r.kind===k).length)));return n;
  }));
  const list=filtered();$("result-count").textContent=`${list.length} RESULTS`;
  replace($("results"),...(list.length?list.map(r=>{
    const n=button("",()=>select(r.id),"resource"+(r.id===selected?" selected":""));
    n.append(el("small",r.kind.toUpperCase()+" / "+r.domain.toUpperCase()),el("span",r.name));return n;
  }):[el("p","No matching resources.","empty")]));
}
function download(name,content,type){
  const object=URL.createObjectURL(new Blob([content],{type}));
  const a=el("a");a.href=object;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(object),1000);
}
function renderInspector(r){
  replace($("inspector"),
    el("div","RESOURCE INSPECTOR","eyebrow"),
    section("CANONICAL ID",[el("p",r.id,"identifier")]),
    section("DIRECT DEPENDENCIES",r.dependencies.length?r.dependencies.map(link):[el("p","None","hint")]),
    section("DEPENDENCY CLOSURE",r.closure.length?r.closure.map(link):[el("p","None","hint")]),
    section("USED BY",r.usedBy.length?r.usedBy.map(link):[el("p","No direct consumers","hint")]),
    section("CASE EVIDENCE",r.origin.cases.length?r.origin.cases.map(link):[el("p","No linked case","hint")]),
    section("DEFINITION PATH",[el("p",r.path,"identifier")]),
    section("EVIDENCE",[el("p",r.evidence,"hint")]));
}
function renderView(r){
  const c=previewFor(r),v=c?.variants[variant];
  const out=$("view");replace(out);
  if(tab==="Preview"&&v){
    const toolbar=el("div",undefined,"toolbar"),label=el("label"),sel=el("select");
    label.append(el("div","PRESENTATION","eyebrow"));sel.setAttribute("aria-label","Presentation");
    c.variants.forEach((item,i)=>{const opt=el("option",item.label);opt.value=String(i);sel.append(opt);});sel.value=String(variant);
    sel.addEventListener("change",()=>{variant=Number(sel.value);renderView(r);});
    label.append(sel);toolbar.append(label,button("Export HTML",()=>download(r.id.split(".").at(-1)+".html",v.html,"text/html"),"primary"),
      button("Project ZIP",()=>download(r.id.split(".").at(-1)+"-project.zip",Uint8Array.from(atob(v.package),c=>c.charCodeAt(0)),"application/zip")));
    const frame=el("iframe");frame.title=r.name+" interactive showcase";frame.setAttribute("sandbox","allow-scripts allow-downloads");frame.srcdoc=v.html;
    out.append(toolbar,frame,el("p","Live controls run inside the original specimen harness. Exports here use the selected assembly's initial defaults; live parameter edits remain inside the preview. Use the specimen's PNG control for the current visual.","hint"),
      el("p",`${v.report.resources.length} resolved resources · ${v.report.bytes.toLocaleString()} bytes · ${v.report.sha256.slice(0,12)}…`,"identifier"));
  }else if(tab==="Assembly"&&v){
    out.append(el("p","This is the exact descriptor used by the existing standalone assembler. The project ZIP includes required case-local files. Reassemble from a Technique Library checkout; no renderer or dependency linker is implemented in this gallery.","description"),
      el("pre",JSON.stringify(v.project,null,2)),button("Download project ZIP",()=>download(r.id.split(".").at(-1)+"-project.zip",Uint8Array.from(atob(v.package),c=>c.charCodeAt(0)),"application/zip"),"primary"),
      section("RESOLVED RESOURCES",v.report.resources.map(id=>records.has(id)?link(id):el("p",id,"identifier"))));
  }else if(tab==="Source"){
    for(const s of r.sources){out.append(el("div",s.path,"code-label"),el("pre",s.text));}
    if(!r.sources.length)out.append(el("p","This resource is documentary, not an executable entrypoint.","empty"));
  }else{
    out.append(el("div",r.definition,"document"));
  }
}
function render(){
  renderNav();const r=records.get(selected);if(!r)return;
  const meta=el("div",undefined,"headline-meta");meta.append(el("span",r.kind.toUpperCase()+" / "+r.domain.toUpperCase(),"eyebrow"),el("span",r.status.toUpperCase(),"status"));
  const tags=el("div",undefined,"tags");for(const t of r.tags)tags.append(el("span",t,"tag"));
  replace($("heading"),meta,el("h2",r.name),el("p",r.applicability,"description"),tags);
  const tabs=[...(previewFor(r)?["Preview","Assembly"]:[]),"Definition","Source"];
  if(!tabs.includes(tab))tab=tabs[0];
  replace($("tabs"),...tabs.map(t=>{const n=button(t,()=>{tab=t;render();});n.setAttribute("aria-pressed",String(tab===t));return n;}));
  renderView(r);renderInspector(r);
}
$("search").addEventListener("input",e=>{query=e.target.value;renderNav();});
$("theme").addEventListener("click",()=>{const light=document.body.classList.toggle("light");$("theme").textContent=light?"Dark theme":"Light theme";});
$("inventory").textContent=`${data.resources.length} RESOURCES / ${Object.keys(data.cases).length} SPECIMENS`;
render();
})();