// s01 space hook, s04 town square, s09 queue, s10 callback. All art in code.
import {Shot,rgba,mix,dk,lt,rng,kf,prog,ease,outBack,outCubic,clamp,lerp} from '../engine.js';
import {drawChar,CAST,idle} from '../char.js';
export const TAU=Math.PI*2;
// ===================================================================== shared props
export const CR='#f3e6c8',TC='#c4553a',STONE='#e3d6bd',WOOD='#7a4a2c';
export function loaf(g,x,y,w,h,{rot=0,n=3,c='#cf8f47'}={}){g.at(x,y,p=>{const o=p.path(`M ${-w/2} ${h*.12} C ${-w*.54} ${-h*.42} ${-w*.24} ${-h*.52} 0 ${-h*.52} C ${w*.24} ${-h*.52} ${w*.54} ${-h*.42} ${w/2} ${h*.12} C ${w*.5} ${h*.5} ${w*.3} ${h*.5} 0 ${h*.5} C ${-w*.3} ${h*.5} ${-w*.5} ${h*.5} ${-w/2} ${h*.12} Z`,c);
  p.clip(o,q=>{q.path(`M ${-w*.6} ${h*.18} Q 0 ${h*.42} ${w*.6} ${-h*.02} L ${w*.6} ${h*.7} L ${-w*.6} ${h*.7} Z`,rgba('#7d4220',.5));q.path(`M ${w*.2} ${-h*.7} Q ${w*.34} 0 ${w*.16} ${h*.7} L ${w*.7} ${h*.7} L ${w*.7} ${-h*.7} Z`,rgba('#7d4220',.24));q.el(-w*.12,-h*.34,w*.3,h*.1,rgba('#ffe2a4',.45));});
  for(let i=0;i<n;i++){const cx=(i-(n-1)/2)*w*.64/n;p.taper([cx-w*.05,h*.12],[cx-w*.02,-h*.14],[cx+w*.07,-h*.36],h*.05,h*.22,h*.05,'#f2d49a');}},{rot});}
export function awning(g,x,y,w,h,n,c1=TC,c2=CR){const sw=w/n,ins=w*.03;
  for(let i=0;i<n;i++){const c=i%2?c2:c1,x0=x-w/2+i*sw,x1=x0+sw,t0=x-w/2+ins+i*(w-2*ins)/n,t1=t0+(w-2*ins)/n;const r=sw/2;
    g.path(`M ${t0} ${y} L ${t1+.6} ${y} L ${x1+.6} ${y+h-r*.7} C ${x1} ${y+h+r*.35} ${x0} ${y+h+r*.35} ${x0} ${y+h-r*.7} Z`,c);
    g.path(`M ${x0} ${y+h-r*.95} L ${x1+.6} ${y+h-r*.95} L ${x1+.6} ${y+h-r*.7} C ${x1} ${y+h+r*.35} ${x0} ${y+h+r*.35} ${x0} ${y+h-r*.7} Z`,rgba('#26213c',.13));}
  g.poly([[x+w*.22,y],[x+w/2-ins,y],[x+w/2,y+h-sw*.35],[x+w*.26,y+h-sw*.35]],rgba('#1b1b3c',.12));g.rect(x-w/2+ins,y,w-2*ins,Math.max(2,h*.07),rgba('#fff3d6',.35));}
export function signboard(g,x,y,w,h,txt,sz){g.rr(x-w/2,y-h/2,w,h,h*.1,'#5a2f1e');g.rr(x-w/2+h*.07,y-h/2+h*.07,w-h*.14,h*.86,h*.07,'#8a3a28');g.path(`M ${x+w*.18} ${y-h*.43} L ${x+w/2-h*.07} ${y-h*.43} L ${x+w/2-h*.07} ${y+h*.43} L ${x+w*.1} ${y+h*.43} Z`,rgba('#2a1530',.18));g.rr(x-w/2+h*.14,y-h/2+h*.14,w-h*.28,h*.72,h*.05,null,'#e4bd6c',Math.max(1.4,h*.025));
  g.text(txt,x+sz*.03,y+sz*.07,sz,rgba('#2a1220',.45),{font:'Fraunces',weight:900,ls:sz*.08});g.text(txt,x,y+sz*.03,sz,'#fbeecb',{font:'Fraunces',weight:900,ls:sz*.08});}
export const smokePuffs=(g,t,x,y,s,col='#f4efe6')=>{for(let i=0;i<7;i++){const k=((t*.42+i/7)%1);const r=s*(6+17*k)*(k>.75?(1-k)/.25:1);g.el(x+Math.sin(k*5+i)*s*7+k*s*22,y-k*s*95,r,r*.88,rgba(mix(col,'#b9bdd2',k*.4),.95*(1-k*.4)));g.el(x+Math.sin(k*5+i)*s*7+k*s*22+r*.3,y-k*s*95+r*.3,r*.6,r*.5,rgba('#6d6f94',.12));}};
export function wheel(g,x,y,r){g.el(x,y,r,r,null,0,'#2a2c38',6);g.el(x,y,r-5,r-5,null,0,'#8b8f9a',1.6);for(let i=0;i<10;i++)g.line([[x,y],[x+Math.cos(i*TAU/10)*(r-4),y+Math.sin(i*TAU/10)*(r-4)]],1.3,'#9a9eaa');g.el(x,y,4,4,'#2a2c38');}

// ===================================================================== SPACE
export const starPts=(()=>{const r=rng(77),o=[];const cl=[...Array(16)].map(()=>[r()*2300-190,r()*1380-150]);for(let i=0;i<900;i++){let x,y;if(r()<.5){const c=cl[r()*16|0];x=c[0]+(r()-.5)*330*r()*2;y=c[1]+(r()-.5)*190*r()*2;}else{x=r()*2320-200;y=r()*1380-150;}o.push([x,y,Math.pow(r(),4)*3.5+1,r()]);}return o;})();
export function glint(g,x,y,s,c){g.poly([[x,y-s*3],[x+s*.5,y-s*.5],[x+s*3,y],[x+s*.5,y+s*.5],[x,y+s*3],[x-s*.5,y+s*.5],[x-s*3,y],[x-s*.5,y-s*.5]],c);}
export function nebula(g,x,y,w,h,col,seed,a=1){const r=rng(seed);const c=g.c;for(let pass=0;pass<3;pass++){const cc=[dk(col,.3),col,lt(mix(col,'#6f6ad0',.3),.05)][pass],k=[1,.74,.4][pass];
    c.save();c.filter=`blur(${[7,5,6][pass]}px)`;const p=[];const n=22;for(let i=0;i<n;i++){const an=i/n*TAU,b=(i%2?.74:1.1)*(.84+r()*.32);p.push([x+Math.cos(an)*w/2*k*b+(pass*w*.05),y+Math.sin(an)*h/2*k*b-pass*h*.05]);}g.blob(p,rgba(cc,a*[.6,.55,.38][pass]));c.restore();}
  for(let i=0;i<7;i++)g.taper([x-w*.55+r()*w*.3,y+(r()-.5)*h*.8],[x+(r()-.5)*w*.3,y+(r()-.5)*h],[x+w*.55-r()*w*.3,y+(r()-.5)*h*.6],2,5+r()*16,1,rgba(lt(col,.14),.10*a));}
export function space(s,{globe=false}={}){
  s.bg='#050716';
  s.full({z:-1400,box:[-420,-300,2340,1380],draw:g=>{g.rect(-420,-300,2760,1680,g.rg(960,560,80,1350,'#0c1030','#070a22','#040616'));
    nebula(g,230,330,330,150,'#28235e',1);nebula(g,500,395,400,190,'#33246a',2);nebula(g,790,120,460,190,'#36216c',3);nebula(g,620,190,220,60,'#2b1f5a',13);
    nebula(g,1700,440,330,150,'#1c3f74',4);nebula(g,1500,740,330,190,'#33206a',5);nebula(g,1330,890,300,130,'#2c1c5c',15);nebula(g,100,900,330,170,'#1b3a6c',6);nebula(g,290,985,260,130,'#24265f',7);
    nebula(g,1250,560,260,90,'#1a2a60',8);nebula(g,1840,120,260,110,'#1c2659',9);nebula(g,1840,1000,360,170,'#1b3468',10);nebula(g,860,520,480,200,'#1b1a4e',11,.75);
    g.rect(-420,-300,2760,1680,'rgba(0,0,0,.3)'); // plate at 0.7x, stars stay bright
    for(const [x,y,z,q] of starPts){g.el(x,y,z,z,q>.93?'#ffd9a0':q>.86?'#b8d0ff':rgba('#ffffff',.5+q*.5));if(z>3){g.glow(x,y,z*5,'#dfe8ff',.35);}}
    for(const [x,y,z] of[[380,320,4],[1790,430,5],[1880,800,5],[1040,20,4],[1580,62,4],[560,130,4],[70,560,3],[1420,1010,4]]){g.glow(x,y,z*8,'#cfe0ff',.4);glint(g,x,y,z,'#fff');}}});
  s.full({z:-1390,anim:true,res:.5,draw:(g,t)=>{const r=rng(5);for(let i=0;i<34;i++){const x=r()*1920,y=r()*1080,p=r()*6.3,z=2+r()*3,a=.5+.5*Math.sin(t*(3+r()*4)+p);glint(g,x,y,z*(.6+a*.7),rgba('#ffffff',a*.95));}}});
  // comet
  s.comet=s.layer({x:366,y:240,z:-1100,box:[-260,-60,60,90],res:1.4,draw:g=>{g.path('M 6 -10 Q -90 6 -210 42 Q -90 30 4 13 Z',g.lg(-210,40,6,0,'rgba(70,120,230,0)','rgba(70,130,235,.75)','#9cc6ff'));g.path('M 6 -6 Q -60 4 -140 25 Q -60 18 4 8 Z',g.lg(-140,24,6,0,'rgba(200,225,255,0)','rgba(225,240,255,.95)'));g.glow(0,0,46,'#bcd8ff',.7);g.el(0,0,11,10,'#f4f8ff');g.el(3,3,7,6,'#c9dcf5');}});
  // moon
  s.moon=s.layer({x:534,y:402,z:-900,box:[-120,-120,120,120],res:1.6,draw:g=>{g.glow(0,0,110,'#c8d4ff',.28);const o=g.blob([[-42,8],[-36,-26],[-8,-46],[26,-42],[45,-14],[42,20],[18,43],[-20,42]],'#e4e1d8');g.clip(o,p=>{p.path('M -60 -10 Q -14 40 50 10 L 60 60 L -60 60 Z',rgba('#6d7090',.42));p.path('M -60 -30 Q -30 30 10 60 L -60 60 Z',rgba('#6d7090',.35));for(const [x,y,r] of[[10,-20,9],[-14,-4,6],[24,4,7],[-2,18,8],[-24,-22,5]]){p.el(x,y,r,r*.86,'#b9b6b2');p.el(x+1.5,y+2,r*.72,r*.6,'#cdcac3');}});}});
  // sun
  s.sun=s.layer({x:1530,y:230,z:-1000,box:[-240,-240,240,240],res:1.2,draw:g=>{g.glow(0,0,235,'#ff9a3c',.5);for(let i=0;i<14;i++){const a=i/14*TAU+.1,l=i%2?80:112,w=.075;g.poly([[Math.cos(a-w)*50,Math.sin(a-w)*50],[Math.cos(a)*l,Math.sin(a)*l],[Math.cos(a+w)*50,Math.sin(a+w)*50]],i%2?'#e98a35':'#f6b95a');}g.el(0,0,50,50,'#f0a045');g.el(-2,-2,43,43,'#f8c367');g.el(-5,-5,33,33,'#ffe1a0');g.el(-7,-7,20,20,'#fff4d2');}});
  // little ringed planet
  s.planet=s.layer({x:210,y:850,z:-950,box:[-150,-110,150,110],res:1.5,draw:g=>{g.at(0,0,p=>{const ring=(a0,a1)=>{for(const [r,w,c] of[[82,7,'#b9a7d6'],[70,5,'#e9d9c8']]){const q=new Path2D();q.ellipse(0,0,r,r*.24,0,a0,a1);p.c.lineCap='butt';p.c.lineWidth=w;p.c.strokeStyle=c;p.c.stroke(q);}};ring(Math.PI,TAU);const o=p.el(0,0,43,43,'#d9814f');p.clip(o,q=>{q.path('M -60 -20 Q 0 -8 60 -24 L 60 -8 Q 0 6 -60 -6 Z','#eaa570');q.path('M -60 10 Q 0 24 60 8 L 60 20 Q 0 36 -60 22 Z','#c0643f');q.path('M 12 -60 Q 34 0 6 60 L 60 60 L 60 -60 Z',rgba('#2a1540',.32));});ring(0,Math.PI);},{rot:.2});}});
}
// ---- globe (orthographic projection of coarse hand-made continents)
export const LON0=20*Math.PI/180,LAT0=23*Math.PI/180;
export function pr(lon,lat,R){const l=lon*Math.PI/180-LON0,p=lat*Math.PI/180;let x=Math.cos(p)*Math.sin(l),y=Math.cos(LAT0)*Math.sin(p)-Math.sin(LAT0)*Math.cos(p)*Math.cos(l);const c=Math.sin(LAT0)*Math.sin(p)+Math.cos(LAT0)*Math.cos(p)*Math.cos(l);if(c<0){const h=Math.hypot(x,y)||1;x/=h;y/=h;x*=1.04;y*=1.04;}return[x*R,-y*R];}
export const AF=[[-17,15],[-16,21],[-13,27],[-9,31],[-6,35.5],[3,37],[10,37],[11,33.5],[20,31],[25,32],[32,31],[34,27],[37,21],[39,15],[43,11.5],[51,12],[48,5],[42,-2],[39,-7],[41,-15],[35,-20],[35,-25],[32,-29],[26,-34],[19,-35],[15,-27],[12,-18],[13,-9],[9,-1],[9,4],[3,6],[-5,5],[-9,5],[-13,9]];
export const EU=[[-9,37],[-9,43],[-2,43.5],[-1,46],[-5,48.5],[2,51],[5,53],[8,54],[8,57.5],[11,57],[10,54.5],[14,54],[20,55],[23,59],[30,60],[33,67],[42,67],[55,69],[70,73],[90,76],[112,76],[140,70],[140,40],[118,28],[107,12],[100,8],[97,16],[91,22],[87,21],[80,14],[77,8],[73,18],[67,25],[57,26],[50,30],[48,30],[51,25],[56,25],[59,22],[52,16],[44,12.5],[39,20],[35,28],[35,33],[36,36.5],[30,36.5],[27,37],[26,40],[23.5,38],[22,36.5],[19.5,41],[14,45.5],[12.3,44.5],[16,41.5],[18.5,40],[16,38],[12,42],[9,44.5],[3,43],[0,40],[-2,37],[-6,36]];
export const LANDS=[[[5,58.5],[5,62],[12,66],[19,70.5],[28,71],[31,67],[24,65.5],[20,63],[18,60],[15,56],[12,57]],[[-5,50],[1.5,51],[0,53.5],[-2,56],[-3,58.7],[-6,57],[-3,54]],[[-10,52],[-6,52.5],[-6,55],[-9,54]],[[12.4,38],[15.6,38.2],[15,36.7]],[[8.2,39],[9.7,39.2],[9.4,42.5],[8.5,42]],[[-24,65],[-18,66.5],[-14,65],[-19,63.4]],[[-44,60],[-30,67],[-20,71],[-18,77],[-28,81],[-50,79],[-54,70],[-51,64]],[[23.5,35.4],[26.3,35.3],[25,34.8]]];
export const MAD=[[44,-25],[47,-25],[50,-15],[44,-17]],SA=[[-35,-5],[-50,2],[-62,10],[-80,8],[-80,-20],[-70,-40],[-58,-38],[-48,-27],[-39,-15]];
export function globeSurf(g,R){const P=a=>a.map(q=>pr(q[0],q[1],R));const sea='#2a68b4';const ball=g.el(0,0,R,R,sea);
  g.clip(ball,p=>{p.el(-R*.1,R*.1,R*.9,R*.92,'#2d70bd');p.el(R*.1,-R*.05,R*.62,R*.66,rgba('#3b83cf',.55));
    const land=(poly,base,facets)=>{const sh=P(poly).map(q=>[q[0]+R*.012,q[1]+R*.018]);p.poly(sh,rgba('#123a78',.55));const o=p.poly(P(poly),base);p.clip(o,q=>facets(q));};
    land(SA,'#6f9d4a',q=>q.poly(P([[-80,8],[-52,2],[-60,-40],[-85,-40]]),'#5a873f'));
    land(AF,'#c79a4c',q=>{q.poly(P([[-20,14],[-18,38],[-4,38],[4,22],[-2,4],[-14,2]]),'#a97e3b');q.poly(P([[4,38],[16,38],[24,14],[10,14],[3,22]]),'#d8ae5e');q.poly(P([[24,14],[36,33],[42,12],[30,4]]),'#b98b42');q.poly(P([[36,16],[54,14],[42,-6],[32,4]]),'#a07636');q.poly(P([[2,8],[10,14],[24,14],[31,4],[22,-6],[8,-4]]),'#8d9a45');q.poly(P([[8,-4],[22,-6],[24,-24],[10,-26]]),'#b58a43');q.poly(P([[22,-6],[31,4],[44,-6],[42,-20],[24,-24]]),'#8f6a31');q.poly(P([[10,-24],[24,-24],[38,-22],[30,-38],[14,-38]]),'#a27a3a');});
    land(MAD,'#7f8f42',()=>{});
    land(EU,'#7db057',q=>{q.poly(P([[-12,34],[-12,52],[4,52],[8,44],[0,36]]),'#6a9d49');q.poly(P([[8,44],[4,56],[22,58],[30,46],[20,40]]),'#89bb61');q.poly(P([[30,46],[22,62],[52,72],[60,50],[46,42]]),'#72a64f');q.poly(P([[60,50],[52,72],[100,80],[90,50]]),'#8dbd63');q.poly(P([[90,50],[100,80],[150,74],[130,30],[100,30]]),'#64954a');q.poly(P([[46,42],[60,50],[90,50],[96,30],[70,24],[54,30]]),'#9fae58');q.poly(P([[34,38],[46,42],[56,28],[60,20],[44,10],[34,28]]),'#cfa557');q.poly(P([[34,28],[46,26],[50,14],[42,10]]),'#b48a45');q.poly(P([[70,24],[96,30],[90,6],[72,6]]),'#6d9f4a');});
    for(const l of LANDS)land(l,l[0][0]===-45?'#e8eef2':'#78ab53',q=>{const c=P([l[2]])[0];q.poly([[c[0],c[1]-R],[c[0]+R,c[1]-R],[c[0]+R,c[1]+R],[c[0]+R*.02,c[1]+R]],rgba('#2f5e3a',.2));});
    p.blob(P([[28,42],[30,46],[34,45.5],[40,43.5],[40,41.5],[34,42]]),'#2a68b4');p.blob(P([[48,38],[48,46],[53,46],[53,37]]),'#2a68b4');
    // mountains + tufts
    for(const [lo,la] of[[8,46],[11,46.5],[14,47],[44,42],[72,36],[78,33],[84,30]]){const q=pr(lo,la,R),z=R*.028;p.poly([[q[0]-z,q[1]+z*.7],[q[0],q[1]-z],[q[0]+z,q[1]+z*.7]],'#dfe6df');p.poly([[q[0],q[1]-z],[q[0]+z,q[1]+z*.7],[q[0]+z*.2,q[1]+z*.7]],'#93a7a0');}
    // cloud dashes, two tones
    for(const [x,y,l,a,w] of[[-.32,-.84,.3,-.42,.05],[-.6,-.6,.13,1.0,.035],[-.2,-.46,.18,.12,.05],[.26,-.43,.17,-.12,.045],[.4,-.62,.2,-.85,.04],[.38,-.33,.18,-.42,.055],[.7,-.36,.22,-.6,.06],[.7,.02,.14,-.4,.05],[-.32,.12,.17,.45,.045],[-.66,.42,.2,.75,.035],[.66,.5,.26,-.55,.05],[.2,.72,.18,.05,.04],[-.74,-.12,.14,-1.1,.035]]){
      const L=l*R*.66,H=w*R*1.35;const st=(q,ox,oy,k,kh,c)=>q.path(`M ${ox-L*k} ${oy+H*.1*kh} C ${ox-L*k*.6} ${oy-H*.5*kh} ${ox+L*k*.5} ${oy-H*.62*kh} ${ox+L*k} ${oy-H*.1*kh} C ${ox+L*k*.6} ${oy+H*.5*kh} ${ox-L*k*.5} ${oy+H*.55*kh} ${ox-L*k} ${oy+H*.1*kh} Z`,c);
      p.at(x*R,y*R,q=>{st(q,4,5,1,1,rgba('#143a73',.3));st(q,0,0,1,1,'#cfdff1');st(q,-L*.08,-H*.1,.8,.62,'#ffffff');if(l>.19)st(q,L*.45,H*.75,.5,.5,'#e4eefa');},{rot:a});}
  });}
export function globeShade(g,R){const b=new Path2D();b.arc(0,0,R,0,7);g.clip(b,p=>{ // hard crescents, dark side lower-left like the reference
    const cres=(ox,oy,k,c,a)=>{const q=new Path2D();q.rect(-R*2,-R*2,R*4,R*4);q.arc(ox,oy,R*k,0,TAU);p.c.fillStyle=rgba(c,a);p.c.fill(q,'evenodd');};
    cres(R*.2,-R*.13,1.03,'#0a1c52',.3);cres(R*.1,-R*.07,1.0,'#0a1c52',.34);
    const q=new Path2D();q.arc(0,0,R*1.02,0,TAU);q.arc(0,0,R*.93,0,TAU);p.c.fillStyle=rgba('#5f9cff',.33);p.c.fill(q,'evenodd');});
  const c=g.c;const ring=(r,w,col,bl)=>{c.save();if(bl)c.filter=`blur(${bl}px)`;c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=w;c.strokeStyle=col;c.stroke();c.restore();};
  ring(R+4,34,rgba('#2f6bff',.55),9);ring(R+1,15,'#4f8cf2');ring(R-1,8,'#9cc8ff');
  c.lineCap='round';for(const [a,b2] of[[3.5,4.15],[5.1,5.75],[1.9,2.25],[.35,.6]]){c.beginPath();c.arc(0,0,R-1,a,b2);c.lineWidth=5;c.strokeStyle='#e8f4ff';c.stroke();}}
// ---- the little bakery that sits on the planet: origin = its floor centre; ~240 wide x 300 tall
export function mini(g,R){
  g.cut(p=>{ // plinth moulded to the planet
    const a=136,yy=x=>R-Math.sqrt(R*R-x*x);p.path(`M ${-a} ${yy(a)+20} L ${-a+8} -8 Q 0 -13 ${a-8} -8 L ${a} ${yy(a)+20} Q 0 ${-4} ${-a} ${yy(a)+20} Z`,'#b9ab92');p.path(`M ${-a+7} -10 Q 0 -16 ${a-7} -10 L ${a-7} 2 Q 0 -4 ${-a+7} 2 Z`,'#e9dec6');p.path(`M 40 -13 L ${a-7} -10 L ${a} ${yy(a)+20} L 60 6 Z`,rgba('#1c2350',.16));},{blur:6,dx:0,dy:3});
  g.cut(p=>{ // chimney
    p.rect(48,-262,34,80,'#c9b394');p.rect(66,-262,16,80,'#a28a72');p.rect(43,-270,44,13,'#b65a3c');p.rect(66,-270,21,13,'#8f4230');},{blur:4,dx:1,dy:2});
  g.cut(p=>{ // wall
    p.rect(-106,-152,212,142,STONE);p.poly([[34,-152],[106,-152],[106,-10],[44,-10]],rgba('#4a4470',.2));for(const [x,y,w,h] of[[-98,-70,20,10],[-100,-36,16,10],[84,-58,18,10],[88,-30,14,9],[-2,-30,16,9]])p.rr(x,y,w,h,2,null,'#c6b698',1.6);p.rect(-106,-22,212,12,'#c4b496');},{blur:6,dx:3,dy:3});
  g.cut(p=>{ // roof
    p.poly([[-122,-148],[-84,-216],[84,-216],[122,-148]],'#c4603f');p.poly([[30,-216],[84,-216],[122,-148],[46,-148]],'#a34a33');for(let i=1;i<9;i++){const k=i/9;p.line([[lerp(-84,84,k),-215],[lerp(-122,122,k),-150]],1.8,rgba('#7d3324',.5));}p.line([[-103,-182],[103,-182]],1.8,rgba('#7d3324',.45));p.rr(-88,-222,176,10,4,'#d9774f');p.rr(-124,-152,248,9,3,'#8c3d2b');},{blur:5,dx:1,dy:3});
  // door
  g.path('M -84 -10 L -84 -70 Q -84 -92 -58 -92 Q -32 -92 -32 -70 L -32 -10 Z','#b7a688');g.path('M -78 -10 L -78 -68 Q -78 -86 -58 -86 Q -38 -86 -38 -68 L -38 -10 Z',WOOD);g.path('M -56 -10 L -56 -86 Q -38 -86 -38 -68 L -38 -10 Z',dk(WOOD,.2));g.rr(-72,-70,28,24,4,'#ffd98a');g.line([[-58,-70],[-58,-46]],2.4,'#5d3622');g.line([[-68,-40],[-68,-14]],1.6,'#5d3622');g.line([[-58,-42],[-58,-12]],1.6,'#4a2a1a');g.el(-44,-38,2.8,2.8,'#f0c766');
  // window with loaves
  g.rr(-20,-86,118,62,3,'#6a3f27');g.rect(-15,-81,108,52,'#ffdf94');g.rect(-15,-81,108,14,'#e8b968');g.rect(-15,-57,108,3.5,'#9a6236');for(let i=0;i<4;i++)loaf(g,2+i*24,-63,21,12,{n:2});for(let i=0;i<3;i++)loaf(g,8+i*31,-36,28,14,{n:3,c:'#c07f3c'});g.line([[39,-81],[39,-29]],3,'#6a3f27');g.poly([[-8,-29],[14,-81],[24,-81],[2,-29]],'rgba(255,255,255,.22)');g.rect(-24,-26,126,7,'#d9ccb0');
  g.cut(p=>awning(p,0,-124,234,44,10),{blur:6,dx:1,dy:5,a:.4});
  g.cut(p=>signboard(p,0,-158,176,54,'FORNO',41),{blur:5,dx:1,dy:4,a:.4});
  // flower pots + lamp
  for(const x of[-98,-22])0;g.path('M -106 -12 L -102 -32 L -86 -32 L -90 -12 Z','#b65a3c');for(const [x,y] of[[-100,-38],[-92,-42],[-88,-35]])g.el(x,y,7,7,'#5f8f4c');g.el(-96,-42,3,3,'#e8657a');g.el(-88,-39,3,3,'#e8657a');
}
export function dustPuffs(g,t,t0){for(const s of[-1,1]){const L=[];for(let i=0;i<8;i++){const k=prog(t,t0+i*.015,t0+.6+(i%4)*.055);if(k<=0||k>=1)continue;const e=outCubic(k);const x=s*(92+[6,34,58,88,20,72,104,46][i]*(.35+e*1.05)),r=[30,37,33,28,24,26,21,20][(i*(s>0?3:1))%8]*Math.min(1,k*5+.45)*(k<.5?1:Math.pow(1-(k-.5)/.5,.7));L.push([x,2-[6,18,14,8,46,38,26,58][i]*(.4+.6*e)+Math.max(0,Math.abs(x)-130)*.2,r]);}
    for(const [x,y,r] of L)g.el(x,y,r,r*.95,'#d9c8a8');for(const [x,y,r] of L)g.el(x-r*.08,y-r*.1,r*.9,r*.85,'#f3e8d0');for(const [x,y,r] of L)g.el(x-r*.2,y-r*.3,r*.5,r*.42,'#fffaf0');}}
export function planetGroup(s,{x,y,R,res=1.3}){const G={};
  G.halo=s.layer({x,y,box:[-R*1.9,-R*1.9,R*1.9,R*1.9],res:.5,draw:g=>{g.glow(0,0,R*1.85,'#2a62ff',.62);}});
  G.surf=s.layer({x,y,box:[-R-6,-R-6,R+6,R+6],res,draw:g=>globeSurf(g,R)});
  G.shade=s.layer({x,y,box:[-R-50,-R-50,R+50,R+50],res,draw:g=>globeShade(g,R)});return G;}

export function s01(){const s=new Shot(),X=960,Y=752,R=288;space(s);const G=planetGroup(s,{x:X,y:Y,R});
  const warm=s.layer({x:X,y:Y-R-110,box:[-330,-330,330,330],res:.4,draw:g=>g.glow(0,0,320,'#ffb45c',.34)});
  const smoke=s.layer({x:X+66,y:Y-R-268,box:[-80,-170,120,40],anim:true,draw:(g,t)=>{if(t>.95)smokePuffs(g,t,0,0,.95*Math.min(1,(t-.95)*2.5));}});
  const B=s.layer({x:X,y:Y-R+4,box:[-180,-300,180,60],res:2,draw:g=>mini(g,R)});
  s.layer({x:X,y:Y-R,box:[-420,-200,420,160],anim:true,draw:(g,t)=>dustPuffs(g,t,.66)});
  s.dust({n:26,a:.45,size:2.4});s.look.vig=.34;s.look.tint=[1.08,1.07,1.08];
  s.upd=(t,t2)=>{s.cam.push=t*38;
    const k=t<.12?0:kf(t,[[.12,.1],[.33,1.05],[.42,1.03],[.5,1]],q=>q);const hit=t2>=.66&&t2<.92?[.965,1.02,1][Math.min(2,Math.floor((t2-.66)*12))]:1;
    for(const L of[G.surf,G.shade,G.halo]){L.alpha=t<.12?0:1;L.sx=k*(2-hit);L.sy=k*hit;L.y=Y+(1-hit)*R*.6;}
    G.surf.rot=-.55*(1-outCubic(prog(t,.12,.6)))+t*.012;
    // drop + squash
    const on=t>=.54;B.alpha=on?1:0;const fall=prog(t,.54,.68),yy=(1-fall*fall)*-250;let sq=1;const q=t2-.66;if(q>=0)sq=[.74,.9,1.09,.97,1][Math.min(4,Math.floor(q*12))];else sq=1.08;
    B.y=Y-R+4+yy+(1-hit)*30;B.sy=sq;B.sx=1+(1-sq)*.6;warm.alpha=ease(prog(t,.62,.95));
    s.sun.rot=t*.05;s.comet.x=366+t*16;s.comet.y=240-t*4;s.planet.rot=Math.sin(t)*.03;};
  return s;}

// ===================================================================== TOWN SQUARE (world X; FORNO centre at 900)
export const HZ='#b9cfe0';
export function shutters(g,x,y,w,h,col,{box=false,arch=false,n=0,haze=0,open=true}={}){const z=c=>mix(c,HZ,haze);
  g.rr(x-w/2-8,y-8,w+16,h+16,arch?w*.3:3,z('#d8c9ab'));g.rr(x-w/2,y,w,h,arch?w*.28:2,z('#3b4a63'));g.poly([[x-w/2,y+h*.62],[x+w*.1,y],[x+w*.38,y],[x-w/2,y+h]],z('#5f7690'));g.line([[x,y],[x,y+h]],4,z('#f1e9d6'),'butt');g.line([[x-w/2,y+h*.45],[x+w/2,y+h*.45]],4,z('#f1e9d6'),'butt');
  for(const s of[-1,1]){const sx=s<0?x-w/2-w*.5-3:x+w/2+3;const c=z(s>0?dk(col,.14):col);g.rect(sx+3,y+5,w*.5,h,rgba('#1b2140',.2));g.rect(sx,y-2,w*.5,h+4,c);for(let i=1;i<7;i++)g.line([[sx+5,y+i*h/7],[sx+w*.5-5,y+i*h/7]],3,rgba(dk(col,.5),.35),'butt');g.rect(sx,y-2,w*.5,h+4,null,rgba(dk(col,.4),.35),2.5);}
  g.rect(x-w/2-12,y+h+6,w+24,8,z('#cdbd9d'));
  if(box){g.rect(x-w/2-4,y+h-10,w+8,22,z('#a5523a'));g.rect(x+w*.1,y+h-10,w*.4+4,22,z('#853f2f'));const r=rng(x|0);for(let i=0;i<10;i++)g.el(x-w/2+r()*w,y+h-13-r()*9,8+r()*4,7+r()*3,z(r()<.5?'#5d8a4a':'#48753f'));for(let i=0;i<7;i++)g.el(x-w/2+4+r()*(w-8),y+h-18-r()*8,4.5,4.5,z(['#e06a6a','#f0c0a0','#e8d45a'][i%3]));}}
export function roof(g,x0,x1,y,h,col,ov=26,ins=60){g.poly([[x0-ov,y],[x0+ins,y-h],[x1-ins,y-h],[x1+ov,y]],col);const m=lerp(x0,x1,.62);g.poly([[m,y-h],[x1-ins,y-h],[x1+ov,y],[m+22,y]],dk(col,.2));const n=Math.round((x1-x0)/30);for(let i=1;i<n;i++){const k=i/n;g.line([[lerp(x0+ins,x1-ins,k),y-h+2],[lerp(x0-ov,x1+ov,k),y]],2.4,rgba(dk(col,.5),.35));}for(const k of[.36,.7])g.line([[lerp(x0+ins,x0-ov,k),y-h+h*k],[lerp(x1-ins,x1+ov,k),y-h+h*k]],2.4,rgba(dk(col,.5),.3));g.rect(x0-ov,y-4,x1-x0+2*ov,13,dk(col,.34));g.rr(x0+ins-8,y-h-7,x1-x0-2*ins+16,13,6,lt(col,.14));}
export function blocks(g,x0,x1,y0,y1,n,seed,col){const r=rng(seed);for(let i=0;i<n;i++){const w=34+r()*30,h=16+r()*8,x=x0+r()*(x1-x0-w),y=y0+r()*(y1-y0-h);g.path(`M ${x} ${y+h} L ${x} ${y} L ${x+w} ${y}`+(r()<.5?` L ${x+w} ${y+h} Z`:''),null,col,2.6);}}
export function house(g,{x0,x1,top,gy=800,wall,roofC,rh=90,sh,rows=[],door,seed=1,flat=false}){
  g.cut(p=>{const w=x1-x0;p.rect(x0,top,w,gy-top,wall);p.poly([[x0+w*.6,top],[x1,top],[x1,gy],[x0+w*.66,gy]],rgba('#3c3f72',.13));blocks(p,x0+8,x1-8,top+30,gy-60,Math.round(w/42),seed,rgba(dk(wall,.4),.35));p.rect(x0,gy-46,w,46,dk(wall,.14));p.line([[x0,gy-46],[x1,gy-46]],3,rgba(dk(wall,.4),.5));p.rect(x0,top,w,26,rgba('#23264e',.16));
    if(flat){p.rect(x0-12,top-26,w+24,30,lt(wall,.2));p.rect(x0-12,top-2,w+24,9,dk(wall,.26));}else roof(p,x0,x1,top,rh,roofC);},{blur:16,dx:9,dy:6,a:.34});
  for(const r of rows)shutters(g,r[0],r[1],r[2]||74,r[3]||104,r[5]||sh,{box:r[4]});
  if(door){const [dx,dw,dh,dc]=door;g.path(`M ${dx-dw/2-16} ${gy} L ${dx-dw/2-16} ${gy-dh+dw*.3} Q ${dx-dw/2-16} ${gy-dh-18} ${dx} ${gy-dh-18} Q ${dx+dw/2+16} ${gy-dh-18} ${dx+dw/2+16} ${gy-dh+dw*.3} L ${dx+dw/2+16} ${gy} Z`,dk(wall,.2));const d=g.path(`M ${dx-dw/2} ${gy} L ${dx-dw/2} ${gy-dh+dw*.3} Q ${dx-dw/2} ${gy-dh} ${dx} ${gy-dh} Q ${dx+dw/2} ${gy-dh} ${dx+dw/2} ${gy-dh+dw*.3} L ${dx+dw/2} ${gy} Z`,dc);g.clip(d,q=>{q.rect(dx,gy-dh,dw,dh,rgba('#141a3a',.2));for(let i=1;i<5;i++)q.line([[dx-dw/2+i*dw/5,gy-dh],[dx-dw/2+i*dw/5,gy]],2.4,rgba(dk(dc,.5),.6));q.rect(dx-dw/2,gy-dh,dw,16,rgba('#141a3a',.35));});g.el(dx+dw*.3,gy-dh*.44,5,5,'#e5bd62');g.rect(dx-dw/2-22,gy-10,dw+44,12,lt(wall,.1));}}
export function forno(g){ // FORNO facade in world coords, 490..1310
  const x0=490,x1=1310,top=128,gy=800;
  g.cut(p=>{p.rect(x1-210,-20,92,150,'#cdb896');p.rect(x1-164,-20,46,150,'#a58f78');p.rect(x1-222,-34,116,22,'#b65a3c');p.rect(x1-164,-34,58,22,'#8f4230');},{blur:8,dx:3,dy:3});
  g.cut(p=>{p.rect(x0,top,x1-x0,gy-top,STONE);p.poly([[x0+520,top],[x1,top],[x1,gy],[x0+560,gy]],rgba('#4a4470',.13));blocks(p,x0+10,x1-10,top+20,330,20,41,'#c9b999');blocks(p,x0+6,x0+110,440,740,5,42,'#c9b999');blocks(p,x1-120,x1-10,440,740,5,43,'#b9a98c');
    for(const s of[0,1])for(let i=0;i<11;i++){const w=i%2?34:52,x=s?x1-w:x0;p.rect(x,top+10+i*61,w,58,s?'#c9bba0':'#eee3cb');p.line([[x,top+69+i*61],[x+w,top+69+i*61]],2.5,'#bfae8e','butt');}
    p.rect(x0,gy-52,x1-x0,52,'#bcab8d');p.rect(x0+540,gy-52,x1-x0-540,52,'#a4957f');p.line([[x0,gy-52],[x1,gy-52]],4,'#d8caae','butt');p.rect(x0,top,x1-x0,24,rgba('#23264e',.2));roof(p,x0,x1,top,92,TC,30,80);},{blur:20,dx:12,dy:6,a:.4});
  shutters(g,592,170,64,108,'#5f8067',{box:true});shutters(g,1208,170,64,108,'#5f8067',{box:true});
  // door (left)
  g.cut(p=>{p.path('M 548 800 L 548 455 Q 548 418 640 418 Q 732 418 732 455 L 732 800 Z','#c9b795');},{blur:5,dx:1,dy:2});
  const d=g.path('M 566 800 L 566 440 L 714 440 L 714 800 Z',WOOD);g.clip(d,q=>{q.rect(640,430,80,380,dk(WOOD,.2));for(const x of[596,611,684,699])q.line([[x,650],[x,800]],2.6,rgba('#3a2015',.55));q.rect(566,440,148,40,rgba('#1a1430',.4));q.line([[640,440],[640,800]],4,'#4a2a1a');});
  for(const x of[580,650]){g.rr(x,492,50,136,4,'#5d3622');g.rr(x+5,497,40,126,3,'#ffd98a');g.poly([[x+5,590],[x+45,520],[x+45,550],[x+5,620]],'rgba(255,255,255,.3)');g.line([[x+25,497],[x+25,623]],3,'#5d3622','butt');}g.el(632,664,6,6,'#efc566');g.el(649,664,6,6,'#efc566');g.rect(536,786,208,16,'#efe4cc');g.rect(640,786,104,16,'#d3c5a8');
  // window (right): warm shop full of loaves
  g.cut(p=>p.rr(780,436,470,300,6,'#6a3f27'),{blur:8,dx:2,dy:4});g.rect(794,450,442,272,g.lg(0,450,0,722,'#e9b565','#ffe3a0'));
  g.rect(794,540,442,9,'#8c5730');g.rect(794,549,442,6,rgba('#5a3420',.3));g.rect(794,634,442,9,'#8c5730');g.rect(794,643,442,6,rgba('#5a3420',.3));g.rect(794,708,442,14,'#a86d3c');
  for(let i=0;i<8;i++){g.line([[812+i*24,540],[818+i*24,474+(i%3)*8]],14,i%2?'#c98944':'#d79c55');g.line([[816+i*24,522],[822+i*24,517]],3,'#f0d29a');}g.path('M 798 516 L 1002 516 L 994 541 L 806 541 Z','#9a6a3c');for(let i=0;i<9;i++)g.line([[808+i*23,518],[812+i*22,540]],2.4,'#7c4f2a');
  for(let i=0;i<4;i++)loaf(g,1040+i*52,522,50,36,{n:2,c:'#c98944'});for(let i=0;i<6;i++)loaf(g,830+i*73,613,68,42,{n:3,c:i%2?'#d79a50':'#c07f3c'});for(let i=0;i<5;i++)loaf(g,842+i*88,686,82,46,{n:i%2?2:4,c:i%2?'#b87438':'#d3964c'});
  for(let i=0;i<3;i++){const x=880+i*140;g.line([[x,450],[x,478]],3,'#5a3420');g.glow(x,488,60,'#fff0b8',.6);g.path(`M ${x-18} 490 Q ${x} 466 ${x+18} 490 Z`,'#b4472f');}
  g.line([[1015,450],[1015,722]],9,'#6a3f27','butt');g.poly([[830,722],[930,450],[975,450],[875,722]],'rgba(255,255,255,.15)');g.poly([[1090,722],[1190,450],[1205,450],[1105,722]],'rgba(255,255,255,.15)');g.rect(768,732,494,16,'#efe4cc');g.rect(1050,732,212,16,'#d3c5a8');
  g.rect(506,414,788,50,rgba('#1c1a3c',.22));
  g.cut(p=>awning(p,900,326,812,104,15),{blur:14,dx:4,dy:12,a:.42});
  for(const x of[750,1050]){g.line([[x,168],[x,196]],6,'#3a2a26');}
  g.cut(p=>signboard(p,900,246,424,124,'FORNO',92),{blur:10,dx:4,dy:8,a:.4});
  // wall lantern
  g.glow(756,520,70,'#ffd78a',.45);g.curve('M 756 478 q 0 -16 10 -16',5,'#2c2b38');g.poly([[744,492],[768,492],[764,536],[748,536]],'#ffe6a6');g.poly([[757,492],[768,492],[764,536],[757,536]],'#e2b76a');g.poly([[740,493],[772,493],[762,478],[750,478]],'#2c2b38');g.rect(745,535,22,6,'#2c2b38');g.line([[756,492],[756,536]],2.4,'#2c2b38');}
export function olive(g,x,y,s,seed,c='#6f8a5c'){const r=rng(seed);g.at(x,y,p=>{p.path('M -14 0 C -6 -40 -22 -70 -34 -96 L -20 -100 C -8 -74 0 -70 2 -52 C 8 -74 18 -84 26 -104 L 38 -96 C 24 -66 10 -40 18 0 Z','#7b6650');p.path('M 2 0 C 6 -30 6 -50 26 -104 L 38 -96 C 24 -66 10 -40 18 0 Z','#5d4c42');for(let i=0;i<16;i++){const a=r()*TAU,q=r();p.el(Math.cos(a)*62*q,-140+Math.sin(a)*42*q,30+r()*14,25+r()*10,i<8?dk(c,.2):i<13?c:lt(c,.14));}},{s});}
export function cypress(g,x,y,h,c){g.path(`M ${x} ${y-h} C ${x+h*.16} ${y-h*.55} ${x+h*.14} ${y-h*.1} ${x+h*.05} ${y} L ${x-h*.05} ${y} C ${x-h*.14} ${y-h*.1} ${x-h*.16} ${y-h*.55} ${x} ${y-h} Z`,c);g.path(`M ${x} ${y-h} C ${x+h*.16} ${y-h*.55} ${x+h*.14} ${y-h*.1} ${x+h*.05} ${y} L ${x} ${y} Q ${x+h*.05} ${y-h*.4} ${x} ${y-h} Z`,dk(c,.16));}
export function trullo(g,x,y,s,hz){const z=c=>mix(c,HZ,hz);g.rect(x-28*s,y-26*s,56*s,26*s,z('#f0eadb'));g.rect(x+4*s,y-26*s,24*s,26*s,z('#cfcac4'));g.path(`M ${x-34*s} ${y-26*s} Q ${x-10*s} ${y-44*s} ${x} ${y-76*s} Q ${x+10*s} ${y-44*s} ${x+34*s} ${y-26*s} Z`,z('#9a98a0'));g.path(`M ${x} ${y-76*s} Q ${x+10*s} ${y-44*s} ${x+34*s} ${y-26*s} L ${x+6*s} ${y-26*s} Z`,z('#7d7c8c'));g.el(x,y-78*s,4*s,4*s,z('#f0eadb'));g.rect(x-7*s,y-18*s,11*s,18*s,z('#6b5546'));}
export function bunting(g,a,b,sag,n,seed=0){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2+sag*2];g.path(`M ${a} Q ${m} ${b}`,null,'#e8dfca',3.4);const cs=['#c4553a','#f0e4c4','#3f7f86','#e0a93e','#6d8f56'];for(let i=0;i<n;i++){const f=t=>{const u=1-t;return[u*u*a[0]+2*u*t*m[0]+t*t*b[0],u*u*a[1]+2*u*t*m[1]+t*t*b[1]];};const p=f((i+.18)/n),q=f((i+.82)/n),c=cs[(i+seed)%5];const w=Math.hypot(q[0]-p[0],q[1]-p[1]);const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;g.poly([p,q,[mx+3,my+w*1.15]],c);g.poly([[mx,my],q,[mx+3,my+w*1.15]],dk(c,.16));}}
export function cast(g,x,y,hw,len,rise,a=.25){g.soft(x+hw*.08,y,hw*1.04,Math.max(4,hw*.11),'#0a1020',.3,4);const c=g.c;c.save();c.filter=`blur(${5*Math.hypot(c.getTransform().a,c.getTransform().b)}px)`;g.path(`M ${x-hw*.7} ${y+3} L ${x+hw*.8} ${y+3} C ${x+hw+len*.4} ${y-rise*.25} ${x+hw+len*.75} ${y-rise*.55} ${x+hw+len} ${y-rise*.85} C ${x+hw+len*.8} ${y-rise*1.25} ${x+hw+len*.3} ${y-rise*1.05} ${x-hw*.2} ${y-rise*.55} Z`,rgba('#0a1020',a));c.restore();}
export function lamp(g,x,y){cast(g,x,y,26,300,40,.27);g.rr(x-26,y-26,52,28,5,'#2f3344');g.rr(x-17,y-60,34,38,5,'#3a3f52');g.rect(x-7,y-560,14,505,'#3a3f52');g.rect(x+1,y-560,6,505,'#262a3a');g.rr(x-13,y-330,26,12,4,'#4a5066');g.line([[x-46,y-540],[x+46,y-540]],7,'#3a3f52');g.curve(`M ${x-44} ${y-540} q 20 34 42 34 M ${x+44} ${y-540} q -20 34 -42 34`,5,'#3a3f52');g.poly([[x-22,y-566],[x+22,y-566],[x+34,y-648],[x-34,y-648]],'#ffeab0');g.poly([[x+2,y-566],[x+22,y-566],[x+34,y-648],[x+6,y-648]],'#e6c077');g.line([[x-22,y-566],[x-34,y-648]],5,'#2f3344');g.line([[x+22,y-566],[x+34,y-648]],5,'#2f3344');g.line([[x,y-566],[x,y-648]],4,'#2f3344');g.poly([[x-42,y-646],[x+42,y-646],[x+14,y-682],[x-14,y-682]],'#2f3344');g.el(x,y-688,7,7,'#2f3344');g.rr(x-26,y-570,52,12,4,'#2f3344');}
export function pot(g,x,y,s,seed,fl='#e06a6a'){const r=rng(seed);g.at(x,y,p=>{cast(p,0,1,32,105,20);for(let i=0;i<20;i++){const a=-Math.PI*r();p.el(Math.cos(a)*44*r()**.5,-84+Math.sin(a)*52*r()**.4,17+r()*7,14+r()*6,i<8?'#3f6b41':i<15?'#5b8a4b':'#79a55c');}for(let i=0;i<11;i++)p.el((r()-.5)*96,-92-r()*46,7,7,i%4?fl:'#f8e6c8');p.path('M -42 -74 L 42 -74 L 30 2 L -30 2 Z','#c0623f');p.path('M 8 -74 L 42 -74 L 30 2 L 10 2 Z','#97452f');p.rr(-49,-86,98,20,4,'#d3754e');p.rect(8,-86,41,20,'#a9513a');},{s});}
export function crate(g,x,y,w,h,fill){cast(g,x,y+1,w*.5,95,20);fill?.();g.rect(x-w/2,y-h,w,h,'#a9743f');g.rect(x+w*.12,y-h,w*.38,h,'#8a5a32');for(let i=1;i<3;i++)g.line([[x-w/2,y-h+i*h/3],[x+w/2,y-h+i*h/3]],4,'#6b4426','butt');g.rect(x-w/2,y-h,14,h,'#bd874c');g.rect(x+w/2-14,y-h,14,h,'#7c4f2c');}
export function board(g,x,y,l1,l2){cast(g,x,y,56,150,30);g.poly([[x+30,y],[x+52,y-8],[x+26,y-168],[x+8,y-168]],'#4a2d1e');g.cut(p=>{p.poly([[x-64,y],[x-50,y],[x-44,y-24],[x+40,y-24],[x+44,y],[x+58,y],[x+42,y-172],[x-46,y-172]],'#8a5a34');p.poly([[x-48,y-32],[x+42,y-32],[x+32,y-162],[x-36,y-162]],'#2f3c40');p.text(l1,x-2,y-134,25,'#f4ecd8',{font:'Fraunces',weight:900});p.text(l2,x-2,y-104,25,'#f0c56c',{font:'Fraunces',weight:900});},{blur:5,dx:2,dy:3});loaf(g,x-2,y-62,58,32,{n:3});}
export function pigeon(g,x,y,k,f=1,c='#8d97ab'){cast(g,x+4,y+1,16*k,34*k,9,.18);g.at(x,y,p=>{p.line([[-3,-10],[-3,0],[4,0]],3,'#c4664a');p.line([[7,-10],[7,0],[14,0]],3,'#c4664a');p.path('M -46 -20 L -20 -34 C -6 -46 14 -44 20 -52 C 24 -66 42 -66 44 -52 C 46 -34 34 -10 6 -8 C -14 -6 -26 -14 -46 -20 Z',c);p.path('M -40 -21 C -20 -40 0 -36 10 -26 C 0 -14 -18 -12 -40 -21 Z',dk(c,.22));p.path('M 20 -48 C 28 -40 40 -40 44 -46 C 44 -36 40 -28 34 -24 C 26 -30 20 -38 20 -48 Z','#5f9a8c');p.poly([[43,-56],[56,-51],[43,-49]],'#d9a441');p.el(35,-55,3,3,'#fff');p.el(35.6,-55,1.7,1.7,'#1d1714');},{sx:k*f,sy:k});}
export function town(s,ox=0,{online=false,bx=868}={}){const A=(o)=>s.full({box:[-260,-150,2900,1230],...o,x:ox*(o.pk||1)});
  s.bg='#9dbfd8';
  s.full({z:-1500,draw:g=>{g.rect(-200,-150,2320,1380,g.lg(0,-150,0,720,'#7fabd0','#a9cadf','#dbe5e2'));g.glow(1500,120,520,'#fff3d0',.45);const cl=(x,y,k)=>{for(const [dx,dy,r] of[[-70,0,34],[-30,-22,46],[24,-30,54],[76,-6,40]])g.el(x+dx*k,y+dy*k,r*k*1.15,r*k*.86,'#eef3f3');g.rr(x-112*k,y-4*k,232*k,36*k,18*k,'#eef3f3');g.rr(x-60*k,y+14*k,180*k,18*k,9*k,'#cfdde6');};cl(330,120,1.05);cl(1610,90,.95);cl(1010,30,.6);}});
  A({z:-1200,pk:.7,draw:g=>{const mt=(pts,c)=>g.poly(pts,c);const base=620; // blue-grey mountains with pale snow bands
    for(const [x,h,w] of[[-80,430,430],[420,520,470],[980,400,420],[1420,500,460],[1960,430,440],[2460,510,470]]){const c='#93a8c2';mt([[x-w,base],[x,base-h],[x+w,base]],c);mt([[x,base-h],[x+w,base],[x+w*.18,base]],'#8297b5');mt([[x,base-h],[x+w*.5,base-h*.5],[x+w*.38,base-h*.5],[x,base-h*.84]],'#cddae6');mt([[x,base-h],[x-w*.5,base-h*.5],[x-w*.38,base-h*.5],[x,base-h*.84]],'#dbe5ec');}}});
  A({z:-1000,pk:.8,draw:g=>{const r=rng(3);g.path('M -260 400 L 60 260 L 420 300 L 760 260 L 1180 350 L 1400 270 L 1700 310 L 2000 360 L 2400 270 L 2900 380 L 2900 900 L -260 900 Z','#96aea0');g.path('M 60 260 L 420 300 L 470 900 L 200 900 Z','#8ca596');g.path('M 1400 270 L 1700 310 L 2000 360 L 2000 900 L 1520 900 Z','#8ca596');g.path('M -260 470 L 260 380 L 700 430 L 1300 370 L 1760 430 L 2300 360 L 2900 470 L 2900 900 L -260 900 Z','#809c84');for(let i=0;i<70;i++){const x=-240+r()*3100,y=440+r()*70;g.el(x,y,12+r()*9,9+r()*5,r()<.5?'#6f8d76':'#8ba68c');}
    for(const [x,y,k] of[[1372,424,.85],[1330,440,.6],[430,430,.8],[472,446,.62],[1830,420,.8],[2330,410,.8]])trullo(g,x,y,k,.28);for(const [x,h] of[[1400,100],[1490,110],[400,110],[452,80],[1780,100],[1890,80],[2290,110]])cypress(g,x,432,h,'#5f8272');}});
  A({z:-600,pk:.9,draw:g=>{ // far hazy town
    const H=(x,w,t,c,rc)=>{g.rect(x,t,w,820-t,c);g.rect(x+w*.62,t,w*.38,820-t,dk(c,.09));g.poly([[x-10,t],[x+w*.2,t-44],[x+w*.8,t-44],[x+w+10,t]],rc);g.poly([[x+w*.6,t-44],[x+w*.8,t-44],[x+w+10,t],[x+w*.66,t]],dk(rc,.12));for(let i=0;i<Math.floor(w/62);i++)for(let j=0;j<3;j++){g.rect(x+18+i*60,t+24+j*86,26,40,'#7f93aa');g.rect(x+10+i*60,t+24+j*86,7,40,'#a9b9a9');g.rect(x+45+i*60,t+24+j*86,7,40,'#9aab9d');}};
    const wc=['#d9d3c8','#cfcbc6','#dcd1c0','#d2cdd0'],rc=['#b98a7a','#a98784','#b5917c'];const r=rng(12);let x=-240,i=0;while(x<2860){const w=150+r()*130;H(x,w,500+r()*80,wc[i%4],rc[i%3]);x+=w-6;i++;}
    const bell=(X)=>{g.rect(X-48,130,96,700,'#dcd4c6');g.rect(X+8,130,40,700,'#c3bdb9');for(const y of[250,400]){g.rect(X-56,y,112,14,'#e8e1d3');}g.path(`M ${X-24} 236 L ${X-24} 180 Q ${X} 146 ${X+24} 180 L ${X+24} 236 Z`,'#7287a4');g.path(`M ${X-13} 216 Q ${X-10} 184 ${X} 182 Q ${X+10} 184 ${X+13} 216 Z`,'#c79a50');g.rect(X-60,118,120,16,'#e8e1d3');g.path(`M ${X-50} 118 Q ${X-44} 52 ${X} 44 Q ${X+44} 52 ${X+50} 118 Z`,'#7d9c9b');g.path(`M ${X+4} 44 Q ${X+44} 52 ${X+50} 118 L ${X+14} 118 Z`,'#688788');g.line([[X,44],[X,14]],5,'#6d7688');g.line([[X-10,25],[X+10,25]],4,'#6d7688');};bell(1420);}});
  // near houses
  A({z:-220,draw:g=>{
    house(g,{x0:-250,x1:86,top:150,wall:'#d9c3a0',roofC:'#a8503a',sh:'#3f6f86',seed:2,rows:[[-60,220,70,110,true],[-60,470,70,110]]});
    house(g,{x0:70,x1:398,top:316,wall:'#e6dac6',roofC:'#b9614a',rh:80,sh:'#b5563f',seed:3,rows:[[146,376,62,90,true],[318,376,62,90,true]],door:[322,104,222,'#41696a']});
    g.cut(p=>awning(p,166,514,184,54,7,'#3f7f86','#f3e6c8'),{blur:8,dx:3,dy:8,a:.35});g.rr(84,566,152,170,3,'#5a4030');g.rect(92,574,136,154,'#b9d2d6');g.poly([[92,700],[190,574],[222,574],[92,728]],'rgba(255,255,255,.35)');for(let i=0;i<3;i++){g.el(116+i*44,710,20,20,['#d97a3c','#8aa84e','#c4483c'][i]);g.el(122+i*44,714,12,12,rgba('#2a1530',.15));}
    house(g,{x0:1408,x1:1742,top:290,wall:'#e2d1b2',roofC:'#b0563f',rh:84,sh:'#4a7a6a',seed:5,rows:[[1486,350,62,92,true],[1658,350,62,92,true],[1664,570,62,90]],door:[1500,112,230,'#8a4a30']});
    house(g,{x0:1736,x1:2110,top:176,wall:'#ddc6ae',roofC:'#a04c3b',rh:86,sh:'#5d6f94',seed:6,rows:[[1830,240,66,100,true],[2010,240,66,100],[1830,470,66,100],[2010,470,66,100,true]],door:[1920,104,220,'#4f5f86']});
    house(g,{x0:2104,x1:2480,top:310,wall:'#ebe0cc',roofC:'#bb6448',rh:80,sh:'#3f7f86',seed:7,rows:[[2200,370,66,96,true],[2390,370,66,96]],door:[2296,112,230,'#7a4a2c']});
    house(g,{x0:2474,x1:2880,top:210,wall:'#d8c4a2',roofC:'#a8503a',rh:84,sh:'#b5563f',seed:8,rows:[[2570,280,66,98,true],[2760,280,66,98]]});
    // creeper on the right house
    const r=rng(8);for(let i=0;i<70;i++){const y=250+r()*540,x=1744+Math.sin(y*.02)*14+(r()-.5)*(30+(y-250)*.05);g.el(x,y,9+r()*6,8+r()*5,['#567f4a','#6e985a','#43693f'][i%3]);}}});
  A({z:-60,box:[440,-150,1400,830],draw:g=>forno(g)});
  s.smoke=A({z:-62,box:[1080,-240,1300,20],anim:true,draw:(g,t)=>smokePuffs(g,t+2,1146,-30,1.6)});s.smoke.mesh.renderOrder-=1.5;
  // ground
  A({z:0,draw:g=>{g.rect(-260,796,3160,440,g.lg(0,796,0,1100,'#b9ab97','#cdbfa9','#b8aa98'));g.rect(-260,796,3160,16,rgba('#2a2a50',.22));const vx=900;const ys=[812,834,866,910,968,1042,1140];ys.forEach((y,j)=>{g.line([[-260,y],[2900,y]],2+j*.35,rgba('#8c7f74',.55),'butt');const y2=ys[j+1]||1230;for(let i=-26;i<34;i++){const X=y=>vx+(i+(j%2)*.5)*(58+(y-796)*.62);g.line([[X(y),y],[X(y2),y2]],2+j*.3,rgba('#8c7f74',.42),'butt');}});const r=rng(4);for(let i=0;i<44;i++){const j=r()*6|0,k=(r()*50|0)-20;const y=ys[j],y2=ys[j+1],X=y=>vx+(k+(j%2)*.5)*(58+(y-796)*.62),X2=y=>vx+(k+1+(j%2)*.5)*(58+(y-796)*.62);g.poly([[X(y),y],[X2(y),y],[X2(y2),y2],[X(y2),y2]],rgba(r()<.5?'#e6dac4':'#968a80',.24));}
    // building shadows on the pavement + sun patch
    g.path('M 490 802 L 1310 802 L 1440 852 L 560 852 Z',rgba('#28284e',.17));g.path('M 1346 802 L 2900 802 L 2900 840 L 1420 840 Z',rgba('#28284e',.14));g.path('M -260 802 L 462 802 L 540 838 L -260 838 Z',rgba('#28284e',.14));
    g.el(1230,1010,84,17,'#857a74');g.el(1230,1008,76,14,'#6d645f');for(let i=-3;i<4;i++)g.line([[1230+i*18-6,998+Math.abs(i)*2],[1230+i*18+6,1018-Math.abs(i)*2]],3,'#857a74');
    for(const [x,y] of[[250,850],[1370,838],[1720,860],[2150,850]]){g.curve(`M ${x} ${y} q -4 -14 -9 -18 M ${x+4} ${y} q 0 -16 2 -22 M ${x+8} ${y} q 5 -10 10 -14`,3.4,'#7a9562');}}});
  // props against the houses
  A({z:20,box:[-260,60,2900,960],draw:g=>{
    // fruit stall, left
    for(let i=0;i<2;i++)crate(g,120+i*124,826,112,66,()=>{const r=rng(i+3);for(let k=0;k<12;k++)g.el(120+i*124-44+(k%6)*17.5,752+(k>5?-10:6)+r()*3,12,12,i?(k%2?'#d98a3c':'#e09f4a'):(k%2?'#c0463a':'#a8382f'));});
    pot(g,520,824,.86,2);pot(g,766,822,.7,6,'#e8a23c');pot(g,1290,824,.86,3,'#d86a8a');
    crate(g,1160,826,150,62,()=>{for(let i=0;i<4;i++)loaf(g,1112+i*32,758,54,34,{rot:-.5+i*.3,n:2,c:i%2?'#c07f3c':'#d79a50'});g.path('M 1092 772 L 1106 752 L 1124 772 L 1148 750 L 1176 772 L 1204 752 L 1228 772 Z','#f3ecdc');});
    // bicycle on the right house
    wheel(g,1560,792,40);wheel(g,1676,792,40);g.line([[1560,792],[1594,730],[1660,728],[1622,792],[1560,792]],6,'#b5432f');g.line([[1594,730],[1622,792]],6,'#93352a');g.line([[1676,792],[1654,706],[1634,698]],6,'#b5432f');g.line([[1590,722],[1586,714]],6,'#2a2c38');g.rr(1568,706,38,10,5,'#3a2a26');g.rect(1660,700,48,34,'#a9743f');for(let i=0;i<4;i++)g.line([[1668+i*11,702],[1668+i*11,732]],2,'#7c4f2c');loaf(g,1684,696,50,24,{n:2});
    pot(g,1370,824,.8,7,'#f0c04c');pot(g,1980,824,.9,9);pot(g,2200,824,.86,11,'#e8a23c');crate(g,2440,826,130,70,()=>0);
    olive(g,2080,826,1.35,4);
    lamp(g,1772,846);
}});
  A({z:60,box:[-260,-150,2900,500],draw:g=>{bunting(g,[-120,170],[504,205],46,11);bunting(g,[1300,196],[1772,200],52,9,2);bunting(g,[1772,200],[2500,170],70,13,1);}});
  A({z:40,box:[bx-140,600,bx+140,920],draw:g=>board(g,bx,872,online?'Ordina':'Pane',online?'online!':'caldo!')});
}
export function person(s,S,x,y,k,draw,o={}){return s.layer({x,y,sx:k*(o.flip?-1:1),sy:k,res:o.res||Math.max(.6,k),box:o.box||[-240,-640,240,60],anim:true,...o.L,draw}); }
export const ground=(s,x,y,k)=>s.layer({x,y,sx:k,sy:k,box:[-140,-70,260,40],draw:g=>{g.soft(4,2,70,11,'#0a1020',.27,6);g.soft(92,-16,108,17,'#0a1020',.2,9);}});   // shadow that stays down while the puppet hops
// a piece of bread in a fist with a bite taken out
export function slice(q,x,y,rot,bite=1){q.cut(z=>z.at(x,y,p=>{p.path('M -30 24 L -32 -14 C -50 -40 -10 -50 0 -42 C 10 -50 50 -40 32 -14 L 30 24 Z','#b87438');p.path('M -23 18 L -25 -15 C -38 -34 -10 -42 0 -35 C 10 -42 38 -34 25 -15 L 23 18 Z','#f2dba8');for(const [a,b] of[[-8,-14],[8,-4],[-4,6],[12,-20]])p.el(a,b,3,2.4,'#dcbb7c');if(bite){p.c.globalCompositeOperation='destination-out';for(const [a,b,r] of[[-30,-34,12],[-24,-16,11],[-14,-42,11]])p.el(a,b,r,r,'#000');p.c.globalCompositeOperation='source-over';}},{rot}),{blur:5,dx:1,dy:3,a:.25});}
export const grip=(q,x,y,skin,rot=0)=>q.at(x,y,p=>{for(let i=0;i<3;i++)p.line([[-10,-9+i*10],[8,-9+i*10]],10,i==2?dk(skin,.1):skin);},{rot});
export const crumbs=(g,t,x,y,seed)=>{const r=rng(seed);for(let i=0;i<7;i++){const k=(t*1.7+r())%1;g.el(x+(r()-.5)*70+(r()-.5)*40*k,y+k*k*130,3.2,2.6,rgba('#e2b46c',1-k*k));}};
export const snap=(t,t0,d=.42)=>kf(prog(t,t0,t0+d),[[0,0],[.2,.2],[.4,.56],[.6,.88],[.8,1.06],[1,1]],q=>q);  // pose change = 5 drawings, small overshoot

export function s04(){const s=new Shot();town(s,0,{bx:462});const F=905,K=.86;
  // nonna (far left) eats, then lifts the slice
  person(s,CAST.nonna,300,F-8,.8,(g,t)=>{const c=Math.floor(t*6)%2,k=snap(t,.95),hx=lerp(50,130,k),hy=lerp(-322,-430,k);drawChar(g,CAST.nonna,{...idle(t,2),lid:k>.5?.28:.3,mouth:k>.5?'grin':c?'smile':'open',brow:.5+k*.6,tilt:.05*Math.sin(t*6)-.04*k,look:[.7,0],armL:{h:[lerp(-86,-120,k),lerp(-190,-400,k)+Math.sin(t*11)*7*k],hand:k>.5?'open':'mitt'},armR:{h:[hx,hy],hand:'fist',rot:-1.4},hold:q=>{slice(q,hx,hy-14,.1);grip(q,hx,hy+12,CAST.nonna.skin);if(k<.5)crumbs(q,t,8,-342,3);}});});
  // operaio (far right): filone in the fist, arm up
  person(s,CAST.operaio,1560,F-2,K,(g,t)=>{const k=snap(t,.7),hx=lerp(-96,-128,k),hy=lerp(-326,-432,k),c=Math.floor(t*6)%2;drawChar(g,CAST.operaio,{...idle(t,4),bob:Math.abs(Math.sin(t*8))*-7*k,lid:k>.4?.1:.45,mouth:k>.4?'grin':c?'flat':'smile',brow:k,look:[-.8,-.1],tilt:lerp(.07,-.05,k),armL:{h:[hx,hy],hand:'fist',rot:-1.6},armR:{h:[lerp(96,128,k),lerp(-180,-420,k)+Math.sin(t*12)*8*k],hand:k>.4?'open':'fist'},hold:q=>{q.at(hx,hy,p=>{loaf(p,lerp(26,-2,k),lerp(-14,-34,k),150,48,{rot:lerp(.06,-1.45,k),n:4});},{});grip(q,hx,hy+4,CAST.operaio.skin);if(k<.4)crumbs(q,t,-20,-335,6);}});});
  // PINO -> SIGNORA. Loaf at waist height between them, one hand each; then she swings it overhead (it passes BEHIND her head).
  const SX=1040,T0=.38,TL_=11/12,LIFT=[0,.36,.68,.9,1.045,1.01,1];
  const lift=t=>LIFT[Math.max(0,Math.min(6,Math.round((t-TL_)*12)))];
  const lf=t=>{const a=snap(t,T0,.36),b=lift(t);const x0=lerp(676,841,a),y0=lerp(738,726,a)+(b?0:Math.sin(t*9)*2);return{x:lerp(x0,SX,b),y:lerp(y0,418,b)-(t>1.4?Math.abs(Math.sin(t*8))*8:0),r:lerp(lerp(-.03,.02,a),0,b)-.30*Math.sin(Math.min(1,b)*Math.PI)+(t>1.35?Math.sin(t*8)*.022:0)};};
  const bigLoaf=p=>{loaf(p,0,0,292,150,{n:4,c:'#d3934a'});const r=rng(5);for(let i=0;i<34;i++)p.el((r()-.5)*200,-26-r()*38,1.2+r()*2.6,1+r()*1.8,'rgba(255,250,236,.7)');};
  const inLoaf=(L,dx,dy)=>[L.x+dx*Math.cos(L.r)-dy*Math.sin(L.r),L.y+dx*Math.sin(L.r)+dy*Math.cos(L.r)];
  const pinoS={...CAST.pino,torsoExtra:(g,P)=>{if(P.loaf)g.at((P.loaf.x-640)/K,(P.loaf.y-F)/K,p=>p.cut(bigLoaf,{blur:9,dx:4,dy:7,a:.32}),{rot:P.loaf.r,s:1/K});}};
  person(s,pinoS,640,F,K,(g,t)=>{const L=lf(t),free=t>TL_+.01,k=snap(t,TL_),a=snap(t,T0,.36);const to=(dx,dy)=>{const q=inLoaf(L,dx,dy);return[(q[0]-640)/K,(q[1]-F)/K];};const la=to(-112,34),wv=Math.sin(t*10)*7*k;
    drawChar(g,pinoS,{...idle(t,1),...(free?{}:{bob:0,lean:0}),loaf:free?null:L,lid:free?.16:.1,brow:.45+.5*k+.2*Math.sin(t*6),mouth:free?'grin':'smile',look:free?[.85,lerp(.1,-.45,k)]:[.9,.12],tilt:free?-.05*k+Math.sin(t*5.5)*.045:lerp(-.03,.05,a)+Math.sin(t*7)*.015,
      armL:free?{h:[lerp(-104,-128,k),lerp(-206,-408,k)+wv],hand:'open'}:{h:[lerp(la[0],-104,a),lerp(la[1],-206,a)],hand:a>.5?'open':'mitt'},
      armR:free?{h:[lerp(112,122,k),lerp(-230,-398,k)-wv],hand:'open'}:{h:to(lerp(108,-104,a),40),len:lerp(78,60,a),bend:a>.5?-1:1}});},{box:[-300,-640,460,60]});
  const LF=s.layer({x:0,y:0,box:[-180,-120,180,120],res:1.2,draw:g=>g.cut(bigLoaf,{blur:10,dx:4,dy:8,a:.35})});
  const steam=s.layer({x:0,y:0,box:[-150,-160,150,40],anim:true,draw:(g,t)=>{for(let i=0;i<3;i++){const k=(t*.8+i*.33)%1,x=-60+i*60;g.curve(`M ${x} ${-k*70} q 14 -18 0 -34 q -14 -18 0 -34`,7,rgba('#fffaf0',.5*Math.sin(k*3.14)));}}});
  person(s,CAST.signora,SX,F-4,K,(g,t)=>{const L=lf(t),b=lift(t),up=b>.8,r=snap(t,.5,.3);const to=(dx,dy)=>{const q=inLoaf(L,dx,dy);return[(q[0]-SX)/K,(q[1]-F+4)/K];};const hL=to(lerp(104,-112,Math.min(1,b*1.25)),lerp(38,44,b)),hR=to(112,44),m=clamp((b-.68)/.22);
    drawChar(g,CAST.signora,{...idle(t,6),blink:t>1.6&&t<1.75,bob:0,lean:0,wide:t<1.1,lid:up?.14:.05,brow:.7+.3*Math.sin(t*7),mouth:up?'grin':r>.6?'open':'o',look:up?[Math.sin(t*4)>.2?-.6:.35,-.6]:[-.9,lerp(-.1,.35,r)],tilt:up?.045*Math.sin(t*6):lerp(.05,-.05,r)+Math.sin(t*8)*.02,
      armL:{h:[lerp(-100,hL[0],r),lerp(-196,hL[1],r)],len:lerp(64,104,b),bend:b>.3?-1:1},
      armR:{h:[lerp(lerp(98,126,r),hR[0],m),lerp(lerp(-190,-392+Math.sin(t*13)*8,r),hR[1],m)],len:lerp(78,104,m),hand:m>.6||r<.4?'mitt':'open'}});},{box:[-290,-640,260,60]});
  // bimbo in front, between them, jumping with a bun
  const kid={...CAST.bimbo};const BS=ground(s,1296,F+18,.6);const BM=person(s,kid,1296,F+18,.6,(g,t)=>{const h=Math.abs(Math.sin(t*7.5));drawChar(g,kid,{...idle(t,7),noShadow:true,lid:.05,wide:true,mouth:'grin',brow:1,look:[-.8,-.3],tilt:.06*Math.sin(t*7.5),legs:h>.4?[-10,10]:[0,0],armL:{h:[-112,-428],hand:'fist',rot:-1.5},armR:{h:[112,-428],hand:'open'},hold:q=>{loaf(q,-114,-452,92,64,{n:2,rot:-.2});grip(q,-112,-424,kid.skin);}});});
  // foreground, cropped by the frame
  s.layer({x:0,y:0,z:260,res:1.25,box:[-240,560,420,1230],draw:g=>{g.cut(p=>pot(p,70,1150,2.5,21,'#e06a6a'),{blur:16,dx:8,dy:6});}});
  s.layer({x:0,y:0,z:260,res:1.25,box:[1560,760,2160,1230],draw:g=>{g.cut(p=>{p.rr(1690,1000,420,250,20,'#7a4f30');p.rect(1900,1000,220,250,'#5d3b26');for(let i=0;i<9;i++)p.line([[1700+i*46,1010],[1712+i*44,1230]],5,'#5a3823');p.path('M 1700 1010 L 1740 960 L 1800 1006 L 1870 950 L 1940 1010 Z','#efe6d2');loaf(p,1780,970,190,96,{n:3,rot:-.25});loaf(p,1920,962,190,96,{n:3,rot:.2,c:'#c07f3c'});p.rr(1680,1000,440,30,12,'#94623a');},{blur:16,dx:8,dy:6});}});
  for(const [x,y,k,f,p] of[[470,985,.95,1,0],[1560,985,.9,-1,1.4],[405,1008,1.05,1,2.2]])s.layer({x,y,z:30,box:[-90,-90,90,20],anim:true,draw:(g,t)=>{const d=Math.sin(t*7+p)>.35;g.at(0,0,q=>pigeon(q,0,0,k,f,p>2?'#a9a3a8':'#8d97ab'),{rot:d?f*.3:0});}});
  s.dust({n:40});s.look.vig=.24;s.look.tint=[1.085,1.07,1.045];
  s.upd=(t,t2)=>{s.cam.push=64-t*32;s.cam.x=-8+t*8;const l=lf(t2);LF.alpha=t2>TL_+.01?1:0;LF.x=l.x;LF.y=l.y;LF.rot=l.r;steam.alpha=prog(t2,.55,.75);steam.x=l.x;steam.y=l.y-66;const h=Math.abs(Math.sin(t2*7.5));BM.y=F+18-h*46;BS.sx=.6*(1-h*.22);BS.alpha=1-h*.3;};
  return s;}

// queue people (recoloured variations of the cast)
export const Q=[CAST.nonna,CAST.operaio,{...CAST.ragazza,hair:'pony'},CAST.bimbo,CAST.signore,CAST.signora,
 {...CAST.operaio,skin:'#8a583c',hat:'cap',hatCol:'#3f7f86',top:'#5d6f94',stubble:null,belt:null,buttons:'#e9e0c8'},{...CAST.ragazza,skin:'#e8bc98',hair:'bob',hairCol:'#a8502c',top:'#6d8f56',skirt:'#4d5a7a'},{...CAST.signore,skin:'#c78a63',hat:null,hair:'short',hairCol:'#2a1d18',beard:'#3a2a22',top:'#9a4a3a',glasses:'#22262e'},
 {...CAST.nonna,skin:'#a86f4c',hair:'curly',hairCol:'#5a4a48',glasses:null,top:'#c98f2e',skirt:'#5a3f56'},{...CAST.bimbo,skin:'#c78a63',hairCol:'#2a1d18',top:'#c94f4f'},{...CAST.ragazza,skin:'#d9a07a',hair:'bun',hairCol:'#3a271c',top:'#3f7f86',pants:'#4a423e'}];
export const kids=new Set([3,10]);
export const phone=(q,x,y,rot=0,front=false)=>q.at(x,y,p=>{p.glow(0,-8,60,'#58e0de',.35);p.rr(-19,-40,38,66,7,'#23283a');if(front){p.rr(-15,-35,30,56,3,'#e8fbfa');p.rect(-15,-35,30,14,'#00a0a5');loaf(p,0,-8,22,12,{n:2});p.rr(-10,6,20,7,3,'#00888d');}else{p.el(-9,-30,4.5,4.5,'#5b647e');p.rect(8,-38,9,62,'#181c2c');}},{rot});
export function s09(){const s=new Shot();const ox=-430;town(s,ox,{online:true,bx:590});const F=905,K=.76;
  person(s,CAST.pino,322,F-34,.8,(g,t)=>{const k=snap(t,.25);drawChar(g,CAST.pino,{...idle(t,1),lid:.12,brow:.9,wide:true,mouth:k>.4?'grin':'open',look:[.9,.1],tilt:.05*Math.sin(t*9),armL:{h:[lerp(-90,-118,k),lerp(-190,-404,k)],hand:'open'},armR:{h:[116+Math.sin(t*18)*14,-398],hand:'open'}});});
  // 7 people + one cropped by the frame edge, wide gaps; only j=1,3,5 hop, the others wait, scroll, glance about
  const L=[],n=9,HOP={1:[34,0],3:[30,1.1],5:[24,2.1]};const X=j=>536+j*200,YY=j=>F+(j%2?12:-8),KK=j=>kids.has(j)?.58:.8*(1+((j*7)%5-2)*.018);
  const SH=[...Array(n)].map((_,j)=>ground(s,X(j),YY(j),KK(j)));
  const dart=(t,j,a)=>a[Math.floor((t+j*.31)/.42)%a.length];
  for(let j=n-1;j>=0;j--){const S=Q[j],k=KK(j);
    L[j]=person(s,S,X(j),YY(j),k,(g,t)=>{const ph=Math.floor((t+j*.37)*4)%2,base={...idle(t,j+3,1.25),noShadow:true};let P;
      const ph_=(hx,hy,R,extra)=>({...base,armL:{h:[hx-14,hy+14],hand:'fist',rot:-1.2},armR:R,hold:q=>{phone(q,hx-12,hy-20,-.12);grip(q,hx-12,hy+6,S.skin);},...extra});
      if(j===0){const w=snap(t,.3);P=ph_(-40,-248,{h:[lerp(92,120,w),lerp(-172,-330+Math.sin(t*12)*8,w)],hand:w>.5?'open':'mitt'},{look:t<.35?[-.35,.95]:[-.9,-.2],lid:t<.35?.34:.12,brow:.3+.6*w,mouth:w>.5?'open':'smile',tilt:-.05*w+.03*Math.sin(t*5)});}
      else if(j===1)P={...base,look:[-.9,-.25],lid:.08,wide:true,brow:1,mouth:ph?'open':'grin',tilt:.05*Math.sin(t*8),armL:{h:[-116,-408+Math.sin(t*14)*10],hand:'open'},armR:{h:[98,-226+Math.sin(t*14)*8],hand:'fist'}};
      else if(j===2){const d=dart(t,j,[0,0,1,0]);P=ph_(-34,-250,{h:[8,-218+ph*7],hand:'point',rot:-2.75},{look:d?[.9,0]:[-.3,.95],lid:d?.14:.36,brow:d?.8:.1,mouth:'smile',tilt:(d?.06:-.06)+.02*Math.sin(t*6)});}
      else if(j===3)P={...base,look:[-.8,-.5],lid:.05,wide:true,brow:1,mouth:'grin',tilt:.06*Math.sin(t*9),armL:{h:[-108,-420],hand:'open'},armR:{h:[108,-420],hand:'open'}};
      else if(j===4){const d=dart(t,j,[0,1,0,0]);P={...base,look:d?[.8,.1]:[-.85,-.05],lid:.3,brow:d?.7:.2,mouth:d?'smirk':'smile',tilt:(d?.05:-.04)+.03*Math.sin(t*5),armL:{h:[-92,-172]},armR:{h:[92,-172+Math.sin(t*6)*4]}};}
      else if(j===5)P={...base,look:[-.9,-.15],lid:.08,brow:.8,mouth:ph?'grin':'open',tilt:-.03+.05*Math.sin(t*8),armL:{h:[-94,-184+ph*7]},armR:{h:[lerp(94,104,ph),-300-ph*14],hand:'open',rot:-1.2,len:62}};
      else if(j===6){const d=dart(t,j,[0,0,1]);P=ph_(-36,-246,{h:[92,-172]},{look:d?[-.9,-.1]:[-.3,.95],lid:d?.12:.38,brow:d?.8:0,mouth:d?'grin':'flat',tilt:(d?.04:-.05)+.02*Math.sin(t*6)});}
      else P=ph_(-36,-246,{h:[92,-172]},{look:dart(t,j,[0,1])?[-.8,0]:[-.3,.95],lid:.25,mouth:'smile'});
      drawChar(g,S,P);});}
  s.layer({x:0,y:0,z:260,res:1.25,box:[1560,760,2300,1300],draw:g=>g.cut(p=>pot(p,1930,1250,2,21,'#e8a23c'),{blur:16,dx:8,dy:6})});for(const [x,y,k,f,p] of[[330,1000,1,1,0],[420,972,.9,-1,1.4]])s.layer({x,y,z:30,box:[-90,-90,90,20],anim:true,draw:(g,t)=>{const d=Math.sin(t*8+p)>.35;g.at(0,0,q=>pigeon(q,0,0,k,f,p?'#a9a3a8':'#8d97ab'),{rot:d?f*.3:0});}});
  s.dust({n:40});s.look.vig=.24;s.look.tint=[1.085,1.07,1.045];
  // lateral drift only; safe past the cut (cross-dissolve tail to ~1.35s)
  s.upd=(t,t2)=>{s.cam.x=-22+t*42;s.cam.push=16+t*6;for(const j in HOP){const [a,p]=HOP[j],h=Math.abs(Math.sin(t2*8.2+p));L[j].y=YY(+j)-h*a;L[j].rot=Math.sin(t2*8.2+p)*.025;const S=SH[j];S.sx=KK(+j)*(1-h*.2);S.alpha=1-h*.3;}};
  return s;}

export function s10(){const s=new Shot(),X=960,Y=618,R=256;space(s);const G=planetGroup(s,{x:X,y:Y,R,res:2.2});
  s.layer({x:X,y:Y-R-110,box:[-330,-330,330,330],res:.4,draw:g=>g.glow(0,0,320,'#ffb45c',.34)});
  const figs=[];const N=22;for(let j=0;j<N;j++){const i=j%12,S=Q[i],kid=kids.has(i),k=(kid?.185:.25);const m=j%4,near=j<4||j>N-4;
    const l=s.layer({x:0,y:0,sx:k,sy:k,box:[-200,-560,200,40],res:near?.7:.5,anim:near,draw:(g,t)=>{const P={...idle(t,j+2),noShadow:true,look:[-.9,m===1?-.3:0],lid:m===0?.3:.08,mouth:m===3?'smile':'grin',brow:.7,wide:m===1};
      if(m===0||m===2){P.look=[-.4,.9];P.armL={h:[-52,-236],hand:'fist',rot:-1.2};P.armR=m===2?{h:[4,-226]}:{h:[92,-172]};P.hold=q=>{phone(q,-50,-270,-.12);grip(q,-50,-244,S.skin);};}else if(m===1){P.armL={h:[-122,-404],hand:'open'};P.armR={h:[122,-404],hand:'open'};}else{P.armL={h:[-96,-190]};P.armR={h:[120,-398],hand:'fist',rot:-1.5};P.hold=q=>loaf(q,122,-424,110,58,{n:3,rot:-.4});}
      drawChar(g,S,P);}});figs.push([l,j,kid]);}
  s.layer({x:X+66,y:Y-R-268,box:[-80,-170,120,40],res:1.6,anim:true,draw:(g,t)=>smokePuffs(g,t+3,0,0,.64)});
  const B=s.layer({x:X,y:Y-R+4,box:[-180,-300,180,60],res:2.6,draw:g=>mini(g,R)});
  const hearts=s.full({anim:true,res:.8,draw:(g,t)=>{for(let i=0;i<9;i++){const a=-1.57+(i-4)*.62+.3,k=((t*.5+i*.37)%1);const r=R+150+k*90,x=X+Math.cos(a)*r,y=Y+Math.sin(a)*r,z=outBack(Math.min(1,k*5))*(k>.75?(1-k)*4:1);if(z<=0)continue;if(i%2)loaf(g,x,y,40*z,24*z,{n:2,rot:.2});else g.at(x,y,p=>{p.path('M 0 14 C -26 -4 -16 -22 -4 -16 Q 0 -14 0 -9 Q 0 -14 4 -16 C 16 -22 26 -4 0 14 Z','#e2574c');p.path('M 0 14 C 26 -4 16 -22 4 -16 Q 0 -14 0 -9 Z','#bb3f42');},{s:z*.95,rot:.15*Math.sin(t*4+i)});}}});
  s.dust({n:26,a:.45,size:2.4});s.look.vig=.34;s.look.tint=[1.08,1.07,1.08];
  s.upd=(t,t2)=>{const e=1-Math.pow(1-prog(t,0,1.15),2.6);s.cam.push=lerp(1050,0,e)+Math.max(0,t-.5)*20;s.cam.y=lerp(-280,0,e);s.cam.x=lerp(30,0,e);hearts.alpha=ease(prog(t,.8,1.2));
    const w=t2*.05;G.surf.rot=.1-w;
    // the queue fills the rim: right side of the door -> clockwise -> back to the left side
    for(const [l,j,kid] of figs){const a0=.75+j*((TAU-1.36)/(N-1)),a=a0-w;const hop=Math.abs(Math.sin(t2*8+j*1.25))*(j%4===1?15:8);const r=R+4+hop;l.x=X+Math.sin(a)*r;l.y=Y-Math.cos(a)*r;l.rot=a+Math.sin(t2*8+j*1.25)*.05;l.alpha=1;}
    B.sy=1+Math.sin(t2*8)*.012;s.sun.rot=t*.05;s.comet.x=300+t*16;s.moon.x=430;s.moon.y=350;};
  return s;}
