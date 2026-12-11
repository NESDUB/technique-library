/* One local specimen, two independent mounts; not a canonical library algorithm. */
const definition = {
  parameters:[
    {id:"word",label:"Text",type:"text",default:"SPECIMEN"},
    {id:"view",label:"Display",type:"enum",default:"wave",options:[{value:"wave",label:"Wave field"},{value:"type",label:"Typography"}]},
    {id:"lines",label:"Line count",type:"number",default:15,min:3,max:24,step:1,decimals:0,group:"Composition"},
    {id:"spacing",label:"Spacing",type:"number",default:22,min:8,max:30,step:1,decimals:0,unit:" px",group:"Composition"},
    {id:"amplitude",label:"Amplitude",type:"number",default:64,min:0,max:110,step:1,decimals:0,unit:" px",group:"Motion"},
    {id:"frequency",label:"Frequency",type:"number",default:2.4,min:.5,max:6,step:.1,decimals:1,group:"Motion"},
    {id:"ink",label:"Ink",type:"number",default:68,min:10,max:100,step:1,decimals:0,unit:"%",group:"Material"}
  ],
  timeline:{duration:4,seekable:true,loop:true},
  exports:["png"],
  create({stage}){
    const canvas=stage.ownerDocument.createElement("canvas");
    canvas.width=1600;canvas.height=620;canvas.setAttribute("aria-label","Procedural wave field");stage.append(canvas);
    const ctx=canvas.getContext("2d");
    return {render({parameters:p,time}){
      const {width:w,height:h}=canvas;
      ctx.fillStyle="#F0EFE9";ctx.fillRect(0,0,w,h);
      if(p.view==="type"){ctx.fillStyle="#1A1A19";ctx.font='600 106px "Work Sans",sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(p.word,w/2,h/2,w*.9);return;}
      ctx.strokeStyle="rgba(26,26,25,"+(p.ink/100)+")";ctx.lineWidth=1.5;
      for(let n=0;n<p.lines;n++){
        ctx.beginPath();
        for(let x=0;x<=w;x+=3){
          const u=x/w,envelope=Math.sin(Math.PI*u)**2;
          const y=h/2+(n-(p.lines-1)/2)*p.spacing+Math.sin(u*Math.PI*2*p.frequency+time*Math.PI/2+n*.16)*p.amplitude*envelope;
          if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
        ctx.stroke();
      }
    },export(){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("PNG export failed"))));}};
  }
};
const first=mountEditorialHarness(document.getElementById("first"),definition,{title:"Specimen",subtitle:"Procedural field",footer:"1600 × 620 / CANVAS 2D / LIVE PARAMETERS",artBackground:"#F0EFE9",clockFactory:createTimeline});
const second=mountEditorialHarness(document.getElementById("second"),definition,{title:"Specimen",subtitle:"Independent instance",theme:"light",initial:{amplitude:92,frequency:3.2},artBackground:"#F0EFE9",clockFactory:createTimeline});
