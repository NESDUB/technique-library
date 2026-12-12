function cubicSplineBasis(t,k,n){
  t=Math.min(1,Math.max(0,t));
  if(t===1){const b=new Float64Array(n);b[n-1]=1;return b;}
  let b=new Float64Array(k.length-1);
  for(let i=0;i<b.length;i++)b[i]=t>=k[i]&&t<k[i+1]?1:0;
  for(let p=1;p<=3;p++){
    const a=new Float64Array(b.length-1);
    for(let i=0;i<a.length;i++){
      const l=k[i+p]-k[i],r=k[i+p+1]-k[i+1];
      a[i]=(l?(t-k[i])*b[i]/l:0)+(r?(k[i+p+1]-t)*b[i+1]/r:0);
    }b=a;
  }return b;
}
function contractSplineRow(coefficients, weights, nx, ny){
  const row=new Float64Array(nx);
  for(let k=0;k<ny;k++)for(let l=0;l<nx;l++)row[l]+=weights[k]*coefficients[k*nx+l];
  return row;
}
function evaluateSplineRow(row,weights){
  return row.reduce((sum,value,k)=>sum+value*weights[k],0);
}
