/* Separable finite-support Gaussian convolution; zero extension; independent axis sigmas. */
function gaussianBlurFloat32(src,w,h,sigmaX,sigmaY=sigmaX,truncate=3.7){
    if(sigmaX<.2&&sigmaY<.2)return src.slice();
    function pass(src,sigma,vertical){
      if(sigma<.2)return src.slice();
      const r=Math.ceil(truncate*sigma),weights=new Float32Array(2*r+1);
      let total=0;
      for(let j=-r;j<=r;j++){const z=Math.exp(-.5*(j/sigma)**2);weights[j+r]=z;total+=z;}
      for(let j=0;j<weights.length;j++)weights[j]/=total;
      const out=new Float32Array(src.length);
      if(vertical){
        for(let y=0;y<h;y++){
          const lo=Math.max(-r,-y),hi=Math.min(r,h-1-y);
          for(let x=0;x<w;x++){let sum=0;for(let k=lo;k<=hi;k++)sum+=src[(y+k)*w+x]*weights[k+r];out[y*w+x]=sum;}
        }
      }else{
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          let sum=0;const lo=Math.max(-r,-x),hi=Math.min(r,w-1-x);
          for(let k=lo;k<=hi;k++)sum+=src[y*w+x+k]*weights[k+r];out[y*w+x]=sum;
        }
      }
      return out;
    }
    return pass(pass(src,sigmaX,false),sigmaY,true);
  }
