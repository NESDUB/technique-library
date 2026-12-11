/* Instance-owned xorshift32 stream; offset 0.5 gives open-interval uniforms. */
function createXorshift32(seed,offset=.5){
  let x=seed>>>0||1;
  return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return ((x>>>0)+offset)/4294967296;};
}
