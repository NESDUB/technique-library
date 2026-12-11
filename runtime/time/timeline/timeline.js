function createTimeline({duration=null,loop=false,seekable=false,speed=1,scheduler}={}) {
  if(duration!==null && (!Number.isFinite(duration)||duration<=0)) throw Error("Invalid duration");
  if(loop && (!seekable||duration===null)) throw Error("Loop needs a finite seekable timeline");
  if(!Number.isFinite(speed)||speed<=0) throw Error("Invalid speed");
  const schedule=scheduler||{request:cb=>requestAnimationFrame(cb),cancel:id=>cancelAnimationFrame(id),now:()=>performance.now()};
  let time=0, playing=false, disposed=false, pending=null, last=0;
  const listeners=new Set();
  function check(){if(disposed)throw Error("Timeline disposed");}
  const get=()=>Object.freeze({time,playing,duration,loop,seekable,speed});
  function publish(reason,delta=0){const event=Object.freeze({...get(),reason,delta});for(const fn of [...listeners])fn(event);}
  function cancel(){if(pending!==null){schedule.cancel(pending);pending=null;}}
  function tick(now){
    pending=null;if(!playing||disposed)return;
    const delta=Math.max(0,(now-last)/1000)*speed;last=now;
    const previous=time; time+=delta;
    let advanced=delta;
    if(duration!==null&&time>=duration){
      if(loop)time%=duration;
      else {time=duration;advanced=time-previous;playing=false;}
    }
    publish("tick",advanced);
    if(playing&&!disposed&&pending===null)pending=schedule.request(tick);
  }
  function play(){check();if(playing)return;if(duration!==null&&time>=duration)return;playing=true;last=schedule.now();pending=schedule.request(tick);publish("play");}
  function pause(){check();if(!playing)return;playing=false;cancel();publish("pause");}
  function seek(value){check();if(!seekable)throw Error("Timeline is not seekable");if(!Number.isFinite(value)||value<0||duration!==null&&value>duration)throw Error("Invalid seek");time=value;last=schedule.now();publish("seek");}
  function reset(){check();playing=false;cancel();time=0;publish("reset");}
  return Object.freeze({get,play,pause,seek,reset,setSpeed(value){check();if(!Number.isFinite(value)||value<=0)throw Error("Invalid speed");speed=value;last=schedule.now();publish("speed");},subscribe(fn){check();listeners.add(fn);return()=>listeners.delete(fn);},dispose(){if(disposed)return;disposed=true;playing=false;cancel();listeners.clear();}});
}
