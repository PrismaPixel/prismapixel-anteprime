// RECITAZIONE per nome. attore(s, SPEC, {x,y,k, pose:[[0,'fermo/serio'],[.6,'esulta/felice']], ...}) disegna un personaggio che recita gia' nelle regole dello stile:
// a dodici disegni al secondo, 5 disegni da una posa all'altra con un piccolo rimbalzo, mani ad arco, poi una tenuta viva (respiro, testa, occhi, palpebre).
import {FPS,clamp,lerp,prog,kf} from './engine.js';import {drawChar,idle} from './char.js';
const A=(h,hand='mitt',o={})=>({h,hand,...o});
/* POSE (braccia, corpo). armL = a sinistra dello schermo. Spalle (-+52,-290), riposo (-+88,-168), testa al centro a y=-405, bocca a y=-363. */
export const POSE={
 fermo:{armL:A([-88,-168]),armR:A([88,-168])},
 fianchi:{armL:A([-68,-176],'fist',{bend:-1,len:92,rot:.6}),armR:A([68,-176],'fist',{bend:1,len:92,rot:2.5}),lean:.01},
 conserte:{armL:A([34,-232],'mitt',{bend:-1,len:74,rot:-.25}),armR:A([-36,-222],'mitt',{bend:1,len:74,rot:3.4}),tilt:-.03},
 esulta:{armL:A([-126,-428],'open',{bend:1,rot:-1.8,len:92}),armR:A([126,-428],'open',{bend:-1,rot:-1.35,len:92}),bob:-10,tilt:-.03},
 saluta:{armL:A([-88,-168]),armR:A([132,-396],'open',{bend:-1,rot:-1.3,len:90,onda:9}),tilt:.05},
 'indica-dx':{armL:A([-88,-168]),armR:A([168,-292],'point',{len:96,rot:-.12}),lean:.03,look:[.9,0]},
 'indica-sx':{armL:A([-168,-292],'point',{len:96,rot:3.26,flip:true}),armR:A([88,-168]),lean:-.03,look:[-.9,0]},
 'indica-su':{armL:A([-88,-168]),armR:A([134,-440],'point',{bend:-1,len:98,rot:-1.5}),tilt:.04},
 pensa:{armL:A([20,-216],'mitt',{bend:-1,len:74}),armR:A([34,-318],'fist',{bend:1,len:74,rot:-2.2}),tilt:.09,look:[.4,-.7]},
 spalle:{armL:A([-136,-246],'open',{bend:1,len:86,rot:3.5,flip:true}),armR:A([136,-246],'open',{bend:-1,len:86,rot:-.36}),bob:-5,tilt:.1},
 disperato:{armL:A([-84,-452],'mitt',{bend:1,len:98,rot:-.9}),armR:A([84,-452],'mitt',{bend:-1,len:98,rot:-2.2}),headY:6,tilt:.05},
 'porge-dx':{armL:A([70,-196],'mitt',{len:84,bend:1}),armR:A([146,-232],'mitt',{len:92}),lean:.05,look:[.9,.1]},
 'porge-sx':{armL:A([-146,-232],'mitt',{len:92}),armR:A([-70,-196],'mitt',{len:84,bend:-1}),lean:-.05,look:[-.9,.1]},
 tiene:{armL:A([-44,-206],'mitt',{bend:-1,len:80,rot:.5}),armR:A([44,-206],'mitt',{bend:1,len:80,rot:2.6})},
 vassoio:{armL:A([-88,-168]),armR:A([118,-330],'open',{bend:-1,len:84,rot:-1.5}),look:[.5,-.3]},
 telefono:{armL:A([-26,-212],'mitt',{bend:-1,len:66}),armR:A([30,-236],'mitt',{bend:1,len:64,rot:-1.7}),tilt:.07,headY:5,look:[.15,.95]},
 orecchio:{armL:A([-88,-168]),armR:A([86,-398],'mitt',{bend:-1,len:94,rot:-1.9}),tilt:.08},
 applaude:{armL:A([-20,-268],'open',{bend:-1,len:80,rot:-.7,batte:1}),armR:A([22,-268],'open',{bend:1,len:80,rot:-2.4,batte:-1}),bob:-4},
 bussa:{armL:A([-88,-168]),armR:A([140,-318],'fist',{len:92,rot:-.3,picchia:14}),lean:.05,look:[.9,0]},
 triste:{armL:A([-70,-150]),armR:A([70,-150]),headY:14,bob:6,tilt:.06,look:[0,.8]},
 dorme:{armL:A([-34,-190],'mitt',{bend:-1,len:78}),armR:A([34,-184],'mitt',{bend:1,len:78}),headY:10,tilt:.22},
 corre:{armL:A([-84,-226],'fist',{bend:-1,len:66}),armR:A([96,-244],'fist',{bend:1,len:66,rot:-.6}),lean:.12},
};
/* FACCE */
export const FACCE={
 serio:{lid:.3,brow:0,mouth:'flat'},felice:{lid:.16,brow:.7,mouth:'grin'},sorride:{lid:.24,brow:.4,mouth:'smile'},annoiato:{lid:.5,brow:-.2,mouth:'flat',mw:.9},deciso:{lid:.34,brow:-.1,browRot:.2,mouth:'smirk'},
 arrabbiato:{lid:.3,lidRot:.22,brow:-.5,browRot:.34,mouth:'frown'},preoccupato:{lid:.12,brow:.6,browRot:-.3,mouth:'frown'},stupito:{lid:0,wide:true,brow:1,mouth:'o'},triste:{lid:.42,lidRot:-.2,brow:.4,browRot:-.34,mouth:'frown'},
 furbo:{lid:.4,brow:.2,browUpR:7,mouth:'smirk'},dorme:{lid:1,brow:.1,mouth:'o',mw:.7},denti:{lid:.1,brow:.5,browRot:-.2,mouth:'grit'},parla:{lid:.2,brow:.3,mouth:'open'}};
const PATH=[0,.2,.56,.88,1.06,1];                                       // 5 disegni, piccolo rimbalzo
export const passo=(t,t0,d=5)=>PATH[Math.max(0,Math.min(5,Math.floor(((t-t0)*12+.01)*5/d)+1))]*(t>=t0-.001?1:0);
const get=n=>{const[p,f='serio']=n.split('/');if(!POSE[p])throw new Error('posa sconosciuta: '+p+'. Disponibili: '+Object.keys(POSE).join(', '));if(!FACCE[f])throw new Error('faccia sconosciuta: '+f+'. Disponibili: '+Object.keys(FACCE).join(', '));return{tilt:0,lean:0,bob:0,headY:0,brow:0,browRot:0,lid:.3,lidRot:0,look:[0,0],mw:1,browUpR:0,...POSE[p],...FACCE[f]};};
const NUM=['tilt','lean','bob','headY','brow','browRot','lid','lidRot','mw','browUpR'];
const arm=(a,b,k,up)=>{const q=k>.45?b:a,h=[lerp(a.h[0],b.h[0],k),lerp(a.h[1],b.h[1],k)-Math.sin(Math.PI*clamp(k))*up];return{...q,h,len:lerp(a.len||78,b.len||78,clamp(k)),rot:q.rot};};
/* stato della posa al tempo t: utile anche per attaccare oggetti alle mani -> posaA(pose,t).armR.h */
export function posaA(pose,t){let i=0;while(i<pose.length-1&&t>=pose[i+1][0]-.001)i++;const B={...get(pose[i][1]),...(pose[i][2]||{})};if(i===0)return B;const Aa={...get(pose[i-1][1]),...(pose[i-1][2]||{})},k=passo(t,pose[i][0]);if(k===1&&t-pose[i][0]>.4)return B;
  const o={...(k>.45?B:Aa)};for(const n of NUM)o[n]=lerp(Aa[n]||0,B[n]||0,k);o.look=[lerp(Aa.look[0],B.look[0],clamp(k)),lerp(Aa.look[1],B.look[1],clamp(k))];
  for(const a of['armL','armR'])o[a]=arm(Aa[a],B[a],k,Math.min(26,Math.hypot(B[a].h[0]-Aa[a].h[0],B[a].h[1]-Aa[a].h[1])*.12));return o;}
/* attore(s,SPEC,opz) -> layer.  opz: x,y (piedi), k (scala: 1 = 500 px di altezza), z, flip,
   pose:[[secondi,'posa/faccia',{ritocchi}]], guarda:(t)=>[lx,ly], voce:'M' + ctx (muove la bocca), seme (vita diversa per ognuno), cammina:[[t,x],...] , tieni:(pen,P,t)=>{} disegna in mano, extra:(P,t)=>P */
export function attore(s,SPEC,{x,y,k=1,z=0,flip=false,pose=[[0,'fermo/serio']],guarda,voce,ctx,seme=1,cammina,tieni,extra,box,res,ombra=true,vita=1}={}){
  const L=s.layer({x:cammina?cammina[0][1]:x,y,z,sx:k*(flip?-1:1),sy:k,res:res||Math.min(3,Math.max(.7,k*1.02)),box:box||[-250,-650,250,60],anim:true,draw:(g,t)=>{
    let P=posaA(pose,t);const I=idle(t,seme,.85*vita),in_=pose.some(p=>p[0]>0&&t>=p[0]&&t<p[0]+.42);
    P={...P,tilt:P.tilt+I.tilt,bob:P.bob+I.bob,lean:P.lean+I.lean,blink:P.lid<.95&&(I.blink||pose.some(p=>p[0]>0&&t>=p[0]-.04&&t<p[0]+.05)),noShadow:!ombra};
    if(guarda)P.look=guarda(t);else if(!in_&&vita){const q=Math.floor((t+seme*.61)/.92);P.look=[clamp(P.look[0]+[0,.22,-.12,0,.1][(q+seme)%5],-1,1),P.look[1]+[0,.05,0,-.08,0][(q+seme)%5]];}
    for(const a of['armL','armR']){const A=P[a]={...P[a],h:[...P[a].h]};if(A.onda)A.h[0]+=Math.sin(t*13)*A.onda;if(A.batte)A.h[0]+=(Math.floor(t*12)%4<2?1:-.2)*14*A.batte;if(A.picchia)A.h[0]+=Math.floor(t*12)%3===0?A.picchia:0;if(vita)A.h[1]+=Math.sin(t*3.1+seme+(a==='armL'?0:1.4))*2.2;}
    if(cammina){const v=Math.abs(kf(t+.05,cammina,q=>q)-kf(t-.05,cammina,q=>q))/.1;if(v>12){const f=Math.sin(t*11.5);P.legs=[f*22,-f*22];P.bob-=Math.abs(Math.cos(t*11.5))*9;if(P.armL.h[1]>-200){P.armL.h[0]+=f*14;P.armR.h[0]+=f*14;}}}
    if(voce&&ctx){const m=ctx.bocca(t,voce);if(ctx.parla(t,voce)){P.mouth=m>.62?'open':m>.32?'o':m>.12?'smirk':'flat';P.mw=.8+m*.45;P.headY=(P.headY||0)-m*3;P.brow+=m*.25;}}
    if(extra)P=extra(P,t)||P;drawChar(g,SPEC,{...P,hold:tieni?q=>tieni(q,P,t):P.hold});}});
  L.passo=cammina;return L;}
/* da chiamare in s.upd: sposta chi cammina */
export const muovi=(t2,...L)=>{for(const l of L)if(l.passo)l.x=kf(t2,l.passo,q=>q);};
/* POP di un oggetto: scala con rimbalzo (in s.upd): pop(layer,t2,t0) */
export function pop(l,t,t0,k=1){const q=t<t0-.001?0:[.35,.8,1.1,.97,1][Math.min(4,Math.floor((t-t0)*12+.01))];l.alpha=q?1:0;l.sx=l.sy=Math.max(.001,q*k);}
/* CADUTA pesante: arriva dall'alto, si schiaccia: cade(layer,t2,t0,y) */
export function cade(l,t,t0,y,da=900,k=1){const n=Math.floor((t-t0)*12+.01);if(n<0){l.alpha=0;return;}l.alpha=1;l.y=y-(n===0?da*.55:n===1?da*.14:0);const q=[[1,1],[.96,1.06],[1.12,.84],[.96,1.05],[1,1]][Math.min(4,n)];l.sx=q[0]*k;l.sy=q[1]*k;}
/* movimenti di camera nella misura giusta: cam(s,t,'avanti'|'indietro'|'destra'|'sinistra'|'sale'|'scende', forza) */
export function cam(s,t,m,f=1){const c=s.cam;({avanti:()=>c.push=t*26*f,indietro:()=>c.push=60*f-t*26*f,destra:()=>{c.x=-14*f+t*17*f;c.push=t*8;},sinistra:()=>{c.x=14*f-t*17*f;c.push=t*8;},sale:()=>{c.y=16*f-t*18*f;c.push=t*8;},scende:()=>{c.y=-16*f+t*18*f;c.push=t*8;},colpo:()=>c.push=t*110*f})[m]();}
