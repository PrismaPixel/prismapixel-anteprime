// Shots 4 (sD: under the eaves, the umbrella is lent) and 6 (sF: the umbrella snaps open, his mark)
import {Shot,Pen,W,H,D,FPS,INK,clamp,lerp,prog,ease,outCubic,inCubic,outBack,kf,rng,mix,dk,lt,rgba} from '../engine.js';
import * as C from '../cast.js';
export const TAU=Math.PI*2,bell=k=>k*k*k*(k*(6*k-15)+10); // steep in-out: the reference bursts are fastest in the middle
export const cnv=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o;};
// ---- figure light, applied on the finished figure of a layer (source-atop keeps it razor-sharp inside the silhouette)
// rim: thin band on the side the light comes from. dx,dy = canvas px the silhouette is pushed INTO itself
export function rimAll(g,dx,dy,col,a=1,mask){const cv=g.cv,w=cv.width,h=cv.height,o=cnv(w,h),q=o.getContext('2d');q.drawImage(cv,0,0);q.globalCompositeOperation='destination-out';q.drawImage(cv,dx,dy);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,w,h);if(mask){q.globalCompositeOperation='destination-in';q.setTransform(g.c.getTransform());mask(new Pen(q,o));}
  g.c.save();g.c.setTransform(1,0,0,1,0,0);g.c.globalCompositeOperation='source-atop';g.c.globalAlpha=a;g.c.drawImage(o,0,0);g.c.restore();}
export const atop=(g,fn,op='source-atop')=>{g.c.save();g.c.globalCompositeOperation=op;fn(g);g.c.restore();};
// multiply a colour only where the figure is
export function mulAll(g,fn){const cv=g.cv,o=cnv(cv.width,cv.height),q=o.getContext('2d');q.drawImage(cv,0,0);q.globalCompositeOperation='source-in';q.setTransform(g.c.getTransform());const p=new Pen(q,o);const o2=cnv(cv.width,cv.height),q2=o2.getContext('2d');q2.setTransform(g.c.getTransform());fn(new Pen(q2,o2));q.setTransform(1,0,0,1,0,0);q.drawImage(o2,0,0);
  g.c.save();g.c.setTransform(1,0,0,1,0,0);g.c.globalCompositeOperation='multiply';g.c.drawImage(o,0,0);g.c.restore();}
// a layer that follows the camera (rain on the lens): call in upd after the cam is set
export const follow=(L,cam)=>{L.z=-cam.push;const k=(D-L.z)/D;L.sx=L.sy=1/k;L.x=W/2+(cam.x-W/2)/k;L.y=H/2-(H/2-cam.y)/k;};
// four-point sparkle, like the gold sword glint
export function star(g,x,y,r,a,rot=0){if(a<=0||r<=0)return;g.glow(x,y,r*1.15,'#ffb84a',.5*a);g.at(x,y,p=>{for(const[q,l,w]of[[0,1,.07],[Math.PI/2,1,.07],[Math.PI/4,.42,.06],[-Math.PI/4,.42,.06]])p.at(0,0,s=>s.poly([[-r*l,0],[0,-r*w],[r*l,0],[0,r*w]],rgba('#fff6d8',a)),{rot:q});p.el(0,0,r*.13,r*.13,rgba('#ffffff',a));},{rot});}
// falling / flying water drop, inked
export function drop(g,x,y,r,ang,st=1,col='#a9c4f4'){g.at(x,y,p=>{const L=r*(1.3+st);const d=`M0,${-L} C${r*.35},${-r*.9} ${r},${-r*.35} ${r},${r*.15} C${r},${r*1.2} ${-r},${r*1.2} ${-r},${r*.15} C${-r},${-r*.35} ${-r*.35},${-r*.9} 0,${-L} Z`;p.path(d,col);p.path(`M${r*.2},${r*.75} C${r*.9},${r*.5} ${r*.8},${-r*.2} ${r*.35},${-r*.7} C${r*.5},${r*.1} ${r*.4},${r*.5} ${r*.2},${r*.75}Z`,'#5e7dc1');p.el(-r*.35,r*.1,r*.2,r*.32,'#f4f8ff');p.ink(d,Math.max(2,r*.16));},{rot:ang});}

// ---------------------------------------------------------------- big inked hand gripping a vertical pole (fingers in front, thumb up along the pole). origin = centre of the grip, ~300 units wide, forearm to the right
export function gripHand(g,{base='#c37a5c',sh='#8d4a58',hi='#e39a70',thumb=true,squeeze=0,sleeve,arm=1}={}){
  const w=6.5;
  if(sleeve)sleeve(g);
  if(thumb)g.cel('M78,-70 C66,-120 44,-164 30,-196 C22,-222 -14,-222 -20,-194 C-24,-164 -8,-120 8,-84 Z',base,{w,sh:[['M50,-60 C44,-120 10,-170 6,-214 L-30,-214 L-30,-60 Z',sh]],lines:[['M-8,-196 C-2,-210 16,-210 20,-192 C18,-184 0,-182 -8,-196',3],['M22,-150 C32,-152 38,-150 42,-146',3]]});
  // back of the hand and wrist
  g.cel(`M34,-112 C96,-146 176,-128 232,-84 C272,-52 ${300*arm},-20 ${372*arm},34 L${318*arm},150 C262,116 214,116 160,122 C104,130 60,128 34,112 Z`,base,{w,sh:[[`M34,60 C110,84 200,60 260,72 L${400*arm},140 L300,190 L30,160 Z`,sh]],lines:[['M118,-104 C140,-92 156,-76 166,-58',3.4],['M124,-48 C146,-40 164,-28 176,-12',3.4],['M122,8 C142,12 158,20 168,30',3],['M236,-70 C246,-40 246,-8 238,18',3]]});
  const tips=[-74,-88,-82,-62],k=squeeze*8;
  for(let i=3;i>=0;i--){const y=-84+i*55,h=28,x=tips[i]-k,kx=92-Math.abs(i-1.2)*10;
    const d=`M${kx},${y-h+6} C${kx-24},${y-h-9} 34,${y-h-2} 6,${y-h+1} C-24,${y-h-5} ${x+26},${y-h-4} ${x+10},${y-h+6} C${x-10},${y-h+18} ${x-10},${y+h-16} ${x+12},${y+h-6} C${x+34},${y+h+2} -8,${y+h} 14,${y+h} C44,${y+h+3} ${kx-14},${y+h+1} ${kx+4},${y+h-8} Z`;
    g.cel(d,base,{w,sh:[[`M${x-14},${y+6} C-20,${y+16} 30,${y+4} ${kx+10},${y+10} L${kx+10},${y+40} L${x-14},${y+40} Z`,sh]],lines:[[`M10,${y-16} C16,${y-6} 16,${y+4} 12,${y+12}`,3.2],[`M-2,${y-12} C2,${y-6} 2,${y} 0,${y+5}`,2.4],[`M${kx-22},${y-14} C${kx-10},${y-10} ${kx-8},${y+2} ${kx-14},${y+8}`,3]]});
    g.path(`M${x+16},${y-h+9} C-10,${y-h+3} 26,${y-h+7} ${kx-22},${y-h+4} L${kx-26},${y-h+9} C30,${y-h+13} -10,${y-h+9} ${x+12},${y-h+16} Z`,rgba(hi,.8));}
}

// ================================================================= SHOT 6
export const N=28,RIB=930;
// true 3D cone umbrella, projected by hand: the paper is a folded cone, closed -> open. th = half angle, tilt/psi = where the handle points
export const PAP={coral:{a:'#c68a6c',a2:'#ad6652',f:'#8c4644',band:'#c43a2a',bs:'#7f2630',rib:'#4c1e2c',disc:'#cf9878'},blue:{a:'#5070b4',a2:'#40599b',f:'#2e4482',band:'#84304f',bs:'#542244',rib:'#18224a',disc:'#5c7bbe'}};
export function cone(g,{th,ax,ay,az,tilt,psi,rot=0,t=0,gold=-1,pal=PAP.coral}){
  const a=[Math.sin(tilt)*Math.cos(psi),Math.sin(tilt)*Math.sin(psi),-Math.cos(tilt)],u0=[Math.cos(tilt)*Math.cos(psi),Math.cos(tilt)*Math.sin(psi),Math.sin(tilt)],v0=[-Math.sin(psi),Math.cos(psi),0];
  const P=(s,al,rk=1,sk=1)=>{const r=s*Math.sin(th)*rk+0,c=Math.cos(al),n=Math.sin(al),d=s*Math.cos(th)*sk;const X=[0,1,2].map(i=>a[i]*d+(u0[i]*c+v0[i]*n)*r);const z=az+X[2],k=D/(D-z);return[ax+X[0]*k,ay+X[1]*k,z,k];};
  const open=clamp((th-.2)/.9),A=P(0,0),gs=[];
  for(let i=0;i<N;i++){const a0=rot+i/N*TAU,a1=rot+(i+1)/N*TAU,am=(a0+a1)/2,in_=lerp(.80,.985,Math.pow(open,.7));
    const s0=P(26,a0),s1=P(26,a1),e0=P(RIB,a0),e1=P(RIB,a1),m=P(RIB*lerp(1,.985,open),am,in_),m0=P(26,am);gs.push({i,a0,a1,am,s0,s1,e0,e1,m,m0,z:(e0[2]+e1[2])/2});}
  gs.sort((p,q)=>p.z-q.z);
  const q2=(p,k)=>[p[0],p[1]];
  for(const o of gs){const lit=Math.cos(o.am+.72);const base=lit>-.1?pal.a:mix(pal.a,pal.a2,.55);
    const f=[[o.s0,o.e0,o.m,o.m0,0],[o.m0,o.m,o.e1,o.s1,1]];
    for(const[p,q,r,s,side]of f){const c=side?mix(base,pal.f,lerp(.42,.17+.07*Math.sin(o.i*2.3),open)):base;g.poly([p,q,r,s].map(q2),c,c,1.4);}
    // gold/coral printed band near the rim
    const b0=P(RIB*.83,o.a0),b1=P(RIB*.83,o.am,lerp(.80,.992,open)),b2=P(RIB*.83,o.a1),c0=P(RIB*.94,o.a0),c1=P(RIB*.94,o.am,lerp(.80,.992,open)),c2=P(RIB*.94,o.a1);
    g.poly([b0,b1,c1,c0].map(q2),pal.band,pal.band,1);g.poly([b1,b2,c2,c1].map(q2),mix(pal.band,pal.bs,lerp(.9,.35,open)),undefined,1);
  }
  // ribs, threads, rim line : thick-thin ink
  for(const o of gs){if(-Math.cos(o.am)*Math.sin(tilt)*Math.cos(th)*-1+Math.cos(tilt)*Math.sin(th)<-.02)continue;const near=clamp((o.e0[2]+400)/900);g.line([o.s0,o.e0].map(q2),lerp(2.4,3.4,open)*o.e0[3],pal.rib);
    g.line([o.e0,o.m,o.e1].map(q2),lerp(5,7,open)*o.e0[3],INK);
    if(open>.5){for(const s of[.76,.785]){const x=P(RIB*s,o.a0),y=P(RIB*s,o.am,.985),z=P(RIB*s,o.a1);g.line([x,y,z].map(q2),2,rgba(pal.band,.85));}
      g.el(o.e0[0],o.e0[1],7*o.e0[3],7*o.e0[3],INK);}
  }
  const ce=[P(RIB*.385,0),P(RIB*.385,Math.PI),P(RIB*.385,Math.PI/2),P(RIB*.385,-Math.PI/2)],M0=[(ce[0][0]+ce[1][0])/2,(ce[0][1]+ce[1][1])/2],Rm=Math.hypot(ce[0][0]-ce[1][0],ce[0][1]-ce[1][1])/2,mr=Math.hypot(ce[2][0]-ce[3][0],ce[2][1]-ce[3][1])/2;
  if(open>.25){g.at(M0[0],M0[1],b=>b.at(0,0,p=>{const R=mr*1.13;p.el(0,0,R,R,pal.disc,0,mix(pal.rib,INK,.3),3.6);for(let i=0;i<N;i++){const an=rot+i/N*TAU;p.path(`M0,0 L${Math.cos(an)*R},${Math.sin(an)*R} L${Math.cos(an+TAU/N/2)*R},${Math.sin(an+TAU/N/2)*R}Z`,rgba(pal.f,.16));p.line([[Math.cos(an)*mr*.5,Math.sin(an)*mr*.5],[Math.cos(an)*R,Math.sin(an)*R]],2.2,rgba(pal.rib,.3));}markBig(p,mr,gold,pal);},{rot:-psi}),{rot:psi,sx:Rm/mr,sy:1});}
  return{A,P,open};
}
// the shop mark, large, printed on oiled paper; gold = position (-1..2) of the gold sweep
export function markBig(p,r,gold,pal=PAP.coral){C.mark(p,r,pal.band);
  if(gold>-.6&&gold<2.2){const o=cnv(Math.ceil(r*2.3),Math.ceil(r*2.3)),q=new Pen(o.getContext('2d'),o);q.c.translate(r*1.15,r*1.15);C.mark(q,r,'#f0b32e');q.c.globalCompositeOperation='source-atop';
    q.c.save();q.c.rotate(.5);const R=r*1.2;q.rect(-R*1.5,-R*1.5,R*3,R*3,q.lg(0,-R,0,R,'#ffd765','#d8942a','#ffcf57','#a8661c'));const x=lerp(-R*1.5,R*1.5,gold);for(const[d,w,c]of[[0,.30,'#fff0b0'],[0,.17,'#ffffff'],[-.42,.07,'#fff0b0'],[.36,.05,'#fff3c4']])q.rect(x+d*R-w*R/2,-R*2,w*R,R*4,c);q.c.restore();
    // gold follows the band and dies behind it
    q.c.globalCompositeOperation='destination-in';q.c.save();q.c.rotate(.5);const g2=q.c.createLinearGradient(x-R*2.1,0,x+R*.24,0);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(.35,'rgba(0,0,0,1)');g2.addColorStop(.97,'rgba(0,0,0,1)');g2.addColorStop(1,'rgba(0,0,0,0)');q.c.fillStyle=g2;q.c.fillRect(-R*4,-R*4,R*8,R*8);q.c.restore();
    p.c.drawImage(o,-r*1.15,-r*1.15);}
}
// blurred night street in the rain
export function street(g){
  g.rect(-500,-500,2080,2920,g.lg(0,-300,0,1500,'#1b2a55','#2e4a8c','#4864a6','#33508f'));
  g.brush([-500,-500,1580,1000],['#22325c','#4864a6','#305398','#5e7dc1'],{n:240,len:420,w:70,ang:.05,a:.16,seed:3});
  // rows of house fronts closing on the vanishing point (560,820)
  const V=[560,860];const side=(s,seed)=>{const r=rng(seed);let d=0;for(let i=0;i<6;i++){const k0=Math.pow(.62,i),k1=Math.pow(.62,i+1),X=x=>V[0]+s*x,q=(x,y,k)=>[X(x*k),V[1]+y*k];const c=mix('#16224a','#3f5da0',i/6.5);
      g.poly([q(1050,-900,k0),q(1050,-900,k1),q(1050,560,k1),q(1050,560,k0)],c);
      g.poly([q(1050,-900,k0),q(780,-640,k0),q(780,-640,k1),q(1050,-900,k1)],mix(c,'#5e7dc1',.25));g.poly([q(780,-640,k0),q(780,-560,k0),q(780,-560,k1),q(780,-640,k1)],'#0d1636');
      g.poly([q(1050,-260,k0),q(1050,-260,k1),q(1050,300,k1),q(1050,300,k0)].map((p,j)=>p),mix(r()<.75?'#e8653b':'#ca533c','#f4aa84',r()*.5));
      for(let j=1;j<6;j++){const k=lerp(k0,k1,j/6);g.line([q(1050,-260,k),q(1050,300,k)],10*k,'#4a2440');}
      const l=lerp(k0,k1,.4);g.glow(X(800*l),V[1]-360*l,330*l,'#ff8a4a',.75);g.el(X(800*l),V[1]-360*l,58*l,84*l,'#ffc07a');}};
  // ground
  g.poly([[-500,2420],[1580,2420],[V[0]+60,V[1]+30],[V[0]-60,V[1]+30]],'#33508f');g.rect(-500,V[1]+30,2080,1600,g.lg(0,V[1],0,1900,'#6a5f9a','#3c5698','#1f2f60'));
  side(-1,5);side(1,9);
  g.brush([-500,1100,1580,2400],['#e8653b','#5e7dc1','#22325c','#f4aa84'],{n:170,len:300,w:26,ang:0,a:.2,seed:8});
  for(const[x,c]of[[150,'#ff8a4a'],[330,'#ffb070'],[840,'#ff8a4a'],[980,'#ffb070'],[600,'#f4aa84']])g.brush([x-60,1050,x+60,2200],[c],{n:44,len:110,w:16,a:.4,seed:x});
}
export function sF(dur){const s=new Shot();s.look.vig=.55;s.bg='#1b2a55';
  s.full({z:-1500,res:.5,blur:9,margin:700,draw:g=>street(g)});
  const far=s.fx('rain',{n:80,z:-700,a:.35,ang:.1});
  // timeline in film frames: 0-7 closed and squeezed, 8 = 25%, 10 = 70%, 12 = 108%, 15 = settled
  const F=k=>k/24,lin=k=>k,SN=F(7.5);
  const th=t=>kf(t,[[0,.105],[F(4),.105],[F(7),.085],[F(8),.38],[F(9),.58],[F(10),.86],[F(11),1.08],[F(12),1.23],[F(13),1.17],[F(14),1.10],[F(15.5),1.12],[F(17),1.13]],lin);
  const op=t=>clamp((th(t)-.18)/.9);
  // the customer: only a dark, out-of-focus shape with a coral edge, so that nothing competes with the paper
  s.layer({x:0,y:0,z:-420,box:[-60,60,1140,2100],res:.4,blur:13,draw:g=>{g.at(600,2230,p=>C.townsman(p,{view:'front',seed:7,expr:'calm',t:0,light:'blue',armL:[-40,-470],armR:[50,-440],handL:'none',handR:'none',dark:.86,darkCol:'#141c40'}),{s:2.35});rimAll(g,-6,2,'#e8653b',.8);}});
  // shaft + hands + paper in one drawing so that they really overlap
  const um=s.layer({x:0,y:0,z:0,box:[-260,-260,1340,2180],anim:true,res:.9,draw:(g,t)=>{
    const e0=kf(t,[[SN,20],[F(12),-120],[2.4,-135]]),reg=g.P(`M-500,${462+e0} L1500,${1660+e0} L1500,-900 L-500,-900Z`),paper=q=>{cone(g,{...q,pal:PAP.blue});g.clip(reg,()=>cone(g,{...q,pal:PAP.coral}));};
    const o=op(t),T=th(t),sh=t>F(12)?Math.exp(-(t-F(12))*11)*Math.sin(t*140)*13:0;
    const ti=kf(t,[[0,.90],[F(4),.86],[SN,.92],[F(8),.66],[F(9),.46],[F(10),.27],[F(12),.05],[1,.09],[2.4,.06]],lin),psi=1.36,ax=kf(t,[[0,440],[SN,446],[F(8),470],[F(10),520],[F(12),540]],lin)+sh,ay=kf(t,[[0,560],[F(4),545],[SN,590],[F(8),640],[F(10),770],[F(12),845],[.9,850]],lin)+sh*.6,az=kf(t,[[0,560],[SN,520],[F(10),360],[F(12),330],[F(13),300],[.86,30]]);
    const a=[Math.sin(ti)*Math.cos(psi),Math.sin(ti)*Math.sin(psi),-Math.cos(ti)];const ptA=d=>{const z=az+a[2]*d,k=D/(D-z);return[ax+a[0]*d*k,ay+a[1]*d*k,k];};
    const slv=(c1,c2)=>q=>{q.cel('M250,-110 C420,-120 640,60 820,260 L1300,1000 L860,1240 L560,560 C480,360 380,240 250,190 Z',c1,{w:8,sh:[['M250,60 C420,120 560,260 640,520 L960,1300 L760,1300 L220,220Z',c2]],lines:[['M330,-40 C440,20 560,140 640,260',5],['M330,60 C420,120 500,220 540,320',4.4]]});q.cel('M244,-116 C276,-124 300,-120 316,-112 C300,-10 300,90 300,206 C280,206 262,200 246,192 C232,90 232,-20 244,-116Z','#cf4a2c',{w:7});};
    const grip=(d,fl,s,o={})=>{const h=ptA(d);g.at(h[0],h[1],q=>gripHand(q,{base:'#c9775c',sh:'#84485e',sleeve:slv('#4b5a9c','#2a3566'),...o}),{rot:dir,sx:(fl?-1:1)*s*h[2],sy:s*h[2]});};
    const p0=ptA(820),p1=ptA(1560),dir=Math.atan2(p1[1]-p0[1],p1[0]-p0[0])-Math.PI/2;
    if(t<F(12)){g.line([p0,p1],42*p1[2],INK,'butt');g.line([p0,p1],31*p1[2],'#8a5a3c','butt');g.line([[p0[0]+7,p0[1]],[p1[0]+6,p1[1]]],8*p1[2],'#ffb27a','butt');
      grip(1330,false,1.12);if(t>=SN)grip(1130,true,1.12);} // from the first opening frame both hands work BEHIND the paper
    if(t<SN){ // closed: a rolled wagasa seen from the tip. cream pleats, coral band, ink only on the outline
      const A=[ax,ay],E=ptA(905),L=Math.hypot(E[0]-A[0],E[1]-A[1]),sq=1-.10*ease(prog(t,F(4),SN)),w0=44,w1=112*sq,kA=D/(D-az);
      const body=(q,pl)=>{const N0=7,zig=[];for(let i=0;i<=N0*2;i++){const u=i/(N0*2)*2-1;zig.push([u*w1,L+(i%2?26:0)-Math.abs(u)*18]);}
        const d=`M${-w0},0 C${-w0*1.3},${L*.3} ${-w1*1.12},${L*.62} ${zig[0]} ${zig.slice(1).map(z=>'L'+z).join(' ')} C${w1*1.12},${L*.62} ${w0*1.3},${L*.3} ${w0},0Z`;
        q.cel(d,pl.a,{w:7.5,fn:p=>{for(let i=0;i<N0;i++){const u0=(i/N0)*2-1,u1=((i+.52)/N0)*2-1;p.poly([[u0*w0,0],[u1*w0,0],[u1*w1*1.02,L+40],[u0*w1*1.02,L+40]],mix(pl.a,pl.a2,i<3?.95:.6));}
          p.path(`M${-w1*1.4},${L*.74} Q0,${L*.80} ${w1*1.4},${L*.74} L${w1*1.4},${L*.88} Q0,${L*.94} ${-w1*1.4},${L*.88}Z`,pl.band);for(let i=0;i<N0;i++){const u0=(i/N0)*2-1,u1=((i+.52)/N0)*2-1;p.poly([[u0*w1*.96,L*.745+18-Math.abs(u0)*16],[u1*w1*.96,L*.745+18-Math.abs(u1)*16],[u1*w1,L*.885+18-Math.abs(u1)*16],[u0*w1,L*.885+18-Math.abs(u0)*16]],rgba(pl.bs,.5));}
          for(let i=1;i<N0;i++){const u=(i/N0)*2-1;p.taper([u*w0,0],[u*w1*.72,L*.5],[u*w1,L+10],1.5,3,4.5,pl.rib);}
          p.path(`M${-w1*1.4},${L*.40} Q0,${L*.43} ${w1*1.4},${L*.40} L${w1*1.4},${L*.422} Q0,${L*.452} ${-w1*1.4},${L*.422}Z`,pl.band);}});};
      g.at(A[0],A[1],q=>{body(q,PAP.blue);q.clip(q.P('M-22,-200 L36,1200 L900,1200 L900,-200Z'),()=>body(q,PAP.coral));},{rot:Math.atan2(E[1]-A[1],E[0]-A[0])-Math.PI/2,s:1});
      grip(1010,true,1.12,{squeeze:ease(prog(t,F(4),SN))});
      const cr=36*kA;g.at(A[0],A[1],p=>{p.cel(`M${-cr*1.25},${cr*.5} C${-cr*1.2},${-cr*.6} ${-cr*.6},${-cr} 0,${-cr} C${cr*.6},${-cr} ${cr*1.2},${-cr*.6} ${cr*1.25},${cr*.5} C${cr*.7},${cr*1.0} ${-cr*.7},${cr*1.0} ${-cr*1.25},${cr*.5}Z`,'#232a4c',{w:7,sh:[[`M${-cr*2},${-cr} L${-cr*.1},${-cr*1.2} L${-cr*.3},${cr*2} L${-cr*2},${cr*2}Z`,'#121732']]});p.el(cr*.35,-cr*.4,cr*.2,cr*.12,'#ffc9a0',-.5);p.line([[-cr*1.2,cr*.55],[0,cr*.93],[cr*1.2,cr*.55]],8,'#d8412c');});}
    else paper({th:T,ax,ay,az,tilt:ti,psi,t,gold:kf(t,[[1.42,-.7],[2.02,1.9]],k=>k)});
    const A=[ax,ay],open=t>=SN;
    if(t>=F(10))atop(g,p=>p.poly([[-500,462+e0],[1500,1660+e0],[1500,1667+e0],[-500,470+e0]],rgba('#ff7a4a',kf(t,[[1.4,.7],[1.55,.2]]))));
    if(!open)rimAll(g,-6,4,'#ffb27a',.8);
    // darker rim: one hard band of shade where the paper falls away from the lens
    if(o>.85){const R=RIB*Math.sin(T)*D/(D-az+RIB*Math.cos(T));atop(g,p=>{const q=new Path2D();q.rect(-900,-900,3000,4000);q.ellipse(A[0]-R*.05,A[1]-R*.07,R*.80,R*.79,0,0,7);p.c.fillStyle=rgba('#2a1a52',.34);p.c.fill(q,'evenodd');});}
    // beads of rain sitting on the paper, sliding out
    if(o>.85){const edge=RIB*Math.sin(T)*D/(D-az+RIB*Math.cos(T)),r=rng(12);for(let i=0;i<70;i++){const an=r()*TAU,q0=.26+r()*.66,sp=.02+r()*.06,rr=7+r()*11,q=(q0+t*sp),d=q*edge;if(d<edge*.52)continue;const x=A[0]+Math.cos(an)*d,y=A[1]+Math.sin(an)*d;if(q>.97)continue;const l=lerp(.7,1,o);g.el(x+3,y+5,rr*l,rr*l,rgba('#5a2c48',.45));g.el(x,y,rr*l,rr*l,rgba('#cfe0ff',.9),0,INK,2.6);g.el(x-rr*.3,y-rr*.35,rr*.3,rr*.26,'#ffffff');}}
  }});
  // spray thrown off the paper: drops with stretch, coming at the lens
  s.layer({x:0,y:0,z:0,box:[-260,-260,1340,2180],anim:true,res:.8,draw:(g,t)=>{const k=t-F(11);if(k<0||k>.95)return;const r=rng(77);
    // white cartoon puffs at the rim for a few frames
    for(let i=0;i<22;i++){const an=i/22*TAU+r()*.2,q=prog(k,0,.3),d=lerp(800,1130,outCubic(q))*(.94+r()*.12),a=1-prog(k,.08,.26),w=(26+r()*34)*(1-q*.4);if(a>0){g.el(540+Math.cos(an)*d,845+Math.sin(an)*d,w*1.5*a,w*.8*a,'#eef3ff',an);}}
    for(let i=0;i<54;i++){const an=r()*TAU,v=700+r()*1900,d=440+r()*330+v*(1-Math.exp(-k*3.2))/3.2*1.25,life=.4+r()*.5,q=k/life;if(q>1)continue;const x=540+Math.cos(an)*d,y=845+Math.sin(an)*d+520*k*k,sz=(7+r()*20)*(1+k*1.3)*(1-q*q*.5);drop(g,x,y,sz,an-Math.PI/2,Math.max(0,2.4*(1-k*3)));}}});
  const near=s.fx('rain',{n:26,z:500,a:.5,ang:.1,seed:9,speed:1.25,blur:0});
  // sparkle on the mark
  s.layer({x:540,y:845,z:0,box:[-560,-560,560,560],anim:true,add:true,res:.6,draw:(g,t)=>{const k=prog(t,1.62,1.78),d=prog(t,1.82,2.3),a=k*(1-d*.75);star(g,190,-196,230*k*(1-d*.3),a,t*.5);star(g,-190,176,95*prog(t,1.52,1.62),prog(t,1.52,1.62)*(1-prog(t,1.66,1.9)),-t*.6);
      const r=rng(5);for(let i=0;i<16;i++){const b=1.55+r()*.4,q=prog(t,b,b+.45);if(q<=0||q>=1)continue;const an=r()*TAU,R=290+r()*120+q*50;star(g,Math.cos(an)*R,Math.sin(an)*R,16+r()*22,Math.sin(q*Math.PI),0);}}});
  s.upd=t=>{const c=s.cam;c.push=kf(t,[[0,0],[.2,-60],[F(12),40]])+t*14;c.zoom=kf(t,[[.86,1],[1.56,1.62]],bell)*(1+.014*Math.max(0,t-1.4));c.rot=kf(t,[[0,-.03],[.3,-.015],[.9,-.02],[1.56,.05]],bell);c.x=kf(t,[[0,-18],[.9,0]]);const sh=t>F(12)?Math.exp(-(t-SN-.1)*8)*22:0;c.x+=Math.sin(t*95)*sh;c.y=kf(t,[[.86,6],[1.56,-110]],bell)+Math.cos(t*83)*sh+Math.sin(t*2)*4;
    follow(near,c);};
  return s;}
// ================================================================= SHOT 4
// one long set in rest-screen coordinates: shop front open and warm from x=250 to 2060, blue plank wall and rain street on the left
export const WZ=-450,BZ=-1500;
export function backWall(g){ // the inside of the shop: painted shelves of folded kimono cloth in lantern light
  g.rect(-900,-200,3400,1900,g.lg(0,200,0,1500,'#a8433f','#d9603f','#e8754a','#b9503f'));
  g.wood([-900,-200,2500,1500],'#d9603f',{plank:150,seed:4,dark:'#7a2f45',light:'#ffb07a',gap:6});
  g.brush([-900,-200,2500,1500],['#e8653b','#f4aa84','#bb5a4d','#7a2f45'],{n:240,len:260,w:46,ang:1.5,a:.16,seed:6});
  const r=rng(31),cs=['#8799d0','#d8d9cc','#4864a6','#d8a63a','#5a2c58','#e17f77','#2e4276','#ebaeb3','#97883f','#f0a9a4'];
  for(let k=0;k<5;k++)for(const[X0,X1]of[[80,640],[720,1240],[1700,2300]]){const y=620+k*172;g.rect(X0-20,y,X1-X0+40,24,'#5c2540');g.rect(X0-20,y,X1-X0+40,6,'#ffb878');
    g.rect(X0-20,y-150,X1-X0+40,150,rgba('#5c2540',.42));
    let x=X0;while(x<X1-50){const w=70+r()*60,n=2+Math.floor(r()*3);if(r()<.24){const c=cs[Math.floor(r()*cs.length)];for(let j=0;j<3;j++)g.el(x+22+j*38-(0),y-20,19,19,mix(c,'#ffb070',.15),0,'#3a1a30',2.5);x+=125;continue;}
      for(let j=0;j<n;j++){const c=mix(cs[Math.floor(r()*cs.length)],'#ff9a5c',.18),h=28;g.rr(x,y-(j+1)*h,w,h-3,8,c,'#3a1a30',2.5);g.rect(x+4,y-(j+1)*h+3,w-8,5,rgba('#fff0d0',.35));g.rect(x+w*.62,y-(j+1)*h,w*.38-3,h-4,rgba('#5c2540',.3));}x+=w+12+r()*24;}}
  for(const X of[-20,680,1270,1670,2330]){g.rect(X-22,-200,44,1800,'#6b2b40');g.rect(X+12,-200,10,1800,'#ff9a5c');}
  // hanging lengths of kimono cloth
  for(const[x,w,c,q]of[[1300,150,'#4864a6',1],[1476,150,'#d8d9cc',2],[2360,150,'#5a2c58',1]]){g.rect(x,140,w,900,mix(c,'#ff9a5c',.15));g.rect(x+w*.62,140,w*.38,900,rgba('#3a1a40',.35));for(let i=0;i<9;i++)g.el(x+w*(.3+.4*(i%2)),220+i*95,q===1?20:16,q===1?20:16,q===1?'#f4c9a0':'#cf4a2c');}
}
export function shopFront(g){ // z=WZ plane: posts, lintel, noren, plank wall, raised step
  // left: blue plank wall with latticed window
  g.wood([-900,-300,262,1570],'#2e4a8c',{plank:118,seed:8,dark:'#16224a',light:'#6c86b7',gap:6});g.brush([-900,-300,262,1570],['#22325c','#4864a6','#16224a','#5e7dc1'],{n:200,len:300,w:40,ang:1.55,a:.16,seed:2});
  g.rect(-240,640,330,420,'#16224a');g.rect(-222,658,294,384,'#c9583f');for(let i=0;i<8;i++)g.rect(-222+i*40,658,14,384,'#1b2850');g.rect(-222,840,294,14,'#1b2850');g.glow(-80,850,330,'#ff8a4a',.3);
  // lintel band
  g.wood([-900,300,2600,400],'#22325c',{plank:50,dir:'h',seed:3,dark:'#0f1836',light:'#5e7dc1'});g.rect(262,394,1800,12,'#ff8a50');
  // posts : blue face, hard coral side toward the light
  for(const[x,w]of[[232,74],[2050,80]]){g.wood([x,300,x+w,1600],'#22325c',{plank:80,seed:x,dark:'#0f1836',light:'#5e7dc1'});g.rect(x+(x<500?w-16:0),400,16,1200,'#ff7f48');}
  g.rect(2130,300,900,1300,'#1f2f60');g.wood([2130,300,2900,1570],'#2a4078',{plank:118,seed:12,dark:'#16224a',light:'#6c86b7'});
  // raised wooden step (agari-kamachi)
  g.wood([300,1452,2056,1490],'#e8653b',{plank:38,dir:'h',seed:5,dark:'#a13c3c',light:'#ffc89a'});g.wood([300,1490,2056,1575],'#7a3148',{plank:43,dir:'h',seed:6,dark:'#3c1a38',light:'#e8653b'});g.rect(300,1450,1756,6,'#ffd0a0');
}
export function noren(g,t){ // short indigo curtain; five cloths, backlit, with the mark; sways
  const n=6,x0=306,W0=1744/n;for(let i=0;i<n;i++){if(i===4)continue;const x=x0+i*W0,a=Math.sin(t*1.7+i*.9)*9,b=Math.sin(t*1.7+i*.9+.8)*12,w=W0-9;
    const d=`M${x},404 L${x+w},404 C${x+w+a*.4},500 ${x+w+a},580 ${x+w+b},664 C${x+w*.66+b},${676} ${x+w*.33+b},${654} ${x+b},668 C${x+a},580 ${x+a*.4},500 ${x},404Z`;
    g.cel(d,'#2e4a8c',{w:4,sh:[[`M${x+w*.6},400 L${x+w+30},400 L${x+w+30},700 L${x+w*.46+b},700Z`,'#22325c']],lines:[[`M${x+w*.24},410 C${x+w*.26},480 ${x+w*.2+a},560 ${x+w*.22+b},620`,2.6],[`M${x+w*.72},410 C${x+w*.74},470 ${x+w*.7+a},540 ${x+w*.72+b},650`,2.6]],rim:{col:'#ff9a5c',dx:0,dy:-6}});
    g.at(x+w*.5+a*.7,536,p=>C.mark(p,56,'#e8dccb'),{rot:-(a)*.002});g.rect(x-3,392,w+6,14,'#7a4a34');}
}
export function groundPaint(g){ // local: x world, y = distance from zn (600) away
  g.rect(-3000,0,6000,1060,'#33508f');const r=rng(6);
  for(let j=0;j<8;j++){const y0=j*132,o=(j%2)*140;for(let i=-11;i<12;i++){const x=i*280+o,q=r();g.rect(x,y0,280,132,mix('#2c4684','#5470b4',q*.8));}}
  g.brush([-3000,0,3000,1060],['#22325c','#4864a6','#6c86b7','#2e4276'],{n:320,len:300,w:30,ang:0,a:.18,seed:4});
  // wet reflections of the shop light: hard trapezoid
  const L=[[-318,1060],[1830,1060],[2350,0],[-720,0]];
  g.clip((()=>{const p=new Path2D();L.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p;})(),q=>{q.rect(-3000,0,6000,1060,g.lg(0,1060,0,0,'#f58a55','#e8653b','#c4533f','#a34c55'));q.brush([-900,0,2500,1060],['#ffb87c','#e8653b','#bb5a4d','#f4aa84'],{n:240,len:260,w:26,ang:0,a:.22,seed:9});
    for(let j=0;j<8;j++)for(let i=-11;i<12;i++){const x=i*280+(j%2)*140;q.line([[x,j*132],[x,j*132+132]],5,rgba('#7a2f45',.6),'butt');}});
  for(let j=0;j<=8;j++)g.line([[-3000,j*132],[3000,j*132]],6,rgba('#16224a',.6),'butt');
  for(let j=0;j<8;j++)for(let i=-11;i<12;i++){const x=i*280+(j%2)*140;if(x<-560||x>2100)g.line([[x,j*132],[x,j*132+132]],5,rgba('#16224a',.6),'butt');}
}
// a closed wagasa held by its handle. origin = grip point, umbrella goes UP the -y axis; len = total above the hand
export function closedUmb(g,L=430,{below=90,w=30,line=4}={}){
  g.line([[0,below],[0,-L*.2]],15,INK,'butt');g.line([[0,below-3],[0,-L*.2]],9,'#9a6440','butt');g.line([[2.5,below-3],[2.5,-L*.2]],2.5,'#ffb27a','butt');
  const d=`M${-w*.62},${-L*.17} C${-w*1.15},${-L*.3} ${-w*.9},${-L*.7} ${-9},${-L*.95} L9,${-L*.95} C${w*.9},${-L*.7} ${w*1.15},${-L*.3} ${w*.62},${-L*.17} L${w*.36},${-L*.2} L${w*.12},${-L*.165} L${-w*.14},${-L*.2} L${-w*.36},${-L*.165}Z`;
  g.cel(d,'#f0d6bb',{w:line,sh:[[`M${-w*2},${-L*.12} L${-w*2},${-L} L${-w*.1},${-L} L${-w*.25},${-L*.12}Z`,'#8d8fc4']],fn:p=>{p.rect(-w*2,-L*.37,w*4,L*.085,'#cf4a2c');p.rect(-w*2,-L*.37,w*1.85,L*.085,'#8a3a62');},lines:[[`M${-w*.4},${-L*.18} C${-w*.6},${-L*.4} ${-w*.3},${-L*.7} -3,${-L*.95}`,2],[`M0,${-L*.18} L0,${-L*.95}`,2],[`M${w*.4},${-L*.18} C${w*.6},${-L*.4} ${w*.3},${-L*.7} 3,${-L*.95}`,2]]});
  g.rect(-w*.98,-L*.5,w*1.96,6,'#cf4a2c');g.cel(`M-11,${-L*.94} L-8,${-L*1.01} C-5,${-L*1.035} 5,${-L*1.035} 8,${-L*1.01} L11,${-L*.94}Z`,'#171a2c',{w:line*.8});
}
// small gripping fist for the figures (same drawing as the close-up, scaled)
export const fist=(g,x,y,s,rot,o={})=>g.at(x,y,p=>gripHand(p,{thumb:true,arm:.5,...o}),{sx:s*(o.flip?-1:1),sy:s,rot});
export function sD(dur){const s=new Shot();s.look.vig=.3;s.bg='#16224a';
  s.full({z:BZ,box:[-900,-200,2500,1700],res:.5,blur:7,draw:backWall});
  s.layer({x:0,y:0,z:BZ,box:[-900,-200,2500,1700],res:.2,add:true,draw:g=>{g.glow(560,560,620,'#ff9a4a',.4);g.glow(1560,620,700,'#ffb052',.5);}});
  // paper lantern inside
  const lan=s.layer({x:1560,y:120,z:-1000,box:[-150,-20,150,520],res:.7,blur:3,draw:g=>{g.line([[0,-20],[0,130]],5,'#3a1a30');g.el(0,290,118,160,'#ffc880');g.el(-20,300,80,130,'#fff0c4');g.rect(-60,122,120,22,'#3a1a30');g.rect(-60,436,120,22,'#3a1a30');for(let i=0;i<7;i++)g.curve(`M${-118*Math.sqrt(1-((i-3)/4)**2)},${290+(i-3)*40} Q0,${290+(i-3)*40+14} ${118*Math.sqrt(1-((i-3)/4)**2)},${290+(i-3)*40}`,3,rgba('#c4533f',.7));}});
  const gl=s.layer({x:1560,y:410,z:-1000,box:[-700,-700,700,700],res:.2,add:true,draw:g=>g.glow(0,0,700,'#ff9a4a',.6)});
  // inner raised floor
  s.ground({y:1552,zn:WZ,zf:BZ,w:5200,res:.3,draw:g=>{g.wood([-2600,0,2600,1050],'#d9603f',{plank:110,dir:'h',seed:7,dark:'#8a3440',light:'#ffc08a'});g.brush([-2600,0,2600,1050],['#ffb87c','#e8653b','#a34c55'],{n:160,len:300,w:26,a:.2,seed:3});}});
  s.layer({x:0,y:0,z:WZ,box:[-900,-300,2900,1600],res:.6,blur:2.4,draw:shopFront});
  s.layer({x:0,y:0,z:WZ+10,box:[280,380,2070,700],anim:true,res:.6,draw:noren});
  s.ground({y:1690,zn:600,zf:WZ-10,w:6000,res:.34,draw:groundPaint});
  // hard long shadows of the people, thrown toward us by the shop light
  const cust=[{x:-8,s:1.34,seed:3,f:1,z:30},{x:288,s:1.42,seed:1,f:1,z:-60},{x:596,s:1.40,seed:2,f:1,z:40}];
  const shp=(g,x,w,len)=>g.path(`M${x-w*.5},640 L${x+w*.5},640 C${x+w*.66},${640-len*.3} ${x+w*.8},${640-len*.55} ${x+w*.72},${640-len*.8} C${x+w*.6},${640-len*1.02} ${x-w*.42},${640-len*1.02} ${x-w*.62},${640-len*.8} C${x-w*.8},${640-len*.5} ${x-w*.6},${640-len*.3} ${x-w*.5},640Z`,rgba('#34489a',.9));
  s.ground({y:1690,zn:600,zf:-60,w:4200,res:.3,mul:true,draw:g=>{g.brush([-2100,0,2100,600],['#7a86c8'],{n:0});for(const c of cust)shp(g,c.x-540,180,620);}});
  const mShd=s.ground({y:1690,zn:600,zf:-60,w:4200,res:.3,mul:true,draw:g=>shp(g,1212-540,190,620)});
  // eaves above: rafters seen from below (a real ceiling plane) and the dripping edge
  s.ground({y:168,zn:260,zf:WZ,w:5600,res:.3,draw:g=>{g.wood([-2800,0,2800,720],'#1b2850',{plank:90,dir:'h',seed:4,dark:'#0c1330',light:'#3f5da0'});for(let x=-2800;x<2800;x+=190){g.rect(x,0,46,720,'#101a3c');g.rect(x+46,0,12,720,x>-300&&x<1900?'#d9603f':'#305398');}}});
  s.layer({x:0,y:0,z:260,box:[-900,-420,2700,110],res:.5,draw:g=>{g.rect(-900,-420,3600,470,'#16224a');for(let x=-900;x<2700;x+=92){g.rr(x,-420,74,470,20,'#22325c');g.rect(x+8,-420,12,460,'#4864a6');g.el(x+37,44,40,36,'#1b2850',0,'#0b1026',5);g.el(x+37,44,22,20,'#305398');}}});

  // ---------- people
  const inn=t=>kf(t,[[1.35,0],[2.42,1]],k=>1-Math.pow(1-k,1.9)); // merchant's entrance
  const give=t=>kf(t,[[2.25,0],[2.42,-.12],[2.68,1.05],[2.8,1]]); // anticipation, reach, settle
  // THE HANDOVER, in world px: one umbrella, two hands. 2.42 he offers it, 2.80 the customer's fist closes on the pole from below, both hold until REL, then the merchant lets go
  const MX=1212,MS=1.36,REL=3.21,GR=26,CX=596,CS=1.40;
  const mBob=t=>{const k=inn(t);return-Math.abs(Math.sin(k*Math.PI*3))*12*(1-prog(k,.9,1))-lerp(90,0,clamp(k*1.25));},mOff=t=>lerp(600,0,inn(t));
  const mHand=t=>{const g=give(t),b=kf(t,[[REL,0],[REL+.24,1]]);return[lerp(lerp(118,178,g),120,b),lerp(lerp(-492,-566,g),-520,b)];},mRot=t=>lerp(-.5,-.10,give(t));
  const uRot=t=>lerp(-.2,-.03,give(t))+Math.sin(t*2.6)*.01;
  const uAt=t=>{const T0=Math.min(t,REL),h=mHand(T0),a=mRot(T0),d=kf(t,[[REL,0],[REL+.10,1],[REL+.34,.35]]),p=kf(t,[[REL+.04,0],[REL+.34,1]]);return[MX+mOff(T0)-MS*(h[0]+GR*Math.cos(a))-p*46,1690+mBob(T0)+MS*(h[1]+GR*Math.sin(a))+d*12];}; // grip point of the merchant on the paper
  const POLE=106; // the customer's fist, below the merchant's hand, on the bare pole
  const cHand=t=>{const u=uAt(Math.max(t,2.8)),tx=(u[0]-CX)/CS-GR,ty=(u[1]+MS*POLE-1690)/CS+4,k=kf(t,[[2.38,0],[2.80,1]],k=>1-Math.pow(1-k,2.2)),q=1-k;return[q*q*18+2*q*k*(tx-10)+k*k*tx,q*q*-452+2*q*k*(ty+92)+k*k*ty,k];}; // folded -> down and out -> up to the pole
  const blinkAt=(t,...T)=>Math.max(0,...T.map(q=>1-Math.abs(t-q)*13));
  const custDraw=(c,i)=>(g,t,rim=true)=>{
    const br=Math.sin(t*2.1+i*1.7),q=kf(t,[[1.62+(2-i)*.22,0],[1.9+(2-i)*.22,1]]),shiver=Math.sin(t*44+i)*1.5*(Math.sin(t*2.6+i*2.2)>.1?1:0)*(1-q);
    const P={seed:c.seed,t:t+i*3,wet:true,light:'split',view:'3q',blink:blinkAt(t,.42+i*.31,1.7+(2-i)*.22,3.1-i*.2),bow:0};
    // unhappy, eyes on the sky -> notice him -> relief
    P.expr=q<1?['sad','shock',q*.7]:['shock','smile',kf(t,[[2.3+(2-i)*.2,.2],[2.75+(2-i)*.2,1]])];P.mouth=q>.2?lerp(.3*q,.0,prog(t,2.3,2.8)):.05;
    P.look=[lerp(.25,.9,q),lerp(-.95,.05,q)];P.tilt=lerp(-.25,.03,q)+br*.014;
    if(i===0){P.armL=[34,-500+br*3];P.armR=[-6,-470+br*3];P.handL='fist';P.handR='fist';} // hugging himself
    if(i===1){const w=Math.sin(t*3)*5;P.armL=[lerp(-30,-20,q),lerp(-468,-440,q)];P.armR=[lerp(172,96,q),lerp(-585+w,-470,q)];P.handR='open';P.rotR=lerp(-.25,.5,q);P.handL='fist';} // palm out, feeling the rain
    if(i===2){const h=cHand(t);P.armR=[h[0],h[1]];P.handR=h[2]>.985?'grip':'open';P.rotR=lerp(.5,-.16,h[2]);P.armL=[lerp(46,40,q),-474+br*2];P.handL='fist';P.rotL=-.12;} // arms folded on the chest until he reaches
    g.at(shiver,0,p=>C.townsman(p,P),{sx:c.s*c.f*lerp(1,1,q),sy:c.s*(1+(i===2?0:br*.004))});
    if(rim)rimAll(g,-7,2,'#ff9a5c',.95);
  };
  const custLayer=(c,i)=>s.layer({x:c.x,y:1690,z:i===2?0:c.z,box:[-400,-1330,i===2?540:420,60],anim:true,res:i===2?1.3:1,draw:custDraw(c,i)});
  custLayer(cust[1],1);custLayer(cust[0],0);
  const uL=(L,rot,dy=0)=>q=>q.at(0,dy,u=>C.umbrella(u,{view:'closed',r:196,light:L}),{rot});
  const merDraw=(g,t,rim=true)=>{const k=inn(t),gv=give(t),w=Math.sin(t*2.6)*.012;
    const P={view:'3q',expr:['calm','smile',kf(t,[[1.7,.4],[2.3,1]])],t,light:'splitL',mouth:0,look:[.75,-.05],blink:blinkAt(t,2.3,3.32),tilt:.02+.05*Math.max(0,gv)+.012*Math.sin(t*2),lag:(1-k)*40,blow:(1-k)*.5,
      armR:mHand(t),handR:t<REL+.03?'grip':'open',rotR:mRot(t)+kf(t,[[REL,0],[REL+.2,-.25]]),holdR:t<2.5?uL('coral',uRot(t),64):undefined,
      armL:[4,-452],handL:'grip',rotL:-.25,holdL:q=>{for(const[a,d]of[[-.40,24],[-.31,8],[-.23,18]])uL('coral',a+w*(1+a),d)(q);}};
    g.at(mOff(t),mBob(t),p=>C.merchant(p,P),{sx:-MS,sy:MS});if(rim)rimAll(g,-8,2,'#ffa568',.95);};
  s.layer({x:MX,y:1690,z:0,box:[-520,-1330,400,60],anim:true,res:1.6,draw:merDraw});
  custLayer(cust[2],2);
  // the umbrella in front of both sleeves, then only the two fists again, in front of the umbrella
  const hand2=s.layer({x:0,y:0,z:0,box:[720,400,1200,1340],anim:true,res:1.6,draw:(g,t)=>{if(t<2.5)return;const u=uAt(t);
    g.at(u[0],u[1],p=>p.at(0,64,q=>C.umbrella(q,{view:'closed',r:196,light:'coral'}),{rot:uRot(t)}),{sx:-MS,sy:MS});rimAll(g,-7,2,'#ffa568',.95);
    const fist=(x,y,rx,ry,fn)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,7);g.clip(p,fn);};
    if(t<REL+.03){const h=mHand(t),a=mRot(t);fist(MX-MS*(h[0]+GR*Math.cos(a)),1690+mBob(t)+MS*(h[1]+GR*Math.sin(a)),44,40,q=>q.at(MX,1690,z=>merDraw(z,t,false)));}
    const h=cHand(t);if(h[2]>.985)fist(CX+CS*(h[0]+GR),1690+CS*(h[1]-4),44,40,q=>q.at(CX,1690,z=>custDraw(cust[2],2)(z,t,false)));}});
  // drips from the eave edge: the rain curtain
  s.layer({x:0,y:0,z:262,box:[-500,40,2500,1960],anim:true,res:.5,draw:(g,t)=>{const r=rng(14);for(let i=0;i<34;i++){const x=-480+i*92-0+37-420+0*r(),p=r(),q=r();for(let j=0;j<3;j++){const u=((t*(1.25+q*.3)+p+j/3)%1),y=70+u*u*1900+u*120;const l=26+u*170,w=1.6+q*2;g.poly([[x,y],[x+w,y+l*.9],[x,y+l],[x-w,y+l*.9]],rgba('#cfe0ff',.62));g.el(x,y+l*.93,w*1.15,w*2,rgba('#ffffff',.7));}g.el(x,64+((t*1.3+p)%1)*16,5,9,rgba('#dbe6ff',.8));}}});
  s.layer({x:0,y:0,z:330,box:[-700,-200,2400,2100],anim:true,res:.5,draw:(g,t)=>{const r=rng(3);for(let i=0;i<190;i++){const a=r(),b=r(),u=r(),v=r(),L=90+u*170,y=((b*2500+t*(2100+v*900))%2500)-350,x=-700+a*3300-y*.09;g.line([[x,y],[x-L*.09,y+L]],1.2+u*2.2,rgba(x<330?'#b9cdfb':'#dfe3f6',.16+v*.34));}}});
  // splashes on the stones
  s.ground({y:1690,zn:600,zf:200,w:3600,res:.4,anim:true,draw:(g,t)=>{const r=rng(8);for(let i=0;i<40;i++){const p=r(),x0=r(),u=((t*2.2+p)%1),n=Math.floor(t*2.2+p),q=rng(i*77+n*13)();g.el(-1700+q*3400,20+rng(i*31+n*7)()*360,10+u*46,5+u*24,null,0,rgba('#dbe6ff',.75*(1-u)),5);}}});

  // ---------- close-up: same place in the picture, swapped at the peak of the burst
  const CUT=3.77,FX=MX-11,FY=627;
  // speech: envelope of the recorded line at 24 fps (audio/l5.wav, starts 3.867 in the shot)
  const EN=[.07,.73,1,.95,.76,.82,.91,.6,.6,.75,.3,.02,.22,.69,.18,.02,.07,.51,.96,.69,.72,.84,.54,.98,.56,.29,.58,.72,.61,.62,.63,.61,.62,.64,.54,.46,.46,.49,.45,.33,.24,.05,.01,.13,.33,.23,.16,.09,.02];
  const mouth=t=>{const f=(t-3.867)*24,i=Math.floor(f);if(i<-1||i>=EN.length)return 0;const syl=.62+.38*Math.sin(f*1.35+Math.sin(f*.6));return clamp((EN[Math.max(0,i)]*.8+(EN[i+1]||0)*.2)*syl);};
  const bgC=s.layer({x:FX,y:FY,z:-40,box:[-460,-620,460,620],res:1.4,blur:9,draw:g=>{g.rect(-460,-620,920,1240,g.lg(0,-420,0,420,'#1b2a5a','#2e4a8c','#22386f'));g.brush([-460,-620,460,620],['#22325c','#4864a6','#16224a','#5e7dc1'],{n:160,len:160,w:22,ang:1.5,a:.2,seed:6});
      g.rect(-460,-620,330,1240,g.lg(0,-420,0,420,'#c4533f','#e8653b','#a8433f'));for(let i=0;i<7;i++){g.rect(-330,-170+i*74,186,10,'#5c2540');for(let j=0;j<4;j++)g.rect(-322+j*46,-196+i*74,36,26,['#8799d0','#ffc890','#5a2c58','#d8d9cc','#4864a6'][(i*3+j)%5]);}g.rect(-142,-620,22,1240,'#ff8a50');g.rect(-120,-620,10,1240,'#101a3c');g.glow(-190,-60,170,'#ffb052',.8);
      g.at(118,-128,p=>C.mark(p,62,'#c9c6d6'));g.line([[6,-620],[6,620]],5,'#16224a');}});
  const HS=1.36*.33,cu=s.layer({x:FX,y:FY,z:0,box:[-160,-150,170,440],anim:true,res:4.2,draw:(g,t)=>{const m=mouth(t),sp=clamp((t-3.8)*5)*clamp((5.95-t)*5),nod=(Math.sin(t*5.4)*.016+m*.022)*sp,up=kf(t,[[4.70,0],[4.80,-.06],[5.02,1.07],[5.16,1]]),br=Math.sin(t*2.3)*1.2;
    const P={view:'3q',light:'splitL',bust:true,t,mouth:m,expr:['calm','smile',kf(t,[[3.7,.75],[4.2,.35],[5.3,.5],[5.75,1]])],raise:kf(t,[[4.0,.15],[4.3,.9],[4.66,.35],[5.0,1.15]]),look:[kf(t,[[3.9,.55],[4.15,.05],[5.0,.1]]),kf(t,[[4.7,0],[4.95,-.5],[5.25,-.45],[5.45,.05]])],blink:Math.max(blinkAt(t,4.62),blinkAt(t,5.62)),tilt:0};
    g.at(0,br*.3,p=>{p.at(0,300,q=>q.at(0,-300,z=>{C.merchantHead(z,P);}),{rot:nod+kf(t,[[4.7,.03],[5.05,-.05]])});
      // the finger goes up beside the face: sleeve, forearm, pointing hand
      if(up>-.05&&t>4.72){const y=lerp(760,150,up),sw=Math.sin((t-5.05)*13)*Math.exp(-Math.max(0,t-5.05)*6)*.05+m*.02;p.at(-232,y,h=>{
        const slv=(c1,c2,c3,tr)=>{h.cel('M-66,196 C-120,330 -190,520 -250,760 L190,760 C150,560 120,360 78,192 C30,214 -20,214 -66,196Z',c1,{w:6,sh:[['M30,200 C40,400 60,600 100,780 L240,780 L110,190Z',c2]],lines:[['M-30,250 C-60,380 -110,500 -150,640',4.6],['M26,260 C36,400 30,520 50,660',4.2]]});h.cel('M-74,170 C-28,196 38,196 86,168 L94,218 C40,246 -34,246 -86,220Z',tr,{w:5.4,sh:[['M36,180 L40,250 L110,240 L100,160Z',c3]]});h.path('M-60,180 C-24,198 32,198 70,178 C30,166 -24,166 -60,180Z','#1a1220');};
        slv('#f1d3cf','#9fb6dc','#b3342f','#ee4f36');C.hand(h,{pose:'point',light:'coral',size:210,rot:-Math.PI/2+sw,arm:200,flip:true});},{});}
    },{sx:-HS,sy:HS});
    rimAll(g,-7,2,'#ffb27a',.9);}});
  cu.alpha=0;bgC.alpha=0;
  const world=s.layers.filter(L=>L!==cu&&L!==bgC);
  const near=s.fx('rain',{n:36,z:0,a:.85,ang:.08,seed:21,speed:1.2});
  s.upd=t=>{const c=s.cam,b1=kf(t,[[1.68,0],[2.5,1]],bell),b2=kf(t,[[3.48,0],[3.98,1]],bell),b3=kf(t,[[4.62,0],[5.25,1]],bell);
    c.x=lerp(lerp(-215,418,b1)+clamp((t-2.3)/1.2)*16+t*7,FX-540,b2)+b3*16+(t>4?(t-4)*2:0);c.y=lerp(lerp(-30,-84,b1)-Math.sin(t*1.3)*6,FY-960+30,b2)+b3*8;c.push=lerp(lerp(60,262,b1)+t*18,1800,b2)-b3*235+Math.max(0,t-4)*9;c.rot=lerp(lerp(.012,-.022,b1),.03,b2)-b3*.055;
    const on=t>=CUT;cu.alpha=bgC.alpha=on?1:0;for(const L of world)L.alpha=on?0:1;
    gl.alpha=.9+.1*Math.sin(t*9)*Math.sin(t*5.3);mShd.alpha=on?0:clamp((inn(t)-.3)*1.6);if(on)gl.alpha=0;
    follow(near,c);};
  return s;}
