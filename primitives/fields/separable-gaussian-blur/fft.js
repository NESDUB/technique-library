/* FFT-based evaluation of the same finite Gaussian convolution.
   Pack two real scanlines into one complex transform. Zero extension. */
function gaussianBlurFloat32FFT(src,w,h,sigmaX,sigmaY=sigmaX,truncate=3.7){
  if(sigmaX<.2&&sigmaY<.2)return src.slice();
  function pass(input,sigma,vertical){
    if(sigma<.2)return input.slice();
    const length=vertical?h:w,lines=vertical?w:h;
    const radius=Math.ceil(truncate*sigma);
    let n=1;while(n<length+2*radius)n*=2;
    const reverse=new Uint32Array(n),cos=new Float64Array(n/2),sin=new Float64Array(n/2);
    for(let i=1;i<n;i++)reverse[i]=(reverse[i>>1]>>1)|((i&1)?n/2:0);
    for(let i=0;i<n/2;i++){cos[i]=Math.cos(2*Math.PI*i/n);sin[i]=Math.sin(2*Math.PI*i/n);}
    const re=new Float64Array(n),im=new Float64Array(n);
    function fft(inverse){
      for(let i=0;i<n;i++){const j=reverse[i];if(j>i){
        let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;
      }}
      for(let span=2;span<=n;span*=2){
        const half=span/2,step=n/span;
        for(let start=0;start<n;start+=span)for(let j=0;j<half;j++){
          const a=start+j,b=a+half,c=cos[j*step],s=(inverse?1:-1)*sin[j*step];
          const r=re[b]*c-im[b]*s,v=re[b]*s+im[b]*c;
          re[b]=re[a]-r;im[b]=im[a]-v;re[a]+=r;im[a]+=v;
        }
      }
      if(inverse)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n;}
    }
    const weights=new Float32Array(2*radius+1);let sum=0;
    for(let k=-radius;k<=radius;k++){const v=Math.exp(-.5*(k/sigma)**2);weights[k+radius]=v;sum+=v;}
    for(let k=-radius;k<=radius;k++){
      weights[k+radius]/=sum;re[(k+n)%n]=weights[k+radius];
    }
    fft(false);const spectrum=re.slice();
    const out=new Float32Array(input.length);
    for(let line=0;line<lines;line+=2){
      re.fill(0);im.fill(0);const paired=line+1<lines;
      if(vertical){
        for(let j=0;j<length;j++){const i=j*w+line;re[j]=input[i];if(paired)im[j]=input[i+1];}
      }else{
        for(let j=0;j<length;j++){re[j]=input[line*w+j];if(paired)im[j]=input[(line+1)*w+j];}
      }
      fft(false);
      for(let i=0;i<n;i++){re[i]*=spectrum[i];im[i]*=spectrum[i];}
      fft(true);
      if(vertical){
        for(let j=0;j<length;j++){const i=j*w+line;out[i]=re[j];if(paired)out[i+1]=im[j];}
      }else{
        for(let j=0;j<length;j++){out[line*w+j]=re[j];if(paired)out[(line+1)*w+j]=im[j];}
      }
    }
    return out;
  }
  return pass(pass(src,sigmaX,false),sigmaY,true);
}
