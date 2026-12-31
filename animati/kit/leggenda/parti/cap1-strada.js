// Shots 1 (sA), 5 (sE), 8 (sH)
import {THREE,Shot,Pen,INK,W,H,D,FPS,clamp,lerp,prog,ease,outCubic,inCubic,outBack,kf,rng,mix,dk,lt,rgba} from '../engine.js';
let C;try{C=await import('../cast.js');}catch(e){console.error('cast fallback',e.message);C=stub();}
const {giantHead,merchantHead,giant,merchant,umbrella,mark,hand}=C;
export const KJ='Noto Serif CJK JP',BLUE=['#22325c','#2e4276','#305398','#1b2850','#3a5590'],CORAL='#e8653b',PI=Math.PI;
// ---------------------------------------------------------------- stand-ins while the cast is being drawn
export function stub(){const fig=(h,c,skin)=>(g,P={})=>{g.cel(`M${-h*.17} ${-h*.75}L${h*.17} ${-h*.75}L${h*.22} 0L${-h*.22} 0Z`,c);g.el(0,-h*.87,h*.07,h*.1,skin,0,INK,5);for(const a of['armL','armR'])if(P[a])g.line([[a==='armL'?-h*.15:h*.15,-h*.7],P[a]],h*.08,c);};const head=(c)=>(g,P)=>{g.el(0,0,150,200,c,0,INK,8);g.el(0,90,60,10+60*(P.mouth||0),'#400');};
 return{giantHead:head('#c37a5c'),merchantHead:head('#f0a9a4'),giant:fig(1500,'#241c34','#c37a5c'),merchant:fig(860,'#8799d0','#f0a9a4'),umbrella:(g,P)=>{g.line([[0,0],[0,-P.r*1.2]],8,'#543');g.path(`M${-P.r} ${-P.r}Q0 ${-P.r*2} ${P.r} ${-P.r}Z`,'#d8d9cc',INK,6);},mark:(g,r,c)=>{g.el(0,0,r,r,null,0,c,r*.25);g.el(0,r*.1,r*.35,r*.45,c);}};}
// ---------------------------------------------------------------- shared painting tools
export const DR=PI/180;
// flagstones: same seed + other palette + clip = razor-hard light edge that respects the joints
export function stones(g,[x0,y0,x1,y1],pal,{seed=1,sw=330,sh=230,wet=0,brush=1}={}){const r=rng(seed);g.rect(x0,y0,x1-x0,y1-y0,pal.j);let y=y0,row=0;while(y<y1){const h=sh*(.7+r()*.65);let x=x0-r()*sw;while(x<x1){const w=sw*(.6+r()*.9),j=()=>(r()-.5)*14,q=[[x+7+j(),y+7+j()],[x+w-7+j(),y+7+j()],[x+w-7+j(),y+h-7+j()],[x+7+j(),y+h-7+j()]];const c=mix(pal.a,pal.b,r());g.poly(q,c);
      const n=brush?3:0;for(let i=0;i<n;i++){const by=y+20+r()*(h-40),bx=x+20+r()*w*.4;g.line([[bx,by],[bx+w*(.2+r()*.35),by+j()]],8+r()*24,rgba(r()<.5?pal.hi:pal.lo,.10+r()*.13),'butt');}
      g.line([q[3],q[2]],5,rgba(pal.hi,.55));if(r()<.35)g.line([[x+w*r(),y+h*.2],[x+w*r(),y+h*(.4+r()*.5)]],3,rgba(pal.j,.6));x+=w;}y+=h;row++;}}
export const ST_BLUE={a:'#2f4682',b:'#3d5899',hi:'#5e7dc1',lo:'#22325c',j:'#1a2549'},ST_CORAL={a:'#c9573f',b:'#dd6d50',hi:'#f4a184',lo:'#a8443f',j:'#7a2f3e'},ST_DEEP={a:'#1d2a55',b:'#263768',hi:'#3a5590',lo:'#141d3d',j:'#0f1631'};
// timber facade with lattice windows. lit = window colour rows
export function facade(g,[x0,y0,x1,y1],{base='#223362',storey=360,bay=300,seed=3,glow=1,win='#e8653b',win2='#f4aa84',lit=.75,trim='#16204a'}={}){const r=rng(seed);g.wood([x0,y0,x1,y1],base,{plank:70,seed});
  for(let y=y1-storey;y>y0-storey;y-=storey){for(let x=x0;x<x1;x+=bay){const wx=x+bay*.14,wy=y+storey*.2,ww=bay*.72,wh=storey*.52,on=r()<lit;g.rect(wx-12,wy-12,ww+24,wh+24,trim);
      if(on){g.rect(wx,wy,ww,wh,g.lg(0,wy,0,wy+wh,mix(win,win2,r()*.6),win));g.brush([wx,wy,wx+ww,wy+wh],[win2,'#ffb052','#bb5a4d'],{n:22,len:ww*.5,w:26,ang:PI/2,a:.3,seed:seed+x+y,clip:`M${wx} ${wy}h${ww}v${wh}h${-ww}Z`});
        if(r()<.35){const px=wx+ww*(.25+r()*.5);g.el(px,wy+wh*.55,ww*.1,ww*.12,'#7a2f3e');g.rect(px-ww*.17,wy+wh*.68,ww*.34,wh*.32,'#7a2f3e');}}
      else g.rect(wx,wy,ww,wh,'#141d3d');
      const n=5;for(let i=1;i<n;i++)g.line([[wx+ww*i/n,wy],[wx+ww*i/n,wy+wh]],6,rgba(trim,.95),'butt');for(let i=1;i<3;i++)g.line([[wx,wy+wh*i/3],[wx+ww,wy+wh*i/3]],5,rgba(trim,.9),'butt');
      g.rect(x-10,y,24,storey,trim);g.rect(x+14,y,5,storey,rgba('#5e7dc1',.35));}
    g.rect(x0,y-14,x1-x0,38,trim);g.rect(x0,y-18,x1-x0,6,rgba('#5e7dc1',.5));
    // little tiled eave under every storey
    g.poly([[x0,y+24],[x1,y+24],[x1,y+58],[x0,y+58]],'#101838');for(let x=x0;x<x1;x+=26)g.el(x+13,y+58,12,9,'#1c2750');}}
export function tileRoof(g,x0,x1,yTop,yBot,ov=60,cols=['#18234a','#22325c','#0f1734']){g.poly([[x0+ov*1.6,yTop],[x1-ov*1.6,yTop],[x1+ov,yBot],[x0-ov,yBot]],cols[0]);const n=Math.round((x1-x0)/34);for(let i=0;i<=n;i++){const k=i/n,a=lerp(x0+ov*1.6,x1-ov*1.6,k),b=lerp(x0-ov,x1+ov,k);g.line([[a,yTop],[b,yBot]],13,cols[2],'butt');g.line([[a+6,yTop],[b+7,yBot]],6,rgba('#4864a6',.4),'butt');g.el(b,yBot,12,13,cols[1]);}
  g.rr(x0+ov*1.3,yTop-26,x1-x0-ov*2.6,34,12,cols[1]);g.line([[x0+ov*1.3,yTop-24],[x1-ov*1.3,yTop-24]],5,rgba('#5e7dc1',.7));}
export function sky(g,m,{top='#1b2a5c',mid='#2f4a8c',bot='#5e7dc1',moon,seed=7,clouds=8}={}){g.rect(-m,-m,W+2*m,H+2*m,g.lg(0,-m,0,1100,top,mid,bot));g.brush([-m,-m,W+m,1200],[top,mid,'#3a5aa0','#22325c'],{n:260,len:700,w:90,ang:0,spread:.06,a:.16,seed});
  if(moon){const[x,y,r]=moon;g.glow(x,y,r*3.4,'#8fb0ef',.55);g.el(x,y,r,r,'#c4dcf4');g.brush([x-r,y-r,x+r,y+r],['#9fc0ea','#e4f1fb','#aecbee'],{n:40,len:r*.9,w:r*.22,ang:.5,a:.3,seed:3,clip:`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`});}
  const r=rng(seed+5);for(let i=0;i<clouds;i++){const x=lerp(-m,W+m,r()),y=lerp(-200,820,r()),w=260+r()*520;for(let k=0;k<5;k++)g.soft(x+(r()-.5)*w,y+(r()-.5)*36,w*(.3+r()*.4),12+r()*20,r()<.5?'#6c86c4':'#26386e',.22,18);}
  for(let i=0;i<40;i++)g.el(lerp(-m,W+m,r()),lerp(-m,500,r()),1.4+r()*1.6,1.4+r()*1.6,rgba('#dfe8ff',.3+r()*.5));}
// paper lantern (painted, glowing)
export function lantern(g,x,y,rx,ry,txt,{col='#e8653b',hot='#ffd08a',tcol='#5a1620',cap='#141a34'}={}){const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,7);g._f(p,g.rg(x-rx*.1,y+ry*.1,rx*.1,ry*1.15,hot,'#f79a62',col,'#a83a3c'));g.clip(p,q=>{for(let i=-6;i<=6;i++)q.curve(`M${x-rx} ${y+i*ry/6.5}Q${x} ${y+i*ry/6.5+ry*.09} ${x+rx} ${y+i*ry/6.5}`,rx*.018+1,rgba('#8a2b34',.5));q.rect(x+rx*.55,y-ry,rx,2*ry,rgba('#8a2b44',.28));if(txt)q.text(txt,x,y+ry*.04,rx*1.15,tcol,{font:KJ,weight:900});});
  g.rr(x-rx*.45,y-ry*1.1,rx*.9,ry*.17,5,cap);g.rr(x-rx*.42,y+ry*.94,rx*.84,ry*.15,5,cap);g.line([[x-rx*.42,y-ry*1.08],[x+rx*.42,y-ry*1.08]],3,rgba('#d8a63a',.8));}
export const poly2=(pts)=>'M'+pts.map(p=>p.join(' ')).join('L')+'Z';
// cartoon puff cluster in the M1 manner: chalky white, no ink, lilac underside
export function puff(g,x,y,r,k,seed=1){if(k<=0||k>=1)return;const R=rng(seed),s=r*(k<.25?outBack(k/.25,1.2):1-.75*prog(k,.35,1));const n=5;for(let pass=0;pass<2;pass++)for(let i=0;i<n;i++){const q=R0(seed,i),a=q[0]*6.28,d=s*(.35+.55*q[1])*(1+k*.9),rr=s*(.42+.36*q[2])*(1-.45*k);g.el(x+Math.cos(a)*d+(pass?-rr*.10:0),y+Math.sin(a)*d*.8+(pass?-rr*.12:0),rr,rr*.94,pass?'#d3d2de':'#9d9ac2');}}
export const R0=(s,i)=>{const r=rng(s*131+i*977+7);return[r(),r(),r(),r()];};
// shock wave through a face: the head is rendered once and re-laid in thin rows, so eyes, cheeks and jaw can swell separately
export function warpHead(g,e,h,draw){const m=g.c.getTransform(),k=Math.hypot(m.a,m.b),X0=-230,Y0=-340,WW=460,HH=600,o=document.createElement('canvas');o.width=Math.ceil(WW*k);o.height=Math.ceil(HH*k);const oc=o.getContext('2d');oc.setTransform(k,0,0,k,-X0*k,-Y0*k);draw(new Pen(oc,o));
  const G=(y,c,w)=>Math.exp(-Math.pow((y-c)/w,2)),st=y=>1+e*(.46*G(y,-14,30)+.40*G(y,128,48)),dec=Math.exp(-Math.max(0,h)*5),N=150,dy=HH/N;let acc=0,A=0;const ys=[];for(let i=0;i<N;i++){const y=Y0+i*dy;if(y<=40)A=acc;ys.push(acc);acc+=dy*st(y+dy/2);}
  for(let i=0;i<N;i++){const y=Y0+(i+.5)*dy,q=dy*st(y),xs=1+e*(.17*G(y,-14,34)+.13*G(y,62,30)-.05*G(y,128,40)),xo=e*(-20*G(y,120,55)-7*G(y,40,40))+13*dec*Math.sin(y*.05-h*52)*G(y,60,120);g.c.drawImage(o,0,i*dy*k,o.width,dy*k,X0*xs+xo,40+ys[i]-A,WW*xs,q+.9/k);}}
export function drop(g,x,y,vx,vy,r,col='#e4e3ea'){if(r<=0)return;const a=Math.atan2(vy,vx),l=r*(2+Math.min(2,Math.hypot(vx,vy)/900));g.at(x,y,q=>{q.path(`M${-l} 0Q${-l*.3} ${-r*.9} 0 ${-r}A${r} ${r} 0 0 1 0 ${r}Q${-l*.3} ${r*.9} ${-l} 0Z`,col);},{rot:a});}
// place a layer that is authored in FINAL screen pixels of a given camera framing, plane z=0
export const mag=c=>(c.zoom||1)*D/(D-(c.push||0));
export function pin(c,sx,sy){const m=mag(c);return{x:W/2+c.x+(sx-W/2)/m,y:H/2+c.y+(sy-H/2)/m,sx:1/m,sy:1/m};}
export const camAt=(c,x,y,X,Y)=>({...c,x:x-W/2-(X-W/2)/mag(c),y:y-H/2-(Y-H/2)/mag(c)}); // world point (x,y) at z=0 appears at screen X,Y
export const camLerp=(sh,t,ks)=>{const f=(k,e)=>kf(t,ks.map(([a,c])=>[a,c[k]??(k==='zoom'?1:0)]),e);const S=kf(t,ks.map(([a,c])=>[a,Math.log(mag(c))]));for(const k of['zoom','rot'])sh.cam[k]=f(k);
  // interpolate in log-magnification so the burst has constant perceived acceleration; x,y follow 1/m so the target does not swim
  let i=0;while(i<ks.length-2&&t>ks[i+1][0])i++;const[a,A]=ks[i],[b,B]=ks[Math.min(i+1,ks.length-1)],mA=mag(A),mB=mag(B),m=Math.exp(S);sh.cam.push=D-D*(sh.cam.zoom)/m;const q=Math.abs(mA-mB)<.02?ease(prog(t,a,b)):clamp((1/m-1/mA)/(1/mB-1/mA));sh.cam.x=lerp(A.x,B.x,q);sh.cam.y=lerp(A.y,B.y,q);};
export const noise=(t,s=0)=>Math.sin(t*13.1+s)*.5+Math.sin(t*23.7+s*2.3)*.3+Math.sin(t*41.3+s*1.7)*.2;
// mouth shapes: list of [t,open]
export const lips=(t,L)=>{let v=0;for(const[a,o]of L){if(t>=a)v=o;}let n=0;for(const[a,o]of L)if(t>=a-.035&&t<a)n=o,v=(v+n)/2;return v;};
// ================================================================ SHOT 1
// raw timber splinter
export const shard=(g,x,y,l,w,rot,c='#c98a5a')=>g.at(x,y,q=>q.cel(`M${-l/2} ${-w*.2}L${-l*.2} ${-w/2}L${l*.35} ${-w*.42}L${l/2} ${w*.1}L${l*.1} ${w/2}L${-l*.3} ${w*.36}Z`,c,{w:5,sh:[[`M${-l/2} 0L${l/2} ${w*.05}L${l*.1} ${w/2}L${-l*.3} ${w*.4}Z`,'#8d4a45']],lines:[[`M${-l*.3} ${-w*.1}L${l*.25} ${-w*.1}`,3]]}),{rot});
// the 定価 board, authored in close-up pixels; half: 0 whole, 1 left piece, 2 right piece
export function board(g,half=0){const crack=half===1?'M-150 -240L30 -240L-14 -170L22 -96L-30 -20L16 60L-24 130L10 200L-150 200Z':half===2?'M150 -240L30 -240L-14 -170L22 -96L-30 -20L16 60L-24 130L10 200L150 200Z':'M-150 -240H150V200H-150Z';
  if(!half){g.cel('M-26 180H26V900H-26Z','#a8653f',{w:8,sh:[['M-26 180H-2V900H-26Z','#5b3a55']]});}
  g.cel(crack,'#e0a878',{w:10,sh:[['M-150 -240H-70L-10 200H-150Z','#8b84b8']],lines:[['M-120 -200Q-60 -190 60 -204',3],['M-130 120Q0 132 120 116',3],['M-40 160Q40 168 130 158',3],['M80 -220L84 -120',3]],fn:q=>{q.text('定',0,-112,176,'#0b0a10',{font:KJ,weight:900});q.text('価',0,76,176,'#0b0a10',{font:KJ,weight:900});q.ticks(null,[-150,-240,150,200],{n:26,seed:4,ang:0,spread:.15,len:26,w:3,col:'#7a4636',a:.6});}});
  if(!half||half===1)g.cel('M-190 -262L0 -330L0 -286L-184 -226Z','#7f4a48',{w:8});if(!half||half===2)g.cel('M190 -262L0 -330L0 -286L184 -226Z','#c86a48',{w:8});}
// GIGANTIC fist + forearm, close-up pixels, back of the hand towards us. Drawn along +x (arm) and then turned: origin = middle of the knuckle row
export function bigFist(g){const SK='#d9705c',SH='#8f3b34',HOT='#ee8a6a',RO='#b34a2c';
  g.at(0,0,q=>{
    // sleeve: black plum, gold coins, brocade hem
    q.cel('M470 -330C700 -400 1000 -470 1500 -520V560C1100 520 760 430 480 330C430 200 420 -160 470 -330Z','#4a1f3a',{w:13,sh:[['M430 60C700 120 1100 160 1500 170V600H430Z','#230f22']],lines:[['M560 -60C760 -90 960 -80 1300 -120',7],['M540 120C760 170 960 220 1300 260',7],['M600 -250C760 -290 860 -290 1000 -320',5],['M560 250Q640 270 760 320',5]],fn:h=>{for(const[x,y,r]of[[690,-210,92],[960,-330,92],[900,-60,92],[700,60,80],[950,220,92],[1220,-190,92],[1210,90,92],[720,280,70],[1180,370,86]]){const lo=y>90;h.el(x,y,r,r,lo?'#a8641f':'#e2a93a',0,'#5d3d1c',8);h.el(x,y,r*.74,r*.74,null,0,'#5d3d1c',5);h.rect(x-r*.22,y-r*.22,r*.44,r*.44,'#4a1f3a',INK,4);}h.ticks(null,[500,-400,1400,500],{n:50,seed:6,len:26,w:4,ang:.3,col:'#7a3046',a:.5});}});
    q.cel('M440 -350C500 -366 540 -370 566 -368C520 -150 526 150 590 356C540 362 500 350 456 338C396 150 390 -150 440 -350Z','#e2a93a',{w:11,sh:[['M400 70C460 90 520 96 560 90L620 370H430Z','#a8641f']],lines:[...[-290,-210,-130,-50,30,110,190,270].map(y=>[`M${446-Math.abs(y+0)*.0} ${y}L${520} ${y+14}`,4])],fn:h=>{for(let y=-320;y<340;y+=82)h.el(488,y+26,17,24,null,0,'#7a5a20',5);}});
    // white cuff
    q.cel('M330 -236C380 -262 430 -276 470 -280C426 -120 430 120 484 286C430 284 380 262 334 236C300 100 296 -100 330 -236Z','#f3dcd2',{w:11,sh:[['M300 50C360 74 410 80 440 78L500 300H330Z','#b89ab8']],lines:[['M390 -230C356 -90 360 80 400 236',5],['M430 -120C416 -40 420 40 436 110',4]]});
    // back of the hand
    q.cel('M-30 -262C60 -290 220 -258 356 -200C334 -70 336 80 360 208C240 268 90 300 -20 276C-70 150 -80 -150 -30 -262Z',SK,{w:13,sh:[['M-140 120C40 172 220 160 384 84V340H-140Z',SH]],rim:{col:'#ffb07c',dx:4,dy:18},
      lines:[['M40 -176C120 -160 180 -146 250 -130',7],['M36 -52C120 -46 180 -40 262 -34',7],['M40 78C120 74 190 68 256 62',6],['M306 -150C292 -60 294 60 316 160',5]],
      fn:h=>{h.curve('M340 -90C260 -110 230 -60 180 -100C140 -126 110 -94 80 -116',13,RO);h.curve('M236 -84C200 -24 160 -20 120 12',10,RO);h.ticks(null,[80,-210,330,80],{n:46,seed:8,ang:.4,spread:.5,len:24,w:4,a:.85});}});
    // clenched fingers: knuckle dome, foreshortened first joint, second joint turned under (dark)
    const F=[[-206,122,-214,-6],[-80,136,-244,-26],[58,138,-240,-22],[190,128,-206,0]];
    for(const i of[3,0,2,1]){const[y,h,xe,xk]=F[i],a=y-h/2-5,b=y+h/2+5,up=i<2;
      q.cel(`M${xk+30} ${a+8}C${xk-40} ${a-10} ${xe+60} ${a-2} ${xe+18} ${a+14}C${xe-16} ${a+34} ${xe-18} ${b-34} ${xe+18} ${b-10}C${xe+70} ${b+6} ${xk-30} ${b+8} ${xk+30} ${b-6}C${xk+66} ${b-40} ${xk+66} ${a+42} ${xk+30} ${a+8}Z`,up?HOT:SK,{w:13,sh:[[`M${xe-40} ${a-20}H${xe+56}C${xe+40} ${y-20} ${xe+40} ${y+24} ${xe+62} ${b+20}H${xe-40}Z`,up?'#a9524a':'#74384a'],[`M${xe} ${y+h*.2}C${xe+80} ${y+h*.34} ${xk-20} ${y+h*.34} ${xk+80} ${y+h*.12}V${b+20}H${xe}Z`,up?'#c0654c':SH]],
        lines:[[`M${xk+22} ${a+30}C${xk+2} ${y-14} ${xk+2} ${y+14} ${xk+20} ${b-34}`,8],[`M${xk-8} ${a+42}C${xk-22} ${y-10} ${xk-22} ${y+8} ${xk-10} ${b-48}`,5],[`M${xe+58} ${a+16}C${xe+44} ${y-14} ${xe+44} ${y+14} ${xe+60} ${b-16}`,7]]});
      q.taper([xe+84,a+22],[(xe+xk)/2+20,a+12],[xk-20,a+26],3,13,3,'#ffd9b0');q.el(xk+26,y-12,13,26,up?'#ffcfa6':'#ee8a6a');}
    // thumb locked across the fingers
    q.at(250,226,z=>z.at(-250,-226,q=>{q.cel('M300 214C250 300 120 344 -40 334C-150 330 -214 296 -212 254C-210 212 -160 196 -96 204C10 214 120 210 196 160Z',SK,{w:13,sh:[['M-230 276C-100 316 100 300 300 206V360H-230Z',SH]],lines:[['M-40 226Q-58 254 -44 286',6],['M-20 228Q-36 252 -24 278',5],['M150 206Q160 230 186 236',5]]});q.cel('M-200 250C-190 222 -150 212 -116 222C-104 246 -118 276 -146 288C-178 292 -204 274 -200 250Z','#e9b190',{w:7});}),{rot:.2});
  },{rot:-.86});}
export function sA(dur){const s=new Shot(),Y=1500,ZN=1600;s.bg='#1b2850';
  // --- camera framings (world: merchant 500 px tall at x 270, giant 1150 px at x 690)
  const MS=500/860,MX=262,GX=722,GS=1370/1500;
  const F1=camAt({push:1690},MX,1052,420,640),F1b=camAt({push:1715},MX+5,1052,430,650),F2=camAt({push:-60},540,1000,540,905),F2b=camAt({push:70},548,1000,540,905),F3=camAt({push:1560},GX-20,470,540,730),F3b=camAt({push:1610},GX-20,470,540,745);
  // --- painted set
  s.full({z:-7000,margin:1000,res:.45,blur:3,draw:g=>sky(g,1000,{moon:[330,150,150]})});
  s.full({z:-4600,margin:900,res:.4,blur:5,draw:g=>{const r=rng(4);for(let i=0;i<9;i++){const x=-800+i*300,w=330+r()*160,y=760+r()*90-(i%3)*60;g.rect(x+20,y,w-40,500,'#1a2752');tileRoof(g,x,x+w,y-90,y,40,['#1b2856','#2a3f78','#152046']);for(let k=0;k<3;k++)if(r()<.6)g.rect(x+50+k*90,y+40,46,60,'#d9694a');}g.rect(-900,1000,3000,1200,'#22325c');for(let i=0;i<16;i++)g.soft(-600+i*150,920+r()*70,300,40,'#6c86c4',.3,30);}});
  s.ground({y:Y,zn:ZN,zf:-5200,w:5200,res:.6,draw:g=>{const L=ZN+5200,b=[-2600,0,2600,L];stones(g,b,ST_BLUE,{seed:3});const G=(X,Z)=>[X,ZN-Z];
      const lit=poly2([G(2600,900),G(330,760),G(-60,120),G(-420,-420),G(-120,-560),G(330,-1500),G(420,-5200),G(2600,-5200)]);g.clip(new Path2D(lit),q=>stones(q,b,ST_CORAL,{seed:3}));
      // hard shadows thrown away from the lantern side
      const sh=new Path2D();sh.addPath(new Path2D(poly2([G(300,70),G(-20,110),G(-420,340),G(-1300,560),G(-1500,300),G(-520,60),G(-60,-60),G(120,-90)])));sh.addPath(new Path2D(poly2([G(-255,20),G(-300,-14),G(-900,-150),G(-1000,-60)])));sh.addPath(new Path2D(poly2([G(-40,-600),G(130,-660),G(-300,-900),G(-420,-820)])));sh.addPath(new Path2D(poly2([G(330,-800),G(500,-860),G(60,-1100),G(-60,-1040)])));g.clip(sh,q=>stones(q,b,ST_DEEP,{seed:3}));
      g.line([G(330,760),G(-60,120),G(-420,-420)],7,rgba('#ffc09a',.55));const r=rng(2);for(let i=0;i<90;i++){const x=lerp(-1200,1400,r()),y=lerp(300,3600,r());g.line([[x,y],[x+20+r()*50,y+6]],4,rgba('#141d3d',.7));}}});
  // left row of low shops (true perspective wall)
  s.layer({x:540-820,y:Y,z:0,ry:PI/2,box:[560,-900,5200,0],res:.3,blur:3,draw:g=>{facade(g,[560,-520,5200,0],{storey:520,bay:360,seed:9,lit:.35,base:'#263a72',win:'#bb5a4d',win2:'#e17f77'});g.poly([[500,-760],[5200,-760],[5200,-500],[500,-470]],'#152046');for(let x=560;x<5200;x+=40)g.line([[x,-750],[x,-480]],12,rgba('#2e4276',.8),'butt');g.rect(500,-790,4700,36,'#2e4276');}});
  // right: the colossal merchant house, coral windows, hanging signs
  s.layer({x:540+640,y:Y,z:0,ry:-PI/2,box:[-5200,-2900,1500,0],res:.3,blur:3,draw:g=>{facade(g,[-5200,-2900,1500,0],{storey:470,bay:330,seed:5,lit:.8,base:'#2b3565',win:'#ca533c',win2:'#f4aa84',trim:'#1c2146'});g.path('M-5200 -430H1500V0H-5200Z',rgba('#e8653b',.34));}});
  for(const[z,x,y,h]of[[-2600,770,560,300],[-1500,880,330,420]])s.layer({x,y,z,box:[-110,-60,110,h+20],res:.6,blur:4,draw:g=>{g.rect(-90,-40,180,16,'#101838');g.rr(-70,0,140,h,8,'#3b1f36','#c4902f',8);g.text('大',0,h*.28,100,'#d8a63a',{font:KJ,weight:900});g.text('店',0,h*.66,100,'#d8a63a',{font:KJ,weight:900});g.rect(44,0,26,h,rgba('#ff9a5c',.5));}});
  // his own shop, front on, behind him
  s.layer({x:40,y:960+540*D/(D+560),z:-560,box:[-620,-900,520,10],res:.62,blur:4,draw:g=>{g.wood([-560,-560,470,0],'#2a3f7a',{plank:64,seed:6});g.rect(-240,-430,480,430,'#7a2f3e');g.rect(-240,-430,480,430,g.lg(0,-430,0,0,'#f4aa84','#d9694a','#7a3a4c'));g.brush([-240,-430,240,0],['#ffb052','#e8653b','#a8443f'],{n:60,len:180,w:30,ang:PI/2,a:.25,seed:5});for(const x of[-150,-60,60,150])g.line([[x,-300],[x,0]],7,'#5b2a40');g.line([[-240,-190],[240,-190]],7,'#5b2a40');
      for(let i=0;i<4;i++){const x=-250+i*126;g.path(`M${x} -452L${x+118} -452L${x+114} ${-250+(i%2)*8}Q${x+60} -240 ${x+5} -252Z`,i%2?'#2c4486':'#30498e');g.line([[x+40,-440],[x+36,-260]],5,rgba('#1b2850',.6));}g.at(0,-352,q=>mark(q,52,'#e8653b'));
      g.rect(-560,-560,34,560,'#16204a');g.rect(436,-560,34,560,'#1c2652');g.rect(464,-560,8,560,'#e8653b');g.rect(-262,-452,20,452,'#16204a');g.rect(242,-452,22,452,'#1c2652');g.rect(262,-452,6,452,'#d9694a');g.rect(-560,-470,1030,22,'#16204a');
      g.path('M262 -560L470 -560V0H330Z',rgba('#e8653b',.55));tileRoof(g,-590,490,-740,-560,40);g.rect(-600,-556,1100,16,'#0f1734');}});
  // rich rivals, dark, rim-lit, each with a lantern
  const gy=z=>960+540*D/(D-z);
  const rv=(x,z,h,P,flip)=>s.layer({x,y:gy(z)+4,z,box:[-h*.42,-h*1.14,h*.42,10],res:.8,blur:1.8,draw:g=>g.at(0,0,q=>giant(q,{view:'3q',light:'splitL',dark:.8,darkCol:'#141a3c',rim:{col:'#ff9a5c',dx:flip<0?12:-12,dy:4},...P}),{sx:h/1500*flip,sy:h/1500})});
  const R1=rv(392,-760,930,{expr:'smile',armR:[300,-700],handR:'grip',armL:[-300,-560]},1),R2=rv(1035,-900,960,{expr:'angry',armR:[300,-700],handR:'grip'},-1);
  const lant=(x,y,z,r,txt,bl,o={})=>s.layer({x,y,z,box:[-r*1.5,-r*2.6,r*1.5,r*1.7],res:o.res||.8,blur:bl,draw:g=>{g.line([[0,-r*2.6],[0,-r*1.2]],r*.06,'#0f1734');lantern(g,0,0,r,r*1.24,txt);}});
  const glw=(x,y,z,r,a,col='#ff8a4a')=>s.layer({x,y,z,box:[-r,-r,r,r],res:.12,add:true,draw:g=>g.glow(0,0,r,col,a)});
  const L1=lant(372,860,-740,62,'',3),L2=lant(905,880,-880,66,'',3);glw(372,860,-740,330,.5);glw(905,880,-880,360,.5);glw(1080,700,-1200,1100,.2,'#e8653b');
  s.full({z:-380,margin:500,res:.2,blur:20,draw:g=>{for(let i=0;i<9;i++)g.soft(-300+i*220,1330+(i%2)*40,320,44,i<4?'#5e7dc1':'#f0906c',.26,30);}});
  // --- giant, wide
  const mouth=t=>lips(t,[[4.15,.45],[4.24,.75],[4.33,.3],[4.42,.62],[4.51,.2],[4.6,.7],[4.7,.95],[4.8,.35],[4.88,.85],[4.98,.55],[5.07,.95],[5.17,.3],[5.24,.7],[5.33,.4],[5.42,1],[5.62,.9],[5.72,.55],[5.8,.25]]);
  let WR0=[470,-470];const T0=34/24-.001; // wrist (figure units) that puts the drawn fist exactly on the big close-up fist at the swap
  const giantP=t=>({view:'3q',expr:['angry','smile',.46*(ease(prog(t,2.1,2.3))-ease(prog(t,3.35,3.6)))],t,light:'splitL',mouth:0,look:[.7,.7],handL:'fist',handR:t>2.46?'point':'fist',rotR:t>2.46?1.25:t<1.9?kf(t,[[T0,.86],[1.9,1.3]]):undefined,
     armR:kf(t,[[T0+.02,WR0],[1.84,[418,-835]],[2.0,[400,-790]],[2.28,[392,-776]],[2.44,[352,-850]],[2.62,[404,-800]],[2.95,[396,-806]],[3.05,[412,-782]],[3.2,[398,-804]]]),armL:[-330,-600],bow:.2,lag:26*Math.exp(-Math.max(0,t-1.9)*3)*Math.cos((t-1.9)*9)});
  const lean=t=>kf(t,[[0,.16],[1.9,.16],[2.4,.0],[2.66,.085],[3.3,.10]]);
  const GW=s.layer({x:GX,y:Y+16,z:-60,sx:GS,sy:GS,box:[-760,-1660,760,60],anim:true,rx:-.30,res:.86,draw:(g,t)=>{g.at(0,0,q=>giant(q,giantP(t)),{sx:-1,sy:1,rot:-lean(t)});}});
  // --- merchant (one placement, two levels of detail)
  const hit=.42,mP=t=>{const h=t-hit;return{view:'3q',light:'split',t:t+(h>0?Math.min(h,1.2)*1.5:0),expr:h<-.02?'calm':h<2.1?'shock':'angry',mouth:h<0?0:h<1.4?.9-.25*prog(h,.3,1.3):.1,look:h<-.1?[.5,.4]:h<1.3?[.8,.5]:[.8,-.7],armR:h<0?[150,-470-24*(1-outBack(prog(t,0,.2)))]:kf(h,[[0,[150,-470]],[.12,[230,-690]],[.4,[180,-640]],[1.6,[120,-430]]],outCubic),armL:h<0?[-60,-440]:kf(h,[[0,[-60,-440]],[.12,[-270,-650]],[.45,[-220,-600]],[1.6,[-130,-420]]],outCubic),handR:h<0?'grip':'open',handL:'open',blow:h<0?0:1.35*outCubic(prog(h,0,.1))*Math.exp(-h*1.5)*(1+.12*Math.sin(h*34)),lag:h<0?0:-46*Math.exp(-h*2)*(1+.3*Math.sin(h*26)),blink:t>.12&&t<.2?1:0};};
  const mAct=t=>{const h=t-hit;if(h<0){const a=prog(h,-.13,-.02);return{dx:0,dy:-4*a,rot:-.012*a,sx:1,sy:1};}const w=Math.exp(-h*5.5)*Math.cos(h*30),k=outCubic(prog(h,0,.14)),back=ease(prog(h,1.4,2));return{dx:-6*k*(1-back),dy:-10*k*(1-back)*Math.exp(-h*2),rot:(-.07*k+.04*w)*(1-back),sx:1+.13*w,sy:1-.17*w};};
  const drawM=(g,t)=>{const a=mAct(t),h=t-hit;g.at(a.dx/MS,a.dy/MS,q=>{const Q=mP(t);merchant(q,Q);if(h>=0&&h<1.3){const e=outBack(prog(h,0,.13),2.6)*(1-ease(prog(h,.8,1.25)));q.at(8,-776-26*e,z=>warpHead(z,e,h,w=>merchantHead(w,{...Q,neck:false})),{sx:.33*(1+.10*e+.05*Math.cos(h*36)*Math.exp(-h*4)),sy:.33*(1+.12*e-.07*Math.cos(h*36)*Math.exp(-h*4)),rot:-.10*e+.03*Math.sin(h*44)*Math.exp(-h*2.4)});}},{rot:a.rot,sx:a.sx,sy:a.sy});};
  const MH=s.layer({x:MX,y:Y,z:0,sx:MS,sy:MS,box:[-330,-1000,330,-240],anim:true,res:2.2,draw:drawM});
  const ML=s.layer({x:MX,y:Y,z:0,sx:MS,sy:MS,box:[-420,-1040,420,30],anim:true,res:.95,draw:drawM});
  // while it lifts, his hand passes IN FRONT of the merchant (sleeve stays behind)
  const GH=s.layer({x:GX,y:Y+16,z:-60,sx:GS,sy:GS,box:[-700,-1150,120,-250],anim:true,rx:-.30,res:.86,draw:(g,t)=>{const P=giantP(t),a=-lean(t),k=prog(t,1.58,1.86),go=light=>g.at(0,0,q=>q.at(P.armR[0],P.armR[1],h=>hand(h,{who:'giant',pose:'fist',light,size:195,rot:P.rotR})),{sx:-1,sy:1,rot:a});
      const X=-P.armR[0]*Math.cos(a)-P.armR[1]*Math.sin(a);if(k>0)go('blue');if(k<1)g.clip(new Path2D(`M${X-170+k*340} -1200L900 -1200V0H${X-230+k*340}Z`),()=>go('coral'));}});
  // --- sign, fist, wreck: authored in the pixels of F1
  const SX=770,SY=1130,cp=(o,x=SX,y=SY)=>s.layer({...pin(F1,x,y),...o});
  const SG=cp({box:[-230,-370,230,920],res:.8,draw:g=>board(g)});
  const halves=[1,2].map(h=>cp({box:[-230,-350,230,240],res:.8,draw:g=>board(g,h)}));
  const FS=cp({box:[-440,-1160,1280,480],res:.9,draw:g=>bigFist(g)});
  const PF=cp({box:[-900,-1150,560,620],res:.62,anim:true,draw:(g,t)=>{const h=t-hit;if(h<0)return;
      if(h<.1){const k=h/.1;g.at(-90,-10,q=>{const r=rng(9);for(let i=0;i<18;i++){const a=i/18*6.28+r()*.2,r0=190+k*180,l=(250+r()*330)*(1-k*.4),w=30*(1-k*.7);q.poly([[Math.cos(a-.03)*r0,Math.sin(a-.03)*r0],[Math.cos(a)*(r0+l),Math.sin(a)*(r0+l)],[Math.cos(a+.03)*r0,Math.sin(a+.03)*r0]],'#e8e6ea');}});}
      // nothing may cross his face: pieces slide around an ellipse that follows the head
      const away=(x,y,r=0)=>{const cx=-500,cy=-565,rx=225+r,ry=315+r,q=Math.hypot((x-cx)/rx,(y-cy)/ry);return q>=1?[x,y]:[cx+(x-cx)/Math.max(q,.05),cy+(y-cy)/Math.max(q,.05)];};
      const c=outCubic(prog(h,0,.55)),P=[[-120,-160,-90,-520,120,1],[-60,-170,-60,-700,140,2],[-270,60,-640,-60,104,3],[60,-230,150,-560,96,4],[-240,90,-620,60,110,5],[-210,180,-470,330,120,6],[160,220,330,360,110,7],[0,260,-40,420,130,8],[-400,-900,-380,-1010,92,9],[-500,-890,-560,-970,70,10]];
      for(const[x0,y0,x1,y1,r,sd]of P)puff(g,...(sd>8?[lerp(x0,x1,c),lerp(y0,y1,c)-h*40]:away(lerp(x0,x1,c),lerp(y0,y1,c)-h*40,r*.8)),r,prog(h,sd>8?.10:0,1.15+R0(sd,1)[0]*.35),sd);
      const r=rng(12);for(let i=0;i<24;i++){const a=-PI*(.05+r()*.95)-.1,v=700+r()*1000,x=-120+Math.cos(a)*(250+v*h*Math.exp(-h*.9)),y=-60+Math.sin(a)*(220+v*h*Math.exp(-h*.9))+900*h*h,vy=Math.sin(a)*v+1800*h;if(h<1.1)drop(g,...away(x,y,14),Math.cos(a)*v,vy,(7+r()*13)*(1-h*.6));}
      for(let i=0;i<17;i++){const a=-PI*r()*1.1+.1,v=600+r()*1300,x=-90+Math.cos(a)*(300+v*h),y=0+Math.sin(a)*(260+v*h)+1500*h*h,l=60+r()*150;shard(g,...away(x,y,l*.5),l,18+r()*26,r()*6+h*(8+r()*16)*(r()<.5?-1:1),['#d99a68','#c98a5a','#b0708a'][i%3]);}}});
  // wreck of the sign on the ground in the wide framing
  const WR=s.layer({x:352,y:Y+6,z:40,box:[-120,-60,120,30],res:1.6,draw:g=>{g.path('M-90 10L70 16L96 6L-60 -4Z',rgba('#101838',.6));for(const[x,y,l,w,q]of[[-50,-8,90,17,.2],[10,-16,80,16,-.5],[40,2,100,16,.1],[-10,8,70,14,-.15],[70,-14,54,12,.9]])shard(g,x,y,l,w,q);g.at(8,-26,q=>board(q,2),{s:.13,rot:1.2});}});
  // foreground crossing the lens on the pull-back
  const FG=lant(1010,170,420,150,'大',9,{res:.6});glw(1010,170,420,620,.34);
  s.layer({x:-40,y:900,z:620,box:[-120,-1500,120,1500],res:.25,blur:14,draw:g=>{g.rect(-80,-1500,150,3000,'#0f1734');g.rect(62,-1500,10,3000,'#7a3a4c');}});
  // --- F3: the giant leans down over him, authored in the pixels of F3
  const fx=(o,x,y)=>s.layer({...pin(F3,x,y),...o});
  const BG3=fx({box:[-3200,-3600,3200,3600],res:.1,blur:16,draw:g=>{g.rect(-3200,-3600,3300,7200,'#22325c');g.rect(100,-3600,3100,7200,'#d9623f');g.rect(-900,-1300,1800,2600,g.lg(-900,0,900,0,'#22325c','#2e4276','#a94f4e','#e8653b'));g.brush([-900,-1300,900,1300],['#305398','#1b2850','#5e7dc1'],{n:50,len:700,w:120,ang:1.3,a:.2,seed:2,clip:'M-900 -1300H60L-120 1300H-900Z'});g.brush([0,-1300,900,1300],['#f4aa84','#ca533c','#ffb052'],{n:46,len:600,w:110,ang:1.45,a:.24,seed:4});for(let i=0;i<4;i++){g.rect(300+i*170,-1300,26,2600,rgba('#5a2440',.7));}}},540,960);
  const shout=t=>{const m=mouth(t);return{m,sh:(t>4.12&&t<5.75?1:.25)*(0.4+m)};};
  const dGF=(g,t)=>{g.rect(-1500,1700,3000,1500,'#3a1830');const{m,sh}=shout(t),n=noise(t,1)*sh,HS=2.7;
      g.at(6*n,60+8*noise(t,4)*sh-14*m,q=>giantHead(q,{bust:true,view:'front',expr:t<4.02?'angry':'shout',mouth:m,look:[-.1,.75],t,light:'split',tilt:.03+.02*noise(t*.4,2)*sh}),{s:HS,rot:-.05+.012*n});};
  const GL3=fx({box:[-1450,-1000,1450,3100],anim:true,res:.36,draw:dGF},540,560),GF=fx({box:[-620,-700,620,1480],anim:true,res:.8,draw:dGF},540,560);
  const SP=fx({box:[-560,-300,560,900],anim:true,res:.6,draw:(g,t)=>{const beats=[4.17,4.44,4.7,5.07,5.42];for(let b=0;b<beats.length;b++){const h=t-beats[b];if(h<0||h>.6)continue;const r=rng(b*7+3);for(let i=0;i<9;i++){const a=PI*(.12+.76*r()),v=700+r()*900,x=Math.cos(a)*(250+v*h*1.05),y=60+Math.sin(a)*(170+v*h*.55)+700*h*h;drop(g,x,y,Math.cos(a)*v,Math.sin(a)*v*.55+1400*h,(5+r()*11)*(1-h*1.5));}}}},540,1000);
  // tiny merchant from the back in front of the giant's chest
  const MB=fx({box:[-330,-960,330,20],sx:pin(F3,0,0).sx*.8,sy:pin(F3,0,0).sy*.8,anim:true,res:.9,draw:(g,t)=>{const m=mouth(t);g.at(0,0,q=>merchant(q,{view:'back',light:'split',expr:'calm',t:t*1.3,armL:[-120,-400],armR:[120,-400],handL:'fist',handR:'fist',tilt:-.06,blow:t>4.1?m*.7:0}),{rot:-.012*m});}},250,1905);
  
  const CK=[[0,F1],[1.12,F1b],[1.92,F2],[3.38,F2b],[4.1,F3],[5.84,F3b]];
  {camLerp(s,34/24,CK);const c=s.cam,M=mag(c),b=pin(F1,SX,SY),mf=mag(F1),fx0=W/2+(b.x-10/mf-W/2-c.x)*M,fy0=H/2+(b.y+30/mf-H/2-c.y)*M,rx=-.30,k=(D+60)/D,cs=Math.cos(rx),sn=Math.sin(rx),px=(GX-W/2)*k,py=(H/2-Y-16)*k,q=H/2-fy0;
    const u=(q*(D-c.push+60)-(py+c.y)*D)/(cs*D+q*sn),d=D-c.push+60-u*sn,X=((fx0-W/2)*d/D+c.x-px)/(GS*k),Yy=-u/(GS*k),a=-lean(34/24),x1=X*Math.cos(a)+Yy*Math.sin(a),y1=-X*Math.sin(a)+Yy*Math.cos(a);WR0=[-x1-Math.cos(.86)*70,y1-Math.sin(.86)*70];}
  s.upd=t=>{const drift=t;camLerp(s,t,CK);
    // small idle drift + impact shake
    s.cam.x+=Math.sin(t*1.1)*2/ (mag(s.cam));const h=t-hit;if(h>=0&&h<.5){const a=26*Math.exp(-h*9)/mag(s.cam);s.cam.x+=a*Math.cos(h*85);s.cam.y+=a*1.2*Math.sin(h*70+1.2);s.cam.rot=.018*Math.exp(-h*8)*Math.cos(h*60);}else s.cam.rot=kf(t,[[1.12,0],[1.9,-.012],[3.4,0],[4.1,-.03],[5.8,-.05]]);
    for(const L of[R1,R2,L1,L2])L.alpha=t>=T0&&t<3.77?1:0;if(t>4.1){const{m,sh}=shout(t),a=5*sh/mag(s.cam);s.cam.x+=a*noise(t*1.6,3);s.cam.y+=a*noise(t*1.7,8);}
    const cl=t<1.55,f3=t>3.76;MH.alpha=cl?1:0;ML.alpha=!cl&&!f3?1:0;GW.alpha=t>=T0&&!f3?1:0;GH.alpha=t>=T0&&t<1.88?1:0;WR.alpha=t>1.5&&!f3?1:0;
    BG3.alpha=f3?1:0;MB.alpha=t>=3.95?1:0;{const q=pin(s.cam,212,2025+(1-outBack(prog(t,3.95,4.25),1.1))*760);MB.x=q.x;MB.y=q.y;MB.sx=q.sx*.8;MB.sy=q.sy*.8;}GL3.alpha=f3&&(t<4.04||t>5.6)?1:0;GF.alpha=t>=4.04&&t<=5.6?1:0;SP.alpha=f3&&t>4.1?1:0;
    SG.alpha=h<0?1:0;SG.y=pin(F1,SX,SY).y-64*(1-outBack(prog(t,0,.2)))/mag(F1);PF.alpha=h>=0&&h<1.6?1:0;halves.forEach((L,i)=>{const b=pin(F1,SX,SY),m=mag(F1),d=i?1:-1;L.alpha=h>=0&&h<.9?1:0;const hh=Math.max(0,h);L.x=b.x+(d*(60+620*hh)*(hh>0?1:0))/m;L.y=b.y+(40-520*hh*(i?.7:1)+1700*hh*hh)/m;L.rot=d*hh*(i?5:3.4);});
    // fist: 3 frames of fall, crush, recoil, tremble; lifts away on the reveal
    const p=pin(F1,SX,SY),m=mag(F1),fall=inCubic(prog(h,-.17,0)),w=h>0?Math.exp(-h*8)*Math.cos(h*34):0;FS.alpha=h>-.17&&t<T0?1:0;FS.x=p.x+(-10+(1-fall)*520+(h>.8?0:0))/m;FS.y=p.y+(30-(1-fall)*1500+w*-34)/m;const st=h<0?1+.16*fall:1;FS.sx=p.sx*1.18*(1/st+(h>0?.10*w:0));FS.sy=p.sy*1.18*(st-(h>0?.14*w:0));FS.rot=(1-fall)*-.25;{const q=lerp(1,.76,ease(prog(t,1.16,T0)));FS.sx*=q;FS.sy*=q;}
    s.look.flash=h>=-.001&&h<.03?.22:0;s.look.vig=t>3.7?.3:.24;R1.sy=1+.004*Math.sin(t*2.2);R2.sy=1+.004*Math.sin(t*2.5+1);L1.rot=.05*Math.sin(t*2);L2.rot=.05*Math.sin(t*2.2+2);FG.rot=.06*Math.sin(t*1.7+.5);};
  return s;}

// ================================================================ rain helpers
// slanted rain with a dry region: dry(x,y)->true hides the streak
export function rain(g,t,{n=120,seed=4,col='#a9c0f2',a=.6,ang=.13,sp=1,w=1,x0=-200,x1=1300,y0=-200,y1=2100,dry}={}){const r=rng(seed),Hh=y1-y0+300;for(let i=0;i<n;i++){const p=r(),q=r(),u=r(),v=r(),L=(70+u*150)*w,s=(2100+v*1100)*sp,y=y0-150+((q*Hh+t*s)%Hh),x=lerp(x0,x1,p)-(y-y0)*Math.tan(ang)*1+ (y1-y0)*Math.tan(ang)*.5;if(dry&&dry(x,y+L*.5))continue;g.line([[x,y],[x-Math.sin(ang)*L,y+L]],(1.4+u*2.4)*w,rgba(col,a*(.25+v*.6)));}}
export function crown(g,x,y,r,k,col='#c9d6f5'){if(k<=0||k>=1)return;const a=1-k;g.el(x,y,r*(.3+k*1.2),r*(.3+k*1.2)*.28,null,0,rgba(col,a*.9),2.2);for(const i of[-1,0,1]){const h=Math.sin(k*PI)*r*(i?1.1:1.7);g.line([[x+i*r*(.2+k*.8),y-h],[x+i*r*(.2+k*.9),y-h-r*.35*(1-k)]],r*.17,rgba(col,a));}}
export function spark(g,x,y,r,k){if(k<=0||k>=1)return;const s=Math.sin(k*PI),q=k*1.2;g.at(x,y,p=>{p.glow(0,0,r*1.5*s,'#ffcf6a',.9);for(const[a,l]of[[0,1],[PI/2,1],[PI/4,.45],[-PI/4,.45]])p.at(0,0,z=>z.path(`M${-r*l*s} 0Q0 ${-r*.07} ${r*l*s} 0Q0 ${r*.07} ${-r*l*s} 0Z`,'#fff7dc'),{rot:a+q*.5});p.el(0,0,r*.13*s,r*.13*s,'#ffffff');});}
// ================================================================ SHOT 5
export function sE(dur){const s=new Shot();s.bg='#7a2f3e';
  const HX=540,HY=640,A={x:-26,y:70,push:-120,zoom:1,rot:.03},B={x:-6,y:0,push:0,zoom:1,rot:.018},E1=camAt({push:1330,zoom:1,rot:-.21},HX+2,HY+44,540,880),E2=camAt({push:1410,zoom:1,rot:-.24},HX+2,HY+46,540,880);
  // inside: burning coral room, gold screen, lanterns
  s.full({z:-1500,margin:560,res:.4,blur:6,draw:g=>{g.rect(-560,-560,2200,3040,g.lg(0,-300,0,1500,'#7a2f3e','#ca533c','#e8653b'));g.brush([-560,-560,1640,1700],['#f4aa84','#a8443f','#e8653b','#ffb052'],{n:240,len:460,w:80,ang:PI/2,a:.16,seed:4});
      for(let i=0;i<6;i++){const x=-420+i*330;g.rect(x,250,316,1150,i%2?'#e0983c':'#eaa94a');g.brush([x,250,x+316,1400],['#ffcf6a','#c9742f','#f4aa84'],{n:36,len:260,w:50,ang:.2,a:.3,seed:i+2,clip:`M${x} 250h316v1150h-316Z`});g.line([[x+316,250],[x+316,1400]],10,'#7a2f2e','butt');for(let k=0;k<3;k++){const y=520+k*300+(i%2)*90;g.rr(x-30,y,230,44,22,rgba('#fbd58a',.45));g.rr(x+60,y+38,280,40,20,rgba('#fbd58a',.4));g.rr(x-60,y+74,200,34,17,rgba('#c9742f',.35));}}
      g.rect(-560,170,2200,84,'#4a2038');g.rect(-560,240,2200,10,'#f4aa84');for(let i=0;i<9;i++)g.path(`M${-500+i*260} -560h70L${-420+i*250} 176h-50Z`,'#5a2440');}});
  const la=[[150,420,96],[960,380,110]].map(([x,y,r],i)=>s.layer({x,y:y-260,z:-900,box:[-r*1.5,0,r*1.5,460],res:.5,blur:7,draw:g=>{g.line([[0,0],[0,170]],7,'#3a1630');lantern(g,0,260,r,r*1.25,'');}}));
  s.layer({x:540,y:560,z:-900,box:[-900,-800,900,800],res:.1,add:true,draw:g=>g.glow(0,0,800,'#ff7a3a',.5)});
  // the man
  const talk=t=>lips(t,[[.04,.35],[.14,.8],[.23,.4],[.32,.9],[.42,.3],[.52,.75],[.62,.35],[.7,.8],[.8,.45],[.9,.7],[1.02,.4],[1.22,.6],[1.3,.95],[1.4,.5],[1.5,.85],[1.6,1],[1.72,.55],[1.84,1],[1.96,.8],[2.06,1],[2.18,.85]]);
  const bounce=t=>{const a=.45+.55*prog(t,.1,.4);return Math.abs(Math.sin(t*PI*4.6))*a;};
  const slap=t=>{let v=0;for(const q of[.36,.72,1.2,1.62,2.04]){const h=t-q;if(h>-.16&&h<0)v=Math.max(v,Math.sin(prog(h,-.16,0)*PI*.5+0)*(1-Math.pow(prog(h,-.05,0),2)));}return v;};
  const FSC=2.05,HK=FSC*.66,lean=t=>kf(t,[[0,0],[.42,1]],k=>outBack(k,1.6));
  const fig=(g,t,fn)=>{const b=bounce(t),l=lean(t);g.at(0,(1-l)*130-b*24,q=>fn(q),{s:.92+.08*l,rot:.03*Math.sin(t*PI*2.3)});};
  const gP=t=>({view:'front',expr:'laugh',mouth:talk(t),t:t*1.6,light:'splitL',look:[0,.2],turn:.27*ease(prog(t,.95,1.5)),tilt:.05*Math.sin(t*PI*2.3)});
  const GB=s.layer({x:HX,y:HY,z:0,box:[-560,-560,560,720],anim:true,res:.8,draw:(g,t)=>fig(g,t,q=>q.at(0,1318*FSC,z=>giant(z,{...gP(t),armR:[250,-820],armL:[-250,-820],handR:'none',handL:'none'}),{s:FSC}))});
  const GHd=s.layer({x:HX,y:HY,z:0,box:[-225,-350,225,390],anim:true,res:2.1,draw:(g,t)=>fig(g,t,q=>q.at(0,0,z=>{giantHead(z,{...gP(t),neck:false});},{s:HK}))});
  // window: posts, lintel, rolled blind, sill. blue rain light outside, coral edges facing the room
  s.layer({x:0,y:0,z:260,box:[-520,-620,1600,2300],res:.62,draw:g=>{const P='#2a3f7a';
      g.wood([-520,-620,70,2300],P,{plank:150,seed:3});g.wood([1010,-620,1600,2300],P,{plank:150,seed:5});g.rect(60,-620,16,2300,'#e8653b');g.rect(1004,-620,14,2300,'#e8653b');g.line([[78,-620],[78,2300]],7,INK);g.line([[1002,-620],[1002,2300]],7,INK);
      g.wood([-520,1390,1600,2300],'#263a72',{plank:130,dir:'h',seed:8});for(let x=-480;x<1600;x+=190){g.rect(x,1446,26,900,'#1b2850');g.rect(x+26,1446,5,900,rgba('#5e7dc1',.5));}
      g.cel('M-560 1236H1640V1440H-560Z','#3d5899',{w:8,sh:[['M-560 1392H1640V1450H-560Z','#1f2f63']]});g.brush([-520,1244,1600,1386],['#8799d0','#5e7dc1','#2e4276'],{n:110,len:260,w:12,ang:0,spread:.02,a:.35,seed:3});g.line([[-520,1240],[1600,1240]],7,'#f0906c');for(let i=0;i<26;i++){const r=R0(5,i);g.taper([r[0]*1080,1440],[r[0]*1080+2,1466],[r[0]*1080,1466+r[1]*90],7,5,2,'#8799d0');}
      g.rect(-520,-620,2120,690,'#16204a');g.wood([-520,-620,1600,40],'#22325c',{plank:110,dir:'h',seed:2});g.rect(-520,40,2120,12,'#e8653b');g.line([[-520,56],[1600,56]],7,INK);}});
  s.layer({x:540,y:62,z:240,box:[-560,-70,560,150],res:.7,draw:g=>{g.cel('M-540 -40H540V66H-540Z','#b98a4a',{w:8,sh:[['M-540 24H540V70H-540Z','#5b4a6a']]});for(let i=-26;i<=26;i++)g.line([[i*20,-40],[i*20,66]],2.4,rgba('#3a2a30',.6));for(const x of[-330,330]){g.cel(`M${x-16} -52h32v128h-32Z`,'#ca533c',{w:6});g.cel(`M${x-5} 76h10l8 60h-26Z`,'#ca533c',{w:5});}}});
  // forearms thrown over the sill, in front of the window
  const squash=t=>{for(const q of[.36,.72,1.2,1.62,2.04]){const h=t-q;if(h>=-.001&&h<.0834)return h<.041?1:.55;}return 0;};
  const AR=s.layer({x:0,y:0,z:268,box:[-60,820,1140,1500],anim:true,res:.85,draw:(g,t)=>{const v=slap(t),sq=squash(t),b=bounce(t);
      const one=(dir,up,q0)=>g.at(540,0,g=>{const c=dir<0?['#4a1f3a','#230f22','#e2a93a','#a8641f','#6a1f2a']:['#2b2348','#15132c','#9c8a4a','#6a5c46','#1a1430'],th=up*.62,by=-b*9;
        const F=(x,y)=>{const ex=500,ey=1180,dx=x-ex,dy=y-ey;return[(ex+dx*Math.cos(th)-dy*Math.sin(th)).toFixed(1),(ey+dx*Math.sin(th)+dy*Math.cos(th)+by*.3).toFixed(1)].join(' ');},w=F(330,1226).split(' ').map(Number);
        // lining, then the hand, then the sleeve
        g.path(`M${F(338,1120)}L${F(296,1196)}L${F(338,1300)}L${F(392,1210)}Z`,c[4],INK,7);
        g.at(w[0],w[1],h=>hand(h,{who:'giant',pose:'open',light:dir<0?'coral':'blue',size:387,rot:2.02+up*.5,flip:true,curl:up>.1?.5:0}),{sx:1+.13*q0,sy:(.70+up*.25)*(1-.24*q0)});
        const up1=`M196 ${908+by}C262 ${866+by} 352 ${866+by} 410 ${922+by}C474 ${1000+by*.6} 512 1080 540 1166L${F(532,1214)}L${F(500,1262)}`,d=`${up1}C${F(450,1290)} ${F(390,1306)} ${F(338,1310)}L${F(312,1112)}C${F(340,1106)} ${F(362,1094)} ${F(372,1066)}C330 1040 270 1050 214 1100Z`;
        g.cel(d,c[0],{w:8,sh:[[`M560 1140L${F(372,1130)}C${F(420,1190)} ${F(400,1240)} ${F(300,1250)}L${F(320,1340)}L${F(560,1340)}Z`,c[1]],[dir<0?`M190 860H262C250 960 250 1040 300 1130H190Z`:`M190 860H300C286 960 300 1040 340 1130H190Z`,c[1]]],
          lines:[[`M372 1076C420 1090 460 1120 500 1160`,8],[`M380 1068C420 1050 450 1050 486 1066`,6],[`M366 1060C370 1010 392 970 420 950`,6],[`M${F(400,1120)}C${F(430,1150)} ${F(440,1190)} ${F(430,1250)}`,6],[`M262 900C246 950 246 1000 262 1050`,6]],
          fn:z=>{for(const[a,e,rr]of[[318,968+by*.6,56],[...F(440,1222).split(' ').map(Number),40]]){z.el(a,e,rr,rr,c[2],0,INK,5);z.path(`M${a-rr} ${e+rr*.3}Q${a} ${e+rr*.7} ${a+rr} ${e}V${e+rr}H${a-rr}Z`,null);z.el(a,e,rr*.78,rr*.78,null,0,rgba(INK,.7),2.5);z.rect(a-rr*.24,e-rr*.24,rr*.48,rr*.48,c[1],INK,3.5);}
            z.path(`M${F(300,1100)}L${F(326,1320)}L${F(374,1316)}L${F(350,1096)}Z`,c[2],INK,5);z.path(`M${F(312,1216)}L${F(326,1320)}L${F(374,1316)}L${F(362,1210)}Z`,c[3]);}});},{sx:dir,sy:1});
      one(-1,0,0);one(1,v,sq);}});
  // slapping hand impact: splash of the wet sill
  const SPL=s.layer({x:0,y:0,z:270,box:[500,1040,1080,1560],anim:true,res:.7,draw:(g,t)=>{for(const q of[.36,.72,1.2]){const h=t-q;if(h<0||h>.4)continue;const r=rng(q*100|0);for(let i=0;i<12;i++){const a=-PI*r(),v=300+r()*600;drop(g,800+Math.cos(a)*(170+v*h*1.2),1390+Math.sin(a)*v*h+1500*h*h,Math.cos(a)*v,Math.sin(a)*v+3000*h,(5+r()*7)*(1-h*1.8),'#c9d6f5');}}}});
  s.full({z:300,margin:260,res:.5,anim:true,draw:(g,t)=>{rain(g,t,{n:46,seed:7,a:.55,x0:-300,x1:1500});const r=rng(5);for(let i=0;i<11;i++){const x=40+i*98+r()*40,k=((t*(1.3+r()*.5)+r())%1),y=70+k*k*1500;g.path(`M${x} ${y-34}Q${x+8} ${y-4} ${x} ${y+6}Q${x-8} ${y-4} ${x} ${y-34}Z`,rgba('#c9d6f5',.8));}}});
  const DR2=s.full({z:700,margin:200,res:.3,blur:3,anim:true,draw:(g,t)=>rain(g,t,{n:9,seed:12,a:.4,w:3.2,sp:1.5})});
  const GL=s.layer({...pin(E2,790,1190),box:[-260,-260,260,260],anim:true,res:.8,draw:(g,t)=>spark(g,0,0,210,prog(t,1.58,2.0))});
  const GLy=GL.y+14;s.upd=t=>{camLerp(s,t,[[0,A],[.9,B],[1.52,E1],[2.25,E2]]);s.cam.rot=kf(t,[[0,A.rot],[.9,B.rot],[1.52,E1.rot],[2.25,E2.rot]]);const b=bounce(t),m=mag(s.cam);s.cam.y+=-b*5/m*(t>1.5?2.2:1);s.cam.x+=3*noise(t*1.3,2)/m;
    for(const q of[.36,.72,1.2,1.62]){const h=t-q;if(h>=0&&h<.2)s.cam.y+=9*Math.exp(-h*16)*Math.cos(h*80)/m;}
    la.forEach((L,i)=>L.rot=.05*Math.sin(t*2.4+i));const cl=t>1.18;GHd.alpha=cl?1:0;GL.y=GLy-b*24*.98;GL.alpha=t>1.56&&t<2.02?1:0;SPL.alpha=t<1.7?1:0;s.look.vig=.3;};
  return s;}
// ================================================================ SHOT 8
export function sH(dur){const s=new Shot(),Y=1455,ZN=1600;s.bg='#141d3d';
  const GX=690,MX=345,GS=.645,MS=.74,F1=camAt({push:1030},GX-36,742,540,900),F1b=camAt({push:1080},GX-36,734,540,880),F2=camAt({push:330},556,822,540,880),F2b=camAt({push:285},554,826,540,882),F2c=camAt({push:535},540,800,540,905);
  s.full({z:-6000,margin:900,res:.35,blur:6,draw:g=>{sky(g,900,{top:'#141d42',mid:'#22366f',bot:'#46619f',clouds:16,seed:21});g.brush([-900,-300,1980,1100],['#6c86b7','#1b2850','#4864a6'],{n:120,len:700,w:110,ang:-.15,a:.2,seed:9});}});
  s.full({z:-3600,margin:800,res:.35,blur:6,draw:g=>{const r=rng(14);for(let i=0;i<8;i++){const x=-760+i*320,w=360+r()*140,y=740+r()*110;g.rect(x+20,y,w-40,520,'#1b2856');tileRoof(g,x,x+w,y-100,y,40,['#1f2d5e','#2e4580','#17224a']);for(let k=0;k<3;k++)if(r()<.7)g.rect(x+50+k*100,y+50,52,70,'#e08a62');}for(let i=0;i<16;i++)g.soft(-700+i*170,960+r()*60,320,56,'#7d93c9',.34,34);}});
  s.ground({y:Y,zn:ZN,zf:-5000,w:5000,res:.62,draw:g=>{const L=ZN+5000,b=[-2500,0,2500,L],G=(X,Z)=>[X,ZN-Z];stones(g,b,{...ST_BLUE,a:'#283c78',b:'#35509a'},{seed:13});
      const lit=poly2([G(-900,1500),G(-560,420),G(-440,-90),G(520,-90),G(360,420),G(760,1500)]);g.clip(new Path2D(lit),q=>stones(q,b,ST_CORAL,{seed:13}));
      const r=rng(6);// wet mirror streaks: lantern colour smeared towards the lens
      for(const[x,z,c,n]of[[-620,-700,'#f4aa84',22],[640,-500,'#ff9a5c',26],[-900,-1500,'#e8653b',20],[260,-1700,'#ffb052',20],[900,-1200,'#e8653b',20]])for(let i=0;i<n;i++){const X=x+(r()-.5)*150,Z=z+r()*1500,l=100+r()*420;g.line([G(X,Z),G(X+(r()-.5)*20,Z+l)],5+r()*16,rgba(c,.12+r()*.28),'round');}
      for(let i=0;i<70;i++){const X=lerp(-2000,2000,r()),Z=lerp(-3500,1300,r());g.line([G(X,Z),G(X+80+r()*220,Z+4)],4+r()*8,rgba('#9fb6ea',.12+r()*.2));}
      // figures: hard shadows falling towards us, and their dark wet reflection
      const sh=new Path2D();for(const[x,w,l,o]of[[GX-540,150,640,-330],[MX-540,86,420,-210]])sh.addPath(new Path2D(poly2([G(x-w,-20),G(x+w,-20),G(x+w*1.25+o,l),G(x-w*1.1+o,l)])));g.clip(sh,q=>stones(q,b,ST_DEEP,{seed:13}));}});
  // corridor walls
  s.layer({x:540-760,y:Y,z:0,ry:PI/2,box:[300,-1000,5000,0],res:.3,blur:4,draw:g=>{facade(g,[300,-620,5000,0],{storey:600,bay:380,seed:19,lit:.55,base:'#22356e',win:'#ca533c',win2:'#f4aa84'});g.poly([[260,-880],[5000,-880],[5000,-600],[260,-570]],'#17224a');g.rect(260,-900,4800,30,'#2e4276');}});
  s.layer({x:540+800,y:Y,z:0,ry:-PI/2,box:[-5000,-2400,700,0],res:.3,blur:4,draw:g=>facade(g,[-5000,-2400,700,0],{storey:480,bay:340,seed:25,lit:.5,base:'#22305f',win:'#b04a44',win2:'#e17f77'})});
  // his own gigantic sign on two posts, right behind him
  const kz=-620,ks=D/(D-kz);
  const SIG=s.layer({x:GX-46,y:960+(Y-960)*ks,z:kz,box:[-760,-1640,760,20],res:.72,blur:2.6,draw:g=>{for(const x of[-560,500]){g.wood([x,-1600,x+66,0],'#1f2d5e',{plank:66,seed:x+900});g.rect(x+58,-1600,8,1600,'#e8653b');}
      tileRoof(g,-660,660,-1640,-1500,50);g.rect(-640,-1500,1280,24,'#0f1734');g.rect(-600,-1470,1200,760,'#7c6334');g.rect(-600,-1470,1200,760,g.lg(-600,0,600,0,'#4a4a6a','#97883f','#d8a63a'));g.rect(-566,-1436,1132,692,'#1a1530');g.brush([-566,-1436,566,-744],['#2e2a55','#0f0f22','#3a2a4a'],{n:90,len:420,w:40,ang:0,a:.3,seed:7});
      g.text('大',0,-1096,680,'#3a2a20',{font:KJ,weight:900});g.text('大',-8,-1104,680,g.lg(-300,0,300,0,'#8f7a4a','#d8a63a','#ffc861'),{font:KJ,weight:900});
      const r=rng(4);for(let i=0;i<44;i++){const x=-590+r()*1180,l=20+r()*110;g.taper([x,-712],[x,-712+l*.5],[x,-712+l],7,5,1,rgba('#a9c0f2',.7));}for(let i=0;i<30;i++){const x=-540+r()*1080,y=-1420+r()*560;g.line([[x,y],[x+(r()-.5)*8,y+40+r()*160]],3,rgba('#8fa8e0',.35));}}});
  const lam=[[132,900,-520,64,3,'米'],[1010,850,-420,74,3,'']].map(([x,y,z,r,b,tx])=>s.layer({x,y,z,box:[-r*1.5,-r*2.8,r*1.5,r*1.7],res:.8,blur:b,draw:g=>{g.line([[0,-r*2.8],[0,-r]],5,'#0f1734');lantern(g,0,0,r,r*1.25,'');}}));
  const lg=[[132,900,-520,420],[1010,850,-420,480]].map(([x,y,z,r])=>s.layer({x,y,z,box:[-r,-r,r,r],res:.12,add:true,draw:g=>g.glow(0,0,r,'#ff8a4a',.5)}));
  s.full({z:-300,margin:400,res:.2,blur:22,draw:g=>{for(let i=0;i<8;i++)g.soft(-200+i*220,1230+(i%2)*50,340,60,'#8799d0',.2,30);}});
  s.full({z:-260,margin:260,res:.5,anim:true,draw:(g,t)=>rain(g,t,{n:190,seed:3,a:.7,x0:-400,x1:1500})});
  // umbrella slides over him at 1.75, the merchant is revealed by the pull-out
  const UX=552,UY=470,UR=340,HX=522,HY=727,UA=.10,inn=t=>outCubic(prog(t,1.62,2.25)),dryA=(x,y,t)=>{const c=UX-(1-inn(t))*760;return x>c-UR*.94&&x<c+UR*.94&&y>UY-60;};
  const glowU=s.layer({x:UX,y:760,z:-20,box:[-520,-460,520,460],res:.15,add:true,draw:g=>g.glow(0,0,440,'#ff9a5c',.42)});
  const HT=118,nod=t=>kf(t,[[0,.24],[1.85,.27],[2.25,.10],[3.2,.15],[4.8,.16]]);
  const GF=s.layer({x:GX,y:Y,z:0,sx:GS,sy:GS,box:[-560,-1560,560,40],anim:true,res:1.0,draw:(g,t)=>{const br=Math.sin(t*2.6),sw=prog(t,1.78,2.1),one=light=>g.at(0,0,q=>giant(q,{view:'3q',expr:t<2.3?'sad':t<3.5?['sad','smile',.2*ease(prog(t,2.3,2.8))+.8*ease(prog(t,3.2,3.5))]:['smile','laugh',.5*ease(prog(t,3.5,3.75))],t,wet:true,light,bow:nod(t),look:t<1.72?[-.1,.7]:t<2.35?[-.4,-.7]:[.7,.8],armL:kf(t,[[.42,[-250,-560]],[.72,[66,-1262]],[.82,[74,-1246]],[1.12,[92,-1130]],[1.5,[-250,-560]]]),rotL:t>.42&&t<1.5?kf(t,[[.42,1.9],[.7,-.95],[1.12,-.6],[1.5,1.9]]):undefined,armR:[250,-560],handL:'open',handR:'open',mouth:.42*ease(prog(t,3.42,3.73)),blink:(t>.9&&t<1)||(t>3.3&&t<3.4)?1:0,tilt:kf(t,[[0,-.05],[1.8,-.05],[2.4,.05],[4.8,.07]])}),{sx:-1,sy:1+.005*br-.012*Math.exp(-Math.pow((t-1.05)/.22,2))});if(sw<1)one('blue');if(t<1.8){const bw=nod(t);g.at(0,0,z=>z.at(0,-690,f=>{for(let i=0;i<9;i++){const r=R0(31,i),per=.34+r[3]*.3,c=(t+r[2])/per,j=R0(41+(c|0),i);let x,y;if(i<4){const a=(j[0]-.5)*1.5;x=34+8+Math.sin(a)*92;y=-1318+bw*40-Math.cos(a)*HT;}else{const sd=i%2?1:-1,q=j[0];x=sd*(150+q*170);y=-1206+q*q*62+(sd>0?4:0);}crown(f,x,y+690,15,c%1,'#dfe8ff');}},{rot:bw*.5,sx:1,sy:1-bw*.1}),{sx:-1,sy:1});}if(sw>0){if(sw>=1)one('splitL');else{const e=lerp(620,-560,ease(sw));g.clip(new Path2D(poly2([[e+130,-1600],[700,-1600],[700,60],[e-130,60]])),()=>one('splitL'));}}}});
  const wk=t=>1-prog(t,1.6,2.35);
  const MF=s.layer({x:MX,y:Y+10,z:30,sx:MS,sy:MS,box:[-300,-1760,860,50],anim:true,res:.95,draw:(g,t)=>{const tr=1.6*noise(t*1.2,5),w=wk(t)>0?Math.abs(Math.sin(t*15))*16*Math.min(1,wk(t)*3):0,st=kf(t,[[1.9,0],[2.35,1]],outBack);g.el(8,2,110,13,rgba('#101838',.6));
      const um=q=>umbrella(q,{view:'side',r:UR/MS,mark:true,light:'split',t,rot:UA-.03+.014*Math.sin(t*2.1)-.10*wk(t)});
      g.at(tr*.6,-10-8*st-w,q=>merchant(q,{view:'3q',expr:'smile',t,light:'split',look:[.6,-.8],tilt:-.13,armR:[210,-870-110*st+tr],armL:[-96,-430],handR:'grip',handL:'open',holdR:um,lag:-40*wk(t)}),{rot:.03+.003*noise(t,2)});}});
  // wet hits: his head and shoulders, then the canopy, and the stones
  const HIT=s.layer({x:0,y:0,z:40,box:[-60,120,1140,1640],anim:true,res:.7,draw:(g,t)=>{const u=inn(t);for(let i=0;i<34;i++){const r=R0(31,i),per=.34+r[3]*.3,c=(t+r[2])/per,k=c%1,j=R0(41+(c|0),i);let x,y;if(i<10)continue;
        else if(i<20&&u<.9)continue;else if(i<20){const n=(j[0]-.5)*1.9,lx=n*UR,ly=-(.80+.70*(1-Math.pow(Math.abs(n),1.25)))*UR;x=HX+lx*Math.cos(UA)-ly*Math.sin(UA);y=HY+lx*Math.sin(UA)+ly*Math.cos(UA);crown(g,x,y,13,k,'#dfe8ff');}
        else if(i>=20){const z=j[1];x=-40+j[0]*1160;y=lerp(1330,1620,z);if(u>.5&&Math.abs(x-UX)<UR*.95&&y<1500)continue;crown(g,x,y,lerp(9,22,z),k,'#a9c0f2');}}
      if(u>.6)for(let i=0;i<13;i++){const r=R0(77,i),k=(t*(1.5+r[1]*.6)+r[0])%1,x=UX-UR*.96+i/12*UR*1.92,y=UY+14+(i/12-.5)*66+k*k*760;g.path(`M${x} ${y-20}Q${x+5} ${y-2} ${x} ${y+4}Q${x-5} ${y-2} ${x} ${y-20}Z`,rgba('#dfe8ff',.75*(1-k*.6)));}}});
  s.full({z:330,margin:240,res:.5,anim:true,draw:(g,t)=>rain(g,t,{n:84,seed:9,a:.7,w:1.4,x0:-300,x1:1500,dry:(x,y)=>t>1.8&&dryA(x,y,t)})});
  const EM=s.fx('ember',{n:26,a:.9,speed:.5,z:200,seed:8});
  s.layer({x:1120,y:330,z:620,box:[-260,-420,260,420],res:.35,blur:12,draw:g=>{lantern(g,0,0,170,214,'');g.line([[0,-420],[0,-190]],10,'#0f1734');}});s.layer({x:1120,y:330,z:620,box:[-560,-560,560,560],res:.1,add:true,draw:g=>g.glow(0,0,540,'#ff8a4a',.4)});
  s.upd=t=>{camLerp(s,t,[[0,F1],[1.95,F1b],[2.8,F2],[3.88,F2b],[5.0,F2c]]);s.cam.rot=kf(t,[[0,-.02],[1.95,-.012],[2.8,.012],[4.84,0]]);const m=mag(s.cam);s.cam.x+=5*Math.sin(t*.9)/m;s.cam.y+=4*Math.sin(t*1.2+1)/m;
    const u=inn(t);MF.x=MX-(1-u)*760;MF.alpha=t>1.6?1:0;glowU.alpha=ease(prog(t,2,2.8));EM.alpha=ease(prog(t,2.6,3.6));
    lam.forEach((L,i)=>L.rot=.06*Math.sin(t*1.8+i*2));lg.forEach((L,i)=>L.alpha=.88+.12*Math.sin(t*7+i));s.look.vig=.3;};
  return s;}
