import {uglyStatic,uglyFx} from './interni.js';
// Pino's bakery: s02 wide, s03 close-up, s07 back office. One shared set, all pieces are functions of a Pen.
import {Shot,W,H,FPS,clamp,lerp,prog,ease,outBack,outCubic,inCubic,kf,rng,mix,dk,lt,rgba} from '../engine.js';
import {drawChar,CAST,idle} from '../char.js';
export const C={wall:'#c4925a',wood:'#6b4229',beam:'#54321f',shelf:'#5d3a25',plaster:'#dcc6a2',brick:'#a8583c',floor:'#a4684a',crust:'#c67f3e',cream:'#f1e6cf',green:'#5d7a62',blue:'#4f7590',iron:'#3a3a42',brass:'#d3a13c',burlap:'#c9ab7c',counter:'#8d5a36'};
export const f12=t=>Math.floor(t*12+.01);
/* ---------- goods (origin = bottom centre) ---------- */
export function loaf(g,x,y,w,c=C.crust,cuts=3){g.at(x,y,p=>{p.cut(q=>{const h=w*.56,d=`M ${-w/2} -${h*.18} C ${-w*.52} ${-h*.8} ${-w*.26} ${-h} 0 ${-h} C ${w*.26} ${-h} ${w*.52} ${-h*.8} ${w/2} ${-h*.18} Q ${w*.47} 0 ${w*.38} 0 L ${-w*.38} 0 Q ${-w*.47} 0 ${-w/2} ${-h*.18} Z`;
  const b=q.path(d,c);q.clip(b,r=>{r.path(`M ${w*.12} ${-h*1.1} C ${w*.3} ${-h*.6} ${w*.26} ${-h*.2} ${w*.06} 4 L ${w} 4 L ${w} ${-h*1.1} Z`,rgba(dk(c,.5),.34));r.el(-w*.17,-h*.82,w*.25,h*.17,rgba(lt(c,.5),.5),-.25);r.rect(-w,-h*.1,2*w,h*.12,rgba(dk(c,.5),.3));});
  for(let i=0;i<cuts;i++){const u=(i-(cuts-1)/2)*w*.23;q.taper([u-w*.07,-h*.42],[u-w*.01,-h*.62],[u+w*.09,-h*.8],w*.012,w*.085,w*.012,lt(c,.62));}},{blur:7,dx:3,dy:3,a:.28});});}
export function baguette(g,x,y,len,rot,c=C.crust){g.at(x,y,p=>p.cut(q=>{const w=len*.17,b=q.rr(-w/2,-len,w,len,w/2,c);q.clip(b,r=>{r.rect(w*.08,-len,w,len,rgba(dk(c,.5),.32));r.rect(-w*.4,-len,w*.14,len,rgba(lt(c,.5),.4));});for(let i=0;i<4;i++){const v=-len*(.2+i*.2);q.taper([-w*.3,v],[0,v-w*.35],[w*.32,v-w*.5],1,w*.24,1,lt(c,.6));}},{blur:5,dx:3,dy:3,a:.26}),{rot});}
export function jar(g,x,y,w,h,fill,lid=C.wood){g.at(x,y,p=>p.cut(q=>{const b=q.rr(-w/2,-h,w,h,w*.2,'#b9cfc6');q.clip(b,r=>{r.rect(-w,-h*.74,2*w,h,fill);if(fill===C.crust)for(let i=0;i<9;i++)r.el(-w*.36+(i%3)*w*.36,-h*.1-Math.floor(i/3)*h*.22,w*.15,w*.12,null,0,dk(fill,.3),3.5);r.rect(w*.1,-h,w,h,rgba('#0b1026',.17));r.rect(-w*.36,-h*.9,w*.1,h*.7,'rgba(255,255,255,.4)');});q.rr(-w*.44,-h-w*.16,w*.88,w*.24,4,lid);},{blur:5,dx:3,dy:3,a:.25}));}
export function bottle(g,x,y,h,c){g.at(x,y,p=>p.cut(q=>{const w=h*.36,b=q.path(`M ${-w/2} 0 L ${-w/2} ${-h*.52} Q ${-w/2} ${-h*.68} ${-w*.17} ${-h*.74} L ${-w*.17} ${-h} L ${w*.17} ${-h} L ${w*.17} ${-h*.74} Q ${w/2} ${-h*.68} ${w/2} ${-h*.52} L ${w/2} 0 Z`,c);q.clip(b,r=>{r.rect(w*.08,-h,w,h,rgba(dk(c,.6),.35));r.rect(-w*.36,-h*.55,w*.1,h*.4,'rgba(255,255,255,.35)');});q.rect(-w*.42,-h*.4,w*.84,h*.2,C.cream);q.rect(-w*.2,-h-6,w*.4,10,dk(C.wood,.2));},{blur:5,dx:3,dy:3,a:.25}));}
export function plate(g,x,y,r){g.at(x,y,p=>p.cut(q=>{q.el(0,0,r,r,'#e9e4d6');q.clip(q.el(0,0,r,r),z=>z.path(`M ${r*.2} ${-r} C ${r*.6} ${-r*.3} ${r*.5} ${r*.4} 0 ${r} L ${r} ${r} L ${r} ${-r} Z`,'rgba(40,50,90,.12)'));q.el(0,0,r*.78,r*.78,null,0,C.blue,r*.09);for(let i=0;i<8;i++)q.el(Math.cos(i*.785)*r*.4,Math.sin(i*.785)*r*.4,r*.13,r*.09,C.blue,i*.785);q.el(0,0,r*.13,r*.13,C.brass);},{blur:6,dx:3,dy:4,a:.3}));}
export function sack(g,x,y,w,h,{text,open,c=C.burlap}={}){g.at(x,y,p=>p.cut(q=>{const b=q.path(`M ${-w*.42} 0 C ${-w*.6} ${-h*.3} ${-w*.52} ${-h*.72} ${-w*.36} ${-h*.86} L ${w*.36} ${-h*.86} C ${w*.52} ${-h*.72} ${w*.6} ${-h*.3} ${w*.42} 0 Q 0 ${h*.05} ${-w*.42} 0 Z`,c);
  q.clip(b,r=>{r.path(`M ${w*.14} ${-h} C ${w*.36} ${-h*.5} ${w*.28} ${-h*.2} ${w*.08} 10 L ${w} 10 L ${w} ${-h} Z`,rgba(dk(c,.5),.32));r.taper([-w*.4,-h*.2],[-w*.2,-h*.1],[-w*.12,-h*.02],1,w*.03,1,rgba(dk(c,.4),.5));r.taper([w*.3,-h*.8],[w*.22,-h*.62],[w*.3,-h*.5],1,w*.03,1,rgba(dk(c,.4),.5));});
  if(open){q.el(0,-h*.87,w*.4,h*.085,dk(c,.35));q.path(`M ${-w*.36} ${-h*.87} C ${-w*.2} ${-h*1.06} ${w*.16} ${-h*1.08} ${w*.36} ${-h*.87} Q 0 ${-h*.78} ${-w*.36} ${-h*.87} Z`,'#f6efe0');q.path(`M ${w*.06} ${-h*1.02} C ${w*.2} ${-h*1.0} ${w*.3} ${-h*.95} ${w*.36} ${-h*.87} Q ${w*.2} ${-h*.83} ${w*.08} ${-h*.83} Z`,'rgba(110,90,80,.18)');q.path(`M ${-w*.42} ${-h*.87} Q 0 ${-h*.72} ${w*.42} ${-h*.87} L ${w*.43} ${-h*.79} Q 0 ${-h*.64} ${-w*.43} ${-h*.79} Z`,lt(c,.22));}
  else{q.path(`M ${-w*.38} ${-h*.84} C ${-w*.2} ${-h*.92} ${-w*.16} ${-h*.92} ${-w*.13} ${-h*.94} L ${-w*.26} ${-h*1.08} L 0 ${-h*1.02} L ${w*.24} ${-h*1.1} L ${w*.13} ${-h*.94} C ${w*.18} ${-h*.92} ${w*.2} ${-h*.92} ${w*.38} ${-h*.84} Z`,lt(c,.08));q.line([[-w*.14,-h*.935],[w*.14,-h*.935]],w*.05,dk(C.brick,.1));}
  if(text){const s=w*.17;q.text(text,-w*.02,-h*.42,s,rgba(C.brick,.9),{weight:800});q.text('TIPO 00',-w*.02,-h*.42+s*.95,s*.52,rgba(C.brick,.85),{weight:700});}},{blur:12,dx:7,dy:6,a:.32}));}
export function basket(g,x,y,w,h){g.at(x,y,p=>p.cut(q=>{const c='#a9753f',b=q.path(`M ${-w/2} ${-h} L ${w/2} ${-h} L ${w*.41} 0 L ${-w*.41} 0 Z`,c);q.clip(b,r=>{for(let j=0;j<5;j++)for(let i=-6;i<7;i++)if((i+j)%2)r.rr(i*w/11-w/24,-h+j*h/5+2,w/12,h/5-4,3,rgba(dk(c,.4),.35));r.rect(w*.12,-h,w,h,rgba(dk(c,.6),.25));});q.rr(-w*.53,-h-h*.07,w*1.06,h*.17,h*.08,lt(c,.15));},{blur:9,dx:5,dy:5,a:.3}));}
export function crate(g,x,y,w,h){g.at(x,y,p=>p.cut(q=>{const c='#96643c';q.rect(-w/2,-h,w,h,dk(c,.4));for(let i=0;i<3;i++){q.rect(-w/2,-h+i*h/3+3,w,h/3-6,i%2?c:lt(c,.07));}q.rect(w*.12,-h,w*.38,h,rgba(dk(c,.6),.2));q.rect(-w/2,-h,w*.09,h,lt(c,.1));q.rect(w*.41,-h,w*.09,h,dk(c,.16));},{blur:10,dx:6,dy:6,a:.3}));}
export function pan(g,x,y,r,c='#b8683c'){g.at(x,y,p=>p.cut(q=>{q.line([[0,0],[0,r*1.3]],r*.17,dk(C.iron,.1));q.el(0,0,r*.12,r*.12,null,0,C.iron,3);const b=q.el(0,r*2.1,r,r,c);q.clip(b,z=>{z.el(0,r*2.1,r*.8,r*.8,dk(c,.18));z.path(`M ${r*.2} ${r} L ${r} ${r} L ${r} ${r*3.2} L ${-r*.1} ${r*3.2} C ${r*.6} ${r*2.4} ${r*.4} ${r*1.6} ${r*.2} ${r} Z`,rgba('#1a1026',.25));z.el(-r*.35,r*1.7,r*.2,r*.32,rgba(lt(c,.6),.5),.5);});},{blur:9,dx:7,dy:7,a:.32}));}
export function garlic(g,x,y,n=5){g.at(x,y,p=>p.cut(q=>{q.line([[0,-30],[0,n*30]],5,'#b79b62');for(let i=0;i<n;i++)for(const s of[-1,1]){const cx=s*15,cy=10+i*30+(s>0?12:0);q.el(cx,cy,17,16,s>0?'#d8cbb4':'#ece3d1');q.curve(`M ${cx-3} ${cy-12} q -5 12 0 24`,2,'rgba(140,110,120,.5)');}},{blur:7,dx:5,dy:6,a:.3}));}
export function peppers(g,x,y){g.at(x,y,p=>p.cut(q=>{q.line([[0,-30],[0,120]],4,'#5c6b3a');for(let i=0;i<14;i++){const s=i%2?1:-1,v=4+i*9;q.taper([0,v],[s*22,v+8],[s*20,v+40],9,13,1,i%3?'#b23a2c':'#8f2b26');}},{blur:7,dx:5,dy:6,a:.3}));}
export function peel(g,x,y,len,rot=0){g.at(x,y,p=>p.cut(q=>{const c='#b98550';q.rr(-7,-len,14,len,6,c);q.rect(1,-len+90,6,len-90,rgba(dk(c,.5),.3));q.path(`M -44 ${-len+20} Q -46 ${-len-104} 0 ${-len-110} Q 46 ${-len-104} 44 ${-len+20} Q 30 ${-len+52} 0 ${-len+58} Q -30 ${-len+52} -44 ${-len+20} Z`,lt(c,.12));q.path(`M 10 ${-len-108} Q 46 ${-len-100} 44 ${-len+20} Q 30 ${-len+52} 6 ${-len+57} Q 22 ${-len-30} 10 ${-len-108} Z`,rgba(dk(c,.5),.25));},{blur:9,dx:7,dy:6,a:.3}),{rot});}
export function rollpin(g,x,y,w,rot=0){g.at(x,y,p=>p.cut(q=>{const c='#c08a52';q.rr(-w*.5,-w*.025,w,w*.05,5,dk(c,.35));q.rr(-w*.35,-w*.075,w*.7,w*.15,w*.05,c);q.rect(-w*.33,w*.01,w*.66,w*.055,rgba(dk(c,.5),.32));},{blur:5,dx:3,dy:5,a:.3}),{rot});}
export function scale(g,x,y,s=1){g.at(x,y,p=>p.cut(q=>{const b=C.brass,d=dk(b,.3);q.path('M -42 0 Q -34 -18 0 -20 Q 34 -18 42 0 Z',d);q.rr(-6,-128,12,112,4,b);q.el(0,-132,11,11,b);q.line([[-92,-122],[0,-130],[92,-114]],7,b);for(const[m,yy]of[[-92,-122],[92,-114]]){q.line([[m-34,yy+60],[m,yy],[m+34,yy+60]],2.4,d);q.path(`M ${m-44} ${yy+58} L ${m+44} ${yy+58} Q ${m+32} ${yy+84} ${m} ${yy+84} Q ${m-32} ${yy+84} ${m-44} ${yy+58} Z`,b);q.path(`M ${m+6} ${yy+58} L ${m+44} ${yy+58} Q ${m+32} ${yy+84} ${m} ${yy+84} Z`,rgba(d,.7));}},{blur:6,dx:4,dy:5,a:.3}),{s});}
export function eggs(g,x,y,s=1){g.at(x,y,p=>p.cut(q=>{for(const[a,b,r]of[[-30,-44,.2],[2,-54,0],[32,-44,-.3]])q.el(a,b,18,23,a>10?'#d6b190':'#ecd2b4',r);q.path('M -66 -44 L 66 -44 Q 56 0 24 0 L -24 0 Q -56 0 -66 -44 Z','#e4ded0');q.path('M 16 -44 L 66 -44 Q 56 0 24 0 L 8 0 Z','rgba(50,60,100,.18)');q.line([[-60,-32],[60,-32]],6,C.blue,'butt');},{blur:6,dx:4,dy:4,a:.3}),{s});}
/* ---------- architecture ---------- */
export function planks(g,x,y,w,h,c,n,vert=true){g.rect(x,y,w,h,c);for(let i=1;i<n;i++)vert?g.rect(x+i*w/n-1.5,y,3,h,rgba(dk(c,.5),.45)):g.rect(x,y+i*h/n-1.5,w,3,rgba(dk(c,.5),.45));}
export function wall(g,x0=-300,x1=W+300,yb=800){const w=x1-x0;g.rect(x0,-250,w,yb+250,g.lg(0,0,0,yb,dk(C.wall,.3),C.wall,lt(C.wall,.06)));
  const r=rng(21);for(let i=0;i<34;i++){const x=x0+r()*w,y=70+r()*520,a=40+r()*56,b=22+r()*16;g.path(`M ${x} ${y+b} L ${x} ${y} L ${x+a} ${y} ${r()<.5?`L ${x+a} ${y+b}`:''}`,null,rgba(dk(C.wall,.45),.16),3);}
  planks(g,x0,yb-190,w,190,C.wood,Math.round(w/74));g.rect(x0,yb-206,w,20,lt(C.wood,.12));g.rect(x0,yb-188,w,8,rgba('#140c14',.35));g.rect(x0,yb-22,w,22,dk(C.wood,.32));}
export function beams(g){g.cut(p=>{p.rect(-300,-250,W+600,302,C.beam);p.rect(-300,30,W+600,22,dk(C.beam,.3));p.curve('M -300 -20 L 900 -16 M 700 6 L 2200 2',3,rgba(dk(C.beam,.5),.6));},{blur:26,dx:0,dy:16,a:.42});
  for(const x of[-40,350,1570,1960])g.cut(p=>{p.path(`M ${x-46} -200 L ${x+46} -200 L ${x+46} 88 L ${x+30} 110 L ${x-46} 110 Z`,lt(C.beam,.09));p.path(`M ${x+8} -200 L ${x+46} -200 L ${x+46} 88 L ${x+30} 110 L ${x+8} 110 Z`,dk(C.beam,.22));},{blur:16,dx:6,dy:10,a:.36});}
export function floor(g,y0=790,vx=960,vy=430){const c=C.floor;g.rect(-300,y0,W+600,520,g.lg(0,y0,0,1130,dk(c,.22),c));const rows=[y0,y0+34,y0+80,y0+142,y0+226,y0+340,y0+500],X=(i,y)=>vx+(i*104)*(y-vy)/(y0-vy);
  for(let j=0;j<6;j++)for(let i=-16;i<16;i++)if((i+j)&1)g.poly([[X(i,rows[j]),rows[j]],[X(i+1,rows[j]),rows[j]],[X(i+1,rows[j+1]),rows[j+1]],[X(i,rows[j+1]),rows[j+1]]],rgba(dk(c,.45),.24));
  g.rect(-300,y0,W+600,26,rgba('#1a0f18',.3));}
export function oven(g,cx=960,yb=800){g.cut(p=>{const c=C.plaster;
  p.path(`M ${cx-130} -250 L ${cx+130} -250 L ${cx+130} 90 L ${cx+230} 215 L ${cx-230} 215 L ${cx-130} 90 Z`,dk(c,.12));p.path(`M ${cx+30} -250 L ${cx+130} -250 L ${cx+130} 90 L ${cx+230} 215 L ${cx+60} 215 Z`,rgba(dk(c,.55),.24));
  const d=`M ${cx-420} ${yb} L ${cx-420} 480 C ${cx-420} 290 ${cx-270} 178 ${cx} 178 C ${cx+270} 178 ${cx+420} 290 ${cx+420} 480 L ${cx+420} ${yb} Z`,b=p.path(d,c);
  p.clip(b,q=>{q.path(`M ${cx+140} 100 C ${cx+350} 300 ${cx+330} 600 ${cx+290} ${yb} L ${cx+500} ${yb} L ${cx+500} 100 Z`,rgba(dk(c,.55),.26));q.el(cx-240,268,130,40,rgba(lt(c,.6),.35),-.5);
    const r=rng(8);for(let i=0;i<15;i++){const s=i%2?1:-1,x=cx+s*(300+r()*80),y=330+r()*440;q.rr(x-34,y,58+r()*22,26,5,i%3?rgba(C.brick,.42):rgba(dk(C.brick,.2),.4));}});},{blur:26,dx:14,dy:8,a:.38});
  // voussoirs
  g.cut(p=>{const R0=236,R1=300,cy=500,N=13;for(let i=0;i<N;i++){const a=Math.PI+i*Math.PI/N+.012,b=Math.PI+(i+1)*Math.PI/N-.012,q=(r,t)=>[cx+Math.cos(t)*r,cy+Math.sin(t)*r*.95];const col=[C.brick,lt(C.brick,.12),dk(C.brick,.12)][(i*5)%3];p.poly([q(R0,a),q(R1,a),q(R1,(a+b)/2),q(R1,b),q(R0,b)],i>7?dk(col,.18):col);}
    for(let i=0;i<4;i++)for(const s of[-1,1])p.rect(s<0?cx-300:cx+236,503+i*47,64,43,(i+(s>0?1:0))%2?(s>0?dk(C.brick,.25):lt(C.brick,.1)):(s>0?dk(C.brick,.12):C.brick));},{blur:10,dx:4,dy:5,a:.35});
  const m=g.path(`M ${cx-236} 690 L ${cx-236} 500 C ${cx-236} 200 ${cx+236} 200 ${cx+236} 500 L ${cx+236} 690 Z`);
  g.clip(m,p=>{p.rect(cx-260,240,520,460,p.lg(0,260,0,690,'#26100f','#5a2114','#c4501f'));for(let i=0;i<6;i++)p.curve(`M ${cx-250} ${330+i*62} Q ${cx} ${230+i*64} ${cx+250} ${330+i*62}`,4,'rgba(20,6,8,.3)');p.glow(cx,660,330,'#ff9a3a',.75);});
  g.cut(p=>{p.rr(cx-330,676,660,34,8,'#8f7f74');p.rect(cx+40,676,286,34,'rgba(30,24,50,.25)');},{blur:9,dx:3,dy:7,a:.4});}
export function flames(g,cx,y,t,s=1){const k=f12(t);const cols=['#d9481f','#f07b2a','#fbb540','#ffe489'];g.at(cx,y,p=>{for(let L=0;L<4;L++){const n=7-L,w=390-L*74;const pts=[[-w/2,0]];for(let i=0;i<n;i++){const r=rng((k%6)*97+L*31+i*7+3),x=-w/2+(i+.5)*w/n,e=1-Math.abs(x)/(w*.62);pts.push([x-w/n*.32,-26-e*20]);pts.push([x+(r()-.5)*24,-(74+r()*120)*(1-L*.2)*(.55+.55*e)]);}pts.push([w/2,0]);
   let d=`M ${pts[0]}`;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];d+=` Q ${a[0]+(b[0]-a[0])*(i%2?.15:.75)} ${(a[1]+b[1])/2} ${b}`;}p.path(d+' Z',cols[L]);}
   p.rr(-170,-22,250,30,14,'#4a2418');p.rr(-60,-34,240,30,14,'#5e2f1d');p.el(180,-19,12,14,'#c98a55');p.el(-168,-7,12,14,'#b87a48');},{s});}
export function shelf(g,x,y,w,rows,rh){const h=rows.length*rh;g.cut(p=>{p.rect(x,y,w,h+18,dk(C.shelf,.5));p.rect(x,y,w,h,rgba('#2a1812',.4));for(let i=1;i<5;i++)p.rect(x+i*w/5,y,3,h,'rgba(10,6,12,.35)');},{blur:22,dx:12,dy:8,a:.42});
  rows.forEach((R,i)=>{const yy=y+(i+1)*rh;g.rect(x,yy-rh,w,24,'rgba(10,6,14,.35)');for(const[k,dx,s,c]of R){const X=x+dx;if(k==='loaf')loaf(g,X,yy,s,c);if(k==='jar')jar(g,X,yy,s,s*1.35,c||C.crust);if(k==='bot')bottle(g,X,yy,s,c||C.green);if(k==='plate')plate(g,X,yy-s,s);if(k==='bag'){for(let j=0;j<4;j++)baguette(g,X-30+j*20,yy-20,s,-.22+j*.14,j%2?C.crust:lt(C.crust,.1));basket(g,X,yy,s*.62,s*.36);}if(k==='sack')sack(g,X,yy,s,s*1.1);if(k==='pile'){loaf(g,X-s*.42,yy,s*.85);loaf(g,X+s*.42,yy,s*.85,dk(C.crust,.08));loaf(g,X,yy-s*.38,s*.85,lt(C.crust,.08));}}
    g.cut(p=>{p.rect(x-8,yy,w+16,18,lt(C.shelf,.14));p.rect(x-8,yy+11,w+16,7,dk(C.shelf,.2));},{blur:9,dx:2,dy:9,a:.45});});
  g.cut(p=>{p.rect(x-14,y-16,20,h+36,lt(C.shelf,.08));p.rect(x+w-6,y-16,20,h+36,dk(C.shelf,.14));p.path(`M ${x-26} ${y-34} L ${x+w+26} ${y-34} L ${x+w+16} ${y-6} L ${x-16} ${y-6} Z`,lt(C.shelf,.17));},{blur:10,dx:5,dy:6,a:.38});}
export function windowP(g,x,y,w,h){g.cut(p=>{p.rr(x-16,y-16,w+32,h+32,6,lt(C.wood,.16));},{blur:14,dx:6,dy:8,a:.35});const b=g.rect(x,y,w,h,g.lg(0,y,0,y+h,'#8fb6cc','#cfdcd4'));g.clip(b,p=>{p.path(`M ${x} ${y+h*.62} Q ${x+w*.4} ${y+h*.42} ${x+w} ${y+h*.6} L ${x+w} ${y+h} L ${x} ${y+h} Z`,'#8fa58c');p.rect(x+w*.08,y+h*.5,w*.34,h*.5,'#e3d8c2');p.rect(x+w*.27,y+h*.5,w*.15,h*.5,'#c4b8a8');p.rect(x+w*.15,y+h*.62,w*.09,h*.14,C.blue);p.poly([[x+w*.58,y+h*.7],[x+w*.74,y+h*.4],[x+w*.9,y+h*.7]],'#e9e0cc');p.poly([[x+w*.74,y+h*.4],[x+w*.9,y+h*.7],[x+w*.74,y+h*.7]],'#bfb6a8');p.rect(x+w*.6,y+h*.7,w*.28,h*.3,'#e9e0cc');p.rect(x+w*.74,y+h*.7,w*.14,h*.3,'#c4bbad');p.poly([[x,y],[x+w*.4,y],[x,y+h*.6]],'rgba(255,255,255,.22)');});
  g.cut(p=>{p.rect(x+w/2-5,y,10,h,lt(C.wood,.12));p.rect(x,y+h*.46,w,10,lt(C.wood,.12));p.rect(x-30,y+h+10,w+60,20,lt(C.wood,.22));},{blur:5,dx:2,dy:4,a:.35});}
export function board(g,x,y,w,h,lines,title){g.cut(p=>{p.rr(x,y,w,h,5,'#9a6b40');p.rect(x+10,y+10,w-20,h-20,'#2f3d38');p.poly([[x+w*.6,y+10],[x+w-10,y+10],[x+w-10,y+h-10],[x+w*.42,y+h-10]],'rgba(0,0,0,.14)');p.text(title,x+w/2,y+40,w*.15,'#f0e6cf',{weight:800});p.line([[x+w*.2,y+58],[x+w*.8,y+60]],2.5,'#d9a55a');lines.forEach((l,i)=>{p.text(l[0],x+20,y+84+i*28,w*.098,'#e6dcc6',{weight:600,align:'left'});p.text(l[1],x+w-20,y+84+i*28,w*.098,'#e9b765',{weight:700,align:'right'});});},{blur:12,dx:7,dy:8,a:.36});}
export function lamp(g,x,y,s=1){g.at(x,y,p=>p.cut(q=>{q.line([[0,-600],[0,-70]],5,'#2a2024');q.rr(-13,-84,26,30,5,C.brass);q.el(0,8,24,24,'#ffeeb4');q.path('M -20 -58 L 20 -58 C 34 -30 84 -22 92 10 L -92 10 C -84 -22 -34 -30 -20 -58 Z',C.green);q.path('M 4 -58 L 20 -58 C 34 -30 84 -22 92 10 L 30 10 C 32 -20 14 -36 4 -58 Z',dk(C.green,.3));q.rr(-94,4,188,10,5,lt(C.green,.3));},{blur:12,dx:4,dy:6,a:.3}),{s});}
// circles merged into one flat two-tone cloud
export function cloud(g,A,dark,light){if(!A.length)return;for(const[x,y,r]of A)g.el(x,y,r,r,dark);for(const[x,y,r]of A)g.el(x-r*.1-2,y-r*.16-2,r*.86,r*.84,light);}
export function puffs(g,t,t0,list,life=.7){const A=[];for(const[x,y,vx,vy,r,d=0]of list){const k=(t-t0-d)/life;if(k<=0||k>=1)continue;const o=outCubic(k),s=r*Math.min(1,k*6)*(1-inCubic(k));const X=x+vx*o,Y=y+vy*o+18*k*k;A.push([X,Y,s]);}cloud(g,A,'#e6d6b8','#fbf4e4');}
export const fan=(n,seed,x,y,sx,sy,r0,r1)=>{const r=rng(seed);return[...Array(n)].map((_,i)=>{const a=Math.PI+(i+.5)*Math.PI/n+(r()-.5)*.2;return[x+Math.cos(a)*30,y,Math.cos(a)*sx*(.7+r()*.5),Math.sin(a)*sy*(.5+r()*.6),lerp(r0,r1,r()),r()*.06];});};
/* Pino with a hat that can slip (P.hat = px down) */
export const HATC='#efe6d2';
export const PINO={...CAST.pino,hat:null,headExtra:(g,P)=>g.at(0,P.hat||0,z=>z.cut(p=>{p.blob([[-84,-86],[-98,-128],[-64,-164],[-18,-160],[14,-178],[62,-160],[98,-126],[84,-86],[0,-78]],HATC);p.path('M 20 -160 C 60 -150 90 -130 84 -88 L 40 -86 C 52 -110 44 -140 20 -160 Z',rgba(dk(HATC,.4),.25));p.path('M -84 -100 Q 0 -122 84 -100 L 84 -62 Q 0 -86 -84 -62 Z',lt(HATC,.3));p.curve('M -40 -118 L -46 -146 M 4 -122 L 2 -152 M 44 -116 L 52 -140',3,rgba(dk(HATC,.4),.45));},{blur:7,dx:0,dy:5,a:.3}),{rot:P.hatRot||0})};
export const snap=(t,ks)=>kf(t,ks,k=>outBack(k,1.6));  // pose-to-pose with overshoot
export const step=(t,ks)=>{let v=ks[0][1];for(const[a,b]of ks)if(t>=a-.001)v=b;return v;};
export const blinkAt=(t,...a)=>a.some(x=>t>=x-.001&&t<x+.12);

/* ================= s02 : wide ================= */
export const CT=690; // back edge of the counter top
export function counter(g){g.soft(990,1000,640,34,'#120a14',.5,16);g.cut(p=>{const c=C.counter;planks(p,386,740,1148,250,c,15);p.rect(1000,740,534,250,rgba(dk(c,.6),.2));p.rect(386,968,1148,24,dk(c,.42));
    for(const x of[420,1250]){p.rr(x,788,250,156,6,dk(c,.16));p.rr(x+12,800,226,132,5,x>900?dk(c,.05):lt(c,.05));p.rect(x+12,800,226,10,rgba('#1a0f18',.28));}
    p.cut(q=>{q.rr(712,784,496,164,10,'#efe0be');q.rr(724,796,472,140,7,null,C.brick,5);q.text('FORNO',960,842,66,C.brick,{font:'Lora',weight:700,ls:6});q.text('da Pino',960,900,40,dk(C.green,.2),{font:'Lora',weight:700});q.poly([[1010,784],[1208,784],[1208,948],[960,948]],'rgba(60,40,70,.09)');},{blur:8,dx:3,dy:5,a:.35});},{blur:18,dx:8,dy:8,a:.4});
  g.cut(p=>{const c=lt(C.counter,.22);p.poly([[424,CT],[1496,CT],[1552,754],[368,754]],c);p.curve('M 420 712 L 1000 710 M 860 734 L 1530 732',3,rgba(dk(c,.4),.35));p.rect(368,752,1184,24,dk(C.counter,.16));p.rect(368,752,1184,5,lt(c,.2));},{blur:10,dx:0,dy:12,a:.45});
  g.blob([[760,712],[830,700],[960,696],[1090,702],[1170,716],[1120,738],[980,744],[850,740],[770,730]],'rgba(250,243,228,.82)');for(const[x,y,r]of[[730,724,9],[1192,728,11],[1216,712,6],[706,738,6]])g.el(x,y,r*1.6,r*.7,'rgba(250,243,228,.8)');}
export function s02(dur){const s=new Shot();s.bg='#2a1712';
  s.full({z:-520,draw:g=>{wall(g);floor(g);}});
  s.full({z:-420,draw:g=>{windowP(g,404,250,118,190);board(g,1384,236,164,206,[['Pane','2,50'],['Focaccia','3,00'],['Taralli','4,00']],'OGGI');plate(g,418,506,33);plate(g,491,506,25);plate(g,1430,510,36);plate(g,1508,510,30);oven(g);}});
  s.layer({x:960,y:684,z:-415,box:[-230,-250,230,10],anim:true,draw:(g,t)=>flames(g,0,0,t)});
  s.full({z:-340,draw:g=>{const L=[['loaf',90,120],['loaf',215,116],['jar',300,56]];
    shelf(g,-60,176,392,[[['plate',74,46],['bot',150,96,C.green],['bot',192,84,'#8a4a34'],['jar',262,70,'#d9b46a'],['jar',340,66,'#a8432f']],[['pile',118,128],['loaf',300,126,lt(C.crust,.1)]],[['bag',120,150],['loaf',240,112],['loaf',334,100,dk(C.crust,.12)]],[['sack',110,104],['jar',205,80],['pile',310,92]]],146);
    shelf(g,1588,176,392,[[['jar',48,66,C.crust],['jar',124,70,'#6f8a56'],['bot',196,96,C.blue],['bot',238,82,C.green],['plate',318,46]],[['loaf',86,126],['pile',272,128]],[['loaf',62,104,dk(C.crust,.1)],['loaf',162,114],['bag',284,150]],[['pile',90,92],['jar',192,80,'#d9b46a'],['sack',290,104]]],146);}});
  s.full({z:-260,draw:g=>{peel(g,612,800,400,-.03);peel(g,1308,800,400,.03);beams(g);garlic(g,560,60,5);peppers(g,650,64);pan(g,1270,62,44);pan(g,1370,62,34,'#8f8a8a');garlic(g,770,30,3);peppers(g,1160,20);
    sack(g,210,940,190,214);sack(g,360,968,170,176,{c:lt(C.burlap,.1)});crate(g,1650,950,250,126);for(let i=0;i<5;i++)baguette(g,1570+i*40,860,170,-.2+i*.1,i%2?lt(C.crust,.1):C.crust);crate(g,1650,952,250,96);sack(g,1830,985,180,200,{c:lt(C.burlap,.06)});}});
  s.full({z:-30,draw:g=>{counter(g);
    for(let i=0;i<4;i++)baguette(g,470+i*20,690,134,-.24+i*.15,i%2?lt(C.crust,.1):C.crust);basket(g,500,728,128,72);eggs(g,630,722,.82);
    scale(g,1290,724,.82);loaf(g,1430,730,124);loaf(g,1186,716,0.1);jar(g,1172,712,50,64,'#f3ead6');rollpin(g,740,736,150,-.06);}});
  let P={},dgh=[1,1];
  const dough=s.layer({x:960,y:738,z:0,box:[-170,-90,170,40],anim:true,draw:g=>{const[w,h]=dgh;g.cut(p=>{const d=`M ${-112*w} -4 C ${-132*w} ${-44*h} ${-60*w} ${-56*h} 0 ${-54*h} C ${64*w} ${-58*h} ${132*w} ${-42*h} ${112*w} -4 Q 0 12 ${-112*w} -4 Z`,b=p.path(d,'#f2d5a6');p.clip(b,q=>{q.path(`M ${20*w} -90 C ${70*w} -50 ${50*w} -16 ${10*w} 10 L 140 10 L 140 -90 Z`,'rgba(140,84,40,.3)');q.el(-36*w,-46*h,34*w,8,'rgba(255,252,240,.7)',-.15);});},{blur:7,dx:4,dy:5,a:.32});}});
  const pino=s.layer({x:960,y:886,z:0,box:[-300,-740,300,-120],sx:1,sy:1,res:1,anim:true,draw:g=>g.at(0,0,p=>drawChar(p,{...PINO,torsoExtra:q=>{q.c.globalCompositeOperation='destination-out';q.rect(-140,-166,280,120,'#000');q.c.globalCompositeOperation='source-over';}},P),{s:1.16})});
  const big=fan(15,4,0,-14,270,130,30,56).concat(fan(9,9,0,-10,170,220,26,46)),small=fan(6,14,0,-10,150,60,9,17),mst=[[-30,0,-54,30,13],[-12,4,-20,50,10],[14,4,24,48,11],[32,0,58,28,13]];
  s.layer({x:960,y:716,z:10,box:[-420,-460,420,70],anim:true,draw:(g,t)=>{for(const k of[.17,.5,.83])puffs(g,t,k,small,.45);puffs(g,t,1.12,big,.8);puffs(g,t,1.83,mst.map(([x,y,a,b,r])=>[x,y-262,a,b,r]),.55);}});
  s.full({z:220,draw:g=>{sack(g,96,1200,390,400,{open:true});for(const[x,y,w]of[[1720,1130,230],[1910,1150,250]])loaf(g,x,y,w);loaf(g,1822,1030,230,lt(C.crust,.06));crate(g,1830,1260,470,150);}});
  s.layer({x:0,y:0,z:-100,box:[0,0,W,300],draw:g=>{lamp(g,452,196,.95);lamp(g,1468,196,.95);}});
  const gl=s.layer({x:0,y:0,z:-90,add:true,res:.25,box:[-200,-150,W+200,H+150],draw:g=>{g.glow(452,206,330,'#ffb050',.34);g.glow(1468,206,330,'#ffb050',.34);}});
  const og=s.layer({x:960,y:560,z:-300,add:true,order:0,res:.25,box:[-620,-480,620,480],draw:g=>g.glow(0,60,470,'#ff7a28',.3)});og.mesh.renderOrder=dough.mesh.renderOrder-.5;
  s.dust({n:60,col:'#ffeecb'});
  s.upd=(t,t2)=>{s.cam.push=t*30;s.cam.y=-2*t;const f=f12(t2);og.alpha=.85+.15*Math.sin(f*2.3);gl.alpha=1;
    // knead: 4-drawing cycle, alternating heavy side
    const cyc=[[1.0,1.0,0,0],[1.16,.78,8,.02],[1.22,.7,12,.03],[1.08,.92,3,.01]][f%4];const side=Math.floor(f/4)%2?1:-1;const kn=t2<.9;
    if(kn){dgh=[cyc[0],cyc[1]];const d=cyc[2];P={sit:true,bob:d*.8,lean:side*cyc[3],tilt:side*.05-cyc[3]*side,look:[side*.15,1],lid:.42,brow:-.2,mouth:'flat',headY:d*.5,armL:{h:[-34-(side<0?6:0),-172+d*1.3+(side<0?6:0)],bend:-1,hand:'mitt',rot:1.25},armR:{h:[34+(side>0?6:0),-172+d*1.3+(side>0?6:0)],bend:1,hand:'mitt',rot:1.9,flip:true}};}
    else{const up=snap(t2,[[.9,0],[1.04,1],[1.08,1],[1.14,0]]),hit=t2>=1.12;const h=snap(t2,[[1.12,1.5],[1.2,1.3],[1.42,1.05]]);dgh=hit?[h,lerp(.55,1.12,prog(t2,1.12,1.42))]:[lerp(1,.86,up),lerp(1,1.25,up)];
      const pop=snap(t2,[[1.36,0],[1.62,1]]),tw=t2>=1.8&&t2<2.08?(f%2?1:-1):0;
      const id=idle(t2,3,.7);
      P={sit:true,hat:hit&&t2<1.34?-8:pop>.3?-5:0,bob:hit?lerp(9,0,pop)+id.bob*pop*.5:-12*up,headY:hit?lerp(12,-4,pop):-6*up,tilt:hit?lerp(-.02,.075,pop)+id.tilt*pop*.6:0,look:hit?[0,lerp(1,.05,clamp(pop))]:[0,.8],
        lid:hit?(t2<1.42?1:.06):.1,blink:(t2>=1.12&&t2<1.42)||blinkAt(t2,2.04),wide:t2>1.4&&t2<1.8,brow:hit?lerp(-.6,.35,pop):.3,browUpR:pop*3,mouth:t2<1.12?'o':t2<1.44?'flat':t2<1.78?'o':'grin',mw:1.05,mbob:tw*4,
        armL:{h:[-36-lerp(0,20,up),-168-96*up+(hit?6*(1-pop):0)],bend:-1,rot:1.25-up*.9,hand:up>.4?'open':'mitt'},armR:{h:[36+lerp(0,20,up),-168-96*up+(hit?6*(1-pop):0)],bend:1,rot:1.9+up*.9,flip:true,hand:up>.4?'open':'mitt'}};}
  };return s;}

/* ================= s03 : close-up + label ================= */
export function s03(dur){const s=new Shot();s.bg='#2a1712';
  const V=(g,fn,z=1.75,cx=960,cy=420,tx=1380,ty=470)=>g.at(tx-cx*z,ty-cy*z,fn,{s:z});
  s.full({z:-520,draw:g=>{V(g,p=>{wall(p);oven(p);});g.rect(-200,-150,1400,1400,g.lg(-200,0,1180,0,'rgba(44,20,18,.66)','rgba(44,20,18,.62)','rgba(44,20,18,.5)','rgba(44,20,18,0)'));}});
  s.layer({x:1380,y:932,z:-515,box:[-420,-460,420,20],anim:true,draw:(g,t)=>flames(g,0,0,t,1.75)});
  s.full({z:-360,draw:g=>{shelf(g,-190,120,640,[[['bot',240,170,C.green],['bot',310,150,'#8a4a34'],['jar',420,118,'#d9b46a'],['jar',560,112,'#a8432f']],[['pile',330,190],['loaf',545,170]],[['jar',240,130],['bag',390,240],['loaf',560,160,dk(C.crust,.1)]],[['sack',300,190],['loaf',530,190]]],262);plate(g,528,716,62);}});
  s.full({z:-240,draw:g=>{g.cut(p=>{p.rect(-300,-250,2600,300,C.beam);p.rect(-300,30,2600,22,dk(C.beam,.3));},{blur:26,dx:0,dy:18,a:.4});g.at(690,30,p=>garlic(p,0,0,6),{s:1.5});g.at(815,30,p=>peppers(p,0,0),{s:1.4});g.at(1790,20,p=>pan(p,0,0,62));lamp(g,1690,150,1.3);}});
  const gl=s.full({z:-230,add:true,res:.25,draw:g=>{g.glow(1690,160,420,'#ffb050',.32);g.glow(1380,800,700,'#ff7a28',.3);}});
  s.full({z:-226,res:.1,draw:g=>g.rect(-200,-150,W+400,H+300,'rgba(40,24,30,.10)')});   // haze plate: separates the head without blur
  let P={};
  // moustache tip that curls as it is twirled + the pinching finger and thumb
  const TW={...PINO,headExtra:(g,p)=>{if(p.curl){const y=p.mbob||0,c=p.curl;g.taper([54,39+y],[80,52+y],[83+c*2,33-c*3],15,10,8,PINO.moustache);g.taper([83+c*2,36-c*3],[86+c*2,18-c*6],[72-c*2,20-c*5],8,8,2,PINO.moustache);};PINO.headExtra(g,p);}};
  const pinch=g=>{const q=P.pinch;if(!q)return;const[hx,hy]=P.armR.h,[tx,ty]=q,k=PINO.skin,d=dk(k,.2);g.cut(z=>{z.blob([[hx-24,hy-18],[hx-4,hy-23],[hx+17,hy-15],[hx+21,hy+6],[hx+10,hy+21],[hx-14,hy+20],[hx-25,hy+4]],k);z.line([[hx-14,hy-12],[tx+20,ty-13],[tx+3,ty-4]],13,k);z.line([[hx-10,hy+12],[tx+18,ty+13],[tx+4,ty+6]],13,k);z.line([[hx-3,hy-9],[hx-16,hy-8]],2.4,d);z.line([[hx-1,hy+1],[hx-14,hy+2]],2.4,d);},{blur:6,dx:2,dy:3,a:.22});};
  s.layer({x:1285,y:1936,z:0,box:[-300,-645,300,-230],res:2.9,sx:3.39,sy:3.39,anim:true,draw:g=>drawChar(g,TW,{...P,hold:pinch})});
  s.full({z:110,draw:g=>{g.cut(p=>{const c=lt(C.counter,.2);p.rect(-300,1022,2600,260,c);p.rect(-300,1022,2600,9,lt(c,.25));},{blur:18,dx:0,dy:-6,a:.35});for(let i=0;i<4;i++)baguette(g,90+i*44,1010,290,-.26+i*.15,i%2?lt(C.crust,.1):C.crust);basket(g,150,1110,290,190);loaf(g,430,1072,250);loaf(g,1850,1096,300);g.el(760,1062,190,16,'rgba(250,243,228,.8)');}});
  s.label('pino',520,400);s.dust({n:44,col:'#ffeecb'});
  // arm path, one entry per drawing (12fps): out to the side, up, over to the moustache tip
  const PATH=[[96,-172,1],[134,-186,1],[196,-232,1],[172,-306,-1],[142,-348,-1],[134,-344,-1]];
  s.upd=(t,t2)=>{s.cam.push=8+t*26;s.cam.x=t*3;const f=f12(t2);gl.alpha=.88+.12*Math.sin(f*2.1);
    const a=snap(t2,[[.17,0],[.5,1]]),b=snap(t2,[[.74,0],[1.08,1]]),id=idle(t2,5,.5),i=clamp(f-6,0,5),up=i>=5,w=up?(f-11):0,tw=up?Math.sin(w*1.57):0,tc=up?Math.cos(w*1.57):0;
    const h=PATH[i],hx=h[0]+(up?tc*4:0),hy=h[1]+(up?tw*5:0);
    P={bob:id.bob*.6-a*3+b*2,tilt:lerp(lerp(-.03,-.1,a),.075,b)+id.tilt*.5+(up?tw*.012:0),lean:lerp(0,.015,b),look:b>.4?[.0,.05]:[lerp(.05,-.95,a>.4?1:0),a>.4?-.1:.1],lid:lerp(.14,.3,b),lidRot:lerp(0,-.06,b),brow:lerp(-.1,.2,a),browUpR:lerp(0,9,b)+(up?tw*2:0),browUpL:lerp(0,-13,b),browL:lerp(0,.12,b),blink:blinkAt(t2,.17,.8),mouth:a<.4?'flat':'smile',mw:lerp(1,1.12,b),mbob:up?tw*1.2:0,curl:up?1+tw*.8:0,noShadow:true,
      pinch:up?[78+tc*2,-352+tw*3]:0,
      armL:{h:[-92,-170]},hat:b*-4,armR:{h:[hx,hy],len:i>3?72:78,sleeve:i<3?.43:i<4?.38:.27,bend:h[2],hand:i<1?'mitt':i<4?'open':'fist',rot:i<1?undefined:i<4?[0,.2,-.5,-1.7][i]:Math.PI+.12,flip:i>=3}};};return s;}

/* ================= s07 : back office, the joke ================= */
export const BE='#d8c79c';
export function crt(g,mode,t){ // origin = bottom centre of the foot; 540 wide, 440 high
  g.cut(p=>{p.path('M -120 -34 L 120 -34 L 150 0 L -150 0 Z',dk(BE,.22));p.path('M 10 -34 L 120 -34 L 150 0 L 20 0 Z',dk(BE,.36));},{blur:8,dx:6,dy:6,a:.35});
  g.cut(p=>{p.path('M 226 -432 L 296 -396 L 296 -92 L 226 -46 Z',dk(BE,.34));for(let i=0;i<7;i++)p.line([[250,-360+i*30],[282,-350+i*28]],6,dk(BE,.52));p.rr(-264,-440,508,404,24,BE);p.path('M -264 -90 L 244 -90 L 244 -60 Q 244 -36 220 -36 L -240 -36 Q -264 -36 -264 -60 Z',dk(BE,.1));p.rr(-264,-440,508,14,8,lt(BE,.5));p.path('M 120 -440 L 220 -440 Q 244 -440 244 -416 L 244 -60 Q 244 -36 220 -36 L 60 -36 Z',rgba(dk(BE,.6),.12));
    p.rr(-232,-410,444,312,20,dk(BE,.3));p.rr(-222,-400,424,292,18,'#1d1c26');for(let i=0;i<3;i++)p.el(130+i*26,-64,8,8,dk(BE,.35));p.el(-226,-64,8,8,mode==='err'?'#c43a2e':'#59b04a');p.rr(-150,-72,90,14,4,dk(BE,.22));},{blur:16,dx:10,dy:8,a:.38});
  const sc=g.rr(-212,-390,404,272,14,'#123');g.clip(sc,p=>{p.at(-212,-390,q=>{if(mode==='err'){q.rect(0,0,404,272,'#1b34b8');for(let y=0;y<272;y+=8)q.rect(0,y,404,2.5,'rgba(255,255,255,.06)');q.text('ERRORE',202,58,46,'#fff',{weight:800,ls:3});q.text('404',202,136,104,'#ffe04a',{weight:900,ls:4});q.text('pagina non trovata :(',202,210,25,'#fff',{weight:700});if(f12(t)%6<3)q.rect(334,222,14,22,'#fff');}
    else if(mode==='bad'){q.rect(0,0,404,272,'#0a0a14');const r=rng(f12(t)+3);for(let i=0;i<16;i++)q.rect((r()-.3)*200,r()*272,r()*404,3+r()*22,['#fff','#ff4fd0','#33e0e0','#ffe04a','#1b34b8'][i%5]);}
    else q.at(0,0,z=>{uglyStatic(z);uglyFx(z,t);},{sx:404/1018,sy:272/640});});
    p.poly([[-212,-390],[-60,-390],[-150,-118],[-212,-118]],'rgba(255,255,255,.09)');});}
export function binder(g,x,y,w,h,c){g.cut(p=>{p.rr(x,y-h,w,h,4,c);p.rect(x+w*.58,y-h,w*.42,h,rgba(dk(c,.6),.28));p.rect(x+w*.18,y-h*.82,w*.62,h*.3,C.cream);p.el(x+w*.5,y-h*.2,w*.16,w*.16,dk(c,.4));},{blur:5,dx:4,dy:3,a:.3});}
export function note(g,x,y,w,h,c,rot,lines=3,txt){g.at(x,y,p=>p.cut(q=>{q.rect(-w/2,0,w,h,c);if(txt)txt.forEach((s,i)=>q.text(s,0,h*(.34+i*.3),w*.17,dk(C.brick,.3),{weight:700}));else for(let i=0;i<lines;i++)q.rect(-w*.36,h*(.26+i*.2),w*(i%2?.5:.7),4,'rgba(60,40,50,.4)');q.el(0,7,7,7,C.brick);},{blur:5,dx:3,dy:5,a:.3}),{rot});}
export function s07(dur){const s=new Shot();s.bg='#2a1712';
  s.full({z:-520,draw:g=>{g.at(-140,-60,p=>wall(p,-300,1900,900),{s:1.25});
    // passage back to the shop: oven glow
    g.cut(p=>{p.path('M -260 1300 L -260 120 Q 60 -10 330 250 L 330 1300 Z',lt(C.wood,.1));},{blur:16,dx:8,dy:6,a:.4});const a=g.path('M -260 1300 L -260 160 Q 50 40 296 268 L 296 1300 Z','#7d4a30');
    g.clip(a,p=>{p.at(-760,-40,q=>{wall(q);oven(q);floor(q);},{s:.86});p.rect(0,0,300,1300,p.lg(60,0,296,0,'rgba(20,8,16,0)','rgba(20,8,16,.45)'));sack(p,240,1010,190,230);});}});
  s.layer({x:0,y:0,z:-518,box:[-200,330,300,580],anim:true,draw:(g,t)=>g.clip(g.rect(-200,330,480,250),p=>flames(p,44,556,t,.86))});
  s.full({z:-430,draw:g=>{// cork board + calendar + shelf
    g.cut(p=>{p.rr(430,176,330,250,6,lt(C.wood,.12));p.rect(446,192,298,218,'#c08e5a');p.poly([[640,192],[744,192],[744,410],[560,410]],'rgba(70,36,30,.14)');},{blur:14,dx:8,dy:8,a:.36});note(g,506,208,78,82,'#f3ecd8',-.06);note(g,612,204,96,72,'#f0d264',.05,2,['chiamare','web??']);note(g,696,214,62,92,'#e8b8a0',-.04);note(g,520,312,90,70,'#a9c7c2',.06,2);note(g,650,318,96,74,'#f3ecd8',-.03);
    g.cut(p=>{p.rect(1530,150,210,262,'#f3ecdc');p.rect(1530,150,210,72,C.brick);p.text('MARZO',1635,176,28,'#fff6e2',{weight:800,ls:2});p.text('2009',1635,204,22,'#f6dca8',{weight:700});for(let j=0;j<5;j++)for(let i=0;i<6;i++)p.rect(1546+i*31,238+j*32,23,22,j===2&&i===3?C.brick:'#d6cbb5');p.poly([[1680,150],[1740,150],[1740,412],[1650,412]],'rgba(60,40,70,.09)');},{blur:10,dx:6,dy:8,a:.34});
    g.cut(p=>{p.rect(850,330,620,22,lt(C.shelf,.16));p.rect(850,344,620,8,dk(C.shelf,.2));for(const x of[900,1400])p.path(`M ${x} 352 L ${x+18} 352 L ${x+18} 402 L ${x} 380 Z`,C.shelf);},{blur:10,dx:4,dy:14,a:.42});
    let x=880;[[40,150,C.blue],[46,164,C.brick],[36,142,C.green],[46,158,'#c49a4a'],[40,150,'#6d5a78']].forEach(([w,h,c])=>{binder(g,x,330,w,h,c);x+=w+3;});loaf(g,1170,330,112);jar(g,1268,330,64,86);plate(g,1370,284,46);
    sack(g,1840,1010,230,300);g.cut(p=>{planks(p,1700,520,300,24,lt(C.shelf,.12),3);},{blur:10,dx:4,dy:12,a:.4});loaf(g,1790,520,130);bottle(g,1890,520,130,C.green);}});
  s.full({z:-200,draw:g=>{g.at(-140,-30,p=>beams(p),{s:1.15});garlic(g,370,96,5);peppers(g,1500,30);pan(g,800,60,40);lamp(g,1160,150,1.0);}});
  s.layer({x:1160,y:160,z:-190,add:true,res:.3,box:[-520,-420,520,520],draw:g=>g.glow(0,10,430,'#ffb050',.36)});
  // desk
  s.full({z:-20,draw:g=>{g.cut(p=>{const c=C.counter;p.poly([[846,900],[1800,900],[1870,984],[800,984]],lt(c,.2));p.curve('M 850 932 L 1500 930 M 1240 962 L 1850 960',3,rgba(dk(c,.4),.35));p.rect(800,982,1070,26,dk(c,.12));p.rect(800,982,1070,5,lt(c,.4));planks(p,830,1008,1010,300,dk(c,.12),9);p.rect(830,1008,1010,26,'rgba(20,10,20,.35)');p.rr(900,1048,330,120,6,c);p.rr(1300,1048,330,120,6,dk(c,.08));},{blur:16,dx:8,dy:8,a:.4});g.soft(1190,944,300,22,'#140a16',.45,12);
    for(let i=0;i<5;i++)g.cut(p=>p.at(1660,918-i*15,q=>q.rect(-92,-13,184,14,i%2?'#e4d8bf':'#f2ead8'),{rot:(i%3-1)*.025}),{blur:3,dx:2,dy:2,a:.25});
    g.cut(p=>{p.rr(1604,772,92,76,10,'#e9e4d6');p.el(1700,808,20,22,null,0,'#d6cfbf',9);p.rect(1652,772,44,76,'rgba(40,40,80,.13)');p.rect(1604,790,92,8,C.blue);},{blur:6,dx:4,dy:4,a:.3});
    g.curve('M 1480 890 C 1560 830 1580 930 1520 968',6,'#3a3036');}});
  let mode='ok',P={};
  const mon=s.layer({x:1176,y:946,z:-10,box:[-330,-500,340,30],anim:true,draw:(g,t)=>crt(g,mode,t)});
  s.full({z:20,draw:g=>{g.cut(p=>{p.path('M 990 958 L 1370 958 L 1400 1004 L 962 1004 Z',BE);p.path('M 962 1004 L 1400 1004 L 1400 1018 L 962 1018 Z',dk(BE,.32));for(let j=0;j<3;j++)for(let i=0;i<14;i++)p.rr(1000-j*8+i*(26+j*1.1),963+j*13,20,9.5,2,(i+j)%6?lt(BE,.4):dk(BE,.18));},{blur:7,dx:4,dy:5,a:.36});g.cut(p=>{p.el(1490,992,34,21,BE);p.path('M 1490 971 A 34 21 0 0 1 1490 1013 Z',dk(BE,.2));p.line([[1490,972],[1490,990]],3,dk(BE,.45));},{blur:6,dx:4,dy:4,a:.35});loaf(g,1590,1000,96);}});
  const glow=s.layer({x:1166,y:690,z:-5,add:true,res:.25,box:[-520,-420,520,420],draw:g=>g.glow(0,0,400,'#5f86ff',.42)});
  // Pino
  const pino=s.layer({x:640,y:1206,z:10,box:[-420,-1060,480,-60],anim:true,draw:g=>g.at(0,0,p=>drawChar(p,PINO,P),{s:1.68})});
  // sparks + smoke
  const r=rng(31),sm=[...Array(11)].map((_,i)=>({x:-90+r()*200,vx:(r()-.45)*180,vy:-150-r()*210,r:34+r()*44,d:r()*.16,l:.5+r()*.28})),sp=[...Array(13)].map(()=>({a:-Math.PI*(.05+r()*.9),v:180+r()*250,l:.16+r()*.16,w:7+r()*8}));
  s.layer({x:1190,y:510,z:30,box:[-420,-520,420,140],anim:true,draw:(g,t)=>{const u=t-1.85;if(u<0)return;
    if(u<.13)g.poly([...Array(20)].map((_,i)=>{const a=i*.31416,q=(i%2?56:138)*(u<.05?.8:1.1);return[Math.cos(a)*q,Math.sin(a)*q];}),'#ffe07a');if(u<.09)g.poly([...Array(16)].map((_,i)=>{const a=i*.3927+.2,q=i%2?34:80;return[Math.cos(a)*q,Math.sin(a)*q];}),'#fffbe6');
    const A=[];for(const p of sm){const k=(u-p.d)/p.l;if(k<=0||k>=1)continue;const o=outCubic(k),R=p.r*outBack(Math.min(1,k*4))*(1-inCubic(k)),X=p.x+p.vx*o,Y=p.vy*o;A.push([X,Y,R]);}cloud(g,A,'#6f6a78','#a19ca6');
    for(const p of sp){const k=u/p.l;if(k>=1)continue;const d=p.v*outCubic(k),c=Math.cos(p.a),n=Math.sin(p.a);g.taper([c*d*.6,n*d*.6+60*k*k],[c*d*.8,n*d*.8+60*k*k],[c*d,n*d+60*k*k],1,p.w*(1-k*.6),1,k<.4?'#fff2b0':'#ff9a3a');}
    if(u>.6){const a=Math.min(1,(u-.6)*2.5),L=[],Rr=[];for(let i=0;i<=22;i++){const k=i/22,x=44+Math.sin(k*8-u*5)*(5+26*k),y=8-250*k*a,w=(5+9*Math.sin(k*3.14))*a*(1-k*k);L.push([x-w,y]);Rr.unshift([x+w,y]);}g.poly(L.concat(Rr),'#8d8893');}}});
  s.full({z:260,draw:g=>{sack(g,30,1240,380,420,{open:true});crate(g,1880,1250,360,190);loaf(g,1830,1076,210);}});
  s.dust({n:46,col:'#ffeecb'});
  s.upd=(t,t2)=>{s.cam.push=6+t*14;s.cam.x=-24+t*19;const f=f12(t2),u=t2-1.85,E=1.85-.02;
    const id=idle(t2,2,.7);
    // monitor
    const pat=(t2>.08&&t2<.55)?[0,5,1,0][f%4]:(t2>1.1&&t2<1.45?[0,5,1,0][f%4]:0);
    if(t2<E){mode='ok';mon.rot=pat*.0022;mon.y=946+pat*.5;mon.x=1176;glow.alpha=.5;}
    else{mode=u<.14?'bad':'err';const k=Math.max(0,1-u/.5);mon.x=1176+(f%2?1:-1)*15*k*k+8;mon.y=946-46*Math.max(0,Math.sin(Math.min(1,u/.2)*Math.PI));mon.rot=snap(u,[[0,0],[.17,.1],[.34,.055]])+(f%2?1:-1)*.018*k*k;glow.alpha=u<.14?1.6:1;}
    // Pino acting
    const tu=snap(t2,[[.56,0],[.8,1]]);
    if(t2<E){const top=[172,-416+pat*1.6-(t2>.08&&t2<.55?[14,0,4,18][f%4]:t2>1.1&&t2<1.45?[14,0,4,18][f%4]:0)];
      P={...id,lean:lerp(.03,-.015,tu)+id.lean,tilt:lerp(.1,-.05,tu)+id.tilt,bob:id.bob+pat*.4,look:tu>.4?[0,.02]:[.95,.15],lid:lerp(.2,.1,tu),brow:lerp(.1,.35,tu),browUpL:tu*3,mouth:tu>.4?'grin':'smile',mw:1.1,blink:blinkAt(t2,.56,1.46),
        armR:{h:top,len:90,bend:-1,hand:'mitt',rot:.25},armL:tu>.03?{h:[lerp(-96,-132,tu),lerp(-170,-296,tu)],len:lerp(78,66,clamp(tu)),bend:-1,hand:'thumb',rot:lerp(1.2,0,clamp(tu))}:{h:[-92,-166],bend:-1}};}
    else{const j=snap(u,[[0,0],[.09,1],[.3,.25]]),dead=u>=.33,tr=u<.33?(f%2?1:-1)*2.2*(1-u):0,hd=kf(u,[[.36,0],[.48,29],[.56,24]]);
      const lid=step(u,[[0,0],[.33,.62],[.41,.5],[.49,.45],[.78,.72],[.86,1],[.95,1],[1.03,.7],[1.11,.45]]);           // drop, then one slow blink during the turn
      const e=step(u,[[0,0],[.5,.35],[.58,.75],[.66,1],[.86,.5],[.95,0]]),back=step(u,[[0,0],[.78,.2],[.86,.55],[.95,.9],[1.03,1.06],[1.11,1]]);
      const th=kf(u,[[.8,0],[1.16,1]]),br=u>1?Math.sin((u-1)*5)*.8:0;
      P={bob:-10*j+tr+br,tilt:lerp(-.05-.03*j,.05,back),lean:lerp(-.015-.03*j,.004,back),look:[e,e*.14+back*.06],wide:!dead,lid,brow:dead?-1.1:.8,mouth:dead?'flat':'grit',hat:dead?hd:-16*j,hatRot:dead?.05:0,
        armR:{h:[lerp(172,130,u>.05?1:.5),-412-(dead?0:14*j)+back*10],len:90,bend:-1,hand:'open',rot:-.6+back*.12},armL:{h:[-132-th*3,-296-8*j+th*26],len:66,bend:-1,hand:'thumb',rot:-th*.16}};}
  };return s;}
