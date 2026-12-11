/* Periodic depth-banded material and its calibrated yellow/black profile. */
const periodicDepthStripeProfile=Object.freeze({
  stripe_count:15.36,gap_duty:0.343,phase:0.7,background:"#f9ff4e",ink:"#181801"
});
function periodicDepthStripeInk(z,cycles,gap,phase){
  return z<=1&&(z===0||(z*cycles+phase)%1>=gap);
}
