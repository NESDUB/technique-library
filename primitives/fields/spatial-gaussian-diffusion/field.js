/* Spatially varying blur via a calibrated five-layer Gaussian basis. */
function spatialGaussianDiffusion(mask,w,h,W,p){
let field=new Float32Array(w*h),z=new Float32Array(w);for(let x=0;x<w;x++)z[x]=4*Math.pow(Math.max(0,Math.min(1,Math.abs((x/w-p.axis)/.42))),p.power);for(let j=0;j<5;j++){let sigma=(p.center+(p.edge-p.center)*j/4)*w/W,layer=gaussianBlurFloat32(mask,w,h,sigma);for(let y=0;y<h;y++){let k=y*w;for(let x=0;x<w;x++)field[k+x]+=layer[k+x]*Math.max(0,1-Math.abs(z[x]-j))}}return field;
}
