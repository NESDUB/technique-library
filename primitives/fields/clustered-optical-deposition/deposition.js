function opticalFootprint(d,s){
    const r=Math.max(1,Math.ceil(4*s)),k=[];
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
      const v=d*Math.exp(-(x*x+y*y)/(2*s*s));
      k.push({x,y,v,b:-Math.expm1(-v)});
    }
    return k;
  }
function opticalFootprintArea(d,s){return opticalFootprint(d,s).reduce((sum,k)=>sum+k.b,0);}
/* A discrete optical-deposition process independent of the arrival source. */
function depositClusteredOpticalField(rateField,W,H,p,config){
  // Exact Poisson sampling via inter-arrival exponential waiting times.
  function poisson(lambda,rng){let sum=0,n=0;while((sum-=Math.log(rng()))<=lambda)n++;return n;}

  function clusterKernel(K,k,r){
    const shifts=[[0,0,1-r],[1,0,r/4],[-1,0,r/4],[0,1,r/4],[0,-1,r/4]];
    const map=new Map();
    for(const a of K)for(const [dx,dy,p] of shifts){
      const x=a.x+dx,y=a.y+dy,key=x+","+y;
      let cell=map.get(key);
      if(!cell){cell={x,y,u:0};map.set(key,cell);}
      cell.u+=p*a.b;
    }
    return [...map.values()].map(a=>({x:a.x,y:a.y,b:-Math.expm1(k*Math.log1p(-a.u))}));
  }
  function accumulateClusters(parents,children,r,rng,out){
    // Sample the child displacements conditional on each shared parent count.
    // No post-render noise. Particles crossing the finite image boundary leave it.
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const n=parents[y*W+x]*children;
      for(let j=0;j<n;j++){
        const u=rng();
        let xx=x,yy=y;
        if(u<r){
          const d=Math.floor(u/r*4);
          if(d===0)xx++;else if(d===1)xx--;else if(d===2)yy++;else yy--;
        }
        if(xx>=0&&xx<W&&yy>=0&&yy<H)out[yy*W+xx]++;
      }
    }
  }
  const calibrationArea=opticalFootprintArea(config.particleDepth,config.particleSigma);
      const rng=createXorshift32(p.seed),K=opticalFootprint(p.depth,p.footprint);
      const children=Number(p.children),share=p.clusterShare/100,r=p.displacement/100;
      const B=clusterKernel(K,children,r);
      const baseClusterArea=clusterKernel(opticalFootprint(config.particleDepth,config.particleSigma),children,r).reduce((s,k)=>s+k.b,0);
      const arrivals=new Float32Array(W*H),parents=new Float32Array(W*H),pixels=new Uint8ClampedArray(W*H*4);
      const expected=p.view==="mean";
      let count=0,mean=0;
      for(let i=0;i<arrivals.length;i++){
        const rate=rateField[i]*p.dose;
        const singles=rate*(1-share),clusters=rate*share*calibrationArea/baseClusterArea;
        arrivals[i]=expected?singles:poisson(singles,rng);
        parents[i]=expected?clusters:(share>0?poisson(clusters,rng):0);
        count+=arrivals[i]+parents[i]*children;
      }
      if(!expected&&share>0)accumulateClusters(parents,children,r,rng,arrivals);
      // The sampled image sums child optical depths. The expectation instead
      // sums the single and cluster parent Laplace cumulants.
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        let tau=0;
        for(const k of K){
          const xx=x-k.x,yy=y-k.y;
          if(xx>=0&&xx<W&&yy>=0&&yy<H)tau+=arrivals[yy*W+xx]*(expected?k.b:k.v);
        }
        if(expected&&share>0)for(const k of B){
          const xx=x-k.x,yy=y-k.y;
          if(xx>=0&&xx<W&&yy>=0&&yy<H)tau+=parents[yy*W+xx]*k.b;
        }
        const v=1+(p.paper-1)*Math.exp(-tau);
        mean+=v;
        const j=(y*W+x)*4;
        pixels[j]=pixels[j+1]=pixels[j+2]=v;pixels[j+3]=255;
      }
  return {pixels,count,mean:mean/(W*H)};
}
