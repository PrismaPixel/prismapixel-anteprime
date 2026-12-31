// Cutout puppet rig in the reference's proportions: huge egg head (~36% of height), no neck, no nose, touching white eyes with cut lids, tapered brows/mouth,
// boxy torso, stubby legs, bendy sleeves, mitten hands. Origin = ground between the feet; y up is negative; adult is ~500 units tall.
import {dk,lt,mix,rgba,rng} from './engine.js';
export const HEADY=-405; // head centre
const INK='#1d1714';
function headPath(w=78,h=92){return `M ${-w*.98} ${-h*.12} C ${-w*1.02} ${-h*.78} ${-w*.62} ${-h} 0 ${-h} C ${w*.62} ${-h} ${w*1.02} ${-h*.78} ${w*.98} ${-h*.12} C ${w*.97} ${h*.42} ${w*.7} ${h} 0 ${h} C ${-w*.7} ${h} ${-w*.97} ${h*.42} ${-w*.98} ${-h*.12} Z`;}
function hand(g,x,y,a,kind,skin,side){ // a = forearm angle
  g.at(x,y,p=>{const s=dk(skin,.2);
    if(kind==='fist'){p.rr(-6,-19,38,38,15,skin);p.line([[14,-8],[26,-8]],2.4,s);p.line([[14,1],[28,1]],2.4,s);p.line([[14,10],[26,10]],2.4,s);return;}
    if(kind==='point'){p.line([[8,-6],[52,-9]],13,skin);p.rr(-6,-18,36,36,15,skin);p.line([[12,4],[24,4]],2.4,s);return;}
    if(kind==='thumb'){p.line([[10,-10],[8,-40]],14,skin);p.rr(-8,-18,40,37,14,skin);p.line([[12,-4],[28,-4]],2.4,s);p.line([[12,6],[28,6]],2.4,s);return;}
    if(kind==='open'){for(const [q,l] of [[-.62,33],[-.24,41],[.12,41],[.46,35]])p.line([[8,0],[8+Math.cos(q)*l,Math.sin(q)*l]],12.5,skin);p.line([[2,side*8],[12,side*32]],12.5,skin);p.el(6,0,19,19,skin);p.curve('M 2 -8 Q 10 0 4 10',2,rgba(s,.7));return;}
    p.blob([[-8,-15],[14,-19],[36,-12],[41,4],[28,17],[2,17],[-10,8]],skin);p.line([[6,-10],[18,-26]],11,skin);p.line([[24,5],[36,4]],2.2,s);p.line([[22,-3],[36,-4]],2.2,s);
  },{rot:a});}
function arm(g,S,sh,A,side,col,skin){ // A:{h:[x,y] hand target, bend:±1, hand:kind, len, sleeve:0..1 (1 long, .5 rolled)}
  const L=A.len||78,h=A.h||[side*92,-150];let dx=h[0]-sh[0],dy=h[1]-sh[1],d=Math.hypot(dx,dy);const m=2*L*.995;if(d>m){dx*=m/d;dy*=m/d;d=m;}
  const hx=sh[0]+dx,hy=sh[1]+dy,mx=(sh[0]+hx)/2,my=(sh[1]+hy)/2,k=Math.sqrt(Math.max(0,L*L-d*d/4)),b=(A.bend??side),ex=mx+(dy/d)*-k*b*-1,ey=my+(-dx/d)*k*b*-1;
  const sl=A.sleeve??S.sleeve??1;const pt=t=>{const u=1-t;return[u*u*sh[0]+2*u*t*(ex*1.0+0)+t*t*hx,u*u*sh[1]+2*u*t*ey+t*t*hy];};
  const ex2=2*ex-(sh[0]+hx)/2*1,ey2=2*ey-(sh[1]+hy)/2;const cx=(ex+ex2)/2,cy=(ey+ey2)/2; // control point a bit past elbow => round bend
  const q=t=>{const u=1-t;return[u*u*sh[0]+2*u*t*cx+t*t*hx,u*u*sh[1]+2*u*t*cy+t*t*hy];};const ang=Math.atan2(hy-cy,hx-cx);
  const paint=(p,from)=>{hand(p,hx-Math.cos(ang)*4,hy-Math.sin(ang)*4,A.rot!==undefined?A.rot:ang,A.hand||'mitt',skin,A.flip?-side:side);
    const N=16,seg=(a,b2,w0,w1,c)=>{const Lf=[],R=[];for(let i=0;i<=N;i++){const t=a+(b2-a)*i/N,P=q(t),Q=q(Math.min(1,t+.01)),O=q(Math.max(0,t-.01));let tx=Q[0]-O[0],ty=Q[1]-O[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;const w=(w0+(w1-w0)*i/N)/2;Lf.push([P[0]-ty*w,P[1]+tx*w]);R.unshift([P[0]+ty*w,P[1]-tx*w]);}p.poly(Lf.concat(R),c);return[Lf,R];};
    if(sl<1)seg(sl-.03,1,30,26,skin);
    if(!from)p.el(sh[0],sh[1],21,21,col);seg(from,sl,42,sl<1?40:33,col);if(from)return;const e=q(sl),n=[Math.cos(ang),Math.sin(ang)];
    // underside shade + cuff
    const [Lf,R]=[[],[]];for(let i=0;i<=N;i++){const t=sl*(.3+.7*i/N),P=q(t),Q=q(Math.min(1,t+.01));const l=Math.hypot(Q[0]-P[0],Q[1]-P[1])||1,tx=(Q[0]-P[0])/l,ty=(Q[1]-P[1])/l;const s=ty*0+1;Lf.push([P[0]-ty*(tx>=0?1:-1)*15*s,P[1]+tx*(tx>=0?1:-1)*15*s]);}
    p.line(Lf,5,rgba(dk(col,.45),.28));
    const c2=q(sl),c1=q(sl-.05);const l2=Math.hypot(c2[0]-c1[0],c2[1]-c1[1])||1,ux=(c2[0]-c1[0])/l2,uy=(c2[1]-c1[1])/l2;p.line([[c2[0]-uy*17,c2[1]+ux*17],[c2[0]+uy*17,c2[1]-ux*17]],8,sl<1?lt(col,.12):dk(col,.14),'butt');
  };
  g.cut(p=>paint(p,sl*.38),{blur:9,dx:3,dy:5,a:.26});paint(g,0);}
export function eyes(g,S,P){const lx=P.look?.[0]||0,ly=P.look?.[1]||0,skin=S.skin,ex=30,rx=29,ry=25*(P.wide?1.16:1),y0=-14;
  for(const s of[-1,1]){const c=[s*ex,y0];const e=new Path2D();e.ellipse(c[0],c[1],rx,ry,s*.12,0,7);g.path(e,'#f8f4ec');
    g.clip(e,p=>{const px=c[0]+lx*13-s*2,py=c[1]+ly*11+1;if(S.iris)p.el(px,py,11,11.5,S.iris);p.el(px,py,S.iris?6.6:7.4,S.iris?7:7.8,'#15100e');p.el(px+3,py-3.5,2.5,2.5,'#fff');
      const lid=P.blink?1:(P.lid??.12),la=(P.lidRot||0)*s; // lid: 0 open .. 1 shut
      p.at(c[0],c[1],q=>{q.rect(-50,-60,100,60-ry+2*ry*lid,dk(skin,.07));q.line([[-50,-ry+2*ry*lid],[50,-ry+2*ry*lid]],3.4,dk(skin,.5));},{rot:la});
      if(P.lowlid)p.at(c[0],c[1],q=>q.el(0,ry+30-ry*P.lowlid*1.3,46,30,dk(skin,.05)));});
    const by=-52+(P.brow||0)*-11,br=(P.browRot||0)*s+(s>0?(P.browR||0):(P.browL||0));
    g.at(c[0]+s*3,by-(s>0?(P.browUpR||0):(P.browUpL||0)),p=>p.taper([-s*24,-1],[0,-11],[s*28,8],S.browW||10,(S.browW||10)*1.15,3,S.browCol||INK),{rot:br});}}
export function mouth(g,S,P){const y=P.my??42,m=P.mouth||'flat',s=P.mw||1;const o=S.moustache?10:0;
  const T=(a,b,c,w=6)=>g.taper(a,b,c,2,w*1.5,2,INK);
  if(m==='smile')T([-30*s,y-5+o],[0,y+20+o],[30*s,y-9+o]);
  else if(m==='smirk')T([-22,y+6+o],[8,y+12+o],[30,y-8+o]);
  else if(m==='frown')T([-27*s,y+12+o],[0,y-16+o],[27*s,y+12+o]);
  else if(m==='flat')T([-22*s,y+3+o],[0,y+1+o],[22*s,y+3+o],5);
  else if(m==='o'){g.el(0,y+6+o,11*s,14*s,'#3a1512');g.el(0,y+13+o,7*s,5*s,'#b8514a');}
  else if(m==='open'||m==='grin'){const p=g.path(`M ${-30*s} ${y-6+o} Q 0 ${y+4+o} ${30*s} ${y-8+o} Q ${24*s} ${y+30+o} 0 ${y+30+o} Q ${-24*s} ${y+28+o} ${-30*s} ${y-6+o} Z`,'#3a1512');g.clip(p,q=>{q.rect(-40,y-12+o,80,15,'#f8f4ec');q.el(0,y+30+o,17,10,'#c4574f');});}
  else if(m==='grit'){g.rr(-24,y-6+o,48,20,8,'#f8f4ec',INK,3.5);for(let i=-1;i<2;i++)g.line([[i*12,y-5+o],[i*12,y+13+o]],2,INK);}}
/* HAIR / HATS: S.hair = 'none'|'sides'|'short'|'mess'|'bun'|'bob'|'long'|'curly'|'pony' ; S.hat = 'baker'|'cap'|'scarf'|'flat' */
function hairBack(g,S){const c=S.hairCol||'#2a1d18',d=dk(c,.25);if(S.hair==='long')g.path('M -88 -40 C -100 60 -92 120 -74 150 L 74 150 C 92 120 100 60 88 -40 Z',d);if(S.hair==='bob')g.path('M -92 -40 C -104 30 -98 74 -70 84 L 70 84 C 98 74 104 30 92 -40 Z',d);if(S.hair==='pony')g.path('M 60 -60 C 140 -70 150 20 118 80 C 110 40 90 10 60 -10 Z',d);if(S.hair==='bun')g.el(4,-104,30,28,c);if(S.hair==='curly')for(const [x,y,r] of[[-84,-30,30],[-88,14,28],[84,-30,30],[90,14,28],[-74,50,24],[76,50,24]])g.el(x,y,r,r,d);}
function hairFront(g,S){const c=S.hairCol||'#2a1d18',d=dk(c,.3),l=lt(c,.12);const h=S.hair;
  if(h==='sides'){for(const s of[-1,1])g.path(`M ${s*62} -58 C ${s*96} -40 ${s*94} 6 ${s*78} 22 C ${s*74} -6 ${s*74} -30 ${s*62} -58 Z`,c);}
  if(h==='short'||h==='pony'){g.path('M -84 -8 C -96 -80 -56 -112 4 -110 C 66 -110 96 -76 84 -6 C 78 -34 70 -52 52 -62 C 10 -54 -40 -58 -58 -66 C -72 -48 -78 -30 -84 -8 Z',c);g.curve('M -20 -98 C 10 -104 44 -92 60 -74',3,rgba(d,.8));}
  if(h==='mess'){g.path('M -86 -4 C -98 -40 -92 -70 -76 -82 L -84 -102 L -58 -96 L -54 -120 L -28 -106 L -8 -124 L 10 -106 L 38 -118 L 46 -98 L 74 -98 L 72 -76 C 92 -54 92 -30 84 -4 C 80 -30 70 -48 56 -56 C 20 -46 -30 -50 -62 -64 C -74 -44 -80 -26 -86 -4 Z',c);g.curve('M -40 -92 L -20 -78 M 12 -92 L 26 -76',3,rgba(l,.6));}
  if(h==='bun'||h==='bob'||h==='long'){g.path('M -86 6 C -100 -70 -60 -108 4 -108 C 66 -108 98 -70 86 6 C 80 -26 66 -50 30 -70 C 0 -40 -50 -36 -72 -40 C -78 -24 -82 -10 -86 6 Z',c);g.curve('M 30 -70 C 24 -84 16 -96 4 -106',3,rgba(d,.8));}
  if(h==='curly'){for(const [x,y,r] of[[-66,-62,30],[-36,-86,32],[0,-94,34],[36,-86,32],[66,-62,30],[82,-36,24],[-82,-36,24],[-20,-66,22],[22,-68,22]])g.el(x,y,r,r,c);for(const [x,y] of[[-40,-90],[4,-100],[40,-88]])g.curve(`M ${x-10} ${y} q 10 -10 20 2`,3,rgba(l,.55));}
  if(S.hat==='baker'){const w='#efe6d2';g.cut(p=>{p.blob([[-84,-86],[-98,-128],[-64,-164],[-18,-160],[14,-178],[62,-160],[98,-126],[84,-86],[0,-78]],w);p.path('M 20 -160 C 60 -150 90 -130 84 -88 L 40 -86 C 52 -110 44 -140 20 -160 Z',rgba(dk(w,.4),.25));p.path('M -84 -100 Q 0 -122 84 -100 L 84 -62 Q 0 -86 -84 -62 Z',lt(w,.3));p.curve('M -40 -118 L -46 -146 M 4 -122 L 2 -152 M 44 -116 L 52 -140',3,rgba(dk(w,.4),.45));},{blur:7,dx:0,dy:5,a:.3});}
  if(S.hat==='cap'){const k=S.hatCol||'#3b5f86';g.cut(p=>{p.path('M -84 -52 C -92 -104 -50 -124 0 -124 C 54 -124 92 -104 84 -52 Q 0 -78 -84 -52 Z',k);p.path('M -30 -70 Q 40 -74 118 -44 Q 60 -46 -30 -52 Z',dk(k,.25));},{blur:6,dx:0,dy:4,a:.3});}
  if(S.hat==='flat'){const k=S.hatCol||'#6b5a48';g.cut(p=>{p.path('M -92 -56 C -100 -96 -50 -122 10 -118 C 70 -116 104 -92 100 -58 Q 0 -84 -92 -56 Z',k);p.path('M -96 -58 Q -10 -88 70 -66 L 60 -52 Q -20 -70 -90 -44 Z',dk(k,.22));},{blur:6,dx:0,dy:4,a:.3});}
  if(S.hat==='scarf'){const k=S.hatCol||'#c98f2e';g.cut(p=>{p.path('M -90 -30 C -98 -96 -52 -118 0 -118 C 52 -118 98 -96 90 -30 Q 0 -82 -90 -30 Z',k);p.curve('M -60 -78 Q 0 -108 60 -78',4,rgba(dk(k,.3),.6));},{blur:6,dx:0,dy:4,a:.28});}}
export function head(g,S,P){const sk=S.skin,sh=dk(sk,.16);
  hairBack(g,S);for(const s of[-1,1]){g.el(s*80,2,14,18,s>0?sh:sk);g.curve(`M ${s*82} -6 q ${s*6} 8 0 16`,2.5,rgba(dk(sk,.4),.6));}
  const p=g.path(headPath(S.hw||78,S.hh||92),sk);g.clip(p,q=>{q.path('M 22 -100 C 40 -40 40 40 14 100 L 100 100 L 100 -100 Z',rgba(dk(sk,.35),.05));if(S.cheek)for(const s of[-1,1])q.el(s*48,28,16,11,rgba(S.cheek,.28));if(S.stubble)q.path('M -90 24 Q -40 14 0 26 Q 40 14 90 24 L 90 100 L -90 100 Z',rgba(S.stubble,.35));});
  if(P.back){g.path(headPath(80,93),S.hairCol||'#2a1d18');hairFront(g,{...S,hair:S.hat?S.hair:'none'});return;}
  if(S.beard){g.path('M -80 6 C -60 20 -40 16 0 22 C 40 16 60 20 80 6 C 84 60 60 104 0 104 C -60 104 -84 60 -80 6 Z',S.beard);}
  eyes(g,S,P);mouth(g,S,P);
  if(S.moustache){const m=S.moustache,y=30+(P.mbob||0);g.cut(q=>{q.path(`M 0 ${y-8} C -18 ${y-18} -46 ${y-10} -66 ${y+14} C -48 ${y+12} -42 ${y+24} -22 ${y+22} C -10 ${y+21} -4 ${y+14} 0 ${y+10} C 4 ${y+14} 10 ${y+21} 22 ${y+22} C 42 ${y+24} 48 ${y+12} 66 ${y+14} C 46 ${y-10} 18 ${y-18} 0 ${y-8} Z`,m);q.curve(`M -14 ${y-4} Q -34 ${y} -48 ${y+9} M 14 ${y-4} Q 34 ${y} 48 ${y+9}`,2.6,rgba(lt(m,.3),.5));
      if(S.flour){const r=rng(9);for(let i=0;i<26;i++){const s=r()<.5?-1:1,u=r();q.el(s*(8+u*46),y-4+r()*16+u*4,2+r()*5,1.6+r()*3.6,'rgba(255,252,244,.93)');}q.blob([[-52,y+6],[-34,y-5],[-18,y+3],[-24,y+14],[-42,y+12]],'rgba(255,252,244,.88)');q.blob([[16,y-1],[34,y-4],[46,y+7],[32,y+13]],'rgba(255,252,244,.82)');}},{blur:5,dx:0,dy:4,a:.3});}
  hairFront(g,S);
  if(S.glasses){for(const s of[-1,1])g.el(s*31,-13,33,30,'rgba(255,255,255,.10)',0,S.glasses,5);g.line([[-3,-16],[3,-16]],5,S.glasses);g.line([[-64,-16],[-80,-10]],4.5,S.glasses);g.line([[64,-16],[80,-10]],4.5,S.glasses);}
  S.headExtra?.(g,P);}
/* drawChar(pen,S,P)
 S: {skin,iris,hair,hairCol,hat,moustache,flour,beard,glasses,cheek, top (torso colour), sleeve, collar, apron, pants, skirt, belt, shoes, hood, torsoExtra(g), headExtra(g,P)}
 P: {tilt,lean,bob,look:[-1..1,-1..1],lid 0..1,lidRot,blink,wide,brow,browRot,mouth, armL:{h:[x,y],hand,bend,rot,sleeve}, armR:{...}, back, legs:[dx,dx], sit, armsFront:true}
 armL is on SCREEN-left. Shoulders at (∓60,-296). Resting hands ~ (∓88,-168). Hand kinds: mitt open fist point thumb. +browRot = angry, - = worried. lid .45 = bored/deadpan. */
export function drawChar(g,S,P={}){const bob=P.bob||0,lean=P.lean||0,skin=S.skin,top=S.top,pn=S.pants||'#3a322e',sho=S.shoes||'#241c1a';
  if(!P.noShadow){g.soft(4,2,70,11,'#0a1020',.27,6);g.soft(92,-16,108,17,'#0a1020',.2,9);};
  if(!P.sit){for(const s of[-1,1]){const lx=s*27+(P.legs?.[s<0?0:1]||0);g.path(`M ${s*27-22} -140 L ${s*27+22} -140 L ${lx+18} -12 L ${lx-18} -12 Z`,s>0?dk(pn,.14):pn);g.path(`M ${lx-24-(s<0?8:0)} 2 C ${lx-26-(s<0?8:0)} -16 ${lx-10} -22 ${lx} -21 C ${lx+12} -22 ${lx+26+(s>0?8:0)} -16 ${lx+24+(s>0?8:0)} 2 Z`,sho);}}
  g.at(0,-125,q0=>{const u=(x,y)=>[x,y+125];q0.at(0,125+bob,q=>{
    const arms=[['armL',-1],['armR',1]];const doArm=(k,s)=>{const A=P[k]||{};arm(q,S,[s*52,-290],A,s,s>0?dk(S.sleeveCol||top,.07):(S.sleeveCol||top),skin);};
    for(const[k,s]of arms)if(P[k]?.behind)doArm(k,s);
    q.cut(p=>{const hem=S.skirt?-70:-122;
      if(S.skirt){p.path(`M -66 -200 L 66 -200 L 88 ${hem} Q 0 ${hem+12} -88 ${hem} Z`,S.skirt);p.path(`M 24 -200 L 66 -200 L 88 ${hem} L 40 ${hem+6} Z`,rgba(dk(S.skirt,.5),.22));}
      const b=p.path('M -52 -322 C -72 -318 -80 -300 -78 -270 L -74 -128 Q 0 -116 74 -128 L 78 -270 C 80 -300 72 -318 52 -322 Q 0 -330 -52 -322 Z',top);
      p.clip(b,r=>{r.path('M 26 -330 L 90 -330 L 90 -110 L 30 -110 C 40 -180 38 -260 26 -330 Z',rgba(dk(top,.45),.1));r.el(0,-318,72,30,rgba(dk(top,.6),.3));
        if(S.stripes)for(let y=-310;y<-110;y+=22)r.rect(-90,y,180,7,S.stripes);});
      if(S.collar){p.poly([[-34,-326],[0,-296],[-16,-284],[-46,-316]],S.collar);p.poly([[34,-326],[0,-296],[16,-284],[46,-316]],dk(S.collar,.1));}
      if(S.buttons)for(let i=0;i<4;i++)p.el(0,-272+i*38,3.6,3.6,S.buttons);
      if(S.belt){p.rect(-75,-150,150,18,S.belt);p.rr(-13,-154,26,26,4,null,'#d8a83a',5);}
      if(S.apron&&!P.back){p.cut(r=>{r.path('M -40 -286 L 40 -286 L 46 -232 Q 72 -226 76 -206 L 80 -96 Q 0 -80 -80 -96 L -76 -206 Q -72 -226 -46 -232 Z',S.apron);r.path('M 30 -286 L 40 -286 L 46 -232 Q 72 -226 76 -206 L 80 -96 L 44 -88 C 50 -160 44 -230 30 -286 Z',rgba(dk(S.apron,.5),.09));r.path('M -34 -186 L 34 -186 L 31 -138 Q 0 -128 -31 -138 Z',rgba(dk(S.apron,.3),.18),rgba(dk(S.apron,.4),.55),2.6);},{blur:4,dx:1,dy:2,a:.22});p.line([[-38,-286],[-46,-322]],8,dk(S.apron,.12),'butt');p.line([[38,-286],[46,-322]],8,dk(S.apron,.18),'butt');}
      if(S.hood){p.path('M -74 -306 C -60 -346 60 -346 74 -306 C 50 -280 -50 -280 -74 -306 Z',dk(S.hood,.16));p.line([[-16,-290],[-19,-248]],5,lt(S.hood,.55));p.line([[16,-290],[18,-252]],5,lt(S.hood,.55));p.path('M -46 -190 L 46 -190 L 58 -142 L -58 -142 Z',rgba(dk(S.hood,.4),.25));}
      S.torsoExtra?.(p,P);},{blur:8,dx:2,dy:4,a:.2});
    q.cut(p=>p.at(0,-322,r=>r.at(0,HEADY+322+(P.headY||0),z=>head(z,S,P)),{rot:P.tilt||0}),{blur:10,dx:2,dy:7,a:.3});
    for(const[k,s]of arms)if(!P[k]?.behind)doArm(k,s);
    P.hold?.(q);
  });},{rot:lean});}
// idle life: gentle bob/tilt + natural blinks; merge over a pose. seed differs per character.
export function idle(t,seed=1,amt=1){const s=seed*1.7;const bt=(t+seed*.83)%2.7;return{bob:Math.sin(t*5.2+s)*2.4*amt,tilt:Math.sin(t*2.6+s)*.035*amt,lean:Math.sin(t*1.9+s*2)*.012*amt,blink:bt<.16};}
export const CAST={
  pino:{skin:'#d9a07a',iris:'#5a3a22',hair:'sides',hairCol:'#2b201c',hat:'baker',moustache:'#33241d',flour:true,top:'#7f99ad',sleeve:.43,collar:'#93abbd',apron:'#ead9b8',pants:'#4a423e',shoes:'#2a211e',browW:12},
  prisma:{skin:'#c98d68',iris:'#3d2a1c',hair:'curly',hairCol:'#2c1c22',glasses:'#1c2326',top:'#0f8f94',hood:'#0f8f94',sleeve:1,pants:'#2b3440',shoes:'#e8e2d4'},
  nonna:{skin:'#e3b795',hair:'bun',hairCol:'#c9c3bb',glasses:'#6a4a36',top:'#7d6a94',skirt:'#4d4a68',collar:'#e6dccb',shoes:'#2a2024',browCol:'#8f8880'},
  operaio:{skin:'#c78a63',hair:'short',hairCol:'#3a271c',hat:'cap',hatCol:'#c2562f',top:'#d08a3a',belt:'#3c2b20',pants:'#3f5068',stubble:'#4a3a33'},
  ragazza:{skin:'#a86f4c',hair:'long',hairCol:'#2b1a18',top:'#c94f4f',pants:'#38465e',shoes:'#efe8da'},
  signore:{skin:'#e0ab86',hair:'sides',hairCol:'#8b8279',hat:'flat',beard:'#a39a90',top:'#66704f',buttons:'#3a3a2c',collar:'#d8cdb4',pants:'#4b4038',browCol:'#6f675f'},
  bimbo:{skin:'#efc09c',hair:'mess',hairCol:'#8a4a24',top:'#4f8f63',stripes:'#e9e0c8',sleeve:.43,pants:'#6a5644',shoes:'#c2562f'},
  signora:{skin:'#8a583c',hair:'bob',hairCol:'#1f1517',hat:'scarf',hatCol:'#d49a35',top:'#e4d8c0',skirt:'#8d3b3b',shoes:'#2a1c1c'}};
