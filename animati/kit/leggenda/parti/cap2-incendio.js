// Chapter 2, shots 1 (s1: the fire hook) and 2 (s2: the ruins, the scorched umbrella)
import {Shot,Pen,INK,W,H,D,FPS,clamp,lerp,prog,ease,outCubic,inCubic,outBack,kf,rng,mix,dk,lt,rgba} from '../engine.js';
import {giant,merchant,merchantHead,giantHead,umbrella,mark,hand} from '../cast.js';
import {lips} from '../lips.js';
export const KJ='Noto Serif CJK JP',PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos;
export const bell=k=>k*k*k*(k*(6*k-15)+10);
// ---------------------------------------------------------------- camera helpers (same maths as chapter 1)
export const mag=c=>(c.zoom||1)*D/(D-(c.push||0));
export const pin=(c,sx,sy)=>{const m=mag(c);return{x:W/2+(c.x||0)+(sx-W/2)/m,y:H/2+(c.y||0)+(sy-H/2)/m,sx:1/m,sy:1/m};};
export const camM=(m,x,y,X,Y,o={})=>({push:D-D/m,zoom:1,rot:0,x:x-W/2-(X-W/2)/m,y:y-H/2-(Y-H/2)/m,...o}); // world point (x,y,z=0) at screen X,Y with magnification m
export function camLerp(sh,t,ks,e=ease){let i=0;while(i<ks.length-2&&t>=ks[i+1][0])i++;const[a,A]=ks[i],[b,B]=ks[i+1],k=e(prog(t,a,b)),mA=mag(A),mB=mag(B),m=Math.exp(lerp(Math.log(mA),Math.log(mB),k)),q=Math.abs(mA-mB)<.02?k:clamp((1/m-1/mA)/(1/mB-1/mA));
  sh.cam.zoom=1;sh.cam.push=D-D/m;sh.cam.x=lerp(A.x,B.x,q);sh.cam.y=lerp(A.y,B.y,q);sh.cam.rot=lerp(A.rot||0,B.rot||0,k);}
export const follow=(L,c)=>{L.z=-c.push;const k=(D-L.z)/D;L.sx=L.sy=1/k;L.x=W/2+(c.x-W/2)/k;L.y=H/2-(H/2-c.y)/k;};
export const noise=(t,s=0)=>sin(t*13.1+s)*.5+sin(t*23.7+s*2.3)*.3+sin(t*41.3+s*1.7)*.2;
export const R0=(s,i)=>{const r=rng(s*131+i*977+7);return[r(),r(),r(),r()];};
export const cnv=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o;};
export const poly2=p=>'M'+p.map(q=>q.join(' ')).join('L')+'Z';
// ---------------------------------------------------------------- light on finished figures
export function rimAll(g,dx,dy,col,a=1){const cv=g.cv,w=cv.width,h=cv.height,o=cnv(w,h),q=o.getContext('2d');q.drawImage(cv,0,0);q.globalCompositeOperation='destination-out';q.drawImage(cv,dx,dy);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,w,h);g.c.save();g.c.setTransform(1,0,0,1,0,0);g.c.globalCompositeOperation='source-atop';g.c.globalAlpha=a;g.c.drawImage(o,0,0);g.c.restore();}
export const atop=(g,fn,op='source-atop')=>{g.c.save();g.c.globalCompositeOperation=op;fn(g);g.c.restore();};
// ---------------------------------------------------------------- FIRE: bold inked tongues, flat colours. All tongues are stroked first, then filled, so only the common contour is inked
export const FC=['#c23a2c','#ec6231','#ffa63f','#ffdf92'],FH=[1,.80,.56,.31],FW=[1,.74,.50,.27];
export function tongue(t,q,j){const h=q.h*FH[j],w=q.w*FW[j],N=11,L=[],R=[],s=q.sp;for(let i=0;i<=N;i++){const u=i/N,U=u*FH[j],a=TAU*(U*1.15-t*s)+q.ph,c=q.x+q.lean*U*q.h+q.h*.13*Math.pow(U,1.15)*sin(a)+(u>.7?(u-.7)*q.w*.9*sin(a*.5+1):0),sh=(u<.22?lerp(.74,1,u/.22):Math.pow(1-(u-.22)/.78,.92))*(1+.2*sin(a*1.35+q.ph)*(1-u)),y=q.y-u*h;L.push([c-w*.5*sh,y]);R.push([c+w*.5*sh,y]);}
  const p=new Path2D();p.moveTo(...L[0]);for(let i=1;i<N;i++)p.quadraticCurveTo(...L[i],(L[i][0]+L[i+1][0])/2,(L[i][1]+L[i+1][1])/2);p.lineTo(...L[N]);p.lineTo((R[N-1][0]+R[N][0])/2,(R[N-1][1]+R[N][1])/2);for(let i=N-1;i>0;i--)p.quadraticCurveTo(...R[i],(R[i][0]+R[i-1][0])/2,(R[i][1]+R[i-1][1])/2);p.lineTo(...R[0]);p.quadraticCurveTo((L[0][0]+R[0][0])/2,q.y+w*.26,...L[0]);p.closePath();return p;}
export function fire(g,t,list,{lw=7,ink=INK,cols=FC,n=4,lines=true}={}){const c=g.c,V=list.map(q=>({...q,h:q.h*(.86+.14*sin(t*q.sp*5.1+q.ph*2))})).filter(q=>q.h>4);c.lineJoin='round';
  if(lw){const P=V.map(q=>tongue(t,q,0));c.strokeStyle=ink;c.lineWidth=lw*2;for(const p of P)c.stroke(p);c.save();c.translate(lw*.35,lw*.5);for(const p of P)c.stroke(p);c.restore();}
  for(let j=0;j<n;j++){c.fillStyle=cols[j];for(const q of V)c.fill(tongue(t,q,j));}
  if(lines&&lw)for(const q of V)if(q.h>lw*22){const a=TAU*(.45-t*q.sp)+q.ph,X=q.x+q.lean*.4*q.h+q.h*.05*sin(a),s=sin(q.ph*7)>0?1:-1;g.taper([X+s*q.w*.30,q.y-q.h*.20],[X+s*q.w*.40+q.h*.04*sin(a),q.y-q.h*.36],[X+s*q.w*.16+q.h*.07*sin(a+1),q.y-q.h*.56],lw*.1,lw*.75,lw*.1,rgba(ink,.8));}}
// a row of tongues between x0 and x1. yf(k) base line, hf(k) height factor
export function row(seed,n,x0,x1,y,h,w,{yf,hf,sp=1.5,lean=0}={}){const r=rng(seed),o=[];for(let i=0;i<n;i++){const k=(i+.2+r()*.6)/n;o.push({x:lerp(x0,x1,k),y:yf?yf(k):y,h:h*(.45+.75*r())*(hf?hf(k):1),w:w*(.7+.6*r()),ph:r()*TAU,sp:sp*(.75+.5*r()),lean:lean+(r()-.5)*.16});}return o;}
// flames that tear off and die on the way up
export function lets(g,t,seed,n,x0,x1,y,rise,s,o={}){const L=[];for(let i=0;i<n;i++){const q=R0(seed,i),T=.55+q[0]*.5,c=t/T+q[1],k=c%1,j=R0(seed+3,i+17*Math.floor(c)),h=s*(1.2+j[1])*sin(Math.min(1,k*3)*PI/2)*(1-k);L.push({x:lerp(x0,x1,j[0])+40*sin(k*5+j[2]*6)*s/60,y:y-rise*(.2+.8*k)*(.6+.6*j[3]),h,w:h*.42,ph:j[2]*6,sp:1.8,lean:.2*sin(j[3]*9+t*3)});}fire(g,t,L,{lines:false,n:3,...o});}
// embers: small inked flakes
export function flake(g,x,y,r,a,hot=1){if(r<9){g.at(x,y,p=>{p.path(`M${-r*1.3} 0L${-r*.1} ${-r*.6}L${r*1.2} ${-r*.1}L${r*.1} ${r*.55}Z`,hot?'#ffb052':'#ff6f35');},{rot:a});return;}
  g.at(x,y,p=>{const d=`M${-r*1.35} ${r*.1}Q${-r*.5} ${-r*.75} ${r*.3} ${-r*.55}L${r*1.3} ${-r*.05}Q${r*.5} ${r*.2} ${r*.1} ${r*.7}Q${-r*.4} ${r*.3} ${-r*1.35} ${r*.1}Z`;p.path(d,'#e8522c',INK,Math.max(2,r*.2));p.path(`M${-r*.8} ${r*.05}Q${-r*.2} ${-r*.4} ${r*.3} ${-r*.3}L${r*.8} ${-r*.04}Q${r*.2} ${r*.1} 0 ${r*.36}Z`,hot?'#ffd27a':'#ff9a4c');},{rot:a});}
export function embers(g,t,{n=60,seed=4,x0=-80,x1=1160,y0=-100,y1=1900,s=5,v=520,wind=120}={}){const Hh=y1-y0;for(let i=0;i<n;i++){const q=R0(seed,i),p=(q[0]*Hh+t*v*(.5+q[1]))%Hh,y=y1-p,x=x0+((q[2]*(x1-x0)+t*wind*(q[3]*2-.6)+30*sin(t*(2+q[1]*3)+i))%(x1-x0)+(x1-x0))%(x1-x0),z=s*(.4+q[3]*q[3]*1.6);if(z<s*.8)g.el(x,y,z*.6,z*.6,i%3?'#ffb052':'#ff7a3a');else flake(g,x,y,z,t*(3+q[1]*5)+i,i%2);}}
// embers rushing at the lens from (cx,cy); each lives .5 s
export function lensEmbers(g,t,ev,seed=9){for(let e=0;e<ev.length;e++){const[t0,cx,cy,n,pw=1]=ev[e];const h=t-t0;if(h<0||h>.75)continue;for(let i=0;i<n;i++){const q=R0(seed+e*13,i),T=.32+q[3]*.4,k=h/T;if(k>=1)continue;const z=1-k*.93,a=q[0]*TAU,d=(40+q[1]*170)*pw,x=cx+cos(a)*d/z,y=cy+sin(a)*d*.9/z-60*k,r=(3+q[2]*5)*pw/z;if(r>95)continue;const x2=cx+cos(a)*d/(z+.09),y2=cy+sin(a)*d*.9/(z+.09)-55*k;g.taper([x2,y2],[(x+x2)/2,(y+y2)/2],[x,y],.5,r*.5,r*.95,rgba('#ff8a40',.75));flake(g,x,y,r,a+k*4*(q[1]-.5),i%3);}}}
// stylised smoke: lobes in two flat tones, the lower right one lit by the fire
export function smoke(g,t,x,y,{seed=3,n=14,rise=1500,w=300,dir=.15,c0='#251d42',c1='#3a2c5c',c2='#a04a4c',v=.16}={}){const L=[];for(let i=0;i<n;i++){const q=R0(seed,i),k=(i/n+t*v)%1;L.push([x+dir*rise*k+(q[0]-.5)*w*(.5+k*1.5)+20*sin(t*1.3+i),y-rise*k,w*(.28+.6*k)*(.7+.5*q[1])*Math.min(1,k*7),k]);}L.sort((a,b)=>b[3]-a[3]);for(const[X,Y,r,k]of L){g.el(X,Y,r,r*.9,mix(c2,c1,clamp(k*2.6)));g.el(X-r*.12,Y-r*.16,r*.9,r*.8,mix(c1,c0,k));}}
// painted timber silhouettes
export function tileRoof(g,x0,x1,yTop,yBot,ov,cols){g.poly([[x0+ov*1.6,yTop],[x1-ov*1.6,yTop],[x1+ov,yBot],[x0-ov,yBot]],cols[0]);const n=Math.round((x1-x0)/34);for(let i=0;i<=n;i++){const k=i/n,a=lerp(x0+ov*1.6,x1-ov*1.6,k),b=lerp(x0-ov,x1+ov,k);g.line([[a,yTop],[b,yBot]],13,cols[2],'butt');g.line([[a+6,yTop],[b+7,yBot]],6,rgba(cols[3]||'#4864a6',.5),'butt');g.el(b,yBot,12,13,cols[1]);}g.rr(x0+ov*1.3,yTop-26,x1-x0-ov*2.6,34,12,cols[1]);}
export function stones(g,[x0,y0,x1,y1],pal,{seed=1,sw=330,sh=230}={}){const r=rng(seed);g.rect(x0,y0,x1-x0,y1-y0,pal.j);let y=y0;while(y<y1){const h=sh*(.7+r()*.65);let x=x0-r()*sw;while(x<x1){const w=sw*(.6+r()*.9),j=()=>(r()-.5)*14,q=[[x+7+j(),y+7+j()],[x+w-7+j(),y+7+j()],[x+w-7+j(),y+h-7+j()],[x+7+j(),y+h-7+j()]];g.poly(q,mix(pal.a,pal.b,r()));for(let i=0;i<3;i++){const by=y+20+r()*(h-40),bx=x+20+r()*w*.4;g.line([[bx,by],[bx+w*(.2+r()*.35),by+j()]],8+r()*24,rgba(r()<.5?pal.hi:pal.lo,.10+r()*.13),'butt');}g.line([q[3],q[2]],5,rgba(pal.hi,.55));x+=w;}y+=h;}}
export const ST_BLUE={a:'#22325f',b:'#2b3f78',hi:'#4864a6',lo:'#16204a',j:'#121a3c'},ST_CORAL={a:'#c04e3a',b:'#d8634a',hi:'#f79a68',lo:'#93384a',j:'#6e2638'},ST_DEEP={a:'#18204a',b:'#1f2a58',hi:'#30427c',lo:'#10173a',j:'#0c1230'};
// teeth(g,mode,draw): run a cast head with 1 = upper row only, 2 = no teeth (dark mouth), 3 = clean even upper row for the big 3q close-up of the merchant. Filters the tooth strokes, cast.js stays untouched
export const TOOTH=new Set(['#d5d6ee','#bcc6ee','#b7c0ea']);
export function teeth(g,mode,draw){const c=g.c;let skip=0;g.path=function(d,f,s,w){if(TOOTH.has(f)){skip=mode>1||s?1:0;if(mode===3&&!s){const Y=x=>112-5*Math.pow((x-37)/36,2);let q='M-20 60';for(let x=-20;x<=96;x+=4)q+=`L${x} ${Y(x)}`;Pen.prototype.path.call(this,q+'L96 60Z',f);for(const x of[10,18.5,28,38,48,57,64.5])this.taper([x,Y(x)],[x+.2,Y(x)-3],[x,Y(x)-6.5],1.5,1.1,.5,'#3a2a44');}if(skip)return d;}return Pen.prototype.path.call(this,d,f,s,w);};
  c.stroke=function(...a){if(skip&&this.strokeStyle==='#231427')return;return CanvasRenderingContext2D.prototype.stroke.apply(this,a);};try{draw();}finally{delete g.path;delete c.stroke;}}
// ================================================================ SHOT 1
export const vn=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f),h=n=>{const v=sin(n*127.1+s*311.7)*43758.5453;return v-Math.floor(v);};return h(i)*(1-u)+h(i+1)*u;};
// ragged burn front around (x,y): closed, smooth, deterministic
export const burn=(x,y,r,s,pad=0)=>{const P=[],N=72,H=n=>{const v=sin(n*127.1+s*311.7)*43758.5453;return v-Math.floor(v);},pn=(a,f,o)=>{const q=a/TAU*f,i=Math.floor(q),u=ease(q-i);return lerp(H(i%f+o),H((i+1)%f+o),u);};for(let i=0;i<N;i++){const a=i/N*TAU,k=.70+.46*pn(a,7,0)+.16*pn(a,19,50);P.push([x+cos(a)*(r*k+pad),y+sin(a)*(r*k+pad)]);}return P;};
export const smooth=P=>{const p=new Path2D(),n=P.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];p.moveTo(...m(P[n-1],P[0]));for(let i=0;i<n;i++){const q=m(P[i],P[(i+1)%n]);p.quadraticCurveTo(P[i][0],P[i][1],q[0],q[1]);}p.closePath();return p;};
export const PR=1290,MR=410,NR=26; // paper radius, mark radius in close-up pixels
export const HOLES=[[430,620,.13,1000,3],[-560,820,.30,700,8],[640,-420,.40,760,12],[-330,-760,.58,900,17],[40,150,.46,560,21]];
export const holeR=(q,t)=>{const h=t-q[2];return h<=0?0:q[3]*Math.pow(h,.8)*1.12;};
export const IN_=[...row(61,9,-900,900,1250,1500,430,{sp:1.5}),...row(62,9,-900,900,1250,900,330,{sp:1.9})];
export function paper(g,t){const c=g.c,rib=(i,q=1)=>{const a=(i+.5)/NR*TAU;return[cos(a)*PR*q,sin(a)*PR*q];};
  const disc=new Path2D();disc.arc(0,0,PR,0,TAU);const lit='M-1300 1010L1300 -790V1400H-1300Z';
  const pass=(p0,p1,p2)=>{g.path(disc,p0);for(let i=0;i<NR;i++){const a=(i+1)/NR*TAU,m=[cos(a)*PR,sin(a)*PR];g.poly([[0,0],rib(i),m],p1);g.poly([[0,0],[lerp(rib(i)[0],m[0],.0),rib(i)[1]],rib(i,.99),[lerp(rib(i)[0],m[0],.16),lerp(rib(i)[1],m[1],.16)]],p2);}};
  pass('#7d92c8','#6c81bb','#5a6ca8');g.clip(new Path2D(lit),()=>pass('#d9a071','#cc8d60','#ab6a4c'));
  const hot=al=>g.clip(disc,()=>fire(g,t+3,row(5,8,-900,900,1120,lerp(900,1700,prog(t,0,.35)),470,{sp:1.7}),{lw:0,n:3,cols:['#e05a34','#f58a48','#ffc27a'].map(q=>rgba(q,al))}));
  hot(.62); // flames already dancing BEHIND the paper
  g.clip(disc,()=>{for(const[a,b]of[[.90,.10],[.82,.016]]){c.beginPath();c.arc(0,0,PR*a,0,TAU);c.lineWidth=PR*b;c.strokeStyle='#d8402c';c.stroke();}
    g.brush([-700,-1100,700,1100],['#ffe9c8','#7a4450','#fff6e4'],{n:150,len:120,w:7,ang:.8,spread:1.6,a:.13,seed:4});});
  mark(g,MR,'#d93a28');g.clip(new Path2D('M-1300 -1300H1300V-790L-1300 1010Z'),()=>mark(g,MR,'#b8344a'));
  for(let i=0;i<NR;i++){const[x,y]=rib(i);g.taper([x*.03,y*.03],[x*.5+5,y*.5],[x,y],5,9,12,'#3f1c2c');}
  g.el(0,0,30,30,'#5a2a2c',0,INK,8);g.el(-7,-8,8,8,'#ff9a5c');
  // burning: scorch, char, curling black lip, ember line, hole
  const H0=HOLES.map(q=>[q,holeR(q,t)]).filter(q=>q[1]>0),ring=(pad,col)=>{c.fillStyle=col;for(const[q,r]of H0)c.fill(smooth(burn(q[0],q[1],r,q[4],pad*Math.min(1,r/140))));};
  c.save();c.globalCompositeOperation='source-atop';ring(120,'rgba(140,58,30,.5)');ring(74,'#5c2620');ring(44,'#1d0f16');c.restore();
  for(const[q,r]of H0)if(r>50){const P=burn(q[0],q[1],r,q[4],0);for(let i=0;i<13;i++){const j=R0(q[4],i),k=Math.floor((i+j[0]*.6)/13*72)%72,p0=P[k],a=k/72*TAU,l=(40+j[1]*70)*Math.min(1,r/220),bx=-sin(a)*l*.5,by=cos(a)*l*.5,ox=cos(a)*l,oy=sin(a)*l,s0=j[2]>.5?1:-1;if(Math.hypot(p0[0]+ox,p0[1]+oy)>PR)continue;
      g.path(`M${p0[0]-bx} ${p0[1]-by}Q${p0[0]+ox*1.1-bx*s0} ${p0[1]+oy*1.1-by*s0} ${p0[0]+ox*.9+bx*s0*1.6} ${p0[1]+oy*.9+by*s0*1.6}Q${p0[0]+ox*.5+bx*s0*.6} ${p0[1]+oy*.5+by*s0*.6} ${p0[0]+bx} ${p0[1]+by}Z`,'#120a10');}}
  c.save();c.globalCompositeOperation='source-atop';ring(15,'#ff5f24');ring(7,'#ffd884');c.restore();
  c.save();c.globalCompositeOperation='destination-out';ring(0,'#000');c.restore();
  // the bamboo skeleton survives in the holes, and behind it the fire itself
  const o=cnv(g.cv.width,g.cv.height),oc=o.getContext('2d');oc.setTransform(c.getTransform());const q=new Pen(oc,o);q.clip(disc,()=>{oc.globalAlpha=1-prog(t,.84,1.0);q.rect(-PR,-PR,2*PR,2*PR,q.lg(0,-700,0,900,'#2a1636','#5a1f36','#a83428'));oc.globalAlpha=1;fire(q,t,IN_,{lw:11});for(let i=0;i<NR;i++){const[x,y]=rib(i);q.line([[x*.03+7,y*.03+4],[x+7,y+4]],11,'#ffcf7a');q.line([[x*.03,y*.03],[x,y]],17,'#170b12');}});
  c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-over';c.drawImage(o,0,0);c.restore();}
// tongues licking out of the burn front over the paper: only the part above the edge is drawn, so they have no bottoms
export function edgeFire(g,t,{lw=9}={}){const L=[],cl=new Path2D();cl.rect(-3000,-3000,6000,6000);for(const q of HOLES){const r=holeR(q,t);if(r<8)continue;const P=burn(q[0],q[1],r,q[4],4),n=8,s=Math.min(1,r/300);for(let i=0;i<n;i++){const j=R0(q[4]+40,i),k=Math.floor(72*(.5+(i+j[0]*.7)/n*.5))%72,p=P[k];L.push({x:p[0],y:p[1]+90*s,h:(330+430*j[1])*s,w:(120+110*j[2])*Math.sqrt(s),ph:j[3]*6.2,sp:1.9+j[1]*.6,lean:(j[2]-.6)*.3});}
    const h2=burn(q[0],q[1],r,q[4],0);}
  // clip: everything that is NOT hole
  const c=g.c,o=cnv(g.cv.width,g.cv.height),oc=o.getContext('2d');oc.setTransform(c.getTransform());const f=new Pen(oc,o);L.sort((a,b)=>a.y-b.y);fire(f,t,L,{lw,lines:false});const E=HOLES.map(q=>[q,holeR(q,t)]).filter(q=>q[1]>8).map(([q,r])=>smooth(burn(q[0],q[1],r,q[4],0)));oc.globalCompositeOperation='source-atop';for(const[w,k]of[[58,'#ff9a3c'],[34,'#ffd070'],[16,'#fff0b8']]){oc.lineWidth=w;oc.strokeStyle=k;for(const e of E)oc.stroke(e);}oc.globalCompositeOperation='destination-out';oc.fillStyle='#000';for(const e of E)oc.fill(e);
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(o,0,0);c.restore();}
// the same umbrella from far away: a black skeleton standing in its own bonfire. local units: canopy radius 100, ground at y=100
export function farUmbrella(g,t){const L=row(71,6,-96,96,104,185,66,{sp:1.9}),F=row(72,7,-104,104,104,92,50,{sp:2.1}),cl=()=>g.rect(-300,-420,600,520);
  const box=new Path2D('M-300 -500H300V100H-300Z');g.clip(box,()=>fire(g,t,L,{lw:5}));
  for(let i=0;i<14;i++){const a=(i+.5)/14*TAU,l=96*(1-.35*R0(3,i)[0]);g.line([[0,0],[cos(a)*l,sin(a)*l]],4.4,'#160a12','butt');}g.c.lineWidth=5;g.c.strokeStyle='#160a12';g.c.beginPath();g.c.arc(0,0,92,.2,2.6);g.c.stroke();g.c.beginPath();g.c.arc(0,0,92,3.4,4.6);g.c.stroke();g.el(0,0,8,8,'#160a12');
  g.clip(box,()=>fire(g,t,F,{lw:4.5}));}
export function s1(dur){const s=new Shot(),Y=1440,gy=z=>960+(Y-960)*D/(D-z);s.bg='#2a1836';
  const SC=.40,GX=236,MX=500,UX=880,UY=1340,UR=100,MU=PR/UR;
  const calm=t=>lerp(1,.1,ease(prog(t,2.3,2.7))),held=t=>1-ease(prog(t,2.25,2.52)),lean=t=>.15+.15*held(t)+(.035*sin(t*7.3)+.02*sin(t*12.1))*calm(t),mPos=t=>[MX+9*sin(t*7.3)*calm(t),Y-3];
  const headW=t=>{const a=lean(t),[x,y]=mPos(t),X=8,Yy=-782;return[x+SC*(X*cos(a)-Yy*sin(a)),y+SC*(X*sin(a)+Yy*cos(a))];};
  const hd=headW(3.0);
  const A0=camM(MU,UX,UY,540,860,{rot:-.05}),A1=camM(MU*1.13,UX,UY,520,850,{rot:.0}),B0=camM(1.0,540,960,540,940,{rot:.0}),B1=camM(1.075,532,1010,540,985,{rot:-.012}),C0=camM(21,hd[0],hd[1],490,850,{rot:-.04}),C1=camM(23.5,hd[0],hd[1],480,860,{rot:-.02});
  // --- night, smoke, neighbours
  s.full({z:-6000,margin:900,res:.3,blur:5,draw:g=>{g.rect(-900,-900,2900,3700,g.lg(0,-500,0,1300,'#131b40','#1f2c62','#45306a','#a8484c'));g.brush([-900,-900,2000,1500],['#22325c','#131b40','#4a3268','#2e4276'],{n:200,len:700,w:90,ang:-.1,a:.2,seed:3});}});
  const SM=s.full({z:-2400,margin:420,res:.24,blur:7,anim:true,draw:(g,t)=>{smoke(g,t,700,1080,{seed:4,n:20,rise:1700,w:420,dir:-.30,c0:'#1d1a40',c1:'#3b2856',c2:'#c0503f'});smoke(g,t+3,300,1060,{seed:9,n:18,rise:1700,w:380,dir:.12,c0:'#1a1a3e',c1:'#352651',c2:'#d0583e'});}});
  s.full({z:-1500,margin:700,res:.4,blur:4,draw:g=>{for(const[x0,x1,y,f]of[[-640,-20,900,1],[1080,1800,860,-1],[-260,120,1010,1],[960,1240,1020,-1]]){g.rect(x0+30,y,x1-x0-60,500,'#17204a');g.wood([x0+30,y,x1-30,1340],'#1b2754',{plank:46,seed:x0+900});tileRoof(g,x0,x1,y-130,y,46,['#141c44','#22325c','#0f1536','#3a5590']);const X=f>0?x1-34:x0+30;g.rect(X,y,10,480,'#ff8a50');g.line(f>0?[[x1-70,y-130],[x1+46,y]]:[[x0+70,y-130],[x0-46,y]],9,'#ff8a50');}}});
  s.layer({x:540,y:900,z:-1200,box:[-1100,-1100,1100,900],res:.1,add:true,draw:g=>g.glow(0,0,1050,'#ff6a2c',.62)});
  // --- ground: stones, coral light with razor edges, long shadows thrown at us
  s.ground({y:Y,zn:1400,zf:-3600,w:5200,res:.5,draw:g=>{const ZN=1400,b=[-2600,0,2600,5000],G=(X,Z)=>[X,ZN-Z];stones(g,b,ST_BLUE,{seed:3,sw:260,sh:170});const l=poly2([G(-1290,1400),G(-470,-420),G(-430,-1500),G(480,-1500),G(480,-420),G(1330,1400)]);
      g.clip(new Path2D(l),q=>{stones(q,b,ST_CORAL,{seed:3,sw:260,sh:170});q.path(poly2([G(-190,-420),G(200,-420),G(560,1400),G(-560,1400)]),rgba('#ff9a50',.45));});
      const sh=new Path2D();for(const[x,w,k,o]of[[GX-540,116,1150,-420],[MX-540,46,800,-50],[UX-540,80,330,150]])sh.addPath(new Path2D(poly2([G(x-w,10),G(x+w,10),G(x+w*1.5+o,k),G(x-w*1.3+o,k)])));g.clip(sh,q=>stones(q,b,ST_DEEP,{seed:3,sw:260,sh:170}));
      g.line([G(-1290,1400),G(-470,-420)],8,'#ffb27a');g.line([G(1330,1400),G(480,-420)],8,'#ffb27a');}});
  // --- the shop. z=-420, 1:1 at rest. inferno behind and inside, structure cut out of black timber
  const ZS=-420,SY=gy(ZS),DX0=330,DX1=770,DY=SY-330,WY=SY-430,X0=170,X1=930;
  const bk=[...row(11,9,200,900,SY-330,820,230,{hf:k=>.65+.6*sin(k*PI),sp:1.25,lean:-.05}),...row(12,7,230,880,SY-300,560,200,{sp:1.5})],inn=[...row(13,6,320,790,SY+6,420,150,{sp:1.7}),...row(14,7,320,790,SY+6,250,120,{sp:2})];
  s.layer({x:0,y:0,z:ZS-70,box:[-120,-200,1200,SY+30],anim:true,res:.7,draw:(g,t)=>{lets(g,t,31,9,220,880,SY-820,560,74,{lw:6});g.clip(new Path2D(`M-200 -400H1300V${WY+10}H-200Z`),()=>fire(g,t,bk,{lw:8}));g.rect(200,WY+30,700,SY-WY-30,g.lg(0,WY,0,SY,'#ec6231','#ffa63f','#ffcf74'));fire(g,t,inn,{lw:6,ink:'#8a2a1c',cols:['#f07a36','#ffb54a','#ffdf92','#fff2c0']});
      for(const x of[430,560,680])g.line([[x+8*sin(x),WY],[x,SY]],13,'#3a1220','butt');}});
  s.layer({x:0,y:0,z:ZS,box:[60,300,1040,SY+16],res:1.1,blur:1.1,draw:g=>{const T='#1c1230',Tl='#38204a';
      // walls
      for(const[a,b]of[[X0,DX0],[DX1,X1]]){g.wood([a,WY,b,SY],T,{plank:34,seed:a,dark:'#0d0a1c',light:'#5a2c4c',gap:3});const r=rng(a);for(let x=a+34;x<b-10;x+=34)if(r()<.7){const y=WY+30+r()*160,h=60+r()*180;g.taper([x,y],[x+3,y+h/2],[x,y+h],1,9,1,'#ffb052');}}
      g.rect(X0,WY,X1-X0,DY-WY,T);g.brush([X0,WY,X1,DY],['#38204a','#0d0a1c'],{n:60,len:160,w:12,a:.4,seed:2});
      // posts and lintel, hot inner edges
      for(const[x,f]of[[X0-8,1],[DX0-30,1],[DX1,-1],[X1-24,-1]]){g.cel(`M${x} ${WY-10}H${x+32}V${SY+6}H${x}Z`,Tl,{w:4,sh:[[`M${f>0?x:x+16} ${WY}h16V${SY+6}h-16Z`,'#130d22']]});g.rect(f>0?x+25:x+1,WY,6,SY-WY,'#ff8a45');}
      g.cel(`M${X0-26} ${DY-22}H${X1+26}V${DY+10}H${X0-26}Z`,Tl,{w:4});g.rect(DX0,DY+5,DX1-DX0,6,'#ffb052');
      // roof, broken open
      g.c.save();const rf=new Path2D(poly2([[X0-10,WY-170],[372,WY-170],[402,WY-118],[446,WY-150],[470,WY-84],[540,WY-60],[586,WY-120],[620,WY-104],[650,WY-172],[X1+10,WY-172],[X1+120,WY+16],[X0-120,WY+16]]));g.c.clip(rf);tileRoof(g,X0-40,X1+40,WY-190,WY-2,58,['#17163a','#2a2350','#0e0d26','#6a3a5a']);g.rect(X0-200,WY-6,1300,30,'#0e0d26');g.c.restore();
      g.ink('M372 '+(WY-170)+'L402 '+(WY-118)+'L446 '+(WY-150)+'L470 '+(WY-84)+'L540 '+(WY-60)+'L586 '+(WY-120)+'L620 '+(WY-104)+'L650 '+(WY-172),6,'#ffae52');g.ink(`M${X0-104} ${WY+14}H${X1+104}`,6);
      for(let i=0;i<13;i++){const x=X0-70+i*75;g.cel(`M${x} ${WY+6}h22v22h-22Z`,'#2a1a38',{w:3});}g.rect(X0-100,WY+27,X1-X0+200,4,'#ff8a45');
    }});
  // sign + noren + front flames
  const eave=[...row(21,9,110,470,WY+4,230,92,{sp:1.8,hf:k=>1.1-.4*k}),...row(22,8,640,990,WY+4,250,92,{sp:1.8,hf:k=>.6+.6*k})],foot=[...row(23,6,150,345,SY+12,230,92,{sp:1.9}),...row(24,6,765,960,SY+12,260,96,{sp:1.9})];
  s.layer({x:0,y:0,z:ZS+12,box:[30,440,1080,SY+30],anim:true,res:1.0,draw:(g,t)=>{
      for(let i=0;i<4;i++){const x=DX0+4+i*110,w=104,b=16*sin(t*6+i*1.1),up=26*sin(t*4.4+i*.8),h=[92,62,80,54][i]+up*.3,y0=DY+8,z=[];for(let k=0;k<=8;k++)z.push([x+w*(1-k/8)+b,y0+h+(k%2?-16:10)+8*sin(k*2.3+i)]);
        const d=`M${x} ${y0}H${x+w}C${x+w+b*.3} ${y0+h*.4} ${x+w+b} ${y0+h*.6} `+z.map((p,k)=>(k?'L':'')+p.join(' ')).join('')+`C${x+b} ${y0+h*.6} ${x+b*.3} ${y0+h*.4} ${x} ${y0}Z`;
        g.cel(d,'#caa3a4',{w:4,sh:[[`M${x} ${y0}h34L${x+20+b} ${y0+200}h-60Z`,'#8088bb']],fn:q=>{q.at(x+w/2+b*.4,y0+34,m=>mark(m,24,'#d8402c'));q.line(z.map(p=>[p[0],p[1]]),30,'#2a1018');q.line(z.map(p=>[p[0],p[1]+5]),9,'#ff7a34');}});
        fire(g,t,[{x:x+30+b,y:y0+h+8,h:74,w:34,ph:i*2,sp:2.2,lean:.1},{x:x+76+b,y:y0+h+6,h:96,w:40,ph:i*3+1,sp:2.1,lean:-.1}],{lw:3.5,lines:false});}
      const sw=.02*sin(t*3)+.055;g.at(550,DY-58,q=>{q.cel('M-196 -46H196V46H-196Z','#c08a5a',{w:7,sh:[['M-196 -46H-80L-130 46H-196Z','#7a6a92'],['M-196 26H196V46H-196Z','#7a4238']],fn:k=>{k.brush([-196,-46,196,46],['#7a4238','#e8a860'],{n:40,len:120,w:5,a:.4,seed:3});k.path('M196 -60L110 -46L134 -20L104 2L150 22L128 60H210Z','#180c14');k.path('M134 -20L104 2L150 22',null,'#ff8a3c',6);k.path('M-196 46L-150 30L-120 46Z','#180c14');}});q.at(-146,0,k=>mark(k,30,'#d8402c'));q.text('越後屋',-10,2,74,'#140a12',{font:KJ,weight:900,ls:4});},{rot:sw});
      fire(g,t,[{x:716,y:DY-62,h:150,w:62,ph:1,sp:2,lean:.05},{x:668,y:DY-92,h:104,w:48,ph:4,sp:2.2,lean:-.1}],{lw:5});
      g.clip(new Path2D(`M0 0H1100V${WY+12}H0Z`),()=>fire(g,t,eave,{lw:6}));g.clip(new Path2D(`M0 0H1100V${SY+4}H0Z`),()=>fire(g,t,foot,{lw:6}));}});
  // --- a burning beam comes down behind them and bursts in sparks
  const TB=1.66,TL_=.30,BE=[610,SY-128,-.62];
  s.layer({x:0,y:0,z:ZS+16,box:[250,480,960,SY+30],anim:true,res:1.0,draw:(g,t)=>{const h=Math.max(0,t-TB);if(t>2.6)return;const k=Math.min(1,h/TL_),f=inCubic(k),w=h>TL_?Math.exp(-(h-TL_)*8):0,x=lerp(560,BE[0],k),y=lerp(WY-176,BE[1],f)-Math.abs(sin((h-TL_)*16))*22*w,a=lerp(.07+.012*sin(t*23)*prog(t,1.3,TB),BE[2],f)+.05*sin((h-TL_)*30)*w;
      g.at(x,y,q=>{q.cel('M-262 -22L-240 -34L244 -30L262 -12L250 26L-244 30L-262 8Z','#38204a',{w:7,sh:[['M-262 4H262V36H-262Z','#130d22']],lines:[['M-190 -10L-40 -6',4],['M20 -14L180 -8',4]]});q.line([[-244,-27],[240,-23]],7,'#ff9a4c');for(const u of[-150,-20,120])q.taper([u,0],[u+22,8],[u+50,2],1,9,1,'#ffb052');},{rot:a});
      fire(g,t,[-190,-120,150,205].map((u,i)=>({x:x+cos(a)*u,y:y+sin(a)*u-10,h:92+34*(i%2),w:54,ph:i*1.7,sp:2.1,lean:0})),{lw:5});
      if(h>TL_){const H=h-TL_,r=rng(5);for(let i=0;i<44;i++){const A=-PI*(.04+.92*r()),v=240+r()*760,X=560+cos(A)*v*H,Yy=SY-30+sin(A)*v*H+760*H*H;if(H<.75&&Yy<SY+10)flake(g,X,Yy,(4+r()*9)*(1-H*1.1),r()*6+H*9,i%2);}}}});
  // --- the two friends: black against the fire, rim light. The giant holds him back with one arm across the chest
  const arr=t=>ease(prog(t,2.42,2.72)),pull=t=>.5+.5*sin(t*7.3);
  const gP=t=>({view:'3q',expr:['shock','sad',.55],t,light:'split',look:[.8,.1],mouth:.25,armR:[700+16*sin(t*7.3)*calm(t),-612],handR:'open',rotR:.10,armL:[-330,-600],handL:'open',bow:.10,behind:['L'],lag:-24+14*sin(t*8)});
  const gR=t=>-.06+.02*sin(t*7.3);
  const drawG=(g,t)=>g.at(0,0,q=>giant(q,{...gP(t),dark:.86,darkCol:'#120c22'}),{rot:gR(t)});
  s.layer({x:GX,y:Y+8,z:0,sx:SC,sy:SC,box:[-760,-1640,980,40],anim:true,res:.62,draw:(g,t)=>{drawG(g,t);rimAll(g,-6,3,'#ff9a5c');rimAll(g,4,3,'#ff7a3c',.8);}});
  const exK=t=>lerp(.4,.50+.04*sin(t*5),arr(t));
  const mP=t=>{const c=arr(t);return{view:'3q',light:'split',t:t*2.2,expr:['shock','sad',exK(t)],mouth:.12+.10*sin(t*9)*sin(t*5.1),look:[lerp(.55,1,held(t)),lerp(-.1,-.35,held(t))],turn:.42*held(t),armR:[320+10*sin(t*9),-800+16*sin(t*7)],armL:[-190+8*sin(t*8),-905+18*sin(t*6.3)],handR:'open',handL:'open',rotR:-.4,rotL:-2.0,blow:.62+.22*sin(t*9)+.12*sin(t*17),lag:-40+18*sin(t*10),tilt:-.09+.02*sin(t*5),blink:0};};
  const drawM=(g,t,dkk)=>{const a=lean(t);g.at((mPos(t)[0]-MX)/SC,-3/SC,q=>teeth(q,t>2.6?3:1,()=>merchant(q,{...mP(t),dark:dkk,darkCol:'#120c22'})),{rot:a});};
  const ML=s.layer({x:MX,y:Y,z:0,sx:SC,sy:SC,box:[-420,-1060,460,30],anim:true,res:.9,draw:(g,t)=>{drawM(g,t,.45*(1-arr(t))||undefined);rimAll(g,-7,4,'#ff9a5c');rimAll(g,5,3,'#ff7a3c',.8*(1-arr(t)));}});
  // the arm that stops him, in front of him
  const GA=s.layer({x:GX,y:Y+8,z:0,sx:SC,sy:SC,box:[330,-1160,980,-380],anim:true,res:.62,draw:(g,t)=>{drawG(g,t);rimAll(g,-6,3,'#ff9a5c');rimAll(g,4,3,'#ff7a3c',.8);atop(g,q=>q.poly([[300,-1200],[395,-1200],[360,-360],[300,-360]],'#000'),'destination-out');}});
  // --- close-up plate and face
  const BGC=s.layer({...pin(C0,540,960),box:[-6000,-6000,6000,6000],res:.035,blur:40,draw:g=>{g.rect(-6000,-6000,12000,12000,g.lg(-900,0,900,0,'#141c44','#22305f','#3a2a58'));g.path('M-300 -6000L6000 -6000V6000H-1100Z','#7a3148');g.path('M1700 -6000H6000V6000H-700Z','#d0563a');g.brush([-1500,-1700,300,1700],['#2e4276','#101738','#4864a6'],{n:60,len:800,w:130,ang:1.3,a:.25,seed:4});g.brush([200,-1700,1500,1700],['#ff9a4a','#a83a3c','#ffb95a'],{n:70,len:700,w:120,ang:1.45,a:.3,seed:7});}});
  const BF=s.layer({...pin(C0,540,960),box:[-900,-1300,900,1300],res:.2,blur:14,anim:true,draw:(g,t)=>{fire(g,t,row(41,5,120,900,1300,1900,420,{sp:1.1,lean:.06}),{lw:0,n:3,cols:['rgba(236,98,49,.8)','rgba(255,160,66,.8)','rgba(255,215,130,.8)']});for(let i=0;i<14;i++){const q=R0(6,i),k=(t*(.5+q[0])+q[1])%1;g.el(-700+q[2]*1500,900-k*1900,14+q[3]*26,14+q[3]*26,rgba('#ffb052',.75*sin(k*PI)));}}});
  const MHC=s.layer({x:MX,y:Y,z:0,sx:SC,sy:SC,box:[40,-965,232,-545],anim:true,res:7.2,draw:(g,t)=>{drawM(g,t,undefined);rimAll(g,-7,4,'#ffb27a',.95);faceFx(g,t);}});
  function faceFx(g,t){const br=sin(t*2.2*2.3)*1.6;g.at((mPos(t)[0]-MX)/SC,-3/SC,q=>q.at(8,-782+br*.6,h=>eyesFire(h,t),{s:.33,rot:mP(t).tilt}),{rot:lean(t)});}
  // the fire burns in his eyes. Same eyelids as cast.js for expr ['shock','sad',k]
  function windHair(h,t){for(const[x,y,l,a,w]of[[-118,-60,150,2.9,5],[-122,-20,190,3.02,4.2],[-112,28,150,3.1,5],[-30,-190,150,3.4,3.6],[70,-124,120,3.5,3.4]]){const s1=sin(t*11+y*.05),s2=sin(t*11-1.3+y*.05),X=x+cos(a)*l*.55,Y=y+sin(a)*l*.55+16*s2,X2=x+cos(a)*l,Y2=y+sin(a)*l+34*s1;h.taper([x,y],[X,Y],[X2,Y2],w,w*.8,.5,INK);}}
  function eyesFire(h,t){windHair(h,t);const k=exK(t),eo=lerp(2.05,.68,k),el=lerp(-.3,.12,k),w=50*lerp(1.2,1,k),B=(x,y)=>{const a=clamp(Math.asin(clamp(x*1.17/133,-1,1))+.46,-1.5,1.5);return[-22+133*sin(a),y];},E=18,cx=43,cy=-14,hu=E*eo*1.25,hl=E*.62*(1-el*.85),xi=cx-w*.5,xo=cx+w*.52,yi=cy+E*.16,yo=cy-E*.06,pu=lerp(.5,1,k)*11.6;
    for(const sg of[-1,1]){const m=(x,y)=>B(x*sg,y),q=a=>a[0].toFixed(1)+' '+a[1].toFixed(1),p=new Path2D(`M${q(m(xi,yi))}C${q(m(xi+w*.2,cy-hu))} ${q(m(xi+w*.72,cy-hu*1.08))} ${q(m(xo,yo))}C${q(m(xi+w*.82,cy+hl*1.25))} ${q(m(xi+w*.28,cy+hl*1.35))} ${q(m(xi,yi))}Z`),a=m(xi,yi),b=m(xo,yo),x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),I=m((cx-w*.02)*sg*sg,cy);const ix=B(cx*sg-w*.02*sg,cy)[0]+.55*w*.26,iy=cy-.1*E*.45+.4;
      const cl=new Path2D();cl.rect(x0-20,cy-60,x1-x0+40,120);cl.moveTo(ix+pu*1.06,iy);cl.arc(ix,iy,pu*1.06,0,TAU);
      h.c.save();h.c.clip(p);h.c.save();h.c.clip(cl,'evenodd');fire(h,t,row(sg>0?81:82,5,x0-2,x1+2,cy+hl*1.25,E*2.0,(x1-x0)*.34,{sp:1.5}),{lw:0,n:3,cols:['#e8653b','#ffab4e','#ffe3a0']});h.c.restore();
      fire(h,t,[{x:ix+1,y:iy+pu*.95,h:pu*1.7,w:pu*1.0,ph:1+sg,sp:1.6,lean:0}],{lw:0,n:3,cols:['#e8522c','#ffb052','#fff0c0']});h.el(ix-pu*.4,iy-pu*.45,pu*.27,pu*.27,'#ffffff');
      h.c.restore();
      // tears: brimming on the lower lid, one running down
      const ly=u=>{const V=1-u;return[V*V*V*b[0]+3*V*V*u*m(xi+w*.82,0)[0]+3*V*u*u*m(xi+w*.28,0)[0]+u*u*u*a[0],V*V*V*yo+3*V*V*u*(cy+hl*1.25)+3*V*u*u*(cy+hl*1.35)+u*u*u*yi];};
      h.taper(ly(.15),[ly(.5)[0],ly(.5)[1]+3.4],ly(.85),1,5.5,1,'#ffe9d2');h.taper(ly(.2),[ly(.5)[0],ly(.5)[1]-.5],ly(.8),.4,1.6,.4,'#ffffff');
      const T0=ly(sg>0?.45:.5),d=ease(prog(t,2.75,3.5))*74+4,tx=T0[0]+(sg>0?2:-1);h.path(`M${tx-1.6} ${T0[1]+2}C${tx-2.4} ${T0[1]+d*.5} ${tx-4} ${T0[1]+d-6} ${tx-4.4} ${T0[1]+d}C${tx-4.4} ${T0[1]+d+7} ${tx+4.4} ${T0[1]+d+7} ${tx+4.4} ${T0[1]+d}C${tx+4} ${T0[1]+d-6} ${tx+2.4} ${T0[1]+d*.5} ${tx+1.6} ${T0[1]+2}Z`,'#ffe2cc',INK,1.5);h.el(tx-1.2,T0[1]+d+1,1.4,2.2,'#ffffff');}}
  BGC.mesh.renderOrder=ML.mesh.renderOrder-.5;BF.mesh.renderOrder=ML.mesh.renderOrder-.4;
  // --- the umbrella: close-up drawing and its small twin for the wide
  const u0=1/MU,UL=s.layer({x:UX,y:UY,z:4,sx:u0,sy:u0,box:[-760,-1300,760,1300],anim:true,res:.8,draw:(g,t)=>{paper(g,t);edgeFire(g,t);}});
  const US=s.layer({x:UX,y:UY,z:4,box:[-150,-330,150,110],anim:true,res:3,draw:farUmbrella});
  // --- lens
  const EM=s.layer({x:0,y:0,z:0,box:[-160,-200,1240,2120],anim:true,res:.75,draw:(g,t)=>{if(t>.12)embers(g,t,{n:t<.9?46:70,seed:t<2.6?4:8,s:t<1?9:6.5,v:t<1?900:600,wind:160});lensEmbers(g,t,[[.16,760,1300,30,1.25],[.40,640,1080,26,1.15],[.66,540,900,20,1.1],[1.98,770,1290,18,.9],[2.75,900,1200,12,.8]]);
      if(t>2.6){const c=g.c;c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=prog(t,2.6,2.75);c.translate(540,960);c.scale(1,1.42);c.fillStyle=g.rg(0,0,230,330,'rgba(0,0,0,1)','rgba(0,0,0,0)');c.beginPath();c.arc(0,0,330,0,TAU);c.fill();c.restore();}}});
  const PL=s.layer({x:-10,y:900,z:760,box:[-150,-1600,150,1600],res:.25,blur:16,draw:g=>{g.rect(-90,-1600,170,3200,'#120c1e');g.rect(66,-1600,14,3200,'#ff7a3c');}});
  s.upd=t=>{camLerp(s,t,[[0,A0],[.86,A1],[1.6,B0],[2.28,B1],[2.86,C0],[3.5,C1]]);const c=s.cam,m=mag(c);
    const kick=t>.16?Math.exp(-(t-.16)*7):0,hit=t>TB+TL_?Math.exp(-(t-TB-TL_)*8):0;c.x+=(kick*16*sin(t*90)+hit*9*sin(t*80)+(t>2.6?4:2.5)*noise(t*.8,2))/m;c.y+=(kick*20*cos(t*77)+hit*14*cos(t*70)+(t>2.6?5:3)*noise(t*.8,7))/m;
    follow(EM,c);const f=t>=2.69;UL.alpha=t<1.04?1:0;US.alpha=t>=1.04?1-prog(t,2.46,2.54):0;MHC.alpha=f?1:0;ML.alpha=f?0:1;GA.alpha=1-prog(t,2.5,2.62);BGC.alpha=ease(prog(t,2.48,2.58));BF.alpha=ease(prog(t,2.60,2.78));
    s.look.vig=.3;s.look.flash=t>.15&&t<.2?.10:0;s.look.tint=[1.02+.03*sin(t*31),1,.98];};
  return s;}
// ================================================================ SHOT 2
// draws ONLY the arms of merchant(): everything painted before the head is finished is kept invisible
class ArmPen extends Pen{constructor(c,cv){super(c,cv);this.d=0;this.seen=0;}at(x,y,fn,o={}){const c=this.c;c.save();c.translate(x,y);c.rotate(o.rot||0);c.scale(o.sx??o.s??1,o.sy??o.s??1);if(!this.d)c.globalAlpha=this.seen?1:0;this.d++;fn(this);this.d--;c.restore();if(o.s===.33&&'rot'in o)this.seen=1;}}
export const armsOnly=(g,P)=>{const c=g.c;c.save();c.globalAlpha=0;merchant(new ArmPen(c,g.cv),{...P,behind:[],dark:0,rim:0});c.restore();};
export const RB={coral:{r:'#f1d3cf',s:'#9fb6dc',t:'#ee4f36',d:'#b3342f',h:'#4d58a6',k:'#2b3472',m:'#c06a86'},blue:{r:'#92b4de',s:'#658cc4',t:'#b53c48',d:'#7c2c4c',h:'#324690',k:'#1f2c64',m:'#5670c0'}};
export const KN=300; // how much a kneeling man is lower
export const splitIn=(g,L,reg,fn)=>{if(L==='split'){fn(RB.blue);g.clip(new Path2D(reg),()=>fn(RB.coral));}else fn(RB[L]);};
// seiza: folded legs and the skirt of the haori spread on the ground. ground = y -KN in figure units
export function seiza(g,P){const sw=2*sin((P.t||0)*1.9);splitIn(g,P.light,'M10 -520L-34 -400L24 -290H500V-520Z',c=>{
    g.cel(`M-70 -470C-126 -440 -170 -380 -214 -${KN+18}C-222 -${KN+6} -206 -${KN} -190 -${KN}H40V-470Z`,c.r,{w:4.6,sh:[[`M-230 -${KN}L-180 -372L-90 -400L-60 -${KN}Z`,c.s]],lines:[['M-82 -440C-110 -400 -136 -360 -150 -322',4],['M-52 -430C-66 -390 -80 -350 -84 -316',3.4]],fn:q=>q.path(`M-240 -${KN+24}C-160 -${KN+34} -60 -${KN+30} 40 -${KN+26}V-${KN}H-240Z`,c.t,INK,3)});
    g.cel(`M20 -462C90 -470 190 -446 246 -398C270 -372 268 -336 250 -${KN}H60Z`,c.k,{w:4.6});
    g.cel(`M-56 -466C10 -476 110 -462 176 -416C214 -388 226 -344 206 -${KN}H-70C-92 -350 -84 -420 -56 -466Z`,c.h,{w:5,sh:[[`M-90 -352C0 -330 110 -330 214 -356L220 -${KN}H-90Z`,c.k],['M-60 -470C-6 -452 60 -452 110 -466L90 -430C30 -424 -30 -430 -70 -440Z',c.k]],lines:[['M-30 -452C40 -440 110 -412 168 -366',4.2],['M-40 -436C20 -420 80 -388 126 -340',4],['M-52 -420C-6 -400 40 -368 66 -322',3.6],['M6 -462C80 -456 150 -430 196 -392',3.6],['M206 -376C214 -352 212 -330 204 -312',3]]});
    g.cel(`M-52 -472L-26 -472C-20 -420 -30 -360 -44 -${KN}L-96 -${KN}C-84 -350 -76 -420 -72 -468Z`,c.r,{w:4,sh:[[`M-90 -470L-62 -470C-62 -400 -76 -340 -84 -${KN}H-110Z`,c.s]]});g.cel(`M-34 -474L-14 -474C-8 -420 -18 -360 -30 -${KN}L-56 -${KN}C-40 -360 -34 -420 -34 -474Z`,c.t,{w:3.4,sh:[[`M-24 -474H-10C-6 -400 -20 -350 -28 -${KN}H-40Z`,c.d]]});
    g.ticks(new Path2D(`M-56 -466C10 -476 110 -462 176 -416C214 -388 226 -344 206 -${KN}H-70Z`),[-60,-460,200,-310],{n:20,len:10,w:2.2,a:.6,seed:4});});}
export const inBow=(g,b,fn)=>g.at(0,-440,q=>q.at(0,440,fn),{rot:b*.6,sx:1,sy:1-b*.1});
export function kneel(g,P,face){const b=P.bow||0;g.at(0,KN,q=>{q.clip(new Path2D('M-700 -1500H700V-440H-700Z'),()=>merchant(q,P));seiza(q,P);armsOnly(q,P);
    if(face)inBow(q,b,z=>z.at(8,-782+sin((P.t||0)*2.3)*.96+b*16,h=>face(h),{s:.33,rot:P.tilt||0}));});}
export const giantHeadAt=(g,P,fn)=>{const b=P.bow||0;g.at(0,-690,q=>q.at(0,690,z=>z.at(34,-1318+sin((P.t||0)*2)*1.8+b*40,fn,{s:.66,rot:P.tilt||0})),{rot:b*.5,sx:1,sy:1-b*.1});};
export const giantBodyAt=(g,P,fn)=>{const b=P.bow||0;g.at(0,-690,q=>q.at(0,690,fn),{rot:b*.5,sx:1,sy:1-b*.1});};
// dry smears of soot, flat, hard edged
export function smear(g,x,y,l,w,a,seed,col='#241626',al=.62){const r=rng(seed);g.at(x,y,q=>{const n=6;for(let i=0;i<n;i++){const o=(i/(n-1)-.5)*w,L=l*(.55+.5*r()),s=(r()-.5)*l*.3;q.taper([s-L/2,o],[s,o+(r()-.5)*w*.2],[s+L/2,o+(r()-.5)*w*.25],w*.12,w*.36,w*.03,rgba(col,al));}},{rot:a});}
export function sootFace(h){atop(h,q=>{smear(q,-34,66,64,26,-.55,3);smear(q,62,52,40,20,-.4,5);smear(q,14,-92,70,16,.12,7,'#241626',.5);smear(q,20,150,34,14,.3,9,'#241626',.45);for(let i=0;i<16;i++){const j=R0(9,i);q.el(-80+j[0]*160,-60+j[1]*200,1.2+j[2]*2.2,1+j[2]*1.8,rgba('#1a1020',.7));}});}
export function sootGiant(h){atop(h,q=>{smear(q,-40,70,90,38,-.5,13,'#1c1022',.6);smear(q,74,40,60,28,-.35,15,'#1c1022',.55);smear(q,10,-104,90,22,.1,17,'#1c1022',.45);});}
export function sootRobe(g){atop(g,q=>{for(const[x,y,l,w,a,s]of[[-150,-1090,190,90,.5,21],[190,-960,220,110,-.6,23],[-60,-760,240,80,.1,25],[120,-420,260,120,1.2,27],[-190,-330,240,120,1.4,29],[40,-200,300,90,.1,31]])smear(q,x,y,l,w,a,s,'#0e0a18',.5);});}
export const off=(g,fn)=>{const c=g.c,o=cnv(g.cv.width,g.cv.height),oc=o.getContext('2d');oc.setTransform(c.getTransform());fn(new Pen(oc,o));c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(o,0,0);c.restore();};
// ---- the scorched umbrella
export const HL=[[.44,.60,.150,3],[-.50,.72,.120,8],[.02,.24,.055,12],[.80,.93,.13,17],[-.20,.99,.10,21],[-.86,.90,.09,24]]; // u (-1..1 of the radius), v (0 apex..1 rim), size/r
export const UG=(r,o)=>{const ay=-r*1.5,ry=ay+r*.62*o+r*.1,Rr=r*(.12+.88*o),dn=r*.13*o;return{ay,ry,Rr,dn,pt:(u,v)=>[u*Rr,lerp(ay,ry+dn*Math.sqrt(Math.max(0,1-u*u)),v)]};};
export function burntOpen(g,{r,open=1,light='split',t=0,sun=0}){off(g,q=>{const G=UG(r,open),c=q.c,wide=clamp(open*1.1);umbrella(q,{view:'side',r,open,light,t,mark:true,pole:false});
    // u(k): uneven width around the hole
    const shp=(s,sd,pad,un)=>{const P=burn(0,0,s*r,sd,0),Q=burn(0,0,1,sd+31,0);return smooth(P.map(([x,y],i)=>{const l=Math.hypot(x,y)||1,k=un?clamp((Math.hypot(...Q[i])-.72)/.42,.12,1.2)*1.5:1;return[x+x/l*pad*r*k,y+y/l*pad*r*k];}));};
    const each=fn=>{for(const[u,v,s,sd]of HL){const[x,y]=G.pt(u,v);q.at(x,y,()=>fn(s,sd),{sx:Math.max(.12,wide),sy:1});}},ring=(pad,col,un=true)=>each((s,sd)=>{c.fillStyle=col;c.fill(shp(s,sd,pad,un));});
    c.save();c.globalCompositeOperation='source-atop';ring(.04,'rgba(122,62,46,.5)');ring(.030,'#4a2630');ring(.020,'#120a12');for(let i=0;i<9;i++){const j=R0(31,i),[x,y]=G.pt(j[0]*1.8-.9,.3+.7*j[1]);smear(q,x,y,r*.28,r*.07,j[2]*2-1,40+i,'#3a2030',.4);}c.restore();
    c.save();c.globalCompositeOperation='destination-out';ring(0,'#000',false);c.restore();
    c.save();c.globalCompositeOperation='destination-over';for(let i=0;i<=11;i++){const a=PI*i/11,x=-cos(a)*G.Rr,y=G.ry+sin(a)*G.dn;q.taper([0,G.ay],[x*.62,lerp(G.ay,y,.42)],[x,y],r*.016,r*.02,r*.018,'#150b14');}if(sun>0){const K=[];for(let i=0;i<=24;i++)K.push(G.pt(-1+i/12,1));for(let i=24;i>=0;i--){const u=-1+i/12;K.push([u*G.Rr,lerp(G.ay,G.ry,Math.pow(Math.abs(u),1.5))]);}c.globalAlpha=sun;c.clip(new Path2D(poly2(K)));each((s,sd)=>{c.strokeStyle='#ffe6b0';c.lineWidth=r*.022;c.stroke(shp(s,sd,0,false));});c.globalAlpha=.35*sun;ring(0,'#ffc27a',false);c.globalAlpha=1;}c.restore();});}
export const pole=(g,r,light)=>{const p=light==='blue'?['#6a6480','#3c3c62']:['#a8703a','#4a3a5c'];g.cel(`M${-r*.026} ${-r*.70}H${r*.026}L${r*.030} ${r*.34}H${-r*.030}Z`,p[0],{w:3.4,sh:[[`M${-r*.04} ${-r*1.5}H0V${r*.4}H${-r*.04}Z`,p[1]]]});};
export function burntClosed(g,{r,light='split',t=0,rot=0}){g.at(0,0,z=>off(z,q=>{const c=q.c,H=r*1.75;umbrella(q,{view:'closed',r,light,t,mark:true});c.save();c.globalCompositeOperation='source-atop';
    q.path(`M${-r*.3} ${-H*1.1}H${r*.3}V${-H*.80}L${r*.08} ${-H*.72}L${r*.03} ${-H*.80}L${-r*.03} ${-H*.66}L${-r*.07} ${-H*.78}L${-r*.3} ${-H*.7}Z`,'#4a2630');q.path(`M${-r*.3} ${-H*1.1}H${r*.3}V${-H*.86}L${r*.06} ${-H*.80}L${r*.02} ${-H*.87}L${-r*.03} ${-H*.75}L${-r*.3} ${-H*.84}Z`,'#160c16');
    for(const[x,y,s,sd]of[[.09,-.95,.07,3],[-.10,-.56,.055,8],[.13,-.36,.08,12],[-.06,-.18,.05,17]]){q.at(x*r,y*r,()=>{c.fillStyle='#4a2630';c.fill(smooth(burn(0,0,s*r,sd,.035*r)));c.fillStyle='#120a12';c.fill(smooth(burn(0,0,s*r,sd,.012*r)));c.fillStyle='#2b1a2c';c.fill(smooth(burn(-.01*r,.012*r,s*r*.55,sd+2,0)));},{sx:.7,sy:1});}
    for(let i=0;i<8;i++){const j=R0(51,i);smear(q,(j[0]-.5)*r*.3,-r*(.2+j[1]*1.3),r*.26,r*.06,1.4+(j[2]-.5),60+i,'#2a1828',.45);}c.restore();}),{rot});}
export const ST_ASH={a:'#3c3a68',b:'#4a4678',hi:'#7a72a4',lo:'#2a2850',j:'#23213f'};
export function s2(dur){const s=new Shot(),FS=3.42,Y=1395,gy=z=>960+(Y-960)*D/(D-z);s.bg='#4a4574';
  const SC=.42,MX=392,GX=700,HM=[MX+8*SC,Y-482*SC],UR=236;
  const blinkAt=(t,...T)=>Math.max(0,...T.map(q=>1-Math.abs(t-q)*11));
  // framings
  const W0=camM(.93,540,960,540,930,{rot:.012}),W1=camM(1.03,530,985,540,945,{rot:0}),G0=camM(2.95,GX-34*SC,Y-1318*SC,560,640,{rot:.02}),G1=camM(3.12,GX-34*SC,Y-1318*SC,556,640,{rot:.006}),
    A0=camM(9.6,MX+124,Y-34,560,1110,{rot:-.03}),A1=camM(9.9,MX+126,Y-44,560,1090,{rot:-.02}),M0=camM(13.6,HM[0],HM[1],500,800,{rot:-.03}),M1=camM(14.6,HM[0],HM[1],505,800,{rot:-.012}),T0=camM(4.5,HM[0],HM[1],276,915,{rot:.02}),T1=camM(4.66,HM[0],HM[1],272,912,{rot:.004});
  // --- dawn
  s.full({z:-6000,margin:900,res:.35,blur:4,draw:g=>{g.rect(-900,-900,2900,3700,g.lg(0,-500,0,1010,'#23264f','#3d3c70','#6b5c8c','#9d6f8c','#e08a72'));g.brush([-900,-900,2000,900],['#23264f','#6b5c8c','#4a4a82','#857099'],{n:240,len:800,w:90,ang:-.05,a:.2,seed:3});
      const r=rng(8);for(let i=0;i<15;i++){const x=-700+r()*2400,y=330+r()*520,w=300+r()*560,h=10+r()*22;g.path(`M${x} ${y}Q${x+w*.4} ${y-h*1.6} ${x+w} ${y-h*.3}Q${x+w*.6} ${y+h} ${x} ${y}Z`,rgba('#3a3566',.75));g.path(`M${x+w*.2} ${y+h*.2}Q${x+w*.6} ${y+h*1.1} ${x+w} ${y-h*.3}Q${x+w*.6} ${y+h*.4} ${x+w*.2} ${y+h*.2}Z`,'#f0805c');}
      g.el(905,905,120,120,'#ffb27a');g.rect(-900,960,2900,1800,'#4a4574');}});
  const SUN=s.layer({x:905,y:905,z:-5900,box:[-1500,-1500,1500,1500],res:.08,add:true,draw:g=>g.glow(0,0,1450,'#ff8a5c',.55)});
  s.full({z:-3600,margin:800,res:.35,blur:5,draw:g=>{const r=rng(14);for(let i=0;i<12;i++){const x=-760+i*225,w=230+r()*120,y=880+r()*60;g.rect(x+20,y,w-40,420,'#4b4576');g.poly([[x+30,y-70],[x+w-30,y-70],[x+w+22,y],[x-22,y]],'#3e3a68');g.line([[x+w-30,y-70],[x+w+22,y]],6,'#f08a68');}for(let i=0;i<16;i++)g.soft(-700+i*170,1010+r()*50,330,50,'#8d7ca8',.35,34);}});
  s.full({z:-2300,margin:420,res:.24,blur:8,anim:true,draw:(g,t)=>{const o={c0:'#2c2a55',c1:'#423c6c',c2:'#7a5a80',v:.05};smoke(g,t,260,1090,{seed:4,n:44,rise:1600,w:125,dir:-.16,...o});smoke(g,t+3,800,1090,{seed:9,n:40,rise:1500,w:92,dir:-.22,...o});smoke(g,t+7,1130,1100,{seed:19,n:38,rise:1400,w:140,dir:-.2,...o});}});
  // --- ground: ash, one razor edge of coral sun, long shadows to the left
  s.ground({y:Y,zn:1500,zf:-3800,w:6000,res:.42,draw:g=>{const ZN=1500,b=[-3000,0,3000,5300],G=(X,Z)=>[X,ZN-Z];stones(g,b,ST_ASH,{seed:5,sw:380,sh:240});g.brush(b,['#5a5488','#34325c','#8a80ae','#45406e'],{n:620,len:420,w:46,ang:.05,spread:.2,a:.3,seed:6});
      const lit=poly2([G(3000,300),G(560,40),G(-420,-260),G(-3000,-520),G(-3000,-760),G(-300,-520),G(700,-420),G(3000,-500)]);g.clip(new Path2D(lit),q=>{q.rect(...[-3000,0,6000,5300],'#d9765c');q.brush(b,['#f4a47c','#c05a54','#e88a68'],{n:500,len:300,w:30,ang:.05,a:.35,seed:7});});
      const sh=new Path2D();for(const[x,z,w,l]of[[GX-540,-10,90,1500],[MX-540,10,90,560]])sh.addPath(new Path2D(poly2([G(x+w,z-30),G(x+w,z+40),G(x-l,z+250),G(x-l,z+90)])));g.path(sh,'#2b2952');
      const r=rng(12);for(let i=0;i<150;i++){const x=lerp(-1600,1700,r()),z=lerp(-900,900,r()),l=20+r()*70;g.line([G(x,z),G(x+l,z+(r()-.5)*18)],6+r()*12,'#1b1834');if(r()<.16)g.el(...G(x+l*.4,z),8,8,'#ff8a45');}}});
  // --- ruins of the shop
  const post=(g,x,y0,y1,w,a=0,sd=1)=>g.at(x,y1,q=>{const h=y1-y0,r=rng(sd),tp=[[-w/2,-h+20*r()],[-w*.2,-h-26-20*r()],[w*.05,-h+10],[w*.3,-h-14*r()],[w/2,-h+30*r()]];q.cel('M'+[[-w/2,8],...tp,[w/2,8]].map(p=>p.join(' ')).join('L')+'Z','#2a2348',{w:5,sh:[[`M${-w/2-4} 10V${-h-60}H${-w*.02}L${w*.02} 10Z`,'#141029']],fn:k=>{const n=Math.floor(h/46);for(let i=0;i<n;i++)k.line([[-w/2,-i*46-10*r()],[w/2,-i*46-16-8*r()]],2.6,rgba(INK,.6));}});q.line([[w/2-3,0],[w/2-3,-h+34]],6,'#ff8f66');},{rot:a});
  const RZ=-620,RY=gy(RZ);
  s.layer({x:0,y:0,z:RZ,box:[-420,330,1500,RY+40],res:.85,blur:1.6,draw:g=>{post(g,120,560,RY,44,-.03,1);post(g,330,700,RY,40,.05,2);post(g,820,500,RY,46,.02,3);post(g,1010,660,RY,42,-.06,4);post(g,-220,640,RY,44,.04,5);post(g,1290,600,RY,46,.05,6);
      post(g,300,640,RY-6,34,1.02,7);post(g,900,760,RY-2,34,-.95,8);g.at(470,664,q=>{q.cel('M-380 -18L-300 -26L340 -20L372 -8L350 20L-362 22Z','#2a2348',{w:5,sh:[['M-390 2H390V30H-390Z','#141029']]});q.line([[-350,-20],[340,-16]],5,'#ff8f66');},{rot:.10});
      // roof collapsed in one piece
      g.at(660,RY-30,q=>{q.c.save();q.c.beginPath();q.c.moveTo(-190,-150);q.c.lineTo(-60,-172);q.c.lineTo(20,-130);q.c.lineTo(90,-168);q.c.lineTo(230,-160);q.c.lineTo(330,30);q.c.lineTo(-300,34);q.c.closePath();q.c.clip();tileRoof(q,-240,270,-170,14,56,['#211d42','#3a335c','#15122c','#7a6a9a']);q.c.restore();q.ink('M-190 -150L-60 -172L20 -130L90 -168L230 -160L326 24',5,'#ff8f66');},{rot:-.07});
      for(let i=0;i<30;i++){const j=R0(17,i),x=-380+j[0]*1840,y=RY-6-j[1]*30;g.at(x,y,q=>q.cel(`M${-40-j[2]*40} 8L${-20} ${-14-j[3]*18}L${30+j[2]*30} -6L${50} 12Z`,'#1d1836',{w:3.5}),{rot:(j[3]-.5)*.7});}}});
  // the shop sign, split, stuck in the ash
  s.layer({x:150,y:gy(-330)-26,z:-330,box:[-230,-190,260,70],res:1.2,blur:.6,draw:g=>g.at(0,0,q=>{const d='M-196 -46H60L84 -20L50 2L96 26L70 46H-196Z';q.cel(d,'#8d6a78',{w:6,sh:[['M-196 14L100 6V50H-196Z','#4d3c5c']],fn:k=>{k.brush([-196,-46,100,46],['#5a4058','#b98a80'],{n:40,len:110,w:6,a:.4,seed:3});k.at(-146,0,z=>mark(z,30,'#b83c3a'));k.text('越後屋',44,2,74,'#140a18',{font:KJ,weight:900,ls:4});k.path('M110 -60L40 -50L30 -16L4 8L36 60H110Z','#160e1e');k.path('M-210 -60H-120L-150 -30L-210 -20Z','#160e1e');}});q.line([[-196,-46],[40,-46]],5,'#ff9a70');},{rot:-.24})});
  for(const[x,y1,z,a,h,w,sd]of[[1000,0,-200,.22,250,40,11],[-40,0,-420,-.30,210,36,12]])s.layer({x,y:gy(z)+4,z,box:[-220,-h-80,220,30],res:.9,draw:g=>post(g,0,-h,0,w,a,sd)});
  // --- the giant, wide and medium: one drawing, two resolutions
  const talkG=t=>lips(2,FS+t),emph=t=>Math.max(0,sin((t-2.08)*5.2))*clamp((t-2.0)*5)*clamp((3.8-t)*5);
  const hnd=t=>outBack(prog(t,1.72,2.16),1.1),RA=t=>t>1.76&&t<4.3; // RA: raised arms drawn here
  const gP=t=>{const h=hnd(t),m=talkG(t),e=emph(t),d=sin(t*3.1)*6;return{view:'3q',light:'splitL',t,expr:['sad','shock',.04+.06*e],mouth:m*.6,wide:1.32,look:[.55,.62-.2*e],tilt:.05-.045*e+.02*sin(t*2.3),bow:.12-.04*e,blink:blinkAt(t,.7,1.5,2.62,3.42),
      behind:RA(t)?['L','R']:undefined,armR:RA(t)?[110,-540]:[300,-560],armL:RA(t)?[-110,-540]:[-300,-560],handR:RA(t)?'none':'open',handL:RA(t)?'none':'open',lag:14*sin(t*3)};};
  // both arms raised, palms helpless: shoulder, elbow, forearm and hanging sleeve in one continuous cloth
  const PL=[['#2b2348','#15132c','#9c8a4a','#6a5c46','#1a1430'],['#4a1f3a','#230f22','#e2a93a','#a8641f','#6a1f2a']];
  const fore=(q,t,sd)=>{const h=hnd(t),e=emph(t),c=PL[sd>0?0:1],f=P=>P.map(n=>n.toFixed(1)).join(' '),ad=(a,v,n)=>[a[0]+v[0]*n,a[1]+v[1]*n];
    const E=[lerp(352,366,h)+6*e,lerp(-800,-790,h)-16*e],an=lerp(1.70,4.06,h)+.05*e+.02*sin(t*3.1+sd),L=lerp(225,205,h),u=[cos(an),sin(an)],v=[-u[1],u[0]],Wr=ad(E,u,L),k=clamp(h);
    const C1=ad(Wr,v,74),C2=ad(Wr,v,-88),K1=ad(ad(E,v,92),u,18),B=[lerp(C2[0]+50,C2[0]+34,k)+6*sin(t*2.6+sd),C2[1]+lerp(6,205,k)],U=ad(E,v,-lerp(96,70,k)),EO=[E[0]+100,E[1]+10],EB=[E[0]+44,E[1]+lerp(40,118,k)];
    q.at(0,0,z=>{const w=9;
      // upper arm
      z.cel(`M176 -1192C262 -1186 344 -1168 384 -1090C420 -1010 ${f([E[0]+92,E[1]-110])} ${f(EO)}L${f(EB)}L${f([E[0]-96,E[1]+20])}C${f([E[0]-120,E[1]-90])} 214 -930 190 -960Z`,c[0],{ink:false,sh:[[`M176 -960C250 -940 ${f([E[0]+10,E[1]-120])} ${f([E[0]+30,E[1]+60])}L${f([E[0]-140,E[1]+90])}L150 -940Z`,c[1]]],fn:g=>{g.el(330,-985,50,50,c[2],0,INK,5);g.el(330,-985,38,38,null,0,INK,2.6);g.rect(315,-1000,30,30,c[1],INK,3.4);}});
      z.ink(`M214 -950C222 -910 ${f([E[0]-120,E[1]-70])} ${f([E[0]-100,E[1]+10])}`,w*.8);
      // hand first: the cuff closes around the wrist
      z.path(`M${f(C1)}L${f(ad(C1,u,14))}Q${f(ad(Wr,u,34))} ${f(ad(C2,u,14))}L${f(C2)}Z`,c[4],INK,6);
      z.at(...ad(Wr,u,10),n=>hand(n,{who:'giant',pose:'open',light:sd>0?'blue':'coral',size:204,rot:an+lerp(0,.52,k)-.08*e+.04*sin(t*19)*e,flip:false,curl:.45+.3*e,arm:70}));
      // forearm sleeve with its bag
      const d=`M${f(C1)}Q${f(ad(Wr,u,-14))} ${f(C2)}C${f([C2[0]-8,lerp(C2[1],B[1],.4)])} ${f([B[0]-26,lerp(C2[1],B[1],.8)])} ${f(B)}C${f([lerp(B[0],EB[0],.4),B[1]+16*k])} ${f([lerp(B[0],EB[0],.75),EB[1]+22])} ${f(EB)}L${f(EO)}L${f(ad(E,v,60))}L${f(K1)}Z`;
      z.cel(d,c[0],{ink:false,sh:[[`M${f(ad(C2,v,34))}L${f(ad(E,v,-26))}L${f([E[0]+60,E[1]+40])}L${f([EB[0]+80,EB[1]+80])}L${f([B[0]-90,B[1]+60])}L${f([C2[0]-60,C2[1]])}Z`,c[1]]],fn:g=>{const m=[lerp(E[0],Wr[0],.36)-14*k,lerp(E[1],Wr[1],.36)+52*k];g.el(...m,46,46,c[2],0,INK,5);g.el(...m,35,35,null,0,INK,2.6);g.rect(m[0]-14,m[1]-14,28,28,c[1],INK,3.4);
        const C3=ad(C1,u,-40),C4=ad(C2,u,-40);g.path(`M${f(ad(C1,v,20))}L${f(ad(C3,v,20))}Q${f(ad(Wr,u,-56))} ${f(ad(C4,v,-30))}L${f([B[0]+20,B[1]+30])}L${f([B[0]-80,B[1]+30])}L${f(ad(C2,v,-60))}L${f(ad(C2,u,40))}L${f(ad(C1,u,40))}Z`,c[2],INK,5);}});
      z.ink(`M176 -1192C262 -1186 344 -1168 384 -1090C420 -1010 ${f([E[0]+92,E[1]-110])} ${f(EO)}Q${f([E[0]+98,EB[1]-14])} ${f(EB)}C${f([lerp(B[0],EB[0],.75),EB[1]+22])} ${f([lerp(B[0],EB[0],.4),B[1]+16*k])} ${f(B)}C${f([B[0]-26,lerp(C2[1],B[1],.8)])} ${f([C2[0]-8,lerp(C2[1],B[1],.4)])} ${f(C2)}Q${f(ad(Wr,u,-14))} ${f(C1)}L${f(K1)}`,w);
      z.taper(K1,ad(E,v,40),ad(E,v,-22),8,6,1,INK);z.taper([E[0]+70,E[1]-30],[E[0]+10,E[1]+10],[lerp(E[0],B[0],.45),lerp(E[1],B[1],.55)],2,7,1,INK);z.taper([300,-1130],[330,-1070],[316,-1000],7,5,1,INK);
    },{sx:sd,sy:1});};
  const drawG=(g,t)=>{const P=gP(t);g.at(0,0,q=>{teeth(q,1,()=>giant(q,P));sootRobe(q);if(RA(t))giantBodyAt(q,P,z=>{for(const sd of[1,-1])fore(z,t,sd);});giantHeadAt(q,P,h=>{sootGiant(h);if(t>2.4&&t<4)sweat(h,t);});},{sx:-1,sy:1});};
  const sweat=(h,t)=>{const d=((t*.8)%1);h.path(`M-16 ${-112+d*78}q9 14 0 22q-9 -8 0 -22Z`,'#dfe4f6',INK,2.4);};
  const GW=s.layer({x:GX,y:Y-6,z:0,sx:SC,sy:SC,box:[-520,-1620,520,30],anim:true,res:.62,draw:(g,t)=>{drawG(g,t);rimAll(g,-5,2,'#ff9a70',.95);}});
  const GC=s.layer({x:GX,y:Y-6,z:0,sx:SC,sy:SC,box:[-520,-1640,520,30],anim:true,res:1.6,draw:(g,t)=>{drawG(g,t);rimAll(g,-7,3,'#ff9a70',.95);}});
  // --- the merchant on his knees
  const TR=3.28,TG=3.71,TP=3.80,TO=5.10; // reach, grab, pull, open
  const talkM=t=>lips(3,FS+t),opn=t=>t<TO?.02:clamp(outBack(prog(t,TO,TO+.20),2.2),.02,1.12);
  const mHand=t=>{const w=kf(t,[[TR,0],[TG-.06,1]]),p=kf(t,[[TP,0],[TP+.36,1]],outCubic),u=kf(t,[[TO-.16,0],[TO-.06,-.12],[TO+.16,1.06],[TO+.32,1]]);const a=[lerp(96,262,w),lerp(-452,-338,w)-60*sin(w*PI)+(w>.99&&t<TP?3*sin(t*70):0)];return[lerp(lerp(a[0],196,p),142,u),lerp(lerp(a[1],-590,p),-738,u)];};
  const mRot=t=>{const w=kf(t,[[TR,0],[TG-.06,1]]),p=kf(t,[[TP,0],[TP+.36,1]],outCubic);return lerp(lerp(lerp(.35,.75,w),-.10,p),-.12,kf(t,[[TO-.16,0],[TO+.16,1]]));};
  const uRot=t=>{const p=kf(t,[[TP-.02,0],[TP+.42,1]],outCubic),u=kf(t,[[TO-.16,0],[TO+.16,1]]);return lerp(lerp(1.42,.16,p),.05,u)+.012*sin(t*2.4)+(t>TO?.05*sin((t-TO)*22)*Math.exp(-(t-TO)*6):0);};
  const light=t=>t<TO+.10?'split':'blue';
  const mP=t=>{const m=talkM(t),w=kf(t,[[TR,0],[TG-.06,1]]),p=kf(t,[[TP,0],[TP+.40,1]]),h=mHand(t),up=ease(prog(t,4.70,4.88)),sly=kf(t,[[4.76,0],[4.98,.62],[TO+.02,.66],[TO+.26,.96]]);
    // first half: hurt, eyes on the ash, words barely come out. Then eyes to the friend, one brow, closed lips curl
    return{view:'3q',light:light(t),t,behind:[],expr:t<4.76?['sad','calm',kf(t,[[3.2,.12],[3.7,.30],[4.5,.38],[4.76,1]])]:['calm','smile',sly],mouth:m*kf(t,[[4.62,.42],[4.80,0],[TO+.03,0],[TO+.18,.62]]),raise:kf(t,[[4.72,0],[4.92,1.2],[5.4,1.0]]),look:t<4.0?[.35,.95]:[lerp(.22,.80,up),lerp(.95,-.16,up)],
      blink:Math.max(blinkAt(t,.9,2.4,4.70,6.12),t<3.3?.12:.30*(1-prog(t,4.70,4.80))),tilt:t<3.85?lerp(.16,.20,w)*(1-p)+.01*sin(t*2):kf(t,[[3.85,.19],[4.25,.10],[4.68,.10],[4.92,-.04],[5.2,-.07]])+.012*m*sin(t*9),bow:lerp(lerp(.30,.74,w),.02,p)+.01*sin(t*1.7),armR:[h[0],h[1]],armL:[lerp(46,30,p),lerp(-448,-452,p)],handL:'rest',handR:t<TG-.05&&t>TR+.05?'open':t<TR+.06?'rest':'grip',rotR:t>TR?mRot(t):undefined,rotL:.35,
      holdR:t>=TG?q=>{if(t<TO)burntClosed(q,{r:UR,light:'split',t,rot:uRot(t)});else q.at(0,0,z=>pole(z,UR,light(t)),{rot:uRot(t)});}:undefined,lag:-26*sin((t-TP)*9)*Math.exp(-Math.abs(t-TP-.2)*4)};};
  // hand grip point in ground units (figure units, y=0 on the ground)
  const grip=t=>{const h=mHand(t),a=mRot(t);return[h[0]+27.4*cos(a),h[1]+27.4*sin(a)+KN];};
  const uPt=(t,x,y)=>{const g=grip(t),a=uRot(t);return[g[0]+x*cos(a)-y*sin(a),g[1]+x*sin(a)+y*cos(a)];};
  const smirk=t=>ease(prog(t,4.80,4.98))*(1-ease(prog(t,TO+.1,TO+.3)));
  const drawM=(g,t,over={})=>teeth(g,t<TO+.05?2:1,()=>kneel(g,{...mP(t),...over},h=>{sootFace(h);const k=smirk(t);if(t>4.86&&t<TO+.045){const th=2+13*talkM(t);h.path(`M-8 104C0 112 10 116 36 119C24 ${119+th*.7} 4 ${114+th} -8 104Z`,'#120a12',INK,2);} // he talks out of the corner of the smile
    if(k>.05){h.taper([-9,101],[-20,96-6*k],[-22,96-20*k],1.5,5.2*k,1,INK);h.taper([-32,104],[-42,88],[-36,70],.8,3.6*k,.8,INK);}}));
  const shd=(g)=>g.path('M-230 6C-120 -8 200 -8 280 4C200 22 -140 24 -230 6Z',rgba('#1b1834',.8));
  const MW=s.layer({x:MX,y:Y,z:4,sx:SC,sy:SC,box:[-300,-620,420,40],anim:true,res:.85,draw:(g,t)=>{shd(g);drawM(g,t);rimAll(g,-5,2,'#ff9a70',.95);}});
  // open canopy (behind the heads' level, in front of the sky)
  const drawU=(g,t)=>{if(t<TO)return;const p=grip(t);g.at(p[0],p[1],q=>burntOpen(q,{r:UR,open:opn(t),light:'split',t,sun:ease(prog(t,TO+.14,TO+.34))}),{rot:uRot(t)});};
  // giant kneeling beside him in the last framing
  const G5S=.315,g5=pin(T0,815,925),GP5=t=>{const w=ease(prog(t,5.35,5.75));return{view:'3q',light:'blue',t,expr:w<1?['sad','smile',.10+.68*w]:['sad','smile',.78],look:[lerp(.5,.5,w),lerp(-.8,.15,w)],mouth:.18*(1-w)+.05,tilt:lerp(-.10,.06,w)+.01*sin(t*2),bow:.10,armR:[250,-560],armL:[-300,-560],handR:'open',handL:'open',blink:blinkAt(t,5.42)};};
  const drawG5=(g,t,o={})=>g.at(0,0,q=>{const P={...GP5(t),...o};giant(q,P);sootRobe(q);giantHeadAt(q,P,sootGiant);},{sx:-1,sy:1});
  const g5o={x:g5.x+34*G5S,y:g5.y+1300*G5S,z:0,sx:G5S,sy:G5S};
  // beams, in ground units: from the holes A (right, on the giant) and B (left, on the merchant)
  const LD=[-.36,1];const beams=t=>{const G=UG(UR,opn(t)),k=t<TO+.16?0:outBack(prog(t,TO+.16,TO+.40),1.1);return HL.map(([u,v,sz],i)=>{const[x,y]=uPt(t,...G.pt(u,v));return{x,y,w:sz*UR*[1.05,1.15,.9,.8,.8,.8][i],k,i};});};
  const quad=(b,len=1100)=>{const w=b.w*b.k,L=len*b.k;return poly2([[b.x-w,b.y+w*.1],[b.x+w,b.y-w*.1],[b.x+w*1.12+LD[0]*L,b.y+LD[1]*L],[b.x-w*1.12+LD[0]*L,b.y+LD[1]*L]]);};
  const toG=q=>{const c=q.c,k=SC/G5S;c.translate((MX-g5o.x)/G5S,(Y-g5o.y)/G5S);c.scale(k,k);};
  const inBeams=(g,t,conv,fn)=>{const p=new Path2D();for(const b of beams(t))if(b.k>0)p.addPath(new Path2D(quad(b)));const c=g.c,m=c.getTransform();c.save();if(conv)conv(g);c.clip(p);c.setTransform(m);fn();c.restore();};
  const G5=s.layer({...g5o,box:[-440,-1640,440,-380],anim:true,res:1.75,draw:(g,t)=>{drawG5(g,t);if(t>TO+.16)inBeams(g,t,toG,()=>{drawG5(g,t,{light:'coral'});atop(g,q=>q.rect(-900,-1700,1800,1700,rgba('#ffd27a',.12)));});rimAll(g,-6,3,'#ffb27a',.95);}});
  const UM=s.layer({x:MX,y:Y,z:2,sx:SC,sy:SC,box:[-200,-900,560,-300],anim:true,res:2.1,draw:drawU});
  const MC=s.layer({x:MX,y:Y,z:4,sx:SC,sy:SC,box:[-235,-620,600,40],anim:true,res:2.0,draw:(g,t)=>{shd(g);drawM(g,t);if(t>TO+.16)inBeams(g,t,null,()=>{drawM(g,t,{light:'coral'});atop(g,q=>q.rect(-900,-1200,1800,1700,rgba('#ffd27a',.08)));});rimAll(g,-6,3,'#ffa87a',.95);}});
  const MF=s.layer({x:MX,y:Y,z:4,sx:SC,sy:SC,box:[-130,-660,150,-205],anim:true,res:5.4,draw:(g,t)=>{drawM(g,t);rimAll(g,-7,3,'#ffa87a',.95);}});
  // the heap of ash he digs in: hides the buried umbrella, collapses when it comes out
  const heap=(g,t,front)=>{const p=kf(t,[[TP,0],[TP+.25,1]]),dp=ease(prog(t,TG-.2,TG)),d=front?`M120 26C150 ${-22} 190 ${-40+p*18+dp*6} 236 ${-34+dp*12+p*12}C300 ${-56+p*30} 380 ${-52+p*34} 470 ${-34+p*16}C540 -22 600 0 640 26Z`:`M150 10C200 ${-60+p*30} 330 ${-80+p*50} 440 ${-60+p*36}C520 -40 560 -10 590 10Z`;g.cel(d,front?'#5a5488':'#46416e',{w:front?4.5:3.6,sh:[[front?'M100 30C240 -12 420 -14 660 30Z':'M150 14C300 -20 460 -20 600 14Z','#38345f']],fn:q=>{q.ticks(null,[130,-70,620,24],{n:60,seed:7,len:20,w:3.4,ang:.1,spread:.6,col:'#231f42',a:.8});q.ticks(null,[130,-70,620,10],{n:30,seed:9,len:16,w:3,ang:.1,spread:.6,col:'#b5a8d0',a:.7});}});if(front)for(const[x,y,l,a]of[[300,-6,90,.1],[430,-14,120,-.12],[540,2,70,.2]])g.at(x,y,q=>q.cel(`M${-l/2} -8L${l/2} -10L${l/2+8} 6L${-l/2+6} 9Z`,'#1d1836',{w:3.6}),{rot:a});g.rimDone=1;};
  s.layer({x:MX,y:Y+4,z:3,sx:SC,sy:SC,box:[100,-110,680,40],anim:true,res:2.6,draw:(g,t)=>{heap(g,t,false);rimAll(g,-5,5,'#f0805c',.9);}}).mesh.renderOrder=MW.mesh.renderOrder-.5;
  const HF=s.layer({x:MX,y:Y+4,z:8,sx:SC,sy:SC,box:[100,-110,680,40],anim:true,res:2.6,draw:(g,t)=>{heap(g,t,true);rimAll(g,-5,6,'#ff9a70',.95);}});
  // ash thrown up by the pull
  const AP=s.layer({x:MX,y:Y,z:9,sx:SC,sy:SC,box:[0,-560,720,60],anim:true,res:2.0,draw:(g,t)=>{const h=t-TP;if(h>0&&h<1.0){const q=h;for(let i=0;i<8;i++){const j=R0(3,i),k=clamp(q/(.55+j[0]*.35));if(k>=1)continue;const x=350+(j[1]-.5)*380*(.5+k),y=-24-(10+j[2]*110)*outCubic(k),r=(13+j[3]*22)*(k<.3?outBack(k/.3,1.2):1-.8*(k-.3)/.7);g.el(x,y,r,r*.9,'#6a6296');g.el(x+r*.14,y-r*.16,r*.82,r*.76,i%2?'#a598c0':'#c9a2ae');}
      for(let i=0;i<18;i++){const j=R0(5,i),a=-PI*(.1+.8*j[0]),v=300+j[1]*620,x=220+j[3]*320+cos(a)*v*q,y=-20+sin(a)*v*q+700*q*q;if(y<30)g.at(x,y,z=>z.path('M-9 0L-2 -6L9 -2L3 6Z',j[2]>.6?'#1d1836':'#c2b6d8'),{rot:q*9+i,s:.35+j[2]*.6});}}}});
  // light shafts and their dust
  const BM=s.layer({x:MX,y:Y,z:12,sx:SC,sy:SC,box:[-420,-900,560,60],anim:true,res:1.3,add:true,draw:(g,t)=>{for(const b of beams(t)){if(b.k<=0)continue;const y1=b.y+900;g.path(quad(b),g.lg(0,b.y,0,y1,rgba('#ffb060',b.i<3?.30:.16),rgba('#ff9a50',b.i<3?.15:.08),rgba('#ff8a50',.02)));if(b.i<2)g.path(quad({...b,w:b.w*.5,x:b.x+b.w*.2}),g.lg(0,b.y,0,y1,rgba('#ffe0a0',.13),rgba('#ffc070',.07),rgba('#ff8a50',0)));for(let i=0;i<7;i++){const j=R0(70+b.i,i),k=(j[0]+t*.12)%1;g.el(b.x+LD[0]*k*700+(j[1]-.5)*b.w*1.7,b.y+k*700,1.6+j[2]*2.4,1.6+j[2]*2.4,rgba('#fff0c0',.7*sin(k*PI)*b.k));}}if(t>TO){const G=UG(UR,opn(t)),L=[];for(let i=0;i<=20;i++){const u=-1+i/10;L.push(uPt(t,...G.pt(u,1)));}for(let i=20;i>=0;i--){const u=-1+i/10;L.push(uPt(t,u*G.Rr,lerp(G.ay,G.ry,Math.pow(Math.abs(u),1.5))-4));}g.c.save();g.c.globalCompositeOperation='destination-out';g.poly(L,'#000');g.c.restore();}}});
  const FA=s.layer({x:MX,y:Y,z:14,sx:SC,sy:SC,box:[-520,-60,900,330],res:2.0,draw:g=>{g.cel('M-540 340V8C-420 -14 -300 -6 -210 4C-90 -16 40 6 160 -2C260 -34 360 -30 470 -6C600 -26 760 -8 920 6V340Z','#3f3a68',{w:4.6,sh:[['M-540 340V60C-300 30 -100 70 120 40C340 20 600 60 920 36V340Z','#2c2950']],rim:{col:'#ff9a70',dx:-2,dy:7},fn:q=>{q.ticks(null,[-520,10,900,200],{n:120,seed:7,len:24,w:3.4,ang:.1,spread:.5,col:'#1b1834',a:.8});q.ticks(null,[-520,4,900,60],{n:50,seed:9,len:18,w:3,ang:.1,spread:.5,col:'#b5a8d0',a:.6});}});for(const[x,y,l,a]of[[-150,28,120,.1],[330,20,150,-.1],[620,34,110,.2]])g.at(x,y,q=>q.cel(`M${-l/2} -9L${l/2} -12L${l/2+9} 8L${-l/2+7} 11Z`,'#1d1836',{w:4}),{rot:a});}});
  // --- ash snow, pinned to the lens
  const SN=s.layer({x:0,y:0,z:0,box:[-160,-200,1240,2120],anim:true,res:.6,draw:(g,t)=>{for(let i=0;i<70;i++){const j=R0(91,i),z=.35+j[3]*j[3]*1.5,y=((j[0]*2300+t*(110+150*z))%2300)-190,x=-150+((j[1]*1390-t*46*z+36*sin(t*(1+j[2])+i))%1390+1390)%1390,r=5.5*z;g.at(x,y,q=>q.path(`M${-r} 0Q${-r*.4} ${-r*.9} ${r*.3} ${-r*.6}L${r} ${r*.1}Q${r*.2} ${r*.8} ${-r*.5} ${r*.5}Z`,i%5?'#b9aecb':'#3a3560'),{rot:t*(j[2]-.5)*3+i,sx:1,sy:.45+.55*Math.abs(sin(t*2*j[1]+i))});}}});
  s.layer({x:-40,y:1500,z:520,box:[-420,-560,900,520],res:.35,blur:13,draw:g=>{g.at(0,300,q=>q.rect(-60,-700,110,900,'#141029'),{rot:-.32});g.at(0,300,q=>q.rect(44,-700,8,900,'#d9765c'),{rot:-.32});g.at(60,330,q=>q.rect(-300,-60,760,90,'#141029'),{rot:.12});}});
  s.upd=t=>{camLerp(s,t,[[0,W0],[1.45,W1],[2.08,G0],[3.30,G1],[3.68,A0],[3.90,A1],[4.27,M0],[4.99,M1],[5.46,T0],[6.85,T1]]);const c=s.cam,m=mag(c);
    const sp=t>2&&t<3.7?talkG(t):0,sn=t>=TO&&t<TO+.4?Math.exp(-(t-TO)*9):0;c.x+=(3*sin(t*1.1)+3*sp*noise(t*.7,3)+sn*12*sin(t*85))/m;c.y+=(3*sin(t*1.4+1)+4*sp*noise(t*.7,5)+sn*16*cos(t*78))/m;follow(SN,c);
    const g2=t>1.90&&t<3.45,mf=t>=4.12&&t<5.10,mc=(t>=3.48&&t<4.12)||t>=5.10,last=t>4.21;GW.alpha=!g2&&!last?1:0;GC.alpha=g2?1:0;G5.alpha=last?1:0;MW.alpha=mc||mf?0:1;MC.alpha=mc?1:0;MF.alpha=mf?1:0;UM.alpha=t>=TO?1:0;BM.alpha=t>=TO+.1?1:0;AP.alpha=t>3.7&&t<5?1:0;HF.alpha=last?0:1;FA.alpha=last&&t>4.9?1:0;
    const w=ease(prog(t,TO+.1,TO+.6));SUN.alpha=.55+.45*w;s.look.tint=[lerp(.97,1.06,w),lerp(.97,1.0,w),lerp(1.05,.95,w)];s.look.vig=.3;};
  return s;}
