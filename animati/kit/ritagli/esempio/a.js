import {Shot,W,H,clamp,lerp,prog,ease,outCubic,kf,rgba} from '../engine.js';import {CAST} from '../char.js';
import {attore,cam,pop,cade,muovi,passo} from '../recita.js';import * as V from '../parti/verticale.js';import * as O from '../parti/oggetti.js';
const OSTE={...CAST.pino,hat:null,hair:'short',hairCol:'#4a3a33',flour:false,moustache:'#4a3a33',top:'#f1ebdc',collar:'#dfe6ea',apron:'#2f5f7c'};
const NOTTE=c=>c;
// il protagonista: un layer con stato P che si puo' cambiare in s.upd
function ilPesce(s,o){const P={papillon:true,palp:.22,coda:0,pinna:0,...o.P};const L=s.layer({x:o.x,y:o.y,z:o.z||0,sx:(o.flip?-1:1)*o.k,sy:o.k,res:Math.min(3,o.k*1.05),box:[-290,-190,250,190],anim:true,draw:(g,t)=>{const b=(t+.7+(o.seme||0))%2.4<.15;O.pesce(g,0,0,1,{...P,palp:b&&P.palp<.9?1:P.palp,coda:Math.sin(t*5+(o.seme||0))*.7,pinna:Math.sin(t*3.4)*.6+(P.pinna||0)});}});L.P=P;return L;}
const ombra=(s,x,y,w)=>s.layer({x,y,box:[-w,-40,w,40],draw:g=>g.soft(10,0,w*.8,16,'#0a1020',.34,9)});

export const molo=(d,c)=>{const s=new Shot(),R=V.porto(s),tp=c.a('pesce')-.12,ta=c.a('appuntamento');
  s.layer({x:0,y:0,z:-600,box:[0,0,W,700],anim:true,draw:(g,t)=>{O.gabbiano(g,300+t*70,430-t*18,1.15,Math.sin(t*9));O.gabbiano(g,760+t*48,560-t*30,.8,Math.sin(t*10+2));}});
  const spr=s.layer({x:360,y:1186,z:-170,box:[-300,-330,300,40],anim:true,draw:(g,t)=>{for(let i=0;i<16;i++){const k=(t-tp+.28)/.62-i*.008;if(k<0||k>1)continue;const a=-2.6+i*.14;g.el(Math.cos(a)*k*250,Math.sin(a)*k*330+k*k*330,13*(1-k)+3,17*(1-k)+3,i%3?'#cfe9ef':'#ffffff');}}});
  const val=s.layer({x:560,y:R.y-6,box:[-190,-230,190,30],res:1.4,draw:g=>{g.soft(16,-2,150,15,'#0a1020',.32,8);O.valigia(g,0,0,250);}});
  const p=ilPesce(s,{x:560,y:980,k:1.5,z:20}),oro=s.layer({x:838,y:640,z:60,box:[-170,-170,170,170],draw:g=>O.orologio(g,0,0,122,12,55)});
  s.upd=(t,t2)=>{cam(s,t,'avanti',1.1);const k=prog(t2,tp-.3,tp+.12);p.alpha=t2<tp-.3?0:1;p.x=lerp(330,560,k);p.y=lerp(1240,1012,k)-Math.sin(k*3.14)*430;p.rot=lerp(-1.1,0,ease(k));const q=t2-(tp+.12),sq=q<0?[1,1]:[[1.12,.86],[.95,1.06],[1.02,.98],[1,1]][Math.min(3,Math.floor(q*12))];p.sx=1.5*sq[0];p.sy=1.5*sq[1];p.y+=q>0?(1-sq[1])*90+Math.sin(t2*5)*2:0;val.sy=q>0&&q<.17?.93:1;pop(oro,t2,ta);oro.rot=Math.sin(t2*9)*.05*(t2>ta);
    p.P.occhio=t2<ta?[.3,0]:[.7,-1];p.P.palp=t2<ta?.18:.34;p.P.bocca=t2<ta?'smile':'flat';};return s;};

export const arrivo=(d,c)=>{const s=new Shot(),R=V.facciata(s,{insegna:'OSTERIA',sotto:'del Porto Vecchio',menu:['crudi','pescato','vini']});
  attore(s,OSTE,{x:800,y:R.y-30,k:1.22,pose:[[0,'fermo/annoiato'],[.55,'porge-sx/sorride']],seme:2});
  const o=ombra(s,0,R.y+8,190),p=ilPesce(s,{x:0,y:0,k:1.02,z:30,P:{bocca:'smile'}}),v=s.layer({x:0,y:0,z:28,box:[-110,-150,110,20],res:1.2,draw:g=>O.valigia(g,0,0,150)});
  s.upd=(t,t2)=>{cam(s,t,'indietro');const k=clamp(t2/1.15),h=k<1?Math.abs(Math.sin(k*3*3.14)):0;p.x=lerp(-160,400,k);p.y=R.y-96-h*92;p.rot=(k<1?Math.cos(k*3*3.14)*.12:0);o.x=p.x;o.alpha=1-h*.5;v.x=p.x-178;v.y=R.y-6-h*70;v.rot=p.rot*1.4;p.P.occhio=[.9,-.5];};return s;};

export const nome=(d,c)=>{const s=new Shot();V.porto(s,{primo:false,barche:false,molo:1560});s.full({z:-640,res:.2,draw:g=>g.rect(-200,300,W+400,560,g.lg(0,300,0,860,'rgba(214,230,232,0)','rgba(214,230,232,.72)','rgba(214,230,232,.72)'))});const p=ilPesce(s,{x:470,y:1120,k:3.1,z:30,P:{bocca:'smile'}});
  s.label('pesce del giorno',500,600,{size:104,col:'#1a1714',arrow:'giu',len:125,dx:2.9,z:70});
  s.upd=(t,t2)=>{cam(s,t,'destra',1.2);const k=t2>c.a('giorno')?1:0;p.P.occhio=t2<.5?[.2,0]:t2<c.a('giorno')?[-.6,-.8]:[.1,.05];p.P.palp=k?.44:.2;p.P.bocca=k?'smile':'flat';p.rot=Math.sin(t2*2.6)*.02-.04*k*passo(t2,c.a('giorno'));};return s;};

const FALSO={papillon:null,col:'#8a9a86',pancia:'#d9d3bd',palp:.42,bocca:'frown'};
export const ieri=(d,c)=>{const s=new Shot(),R=V.facciata(s,{insegna:'OSTERIA',sotto:'del Porto Vecchio',menu:['crudi','pescato','vini']}),tc=c.a('sempre')-.02;
  attore(s,OSTE,{x:800,y:R.y-20,k:1.36,pose:[[0,'conserte/annoiato'],[tc+.1,'conserte/arrabbiato']],guarda:t=>[-.95,.35],seme:5});
  ombra(s,370,R.y+10,230);const p=ilPesce(s,{x:-200,y:R.y-150,k:1.34,z:30,P:{...FALSO,cappello:1,extra:g=>g.cut(q=>{q.path('M 34 -84 C 40 -168 150 -164 158 -66 Z','#5a4a3c');q.path('M 100 -148 C 140 -140 156 -110 158 -66 L 118 -72 Z','rgba(20,10,20,.25)');q.path('M 2 -88 C 60 -72 140 -62 206 -42 C 196 -66 60 -112 2 -88 Z','#6d5a48');},{blur:5,a:.3})}});
  const b=s.layer({x:0,y:0,z:34,box:[-90,-50,90,50],res:1.6,sx:1.34,sy:1.34,draw:g=>g.cut(q=>q.path('M 0 -8 C -16 -18 -40 -12 -56 10 C -40 6 -32 18 -16 14 C -6 12 -2 4 0 0 C 4 6 10 12 20 12 C 34 14 38 4 52 8 C 42 -14 18 -18 0 -8 Z','#33241d'),{blur:4,a:.35})});
  const mosche=s.layer({x:0,y:0,z:40,box:[0,700,900,1300],anim:true,draw:(g,t)=>{for(let i=0;i<4;i++){const x=330+Math.sin(t*(3+i)+i*2)*190,y=960+Math.cos(t*(4+i*.7)+i)*90;g.el(x,y,6,5,'#23202a');g.el(x-5,y-6,6,3,'rgba(255,255,255,.7)',Math.sin(t*40));}}});
  s.upd=(t,t2)=>{cam(s,t,'sinistra');const k=outCubic(clamp(t2/.75));p.x=lerp(-220,360,k);p.y=R.y-150-(k<1?Math.abs(Math.sin(t2*9))*34:Math.sin(t2*4)*3);p.P.occhio=t2<tc?[.7,-.5]:[.2,.9];p.P.palp=t2<tc?.42:.2;p.P.bocca=t2<tc?'flat':'o';
    const q=t2-tc;b.x=p.x+146*1.34;b.y=p.y+14*1.34+(q>0?Math.min(R.y-20-(p.y+19),q*q*2600):0);b.rot=q>0?q*1.2:0;};return s;};

export const no=(d,c)=>{const s=new Shot(),R=V.facciata(s,{insegna:'OSTERIA',sotto:'del Porto Vecchio',aperta:false}),te=c.a('entra');
  const car=s.layer({x:764,y:850,z:-380,box:[-200,-240,200,140],res:1.4,draw:g=>O.cartello(g,0,40,['SOLO','di giornata'],{size:46})});
  ombra(s,650,R.y-26,240);const p=ilPesce(s,{x:650,y:R.y-160,k:1.3,z:40,P:{...FALSO,bocca:'flat',palp:.5}});
  s.upd=(t,t2)=>{const z=t<.3?Math.sin(t*70)*9*(1-t/.3):0;s.cam.push=470+t*16;s.cam.x=150+z;s.cam.y=20+z*.6;car.rot=Math.sin(t2*7)*.16*Math.exp(-t2*1.6);p.P.occhio=t2<te+.05?[.5,-.7]:t2<te+.5?[0,0]:[-.1,.05];p.P.palp=t2>te+.42&&t2<te+.6?1:.5;p.y=R.y-160+passo(t2,te)*10;};return s;};

export const tavola=(d,c)=>{const s=new Shot(),R=V.tavola(s),tp=c.a('pasta')-.06,tv=c.a('vino')-.06;s.layers.at(-1);
  const p=ilPesce(s,{x:430,y:1000,k:1.7,z:-46,P:{bocca:'smile'}});p.mesh.renderOrder=s.layers[s.layers.length-3].mesh.renderOrder-.5;
  const L=(x,y,z,box,draw,res=1.2)=>s.layer({x,y,z,box,draw,res});
  const pa=L(420,1330,20,[-330,-190,330,80],g=>O.piatto(g,0,0,600,O.CIBI.orecchiette)),bo=L(880,1240,10,[-120,-600,130,40],g=>O.bottiglia(g,0,0,540,{testo:'Primitivo'})),ca=L(120,1236,12,[-110,-330,110,40],g=>O.calice(g,0,0,290));
  s.full({z:16,anim:true,box:[0,900,W,1500],draw:(g,t)=>{O.sbuffi(g,t,tp+.08,{x:420,y:1330,w:330,h:90,r:30,n:12});O.sbuffi(g,t,tv+.08,{x:880,y:1240,w:180,h:70,r:22});if(t>tp+.4)O.vapore(g,420,1200,t,1.5);}});
  s.upd=(t,t2)=>{cam(s,t,'avanti',.8);cade(pa,t2,tp,1330);cade(bo,t2,tv,1240);pop(ca,t2,tv+.3);p.P.occhio=t2<tp?[.1,-.5]:t2<tv?[-.6,1]:[.95,.3];p.P.palp=t2>tp&&t2<tp+.4||t2>tv&&t2<tv+.4?0:.26;p.P.bocca=t2>tp&&t2<tp+.35||t2>tv&&t2<tv+.35?'o':'smile';const j=[tp,tv].reduce((a,q)=>a+(t2>q+.05&&t2<q+.3?Math.sin((t2-q-.05)/.25*3.14)*34:0),0);p.y=1000-j+Math.sin(t2*3)*3;};return s;};

export const sala=(d,c)=>{const s=new Shot(),R=V.interno(s),ti=c.a('inverno')-.05,tp=c.a('pensava');
  attore(s,CAST.ragazza,{x:545,y:R.y-60,k:1.3,pose:[[0,'pensa/annoiato'],[ti+.06,'esulta/felice']],seme:6});
  attore(s,CAST.nonna,{x:235,y:R.y,k:1.36,pose:[[0,'fermo/annoiato'],[tp,'fermo/furbo'],[ti,'applaude/felice']],seme:1,guarda:t=>t>tp?[.8,.35]:[.1,.1]});
  attore(s,CAST.operaio,{x:850,y:R.y,k:1.4,pose:[[0,'conserte/annoiato'],[tp+.1,'conserte/stupito'],[ti+.1,'esulta/felice']],seme:3,guarda:t=>t>tp?[-.8,.35]:[0,.1]});
  s.full({z:40,draw:g=>{V.tavolo(g,540,1190,900,{h:300});O.calice(g,250,1180,150);O.calice(g,830,1180,150);O.piatto(g,920,1190,190,O.CIBI.crudo);O.piatto(g,150,1190,190,O.CIBI.spaghetti);}});
  const p=ilPesce(s,{x:540,y:1090,k:.95,z:50,P:{bocca:'smile'}});
  s.full({z:70,anim:true,draw:(g,t)=>{for(let i=0;i<9;i++){const k=(t-ti-i*.05)/.95;if(k<0||k>1)continue;const x=160+i*96,y=640-k*330-(i%3)*50;g.at(x+Math.sin(k*7+i)*20,y,q=>q.cut(z=>z.path('M 0 26 C -44 -4 -34 -40 -8 -34 C -2 -32 0 -26 0 -20 C 0 -26 2 -32 8 -34 C 34 -40 44 -4 0 26 Z',i%2?'#d1405a':'#e8903f'),{blur:4,a:.25}),{s:(.8+i%3*.25)*Math.min(1,k*6)*(1-k*k)});}}});
  s.upd=(t,t2)=>{cam(s,t,'destra',.9);p.y=1090-(t2>ti?Math.abs(Math.sin((t2-ti)*9))*36:0);p.P.occhio=t2<ti?[.2,-.4]:[0,-.8];p.P.palp=t2<ti?.24:.08;};return s;};

const barca=(s,x,y,w,dentro)=>s.layer({x,y,z:-20,box:[-w*.62,-w*1.05,w*.66,w*.2],anim:true,res:1.1,draw:(g,t)=>{g.soft(0,w*.05,w*.46,16,'#060a20',.5,8);g.at(0,Math.sin(t*1.5)*7,p=>{dentro?.(p,t);O.gozzo(p,0,0,w,{col:'#2b578c',riga:'#a83f45',bianco:'#aab4d6',nome:'MARTEDÌ',remi:false});},{rot:Math.sin(t*1.2)*.03});}});
const PN={papillon:true,palp:1,bocca:'o',col:'#456f9c',pancia:'#b8bfd6'};
export const martedi=(d,c)=>{const s=new Shot();V.porto(s,{ora:'notte',barche:false,primo:false,molo:1620});
  barca(s,560,1250,860,(g,t)=>{O.pesce(g,-30,-262,1.3,{...PN,coda:Math.sin(t*1.6)*.3,rot:.04+Math.sin(t*2.1)*.02});O.zzz(g,250,-400,t,1.5);});
  const k=s.layer({x:270,y:640,z:60,box:[-240,-260,240,140],res:1.3,draw:g=>O.cartello(g,0,20,['CHIUSO','il martedì'],{size:62,col:'#dfe3ef'})});
  s.upd=(t,t2)=>{cam(s,t,'avanti',.9);pop(k,t2,c.a('martedì')-.05);k.rot=Math.sin(t2*3)*.05;};return s;};
export const oste=(d,c)=>{const s=new Shot();V.porto(s,{ora:'notte',barche:false,primo:false,molo:1620,seme:8});
  const O2={...OSTE,skin:'#a98a94',top:'#a9b4d4',apron:'#2b4a78'};barca(s,520,1290,1010);
  const L=attore(s,O2,{x:740,y:1440,k:1.4,z:-24,pose:[[0,'dorme/dorme']],seme:2,ombra:false,box:[-250,-650,250,-150],guarda:()=>[0,.5]});L.mesh.renderOrder=s.layers[s.layers.length-2].mesh.renderOrder-.5;
  const p=ilPesce(s,{x:320,y:1010,k:1.15,z:-26,P:{...PN,coda:.1}});p.mesh.renderOrder=L.mesh.renderOrder-.2;
  s.layer({x:0,y:0,z:40,box:[0,0,W,1100],anim:true,draw:(g,t)=>{O.zzz(g,860,800,t,1.6);O.zzz(g,500,880,t+.8,1.1);}});
  s.upd=(t,t2)=>{cam(s,t,'indietro',.9);const y=Math.sin(t*1.5)*7;L.y=1440+y;p.y=1010+y;p.rot=.05+Math.sin(t2*2)*.02;};return s;};
