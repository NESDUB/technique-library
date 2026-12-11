/* Stateless seeded character resolution; ASCII uppercase replacement alphabet. */
const seededCharacterResolution=(()=>{
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
// Stateless integer hash: each character and refresh tick has its own stream.
// Seeking backwards, changing FPS, or rendering out of order cannot change it.
function hash(n){n=n>>>0;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0}
function randomLetter(seed,stream,index,tick){
  return alphabet[hash(seed^Math.imul(stream+1,0x9e3779b1)^Math.imul(index+1,0x85ebca6b)^Math.imul(tick+1,0xc2b2ae35))%26];
}
function isLocked(word,age,index){return !word.scramble||age-index/word.rate>=(word.lock??.135);}
function reveal(word,t,stream,seed,rate){
  const age=t-word.start;if(age<0)return '';
  const count=Math.min(word.text.length,1+Math.floor(age*word.rate+1e-8));
  if(!word.scramble)return word.text.slice(0,count);
  // A character appears before it locks; the trailing 1–3 characters
  // cycle independently until their own age exceeds the lock delay.
  const tick=Math.floor(age*rate+1e-8);
  let result='';
  for(let j=0;j<count;j++){
    result+=isLocked(word,age,j)?word.text[j]:randomLetter(seed,stream,j,tick);
  }
  return result;
}
return Object.freeze({reveal,isLocked,randomLetter});
})();
