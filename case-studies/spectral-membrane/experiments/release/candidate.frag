precision highp float;
uniform vec2 u_res;
uniform float u_time,u_seed,u_duration,u_deform,u_chroma,u_halo,u_rim,u_mode;
const float PI=3.141592653589793;
float field(vec2 p,float ph){
 vec2 q=vec2(.87*p.x+.32*p.y,-.32*p.x+.87*p.y);
 float u=q.x,v=q.y,n=0.;
 for(int k=0;k<7;k++){
 float j=float(k); float th=2.*PI*fract(sin(u_seed*1.731+j*2.17)*43758.5453);
 float freq=2.+3.*fract(sin(u_seed*.971+j*3.11)*12741.371);
 float off=2.*PI*fract(sin(u_seed*2.41+j*1.91)*22343.711);
 n+=sin(freq*dot(q,vec2(cos(th),sin(th)))+off)/7.;}
 float A=(u/.60)*(u/.60)+(v/.70)*(v/.70)-1.+u_deform*n+.12*sin(3.*u+ph)*sin(2.*v);
 float B=1.9*(u+.40*sin(3.*v))*(.85-.70*dot(q,q))+.13+.25*n;
 if(u_mode>.5)B=sin(3.4*u+.95*sin(3.*v))+.24*cos(4.*v)+.25*n;
 float s=sin(ph);float s2=s*s;
 return cos(ph)*A+s*s2*s2*s2*B;
}
vec3 softsign(vec3 v){return 2./(1.+exp(-2.*clamp(v,-20.,20.)))-1.;}
void main(){
 float t=mod(u_time,u_duration)/u_duration, a=2.*PI*t, ph=4.*PI*t;
 vec2 xy=(vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y)-.5*u_res)/(.5*min(u_res.x,u_res.y));
 vec2 p=vec2(cos(a)*xy.x+sin(a)*xy.y,-sin(a)*xy.x+cos(a)*xy.y);
 float f=field(p,ph),h=.0025;
 vec2 g=vec2(field(p+vec2(h,0.),ph)-field(p-vec2(h,0.),ph),field(p+vec2(0.,h),ph)-field(p-vec2(0.,h),ph))/(2.*h);
 float d=f/max(length(g),.22);vec2 normal=g/max(length(g),.001);
 float pulse=pow(abs(sin(ph)),5.);float common=.30*sin(ph)+.12*pulse;
 float dir=.30*normal.x+.15*normal.y;
 vec3 base=vec3(.615,.635,.635)+vec3(-.043*p.x-.017*p.y,-.006*p.x,.055*p.x+.02*p.y);
 vec3 amp=vec3(common+dir,common*.92+.09*normal.y,common-dir);
 vec3 z=vec3(d)+(.006+.016*pulse)*vec3(-1.,0.,1.)*u_chroma;
 vec3 broad=softsign(z/.012)*(.45*exp(-abs(z)/(.065*u_halo))+.55*exp(-abs(z)/(.26*u_halo)));
 vec3 narrow=softsign(z/.003)*exp(-abs(z)/(.018*u_rim));
 vec3 c=base+amp*broad*(1.+.95*pulse)+amp*narrow*(.90+1.20*pulse);
 vec3 r=z/.0045;c+=exp(-.5*r*r)*(.09+.22*pulse);
 // Narrow dispersive overshoot; broad halo remains neutral away from rim.
 float side=sign(common+dir*.2);float k=(d+side*(.018+.009*pulse))/.012;
 c+=exp(-.5*k*k)*pulse*vec3(.28,-.10,.20)*u_chroma;
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}
