/* Accepted static carrier arithmetic; no DOM or shared mutable state.
 * W/H are logical sampling dimensions, not export pixel dimensions.
 */
function createMorphogenicLattice(W=520,H=650){
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function blur(a,sigma){
  if(sigma<=0)return a.slice();
  const r=Math.ceil(3*sigma),k=new Float64Array(2*r+1);let total=0;
  for(let i=-r;i<=r;i++){k[i+r]=Math.exp(-.5*(i/sigma)**2);total+=k[i+r]}
  for(let i=0;i<k.length;i++)k[i]/=total;
  const b=new Float32Array(a.length),c=new Float32Array(a.length);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let v=0;for(let j=-r;j<=r;j++)v+=a[y*W+clamp(x+j,0,W-1)]*k[j+r];b[y*W+x]=v;
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let v=0;for(let j=-r;j<=r;j++)v+=b[clamp(y+j,0,H-1)*W+x]*k[j+r];c[y*W+x]=v;
  }return c;
}
function sample(g,x,y){
  x=clamp(x,0,W-1);y=clamp(y,0,H-1);
  const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,x1=Math.min(i+1,W-1),y1=Math.min(j+1,H-1);
  return (g[j*W+i]*(1-a)+g[j*W+x1]*a)*(1-b)+(g[y1*W+i]*(1-a)+g[y1*W+x1]*a)*b;
}
function buildFields(raw,p){
  const g=blur(raw,p.softness),sig=W/(p.columns+.35)*.85,f=blur(g,sig),r=new Float32Array(g.length);
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const i=y*W+x,xx=(f[i+1]-2*f[i]+f[i-1])*sig*sig,yy=(f[i+W]-2*f[i]+f[i-W])*sig*sig;
    const xy=(f[i+W+1]-f[i+W-1]-f[i-W+1]+f[i-W-1])*.25*sig*sig;
    const gap=Math.hypot(xx-yy,2*xy),eig=(xx+yy-gap)/2,diag=2*Math.abs(xy)/(gap+1e-8);
    r[i]=clamp(-eig/.07)*diag*diag*clamp((g[i]-.38)/.28);
  }return {raw,g,r};
}


function makeGlyphRects(fields,p,mode){
  const pitch=W/(p.columns+.35),period=(p.periodRatio??2.5)*pitch,ox=W/2-(p.columns-1)*pitch/2,oy=22.7;
  const {g,r}=fields,rects=[],sites=new Map(),key=(j,k)=>j+":"+k;
  const influence=(x,y)=>mode==="carrier"?0:Math.pow(clamp(sample(g,x,y)/p.saturation),p.response);
  const ridge=(x,y)=>mode==="ridge"?sample(r,x,y):0;
  const response=(x,y)=>{
    const t=influence(x,y);
    const base=p.baseWidth??.125;return Math.max(base,base+(p.mass-base)*t-p.ridge*ridge(x,y)*t);
  };
  for(let j=-6;j<p.columns+6;j++)for(let k=-6;k<Math.ceil(H/period)+7;k++){
    const bx=ox+j*pitch,by=oy+(k+((j%2+2)%2)*.5)*period;
    let x=bx,y=by;
    for(let i=0;i<24;i++){
      const t=influence(x,y);
      x=.65*x+.35*(bx+(bx-W/2)*p.lens*t);
      y=.65*y+.35*(by+(by-H/2)*p.lens*t+p.phase*pitch*t);
    }
    const t=influence(x,y);
    sites.set(key(j,k),{x,y,t});
  }
  for(let j=-4;j<p.columns+4;j++)for(let k=-4;k<Math.ceil(H/period)+5;k++){
    const {x,y,t}=sites.get(key(j,k)),sc=1+p.lens*t;
    const lx=sites.get(key(j-2,k)),rx=sites.get(key(j+2,k));
    const ty=sites.get(key(j,k-1)),by=sites.get(key(j,k+1));
    const corr=p.spacing||0;
    const sx=(1-corr)*sc+corr*clamp((rx.x-lx.x)/(4*pitch),.65,1.35);
    const sy=(1-corr)*sc+corr*clamp((by.y-ty.y)/(2*period),.65,1.35);
    const wl=pitch*sx*response(x-p.side*pitch*sx,y)/2;
    const wr=pitch*sx*response(x+p.side*pitch*sx,y)/2;
    const half=yy=>{
      const t=influence(x,yy);
      const base=p.baseHeight??1.92;return pitch*sy*(base+(p.cellHeight-base)*t+p.heightCurve*4*t*(1-t)-p.ridgeHeight*ridge(x,yy)*t)/2;
    };
    const off=(p.verticalSide||0)*pitch*sy,ht=half(y-off),hb=half(y+off);
    if(x+wr<0||x-wl>W||y+hb<0||y-ht>H)continue;
    rects.push([x-wl,y-ht,x+wr,y+hb].map(v=>Math.round(v*1e6)/1e6));
  }
  return rects;
}
function unionContours(rects){
 const xs=[...new Set(rects.flatMap(r=>[r[0],r[2]]))].sort((a,b)=>a-b);
 const ys=[...new Set(rects.flatMap(r=>[r[1],r[3]]))].sort((a,b)=>a-b);
 const nx=xs.length,ny=ys.length,xi=new Map(xs.map((x,i)=>[x,i])),yi=new Map(ys.map((y,i)=>[y,i]));
 const a=new Int32Array(nx*ny);
 for(const [x0,y0,x1,y1] of rects){
  const l=xi.get(x0),r=xi.get(x1),t=yi.get(y0),b=yi.get(y1);
  a[t*nx+l]++;a[t*nx+r]--;a[b*nx+l]--;a[b*nx+r]++;
 }
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  const i=y*nx+x;a[i]+=(x?a[i-1]:0)+(y?a[i-nx]:0)-(x&&y?a[i-nx-1]:0);
 }
 const occupied=(x,y)=>x>=0&&y>=0&&x<nx-1&&y<ny-1&&a[y*nx+x]>0;
 const edges=[],at=new Map();
 function edge(x,y,x1,y1,dir){
  const key=y*nx+x,id=edges.length;
  edges.push({x,y,x1,y1,dir,used:false});
  if(!at.has(key))at.set(key,[]);at.get(key).push(id);
 }
 for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++)if(occupied(x,y)){
  if(!occupied(x,y-1))edge(x,y,x+1,y,0);
  if(!occupied(x+1,y))edge(x+1,y,x+1,y+1,1);
  if(!occupied(x,y+1))edge(x+1,y+1,x,y+1,2);
  if(!occupied(x-1,y))edge(x,y+1,x,y,3);
 }
 const loops=[];
 for(let start=0;start<edges.length;start++){
  if(edges[start].used)continue;
  let i=start,loop=[];
  for(let n=0;n<=edges.length;n++){
   const e=edges[i];if(e.used)break;e.used=true;
   loop.push([xs[e.x],ys[e.y]]);
   const candidates=(at.get(e.y1*nx+e.x1)||[]).filter(j=>!edges[j].used||j===start);
   if(!candidates.length)break;
   const priority=d=>[1,0,3,2].indexOf((d-e.dir+4)%4);
   candidates.sort((a,b)=>priority(edges[a].dir)-priority(edges[b].dir));
   i=candidates[0];if(i===start)break;
  }
  if(loop.length<4)continue;
  loop=loop.filter((p,i)=>{
   const q=loop[(i+loop.length-1)%loop.length],r=loop[(i+1)%loop.length];
   return Math.abs((p[0]-q[0])*(r[1]-p[1])-(p[1]-q[1])*(r[0]-p[0]))>1e-8;
  });
  if(loop.length>=4)loops.push(loop);
 }return loops;
}
function fillet(loop,r){
 const fmt=p=>p.map(v=>v.toFixed(5)).join(" ");
 const corners=loop.map((p,i)=>{
  const a=loop[(i+loop.length-1)%loop.length],b=loop[(i+1)%loop.length];
  const ax=a[0]-p[0],ay=a[1]-p[1],bx=b[0]-p[0],by=b[1]-p[1];
  const la=Math.hypot(ax,ay),lb=Math.hypot(bx,by),d=Math.min(r,la/2,lb/2);
  return {s:[p[0]+ax/la*d,p[1]+ay/la*d],e:[p[0]+bx/lb*d,p[1]+by/lb*d],d,turn:(-ax*by+ay*bx)>0?1:0,p};
 });
 return corners.map((c,i)=>(i?"L":"M")+fmt(c.s)+(c.d>0?`A${c.d.toFixed(5)} ${c.d.toFixed(5)} 0 0 ${c.turn} ${fmt(c.e)}`:"")).join("")+"Z";
}
 return {
   buildFields,
   path(fields,p,mode="ridge"){
     return unionContours(makeGlyphRects(fields,p,mode)).map(l=>fillet(l,p.rounding*W/(p.columns+.35)*(1+p.lens))).join("");
   }
 };
}
