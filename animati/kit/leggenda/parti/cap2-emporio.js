// CHAPTER 2, shots 4 (s4: the new shop, one price for everybody, the scissors) and 6 (s6: the palace knocks)
import {Shot,Pen,W,H,D,INK,clamp,lerp,prog,outCubic,outBack,kf,rng,mix,dk,lt,rgba,THREE} from '../engine.js';
export const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,lin=k=>k,bell=k=>k*k*k*(k*(6*k-15)+10);
export const cnv=(w,h)=>{const o=document.createElement('canvas');o.width=Math.ceil(w);o.height=Math.ceil(h);return o;};
/* The new characters are built from the cast's own parts (same pen, sleeves, faces). cast.js keeps them private, so it is loaded here as a second, private instance
   with those parts exported and a few hooks (Z.*) on the townsman. cast.js itself is not touched. gold=true swaps the coral light scheme for the gold one of shot 6. */
export const SRC=await(await fetch(new URL('../cast.js',import.meta.url))).text();
async function castWith(gold){let s=SRC.replace("'./engine.js'",`'${new URL('../engine.js',import.meta.url)}'`);const hook=(a,b)=>{if(!s.includes(a))throw new Error('cast.js changed: '+a);s=s.replace(a,b);};
  hook('{pal:Z.pal,col:Z.col,hs:.33,n0:.58,band:0,sleeveW:Z.woman?100:78,drop:Z.woman?100:48,','{after:Z.after,pal:Z.pal,col:Z.col,hs:.33,n0:.58,band:Z.band||0,sleeveW:Z.sleeveW||(Z.woman?100:78),drop:Z.drop??(Z.woman?100:48),');
  hook('legs:(g,P,p,c,v)=>{const{lw,t,side','legs:(g,P,p,c,v)=>{if(Z.legs)return Z.legs(g,P,p,c,v,pat);const{lw,t,side');
  hook('torso:(g,P,p,c,v)=>{const{lw,side','torso:(g,P,p,c,v)=>{if(Z.torso)return Z.torso(g,P,p,c,v,pat);const{lw,side');
  hook("if(!under.includes(w))up(()=>doArm(w));if(o.after)","if(!under.includes(w)){if(P.mid&&w==='R')up(()=>P.mid(pen));up(()=>doArm(w));}if(o.after)");
  if(gold)hook('const MCOL=',`Object.assign(M.coral,{sk:'#f3b47c',sh:'#cf7a3c',dk:'#9a4a28',lip:'#d2703c',hi:'#ffe2a4',robe:'#f3dfae',rsh:'#a9a9c8',rhi:'#fff2c8',trim:'#ee5a30',un:'#f6e0ba',ush:'#c9a08c',col:'#b7bfd8',hak:'#5a5690',hl:'#ffb052',grey:'#c9b08c'});const MCOL=`);
  s+='\nexport{passes,arm,tube,lwOf,cel2,heavy,cluster,eye,brow,mouth,expr,slimEar,slimNeck,merchLegs,townSpec,townHair,TCACHE,M,T as fold,dash,closeUp,bend,mp,px,sandals,MC,HR2,SR,clipPts,drop as sweat,wrap};';
  return import(URL.createObjectURL(new Blob([s],{type:'text/javascript'})));}
export const C=await castWith(false),CG=await castWith(true);
// ================================================================= CHARACTERS
export const face=(C0,o)=>({...C0,...o,eye:{...C0.eye,...o.eye},brow:{...C0.brow,...o.brow},mouth:{...C0.mouth,...o.mouth},ov:{...C0.ov,...o.ov}});
// register a character on the townsman rig. col/pal: {coral:{},blue:{}}
export function reg(K,id,base,o){const b=K.townSpec(base),Z={...b,...o,pal:{coral:{...b.pal.coral,...o.pal?.coral},blue:{...b.pal.blue,...o.pal?.blue}},col:{coral:{...b.col.coral,...o.col?.coral},blue:{...b.col.blue,...o.col?.blue}}};Z.C=face(K.MC,{grey:false,browCol:null,...b.C,...o.C});K.TCACHE[id]=Z;return Z;}
export const LW=(K,g)=>K.lwOf(g,3,1.7);
// ---- stiff shoulder wings of the kamishimo: two starched panels from the shoulders to the belt, pleats, crest
export function kataginu(K,g,p,view,c,crest){const lw=LW(K,g),q3=view==='3q',ox=q3?14:0;for(const s of q3?[1,-1]:[-1,1]){const w=q3?(s>0?.84:1.04):1,X=x=>ox+s*x*w,yk=q3&&s<0?-4:0;
    const d=`M${X(22)},${-716+yk} C${X(74)},${-738+yk} ${X(146)},${-734+yk} ${X(218)},${-700+yk} C${X(221)},${-690+yk} ${X(219)},${-680+yk} ${X(213)},${-672+yk} C${X(160)},-612 ${X(104)},-552 ${X(74)},-476 L${X(14)},-476 C${X(26)},-560 ${X(12)},-640 ${X(22)},${-716+yk}Z`;
    const far=q3&&s>0;K.cel2(g,d,c.w,{w:3.9*lw,sh:[[`M${X(100)},-745 L${X(240)},-745 L${X(230)},-660 L${X(60)},-470 L${X(44)},-476 C${X(84)},-560 ${X(150)},-640 ${X(170)},-690 C${X(150)},-704 ${X(124)},-712 ${X(98)},-716Z`,c.ws]],fn:g=>{
      for(const[a,b,n]of[[44,24,3.2],[78,40,3],[116,56,2.6]])g.ink(`M${X(a)},${-722+yk+a*.05} C${X(a+2)},-660 ${X(b+22)},-560 ${X(b)},-478`,n*lw);
      K.fold(g,X(204),-676,X(150),-640,X(124),-596,3.4*lw);}});
    if(crest)g.at(X(62),-634,q=>crest(q,15),{sx:far?.85:1,sy:1});}}
export const fanCrest=(col,line)=>(g,r)=>{ // plain open fan, invented
  let d=`M0,${r*.75}`;for(let i=0;i<=10;i++){const a=-PI/2+(i/10-.5)*2.1;d+=` L${cos(a)*r*1.35},${r*.75+sin(a)*r*1.6}`;}g.path(d+'Z',col);g.el(0,r*.75,r*.2,r*.2,col);for(let i=1;i<10;i+=2){const a=-PI/2+(i/10-.5)*2.1;g.line([[cos(a)*r*.5,r*.75+sin(a)*r*.55],[cos(a)*r*1.35,r*.75+sin(a)*r*1.6]],r*.09,line);}};
export const diaCrest=col=>(g,r)=>{for(const[x,y]of[[0,-.55],[-.55,.1],[.55,.1],[0,.72]])g.poly([[x*r,y*r-r*.42],[x*r+r*.44,y*r],[x*r,y*r+r*.42],[x*r-r*.44,y*r]],col);};
// ---- katana: origin at the guard, hilt toward +x, scabbard toward -x
export function katana(K,g,L,{hilt=108,k='coral',only}={}){const lw=LW(K,g),co=k==='coral';if(only!=='hilt'){g.cel(`M0,-8 C${-L*.4},-13 ${-L*.8},-6 ${-L},8 L${-L+3},21 C${-L*.78},7 ${-L*.4},1 0,8Z`,co?'#5a2430':'#232450',{w:3.2*lw,sh:[[`M0,1 C${-L*.4},-5 ${-L*.8},2 ${-L},15 L${-L},30 L0,14Z`,co?'#321424':'#141433']]});g.taper([-20,-5],[-L*.45,-9],[-L*.82,0],1,3.4,1,co?'#ff9a6a':'#6f83d8');g.cel(`M${-L-2},6 L${-L+18},4 L${-L+19},18 L${-L+2},22Z`,co?'#e2a93a':'#9c8a4a',{w:2.6*lw});g.cel('M-46,-13 L-34,-12 L-34,10 L-46,10Z',co?'#e8603c':'#8a3c62',{w:2.4*lw});}
  if(only==='saya')return;g.cel(`M4,-9 C${hilt*.4},-13 ${hilt*.8},-13 ${hilt},-16 L${hilt+2},4 C${hilt*.8},6 ${hilt*.4},7 4,9Z`,co?'#efe0cc':'#93a2d6',{w:3*lw,fn:g=>{for(let i=0;i<7;i++){const x=12+i*(hilt-18)/6.4,y=-1-i*.8;g.path(`M${x-9},${y-14} L${x+1},${y-14} L${x+8},${y} L${x+1},${y+14} L${x-9},${y+14} L${x-2},${y}Z`,co?'#3d4f9a':'#26306a',INK,1.4*lw);}}});
  g.cel(`M${hilt-6},-18 L${hilt+7},-18 C${hilt+12},-12 ${hilt+12},2 ${hilt+7},7 L${hilt-6},7Z`,co?'#e2a93a':'#9c8a4a',{w:2.7*lw});g.cel('M-5,-23 C4,-27 9,-20 9,0 C9,20 4,27 -5,23 C-9,14 -9,-14 -5,-23Z',co?'#e2a93a':'#9c8a4a',{w:3*lw,sh:[['M-10,2 L12,2 L12,30 L-10,30Z',co?'#a8641f':'#6a5c46']]});}
// ---- SAMURAI + palace OFFICIALS share the rig
export function kami(K,id,base,o){const Z=reg(K,id,base,{woman:false,short:false,apron:false,pat:3,sc:1.03,wide:1.08,hair:K.townHair('chon'),...o});
  Z.legs=(g,P,p,c,v)=>{if(o.swords&&!P.nosw)for(const[x,y,r,l]of[[-20,-478,.34,250],[-24,-446,.28,190]])g.at(x,y,q=>katana(K,q,l,{k:P.K||(v.sd>0?'coral':'blue'),only:'saya'}),{rot:-r});K.merchLegs(g,P,p,c,v);};
  const w=o.wing;Z.after=(g,p,view,aL,aR)=>{const k=p===Z.pal.coral?'coral':'blue';kataginu(K,g,p,view,{w:w[k][0],ws:w[k][1]},o.crest&&o.crest[k]);const lw=LW(K,g),cx=view==='3q'?8:0;g.cel(`M${cx-84},-486 C-30,-476 50,-476 ${cx+84},-486 L${cx+86},-452 C50,-442 -30,-442 ${cx-86},-452Z`,p.hak,{w:3.4*lw,sh:[[`M-120,-466 C-30,-456 50,-456 120,-468 L120,-430 L-120,-430Z`,p.hsh]],lines:[[`M${cx-84},-470 C-30,-460 50,-460 ${cx+84},-470`,1.9*lw]]});
    if(o.swords){for(const[x,y,r,l]of[[66,-478,.40,86],[58,-454,.24,112]])g.at(x,y,q=>katana(K,q,60,{k,only:'hilt',hilt:l}),{rot:-r});}};return Z;}
// moustache, sideburn: extra ink on the face, after the townsman hair
export const withHair=(K,h,extra)=>(S,P,view,ly,e)=>{h(S,P,view,ly,e);if(ly===1&&view!=='back')extra(S,P,view,e);};
export function moust(K,S,C0,len,col=INK,dr=0){const{g,m,lw}=S,y=C0.mouth.y-17;for(const s of[-1,1])for(let i=0;i<5;i++){const a=m(s*(4+i*2),y-4+i*1.4),b=m(s*(20+i*3),y-7+i*2),q=m(s*(38+len-i*4),y+6+i*4+dr);g.taper(a,b,q,3.5,5.4*lw,.6,col);}}
export const SAM=kami(C,901,0,{swords:true,fw:1.02,wing:{coral:['#5a6cba','#3a4590'],blue:['#34417f','#222b5e']},crest:{coral:diaCrest('#f3dcd2'),blue:diaCrest('#96a8dc')},
  pal:{coral:{sk:'#e58c72',sh:'#c2553c',hak:'#48549c',hsh:'#2c356f',hhi:'#c06a86'},blue:{sk:'#9a6a98',sh:'#7a4a70',hak:'#2a3670',hsh:'#1a2350'}},
  col:{coral:{robe:'#e9d3c4',rsh:'#b98f9e',trim:'#e9d3c4',tsd:'#b98f9e',lining:'#4a2a38',obi:'#3a2a4a',osh:'#22183a',col:'#fbeee4',cs:'#c9a0a8'},blue:{robe:'#8f9ed2',rsh:'#6677b6',trim:'#8f9ed2',tsd:'#6677b6',lining:'#1a1c3a',obi:'#1f2148',osh:'#141433',col:'#aebce8',cs:'#7f8ec8'}},
  C:{old:0,nose:46,ny:70,brow:{x0:15,x1:84,y0:-50,y1:-62,h:20,arch:3},eye:{h:14.5,w:48,iris:9.5,lid:6},mouth:{w:28,up:6,lo:9,y:118},ov:{calm:{eo:.62,el:.2,bi:5,bo:-5,mc:-7,fu:.6},shock:{bi:-30,bo:-22,bc:12,eo:1.7,ew:1.1,el:-.3,pu:.55,mw:.7,mc:-5,mo:0,mk:0,fo:1,sw:1,fu:0}}}});
SAM.hair=withHair(C,SAM.hair,(S,P,v,e)=>{moust(C,S,SAM.C,2,INK,10);});
// ---- FISHMONGER
export const stubble=(K,S,col,n=90,seed=4)=>{const{g,m,lw}=S,r=rng(seed),L=[];for(let i=0;i<n;i++){const u=r()*2-1,v=r(),x=u*lerp(84,46,v),y=lerp(84,182,v)+((S.P.mouthJ||0)*v);if(Math.abs(x)<36&&y<140&&y>96)continue;const a=m(x,y);L.push([a[0],a[1],a[0]+1.5,a[1]+6]);}K.dash(g,L,2.2*lw,col);};
export const FIS=reg(C,902,2,{woman:false,short:true,apron:false,pat:3,sc:.97,wide:1.2,fw:1.13,sleeveW:74,drop:16,
  pal:{coral:{sk:'#d87a56',sh:'#a94728',dk:'#7e3222',lip:'#b0492e',hi:'#ffc79a',hak:'#d8c8bc'},blue:{sk:'#8f5c80',sh:'#6c4060',dk:'#482a4a',lip:'#7a3a58'}},
  col:{coral:{robe:'#3f8f96',rsh:'#27606e',trim:'#efe0cc',tsd:'#b98f9e',obi:'#efe0cc',osh:'#b48a94',lining:'#143038',col:'#efe0cc',cs:'#b48a94'},blue:{robe:'#2f5a86',rsh:'#20406a',trim:'#8f9ed2',tsd:'#6677b6',obi:'#93a2d6',osh:'#5e6fae',lining:'#101c3a',col:'#93a2d6',cs:'#5e6fae'}},
  C:{old:0,nose:40,ny:64,lw:5,brow:{x0:17,x1:80,y0:-54,y1:-52,h:23,arch:9},eye:{h:17,w:48,iris:10.5,lid:4.5},mouth:{w:39,up:7,lo:9,d:46,th:22,n:8,y:112},ov:{laugh:{bi:-26,bo:9,bc:16,mw:1.6,mc:24,mo:.72,mk:.35,ha:0,eo:.62,el:.9,ch:1.2},smile:{bi:-16,bo:2,bc:11,eo:.86,el:.4,mw:1.35,mc:17,ch:1,fu:0},calm:{eo:.95,bi:-4,bc:5,mc:4}}}});
FIS.hair=withHair(C,C.townHair('chon'),(S,P,view,e)=>{const{g,p,lw}=S;stubble(C,S,rgba('#4a1c22',.75));
  // twisted headband, knotted in front
  const pts=view==='front'?[[-114,-92],[-60,-122],[0,-128],[60,-122],[114,-92]]:[[-136,-62],[-104,-100],[-48,-124],[16,-126],[72,-112],[106,-84]];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],n=3;for(let j=0;j<n;j++){const x0=lerp(a[0],b[0],j/n),y0=lerp(a[1],b[1],j/n),x1=lerp(a[0],b[0],(j+1)/n),y1=lerp(a[1],b[1],(j+1)/n),an=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);
      g.at((x0+x1)/2,(y0+y1)/2,q=>q.cel(`M${-L*.75},9 C${-L*.5},-12 ${L*.1},-17 ${L*.75},-12 C${L*.7},4 ${L*.2},15 ${-L*.75},9Z`,p.wh,{w:3*lw,sh:[[`M${-L},4 C0,8 ${L*.4},0 ${L},-8 L${L},30 L${-L},30Z`,p.wsh]],lines:[[`M${-L*.5},5 C${-L*.2},-6 ${L*.2},-10 ${L*.6},-10`,1.8*lw]]}),{rot:an});}}
  const sw=sin((P.t||0)*3)*3;g.at(view==='front'?30:64,view==='front'?-128:-120,q=>{q.cel(`M0,0 C10,-34 34,-52 ${54+sw},-54 C${50+sw},-34 30,-12 6,4Z`,p.wh,{w:3.2*lw,sh:[['M6,4 C22,-14 40,-34 56,-54 L60,0Z',p.wsh]]});q.cel(`M0,0 C-12,-30 -20,-44 ${-34+sw},-60 C${-44+sw},-40 -26,-8 -6,6Z`,p.wh,{w:3.2*lw});q.cel('M-15,-6 C-10,-18 12,-18 16,-6 C18,10 -14,14 -15,-6Z',p.wh,{w:3.2*lw,lines:[['M-6,-12 C-2,-4 -2,2 -5,8',2*lw]]});});});
FIS.torso=(g,P,p,c,v,pat)=>{const{lw,side,q3,back,sd,det}=v,cx=side?40:q3?20:0,x=98;
  // bare chest
  g.cel(`M-40,-716 L44,-716 L${cx+66},-470 L${cx-62},-470Z`,p.sk,{w:3*lw,sh:[[`M-60,-716 L${cx-26},-690 C${cx-10},-620 ${cx-34},-540 ${cx-20},-460 L-90,-460Z`,p.sh],[`M-60,-730 L60,-730 L46,-690 C20,-668 -10,-668 -40,-690Z`,p.sh]],fn:g=>{g.ink(`M${cx},-672 C${cx+4},-640 ${cx-2},-600 ${cx+2},-486`,2.4*lw);g.ink(`M${cx-6},-610 C${cx-26},-592 ${cx-52},-594 ${cx-66},-612`,2.8*lw);g.ink(`M${cx+6},-612 C${cx+24},-596 ${cx+44},-598 ${cx+58},-614`,2.8*lw);g.ink(`M-26,-694 C-10,-682 ${cx-10},-676 ${cx-4},-676`,2.4*lw);g.ink(`M${cx+40},-694 C${cx+26},-682 ${cx+14},-678 ${cx+6},-676`,2.4*lw);for(const y of[-566,-536])g.ink(`M${cx-26},${y} C${cx-14},${y+6} ${cx+16},${y+6} ${cx+26},${y}`,1.9*lw);}});
  for(const s of[-1,1]){const L0=s<0?-32:34,xi=s<0?cx-46:cx+48;const d=`M${L0},-716 C${s*64},-706 ${s*(x-8)},-694 ${s*(x+4)},-656 C${s*(x+8)},-590 ${s*94},-520 ${s*88},-462 L${xi},-462 C${xi+s*6},-560 ${xi-s*4},-640 ${L0},-716Z`;
    C.cel2(g,d,c.robe,{w:3.8*lw,sh:[[s<0?(sd>0?`M-130,-700 L-66,-690 C-54,-600 -78,-520 -60,-440 L-130,-440Z`:`M-130,-560 L-70,-540 L-60,-440 L-130,-440Z`):(sd<0?`M130,-700 L70,-690 C58,-600 82,-520 64,-440 L130,-440Z`:`M130,-540 L88,-560 L80,-440 L130,-440Z`),c.rsh]],fn:g=>{C.fold(g,s*70,-690,s*58,-620,s*76,-556,3.4*lw);C.fold(g,s*88,-560,s*74,-520,s*80,-480,3.2*lw);}});
    g.cel(`M${L0-s*6},-722 L${L0+s*14},-712 C${xi+s*18},-640 ${xi+s*24},-560 ${xi+s*18},-462 L${xi-s*2},-462 C${xi+s*4},-560 ${xi-s*6},-640 ${L0-s*6},-722Z`,c.trim,{w:2.8*lw,sh:[[s<0?`M${L0-30},-722 L${L0-8},-712 C${xi-12},-640 ${xi-14},-560 ${xi-10},-462 L${xi-40},-462Z`:`M${L0+30},-722 L${L0+8},-712 C${xi+12},-640 ${xi+14},-560 ${xi+10},-462 L${xi+40},-462Z`,c.tsd]]});}
  g.cel(`M-92,-498 C-40,-488 40,-488 92,-498 L90,-446 C40,-436 -40,-436 -90,-446Z`,c.obi,{w:3.4*lw,sh:[['M-96,-470 C-40,-460 40,-460 96,-472 L96,-430 L-96,-430Z',c.osh]],lines:[['M-92,-480 C-30,-468 40,-468 92,-482',2*lw]]});};
// ---- sea bream / mackerel, nose toward +x, L = length
export function fish(K,g,L,kind='tai',k='coral',flap=0,mouth=0){const lw=LW(K,g)*1.05,co=k==='coral',a=kind==='tai'?(co?'#f0705a':'#9a4a78'):(co?'#7fa3c8':'#4a6aa8'),b=kind==='tai'?(co?'#c23e3c':'#6c2f5a'):(co?'#4a6a9c':'#2e4478'),bel=co?'#ffd9c4':'#a9b4e2',h=kind==='tai'?.27:.17,f=flap*L*.16;const X=u=>u*L;
  const tail=`M${X(-.36)},${f*.5-L*.035} C${X(-.44)},${f-L*.10} ${X(-.52)},${f*1.6-L*.2} ${X(-.6)},${f*1.9-L*.22} C${X(-.52)},${f*1.6-L*.06} ${X(-.52)},${f*1.6+L*.04} ${X(-.58)},${f*1.9+L*.2} C${X(-.48)},${f*1.4+L*.16} ${X(-.42)},${f+L*.1} ${X(-.36)},${f*.5+L*.035}Z`;
  g.cel(tail,b,{w:3.2*lw,lines:[[`M${X(-.40)},${f*.8} L${X(-.55)},${f*1.8-L*.14}`,1.8*lw],[`M${X(-.40)},${f*.8} L${X(-.54)},${f*1.8+L*.12}`,1.8*lw]]});
  g.cel(`M${X(-.2)},${-L*h*.7} C${X(-.12)},${-L*h*1.5} ${X(.1)},${-L*h*1.6} ${X(.22)},${-L*h*.85}Z`,b,{w:3*lw,lines:[-.08,0,.08].map(u=>[`M${X(u)},${-L*h*.8} L${X(u-.03)},${-L*h*1.35}`,1.8*lw])});
  const d=`M${X(-.38)},${f*.5} C${X(-.24)},${-L*h*.6} ${X(-.02)},${-L*h*1.05} ${X(.2)},${-L*h*.95} C${X(.36)},${-L*h*.8} ${X(.46)},${-L*h*.3} ${X(.5)},${-L*.01} L${X(.45)},${L*(.03+mouth*.02)} L${X(.485)},${L*(.045+mouth*.05)} C${X(.4)},${L*h*.7} ${X(.2)},${L*h*.95} ${X(0)},${L*h*.8} C${X(-.18)},${L*h*.6} ${X(-.3)},${L*h*.25} ${X(-.38)},${f*.5}Z`;
  K.cel2(g,d,a,{w:3.6*lw,sh:[[`M${X(-.5)},${L*.05} C${X(-.1)},${L*h*.35} ${X(.2)},${L*h*.3} ${X(.52)},${L*.06} L${X(.5)},${L*.4} L${X(-.5)},${L*.4}Z`,bel],[`M${X(-.4)},0 C${X(-.2)},${-L*h*.35} ${X(.05)},${-L*h*.62} ${X(.24)},${-L*h*.5} L${X(.3)},${-L*.4} L${X(-.4)},${-L*.4}Z`,b]],fn:g=>{for(let i=0;i<5;i++)for(let j=0;j<4;j++)g.curve(`M${X(-.22+i*.075+(j%2)*.036)},${-L*h*.42+j*L*h*.3} q${L*.026},${L*.024} 0,${L*.05}`,1.6*lw,rgba(INK,.55));}});
  g.ink(`M${X(.25)},${-L*h*.72} C${X(.18)},${-L*h*.2} ${X(.2)},${L*h*.4} ${X(.27)},${L*h*.72}`,2.8*lw);g.cel(`M${X(.16)},${L*.02} C${X(.08)},${L*.03} ${X(.02)},${L*.09} ${X(.0)},${L*.13} C${X(.08)},${L*.13} ${X(.14)},${L*.1} ${X(.17)},${L*.06}Z`,b,{w:2.4*lw});
  g.el(X(.355),-L*h*.3,L*.042,L*.042,'#f6efe4',0,INK,2.4*lw);g.el(X(.362),-L*h*.3,L*.02,L*.02,INK);g.taper([X(-.05),-L*h*.7],[X(.1),-L*h*.82],[X(.2),-L*h*.72],1,4.5*lw,1,co?'#fff0dc':'#c6d4ff');g.ink(`M${X(.47)},${L*.02} L${X(.40)},${L*.035}`,2.4*lw);}
// shallow bamboo basket, w = half width; stuff(g) is drawn between the back and the front wall
export function basket(K,g,w,stuff,k='coral'){const lw=LW(K,g),co=k==='coral',a=co?'#d8a052':'#77786e',b=co?'#8f5c2c':'#474a68',hi=co?'#ffd896':'#a4a69a';g.cel(`M${-w},0 C${-w},${-w*.34} ${w},${-w*.34} ${w},0 C${w},${w*.3} ${-w},${w*.3} ${-w},0Z`,b,{w:3.4*lw});stuff(g);
  K.cel2(g,`M${-w},0 C${-w*.9},${w*.36} ${w*.9},${w*.36} ${w},0 C${w*1.0},${w*.4} ${w*.78},${w*.74} ${w*.5},${w*.8} C${w*.2},${w*.88} ${-w*.2},${w*.88} ${-w*.5},${w*.8} C${-w*.78},${w*.74} ${-w},${w*.4} ${-w},0Z`,a,{w:3.8*lw,sh:[[`M${-w*1.1},${w*.1} L${-w*.4},${w*.2} C${-w*.5},${w*.5} ${-w*.2},${w*.8} 0,${w} L${-w*1.1},${w}Z`,b]],fn:g=>{for(let j=0;j<5;j++)for(let i=-9;i<10;i++){const u=(i+(j%2)*.5)/9.2,y=w*(.30+j*.115)-u*u*w*.27,x=u*w*(1-j*.09);g.curve(`M${x-w*.05},${y} q${w*.05},${-w*.05} ${w*.1},0`,2.4*lw,rgba(INK,.75));if((i+j)%3===0)g.curve(`M${x-w*.03},${y-w*.02} q${w*.03},${-w*.03} ${w*.06},0`,2*lw,hi);}}});
  g.cel(`M${-w*1.04},${-w*.02} C${-w*.94},${w*.38} ${w*.94},${w*.38} ${w*1.04},${-w*.02} L${w*1.03},${w*.09} C${w*.9},${w*.5} ${-w*.9},${w*.5} ${-w*1.03},${w*.09}Z`,a,{w:3.2*lw,sh:[[`M${-w*1.1},${w*.02} C${-w*.94},${w*.46} ${w*.94},${w*.46} ${w*1.1},${w*.04} L${w*1.1},${w*.6} L${-w*1.1},${w*.6}Z`,b]],fn:g=>{for(let i=-8;i<9;i++){const u=i/8.6;g.line([[u*w,w*.36-u*u*w*.38],[u*w+w*.04,w*.24-u*u*w*.36]],2.2*lw,INK);}}});}
// ---- LITTLE GIRL: own round face, the cast's eyes, brows, mouth and pen. 3q facing right, head ~310 tall in head units
export const GC=face(C.MC,{old:0,grey:false,bag:9,k:.7,lw:4.4,irisCol:{coral:'#3a1a18',blue:'#1f1c40'},eye:{x:46,y:20,w:50,h:29,iris:18,lid:5.5},brow:{x0:26,x1:70,y0:-30,y1:-34,h:7.5,arch:7},mouth:{y:92,w:25,d:42,up:6,lo:7,th:12,n:6},ov:{smile:{bi:-6,bo:-2,bc:6,eo:1.05,el:.25,mw:1.2,mc:12,ch:0,fu:0},laugh:{bi:-10,bo:-4,bc:8,mw:1.45,mc:15,mo:.75,mk:.6,ha:1,eo:.6,ch:0,fu:0,sq:.1},shock:{bi:-14,bo:-10,bc:9,eo:1.35,el:0,pu:.85,mw:.8,mc:4,mo:.5,mk:.5,fo:0,sw:0,sq:0}}});
export const GP={coral:{...C.M.coral,sk:'#f6ad98',sh:'#e17a5e',dk:'#b8482f',lip:'#d8483a',hi:'#ffd8c0'},blue:{...C.M.blue,sk:'#b08ab4',sh:'#8d6494',lip:'#9a4668'}};
export const gS=(g,k,P)=>{const e=C.expr(P,GC),x=C.px(g),B=C.bend(.40,142,-14);return{g,p:GP[k],k,lw:C.lwOf(g,4.4),det:x>.55?2:x>.2?1:0,P,m:(x,y)=>B(x*1.14,y),e,j:clamp(e.mo,0,1.2)*14};};
export function girlHead(g0,P){const t=P.t||0,sw=sin(t*3)*4+(P.swing||0),hk=P.light==='blue'?'blue':'coral';g0.at(0,0,g=>{C.closeUp(g,C.px(g),false,()=>{const S=gS(g,hk,P);
    g.path(`M-4,-172 C-110,-176 -150,-110 -148,-30 C-147,30 ${-150+sw*.5},80 ${-140+sw},124 L${-112+sw},114 L${-92+sw},130 L${-70+sw*.8},114 L-40,124 L70,60 L104,-40 C118,-120 70,-170 -4,-172Z`,S.p.hair,INK,4.4*S.lw);});
  C.passes(g,P,C.HR2,k=>C.closeUp(g,C.px(g),false,()=>{const S=gS(g,k,P),{p,e,lw,det,m,j}=S;
  const f=`M-6,-150 C70,-152 108,-112 109,-54 C110,-34 103,-18 104,-4 C112,18 120,40 113,${70+j*.4} C104,${108+j} 66,${140+j} 26,${144+j} C-18,${146+j} -66,${118+j*.7} -86,${76+j*.3} C-104,40 -110,-20 -106,-60 C-100,-120 -62,-148 -6,-150Z`;
  C.cel2(g,f,p.sk,{w:5.4*lw,sh:[[`M-120,20 L-66,34 C-58,76 -26,112 16,${126+j} C40,${132+j} 60,${130+j} 74,${128+j} L60,190 L-120,190Z`,p.sh],[`M-110,-60 L110,-60 L108,-14 C60,-30 -20,-30 -70,-6 L-110,10Z`,p.sh]],fn:g=>{
    for(const s of[-1,1]){const c=m(s*66,60);g.el(c[0],c[1],17,11,rgba(k==='coral'?'#f0604e':'#b8547e',.55));if(det>1)C.dash(g,[-7,0,7].map(o=>[c[0]+o+3,c[1]-5,c[0]+o-2,c[1]+5]),2*lw,rgba(INK,.65));}
    eyeG(S,-1,e,P);eyeG(S,1,e,P);girlMouth(S,e);const n=m(6,52);g.ink(`M${n[0]-2},${n[1]-9} C${n[0]+9},${n[1]-4} ${n[0]+10},${n[1]+3} ${n[0]-3},${n[1]+4}`,2.8*lw);}});
  C.slimEar(S,-82,34,-1,.8);}));
  // fringe, side lock, ribbon: one light only, so that no light edge crosses the black mass
  C.closeUp(g,C.px(g),false,()=>{const S=gS(g,hk,P),{p,lw,det}=S;
  const h=`M-6,-176 C-108,-178 -146,-112 -138,-40 L-126,${70} L${-114+sw*.4},${98} L-104,64 C-104,30 -100,0 -92,-22 L-70,-40 L-66,-27 L-40,-44 L-36,-31 L-8,-47 L-2,-34 L26,-48 L34,-35 L60,-46 L67,-33 L88,-38 L102,-16 L110,16 C122,-10 126,-46 116,-90 C100,-150 50,-174 -6,-176Z`;
  g.path(h,p.hair,INK,4.4*lw);if(det>0){C.cluster(S,-40,-110,-.5,6,46,11,GP.blue.hl,2.8,8);C.cluster(S,58,-104,-2.2,4,38,10,p.hl,2.8,8);g.specks(h,[-150,-176,130,60],{n:50,size:1.5});}
  g.at(-14,-176,q=>{q.path(`M-14,8 C-22,-14 ${-16+sw},-40 ${2+sw},-52 C${18+sw},-36 20,-12 14,8Z`,p.hair,INK,3.4*lw);for(const s of[-1,1])q.cel(`M0,4 C${s*20},-20 ${s*46},-22 ${s*52+sw},-8 C${s*50+sw},10 ${s*22},20 0,8Z`,p.trim,{w:3*lw,sh:[[`M0,8 C${s*20},4 ${s*40},4 ${s*56},-4 L${s*50},24 L0,24Z`,p.tsd]]});q.el(0,4,9,9,p.trim,0,INK,3*lw);});});
},{rot:P.tilt||0});}
export function girlMouth(S,e){const{g,p,m,lw}=S,o=clamp(e.mo),y=88,w=25*e.mw,cu=e.mc*.6,q=d=>g.P(C.mp(d,m));if(o<.06){g.ink(q(`M${-w},${y-cu} C${-w*.5},${y+cu*.7} ${w*.5},${y+cu*.7} ${w},${y-cu}`),4.4*lw);g.ink(q(`M${-w-4},${y-cu-5} C${-w-6},${y-cu} ${-w-2},${y-cu+4} ${-w+2},${y-cu+4}`),2.6*lw);g.ink(q(`M${w+4},${y-cu-5} C${w+6},${y-cu} ${w+2},${y-cu+4} ${w-2},${y-cu+4}`),2.6*lw);return;}
  const b=y+44*o,sm=clamp(cu/8),d=`M${-w},${y-cu} C${-w*.5},${y-cu*.2-(1-sm)*10} ${w*.5},${y-cu*.2-(1-sm)*10} ${w},${y-cu} C${w*1.04},${lerp(y,b,.7)} ${w*.55},${b} 0,${b} C${-w*.55},${b} ${-w*1.04},${lerp(y,b,.7)} ${-w},${y-cu}Z`,I=q(d);g.path(I,'#3a0f1c');g.clip(I,z=>{z.path(q(`M${-w*.7},${b+6} C${-w*.6},${b-22*o} ${w*.6},${b-22*o} ${w*.7},${b+6}Z`),p.tong);z.path(q(`M${-w-4},${y-cu-14} L${w+4},${y-cu-14} L${w+2},${y-cu+5} C${w*.5},${y+cu*.3+5} ${-w*.5},${y+cu*.3+5} ${-w-2},${y-cu+5}Z`),p.tooth);});g.ink(I,4*lw);}
export function eyeG(S,sg,e,P){C.eye({...S,det:1},sg,GC,e,P);if(e.ha>.5||e.eo*(1-(P.blink||0))<.2)return;const E=GC.eye,lk=P.look||[0,0],I=S.m((E.x-E.w*.02)*sg+lk[0]*E.w*.26,E.y+lk[1]*E.h*.45);S.g.el(I[0]+6,I[1]-7,5,5,'#fff8f0');S.g.el(I[0]-6,I[1]+6,2.6,2.6,'#ffd8c0');}
// child body: the woman's kimono of the cast at child size, obi with bow, and the hugged piece of cloth between chest and arms
// coral ground, cream five-petal flowers
export function clothPat(g,x0,y0,x1,y1,s=1,k='coral'){const co=k==='coral',a=co?'#ffe2c4':'#c4a0c8',b=co?'#ffb45a':'#a87a86';let j=0;for(let y=y0;y<y1;y+=27*s,j++)for(let x=x0+(j%2)*19*s;x<x1;x+=38*s){for(let i=0;i<5;i++){const q=i/5*TAU-.3;g.el(x+cos(q)*5.4*s,y+sin(q)*5.4*s,4.1*s,4.1*s,a);}g.el(x,y,2.6*s,2.6*s,b);g.el(x+19*s,y+1*s,1.9*s,1.9*s,a);}}
export const GIR=reg(C,903,1,{sc:.50,wide:.80,pat:1,sleeveW:70,drop:30,col:{coral:{robe:'#f2c14e',rsh:'#c4793a',trim:'#e8643c',tsd:'#a8382f',obi:'#3f8f96',osh:'#27606e',lining:'#7a2c2c',col:'#fbeee4',cs:'#c9a0a8'},blue:{robe:'#8a7aa0',rsh:'#61598c',trim:'#a83a4c',tsd:'#7c2c4c',obi:'#2f5a86',osh:'#20406a',lining:'#2a1838',col:'#aebce8',cs:'#7f8ec8'}}});
GIR.pal={coral:{...GIR.pal.coral,...GP.coral},blue:{...GIR.pal.blue,...GP.blue}};
export function girl(g,P){ // origin: ground between the feet. height ~470
  C.townsman(g,{...P,seed:903,headless:true,behind:[]});}
// ---- SCISSORS: big iron shears. pivot 0,0, blades toward +x. part 0 = lower blade + thumb loop (behind the cloth), 1 = upper blade + finger loop
export const STEEL={coral:['#c9cfe6','#7f8bb8','#fff4e2'],blue:['#8fa3d8','#4f63a0','#dfe8ff']};
export function shear(g,part,a,{k='coral',w=3}={}){const s=part?1:-1,[c,sh,hi]=STEEL[k];g.at(0,0,g=>{const y=v=>v*s;
    // shank and loop
    const lx=part?-66:-60,ly=part?25:-24,rx=part?31:24,ry=part?21:18;
    const ring=new Path2D();ring.ellipse(lx,y(ly*s)*1,rx,ry,part?.12:-.12,0,7);
    g.path(`M8,${y(-10)} L-8,${y(-8)} C-20,${y(2)} -30,${y(12)} ${lx+rx*.7},${y(Math.abs(ly)-ry*.72)} L${lx+rx*.96},${y(Math.abs(ly)+2)} C-28,${y(20)} -14,${y(12)} 8,${y(7)}Z`,part?'#3d4468':'#333a5e',INK,w*1.1);
    g.c.save();g.c.lineWidth=11+w*1.6;g.c.strokeStyle=INK;g.c.stroke(ring);g.c.lineWidth=10-w*.3;g.c.strokeStyle=part?'#4a5280':'#3a4168';g.c.stroke(ring);g.c.restore();
    g.c.save();const r2=new Path2D();r2.ellipse(lx-1,y(ly*s)-2,rx,ry,part?.12:-.12,PI*1.05,PI*1.75);g.c.lineWidth=2.6;g.c.lineCap='round';g.c.strokeStyle='#ff9a6a';g.c.stroke(r2);g.c.restore();
    // blade
    const d=`M-9,${y(-9)} C10,${y(-16)} 40,${y(-15)} 112,${y(1.5)} L4,${y(7)} C-4,${y(8)} -10,${y(2)} -9,${y(-9)}Z`;g.cel(d,c,{w:w*1.15,sh:[[`M-12,${y(-20)} L112,${y(-20)} L112,${y(0)} C60,${y(-9)} 30,${y(-8)} -12,${y(-5)}Z`,sh]]});g.path(`M20,${y(3)} L98,${y(1.2)} L30,${y(0)}Z`,hi);g.line([[12,y(-4.5)],[86,y(-1.8)]],w*.4,rgba(INK,.6));},{rot:-s*a});}
export function loopFront(g,part,a,k,w=3){const s=part?1:-1,lx=part?-66:-60,ly=part?25:24,rx=part?31:24,ry=part?21:18;g.at(0,0,g=>{const r=new Path2D();r.ellipse(lx,ly*s,rx,ry,part?.12:-.12,-PI*.48,PI*.42);g.c.lineCap='butt';g.c.lineWidth=11+w*1.6;g.c.strokeStyle=INK;g.c.stroke(r);g.c.lineWidth=10-w*.3;g.c.strokeStyle=part?'#4a5280':'#3a4168';g.c.stroke(r);},{rot:-s*a});}
export const pivot=(g,w=3)=>{g.el(0,0,6.2,6.2,'#e2a93a',0,INK,w);g.line([[-3,-2.4],[3,2.4]],w*.6,INK);};
// finger with nail / joint marks, hand palette p
export const fing=(g,p,pts,W,{w=3,nail=0,sh=1,joint=1,...o_}={})=>{const q=C.tube(pts,W);g.cel(q,p.sk,{w,sh:sh?[[C.tube(pts.map(([x,y])=>[x+W[0]*(o_.sx??.05),y+W[0]*(o_.sy??.42)]),W),p.sh]]:[]});const n=pts.length;if(joint)for(let i=1;i<n-1;i++){const a=pts[i-1],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,h=W[i]*.26,c=pts[i];g.curve(`M${c[0]-nx*h},${c[1]-ny*h} q${(b[0]-a[0])/l*2.4},${(b[1]-a[1])/l*2.4} ${nx*h*1.7},${ny*h*1.7}`,w*.62,INK);}
  if(nail){const a=pts[n-2],b=pts[n-1],an=Math.atan2(b[1]-a[1],b[0]-a[0]);g.at(b[0],b[1],z=>z.cel(`M-4,-3.6 C0,-4.6 4.4,-3.6 5.4,0 C4.4,3.6 0,4.6 -4,3.6 C-5,1.4 -5,-1.4 -4,-3.6Z`,p.hi,{w:w*.62}),{rot:an});}};
/* right hand of the merchant in the shears, seen on the back of the hand: thumb through the upper loop, three fingers through the lower one, little finger outside */
export function shearHand(g,a,p,w=3){const R=(x,y,r)=>[x*cos(r)-y*sin(r),x*sin(r)+y*cos(r)],T=(x,y)=>R(x,y,a),F=(x,y)=>R(x,y,-a);
  // thumb behind the back of the hand
  const th=[[-140,4],[-116,-16],T(-86,-29),T(-56,-25)];fing(g,p,th,[27,23,17,13],{w});
  // little finger, curled under the shank
  fing(g,p,[[-108,46],F(-82,53),F(-62,55),F(-50,47)],[14,13,11,8.5],{w});
  for(const[i,ky,tx,ty]of[[2,34,-56,36],[1,22,-49,26.5],[0,9,-52,16.5]])fing(g,p,[[-112,ky],[-88,lerp(ky,F(-78,ty)[1],.8)],F(tx,ty)],[15,13.5,10.5],{w});
  // back of the hand and wrist
  g.cel('M-187,-9 C-176,-11 -164,-12 -150,-14 C-134,-16 -118,-10 -108,-2 C-98,4 -96,12 -97,20 C-94,28 -96,36 -101,42 C-102,50 -108,55 -118,54 C-136,54 -158,45 -176,39 C-194,35 -212,34 -229,33Z',p.sk,{ink:false,sh:[['M-240,60 L-250,36 L-184,-14 L-166,-16 C-172,2 -188,18 -204,30Z',p.dk],['M-236,20 C-170,20 -140,34 -112,38 L-96,34 L-100,60 L-210,60Z',p.sh]]});
  g.ink('M-187,-9 C-176,-11 -164,-12 -150,-14 C-134,-16 -118,-10 -108,-2 C-98,4 -96,12 -97,20 C-94,28 -96,36 -101,42 C-102,50 -108,55 -118,54 C-136,54 -158,45 -176,39 C-194,35 -212,34 -229,33',w*1.15);
  g.ink('M-101,2 C-106,6 -107,10 -104,14',w*.7);g.ink('M-97,18 C-103,21 -104,25 -101,28',w*.7);g.ink('M-100,33 C-106,35 -107,39 -104,42',w*.7);
  g.taper([-112,10],[-130,8],[-148,10],w*.5,w*.8,.4,INK);g.taper([-112,24],[-130,22],[-150,22],w*.5,w*.8,.4,INK);g.ink('M-146,-13 C-140,-6 -132,-2 -122,-3',w*.75);g.path('M-150,-10 C-138,-12 -126,-9 -118,-4 C-130,-5 -140,-6 -150,-10Z',p.hi);}
/* left hand pinching the top of the cloth: back of the hand, four fingers bent down over the front. wrist at 0,0, about 95 long. front=false draws only the thumb (goes behind the cloth) */
export function pinchHand(g,p,w=3,front=true){if(!front){fing(g,p,[[20,12],[44,30],[62,40]],[20,16,12],{w});return;}
  for(const[k,x,y,dx]of[[3,42,16,13],[2,48,9,22],[1,52,-1,30],[0,50,-13,36]])fing(g,p,[[x-14,y],[x+14+k,y-1],[x+dx+6,y+17],[x+dx+3,y+44-k*4]],[17,16,13.5,10.5],{w,nail:1,sx:-.55,sy:.05});
  g.cel('M-22,8 C-26,-8 -14,-20 2,-21 C10,-22 16,-24 24,-26 C38,-28 52,-24 55,-14 C58,-4 54,6 52,14 C49,24 40,28 28,26 C18,25 8,22 -2,20 C-14,20 -20,16 -22,8Z',p.sk,{ink:false,sh:[['M-24,12 C-10,6 26,18 54,6 L50,34 L-24,34Z',p.sh]]});g.ink('M-23,2 C-24,-12 -12,-20 2,-21 C10,-22 16,-24 24,-26 C38,-28 52,-24 55,-14 C58,-4 54,6 52,14 C49,24 40,28 28,26 C22,25 16,24 10,22',w*1.15);g.ink('M54,-14 C48,-14 45,-10 47,-6',w*.7);g.ink('M54,0 C48,-1 45,3 47,6',w*.7);g.ink('M50,12 C45,11 42,14 43,18',w*.7);g.taper([40,-14],[24,-13],[8,-8],w*.5,w*.8,.4,INK);g.taper([40,-2],[24,-1],[8,1],w*.5,w*.8,.4,INK);}

// ================================================================= PEOPLE OF THE HALL: kneeling clerks and customers, baked once
export const kneel=K=>(g,P,p,c,v,pat)=>{const{lw,side,sd}=v,w=side;const d=w?'M-74,-500 C-96,-440 -122,-380 -128,-336 C-130,-312 -118,-300 -96,-300 L150,-300 C176,-300 186,-322 172,-346 C150,-384 104,-412 74,-430 L66,-500Z':'M-84,-500 C-126,-440 -164,-374 -168,-336 C-170,-308 -150,-298 -120,-298 L150,-298 C186,-298 194,-326 180,-352 C160,-390 116,-440 84,-500Z';
  if(w)g.cel('M-150,-326 C-160,-306 -146,-296 -124,-298 L-70,-300 L-80,-330Z',p.wh,{w:3*lw});
  K.cel2(g,d,c.robe,{w:3.8*lw,sh:[[w?'M-140,-300 L-140,-420 C-90,-380 -60,-340 40,-330 L190,-334 L190,-290Z':'M-180,-300 L-180,-420 C-120,-350 -40,-336 200,-336 L200,-290 L-180,-290Z',c.rsh]],fn:g=>{pat?.(g,c,0,0,[-180,-500,200,-296]);K.fold(g,w?-40:-60,-460,w?-10:-40,-380,w?70:-110,-330,3.8*lw);K.fold(g,w?20:50,-452,w?60:80,-400,w?120:130,-350,3.6*lw);K.fold(g,-10,-440,0,-390,-20,-340,3.2*lw);}});};
export const CLK=(()=>{const L=[];for(let i=0;i<3;i++){const Z=reg(C,910+i,8+i*8+(i===1?7:0),{pat:3,woman:false,short:false,apron:false,sc:.98,band:12,legs:kneel(C),hair:C.townHair('chon'),col:{coral:{robe:['#5a6cba','#4d62b0','#6a7cc8'][i],rsh:'#36407e',trim:'#e8643c',tsd:'#a8382f',obi:'#e8643c',osh:'#a8382f',col:'#fbeee4',cs:'#c9a0a8',lining:'#1a1c3a'},blue:{robe:['#3d5096','#34478c','#4558a0'][i],rsh:'#26336e',trim:'#a83a4c',tsd:'#7c2c4c',obi:'#a83a4c',osh:'#7c2c4c',col:'#aebce8',cs:'#7f8ec8',lining:'#10122a'}}});L.push(910+i);}return L;})();
export const CUS=[0,1,2,4,5,6,7,3].map((s,i)=>{reg(C,920+i,s+8*((i%3)+1),{legs:kneel(C),short:false,apron:false});return 920+i;});
export const bolt=(g,x,y,w,h,c,q=0)=>{g.rr(x,y,w,h,h*.45,c,INK,3);g.rect(x+w*.08,y+h*.18,w*.7,h*.16,rgba('#fff0d8',.4));g.el(x+w-h*.35,y+h*.5,h*.36,h*.44,mix(c,'#1b1838',.45),0,INK,2.4);};
export const BC=['#8799d0','#d8b0a0','#4864a6','#d8a63a','#6a3468','#e17f77','#2e4276','#97883f','#3f8f96','#cf4a2c'];
// one selling place: clerk (left, facing right), cloth on the mat, customer. ground at y=0, about 620 wide around x=0
export function station(g,seed,light){const r=rng(seed*77+5),k=CLK[Math.floor(r()*3)],u=CUS[Math.floor(r()*CUS.length)],col=BC[Math.floor(r()*BC.length)],pose=r();
  g.el(0,-4,330,26,rgba('#141433',.5));
  // unrolled cloth on the mat
  const cd='M-150,-8 L150,-14 L190,16 L-190,22Z';g.path(cd,col,INK,3);g.clip(g.P(cd),q=>{for(let i=-8;i<9;i++)q.line([[i*24,-20],[i*30,26]],4,rgba('#fff0d8',.35));});
  for(let i=0;i<3+Math.floor(r()*2);i++)bolt(g,-60+(i%2)*18,-34-i*22,120,24,BC[Math.floor(r()*BC.length)]);
  g.at(-215,300,p=>C.townsman(p,{seed:k,view:r()<.6?'side':'3q',light,expr:'smile',t:r()*5,tilt:.06,mouth:r()<.4?.3:0,armL:[118,-430+pose*20],armR:[136,-452],handL:'open',handR:'open',look:[.2,.2]}));
  g.at(225,300,p=>C.townsman(p,{seed:u,view:r()<.6?'side':'3q',light:light==='split'?'splitL':light==='splitL'?'split':light,expr:r()<.7?'smile':'shock',t:r()*5,mouth:r()<.4?.4:0,armL:[104,pose<.5?-440:-560],armR:[130,-440],handL:pose<.5?'open':'open',handR:'rest',look:[.2,.3]}),{sx:-1,sy:1});}
// ================================================================= OFFICIALS
export const OFC=[['#7b6aa8','#4a3f78'],['#8a6a4a','#5a3f3a'],['#5d7f8c','#37505f'],['#a0565a','#6a3448'],['#5a6cba','#3a4590']];
export const OF=(K,n)=>OFC.map(([a,b],i)=>{const id=930+i,z=n=>mix(n,'#1a2150',.5);kami(K,id,[0,16,24,40,48][i],{swords:false,fw:[1,.96,1.08,1,1.05][i],hair:K.townHair('chon'),wing:{coral:[a,b],blue:[z(a),z(b)]},crest:{coral:fanCrest('#f2c14e',b),blue:fanCrest('#9c8a4a',z(b))},pal:{coral:{hak:mix(a,'#2a2348',.35),hsh:mix(b,'#1a1838',.4)},blue:{hak:mix(z(a),'#141838',.4),hsh:mix(z(b),'#0c1030',.45)}},
  col:{coral:{robe:'#f0dcc0',rsh:'#b8907c',trim:'#f0dcc0',tsd:'#b8907c',lining:'#3a2030',obi:'#2a2140',osh:'#1a1430',col:'#fff4e2',cs:'#c9a890'},blue:{robe:'#6f80c0',rsh:'#4a5a9c',trim:'#6f80c0',tsd:'#4a5a9c',lining:'#0e1028',obi:'#141433',osh:'#0c0c24',col:'#98a8dc',cs:'#6a7ac0'}},C:{old:i%2,brow:{h:[18,13,16,20,14][i],y1:-60}}});return id;});
export const OFF=OF(CG);
/* deep bow seen from the front: legs of the cast, back and wings folded forward, the crown of the head with its queue toward us. b: 0 = half way (same height as the standing figure at bow 1), 1 = lowest */
export function bowed(K,g0,P,b){const Z=K.townSpec(P.seed);g0.at(0,0,g=>{const x=Z.sc*Z.wide,ys=lerp(-628,-520,b),yh=lerp(-642,-500,b);K.passes(g,P,K.SR,(k,sd)=>{const p=Z.pal[k],c=Z.col[k],w=Z.wing[k],lw=LW(K,g),v={view:'front',side:false,q3:false,back:false,t:P.t||0,lw,sd,det:true};
    K.merchLegs(g,P,p,c,v);
    // arms: hands slide down to the knees
    for(const s of[-1,1]){const hy=lerp(-400,-296,b),hx=s*74;g.at(hx,hy,q=>C.handShape(q,{pose:'rest',p,s:.74,rot:PI/2-s*.12,flipY:s>0,lw}));K.cel2(g,`M${s*70},${ys+6} C${s*150},${ys-6} ${s*176},${ys+40} ${s*168},${ys+90} C${s*158},${hy-60} ${s*140},${hy-14} ${s*112},${hy+4} L${s*46},${hy-6} C${s*50},${hy-60} ${s*66},${ys+110} ${s*60},${ys+60}Z`,c.robe,{w:3.8*lw,sh:[[s*sd<0?`M${s*200},${ys-20} L${s*120},${ys+20} C${s*120},${hy-90} ${s*100},${hy-30} ${s*96},${hy+20} L${s*200},${hy+20}Z`:`M${s*40},${ys+60} L${s*88},${ys+70} L${s*80},${hy+10} L${s*40},${hy+10}Z`,c.rsh]],fn:q=>{K.fold(q,s*150,ys+60,s*120,ys+100,s*100,ys+130,3.4*lw);K.fold(q,s*130,hy-50,s*110,hy-60,s*80,hy-40,3*lw);}});}
    // back and wings
    K.cel2(g,`M-226,${ys-10} C-160,${ys-58} -70,${ys-66} 0,${ys-64} C70,${ys-66} 160,${ys-58} 226,${ys-10} C228,${ys+4} 220,${ys+14} 206,${ys+16} C140,${ys+30} 84,${ys+50} 56,${ys+74} L-56,${ys+74} C-84,${ys+50} -140,${ys+30} -206,${ys+16} C-220,${ys+14} -228,${ys+4} -226,${ys-10}Z`,w[0],{w:3.9*lw,sh:[[sd>0?`M-240,${ys-80} L-110,${ys-80} C-120,${ys-20} -90,${ys+30} -70,${ys+90} L-240,${ys+90}Z`:`M240,${ys-80} L110,${ys-80} C120,${ys-20} 90,${ys+30} 70,${ys+90} L240,${ys+90}Z`,w[1]],[`M-120,${ys+20} C-60,${ys-10} 60,${ys-10} 120,${ys+20} L60,${ys+90} L-60,${ys+90}Z`,w[1]]],fn:q=>{for(const s of[-1,1])for(const[a,e]of[[60,44],[104,70],[150,110]])q.ink(`M${s*a},${ys-64} C${s*(a+8)},${ys-30} ${s*(e+10)},${ys+10} ${s*e},${ys+44}`,2.7*lw);q.ink(`M0,${ys-64} L0,${ys}`,2.4*lw);}});
    });
  // crown of the head
  g.at(0,yh,h=>K.passes(h,P,K.HR2,k=>{const p=Z.pal[k],lw=K.lwOf(h,4.4),pate=mix(p.sk,'#6a78a8',.3),S={g:h,p,lw,det:2};for(const s of[-1,1])K.slimEar(S,s*112,52,s,1);
    K.cel2(h,'M0,-150 C78,-150 118,-96 116,-20 C114,60 82,128 44,152 C20,164 -20,164 -44,152 C-82,128 -114,60 -116,-20 C-118,-96 -78,-150 0,-150Z',p.sk,{w:5.2*lw,sh:[['M-120,40 C-60,96 60,96 120,40 L120,200 L-120,200Z',p.sh]],fn:q=>{
      q.path('M0,-160 C70,-160 96,-100 86,-30 C70,20 -70,20 -86,-30 C-96,-100 -70,-160 0,-160Z',pate);q.path('M30,-130 C56,-120 66,-90 62,-60 C52,-86 40,-104 24,-116Z',p.hi);
      for(const s of[-1,1]){q.taper([s*16,96],[s*44,76],[s*82,92],15,17,3,INK);q.ink(`M${s*28},118 C${s*46},128 ${s*62},126 ${s*76},114`,4*lw);}
      q.ink('M-12,112 C-18,130 -22,142 -14,150 C-6,158 6,158 14,150 C20,144 18,132 12,120',3.4*lw);}});
    for(const s of[-1,1])h.path(`M${s*30},-156 C${s*92},-150 ${s*124},-90 ${s*120},-14 C${s*118},16 ${s*110},34 ${s*100},50 L${s*96},20 L${s*88},34 C${s*92},-10 ${s*90},-60 ${s*74},-100 C${s*62},-126 ${s*46},-142 ${s*30},-156Z`,p.hair,INK,4*lw);
    h.path('M-34,-150 C-30,-174 30,-174 34,-150 C28,-138 -28,-138 -34,-150Z',p.hair,INK,4*lw);h.cel('M-17,-150 C-22,-110 -20,-70 -13,-42 C-6,-30 6,-30 13,-42 C20,-70 22,-110 17,-150Z',p.hair,{w:3.6*lw});C.cluster({g:h},-3,-96,1.5,3,46,8,p.hl,2.6,2);h.cel('M-20,-134 L20,-134 L19,-118 L-19,-118Z',p.wh,{w:3*lw});}),{s:.36});},{sx:Z.sc*Z.wide,sy:Z.sc});}
// paper lantern on a hanging pole. origin = hand
export function lantern(K,g,r,lit=1){const lw=LW(K,g);g.line([[0,0],[0,r*.35]],5*lw,INK);g.at(0,r*1.55,q=>{const d=`M${-r*.5},${-r} C${-r*.95},${-r*.6} ${-r*.95},${r*.6} ${-r*.5},${r} L${r*.5},${r} C${r*.95},${r*.6} ${r*.95},${-r*.6} ${r*.5},${-r}Z`;K.cel2(q,d,'#dd8f44',{w:3.6*lw,sh:[[`M${-r},${-r} L${-r*.5},${-r} C${-r*.75},${-r*.4} ${-r*.75},${r*.4} ${-r*.4},${r} L${-r},${r}Z`,'#c9743c']],fn:z=>{z.el(r*.1,0,r*.5,r*.8,'#f2a95c');for(let i=-3;i<4;i++)z.curve(`M${-r},${i*r*.26-r*.03} Q0,${i*r*.26+r*.09} ${r},${i*r*.26-r*.03}`,2*lw,rgba('#a85a28',.7));}});fanCrest('#8f4418','#f2a95c')(q,r*.36);q.cel(`M${-r*.56},${-r*1.1} L${r*.56},${-r*1.1} L${r*.56},${-r*.9} L${-r*.56},${-r*.9}Z`,'#2a2140',{w:3*lw});q.cel(`M${-r*.56},${r*.9} L${r*.56},${r*.9} L${r*.56},${r*1.1} L${-r*.56},${r*1.1}Z`,'#2a2140',{w:3*lw});});}

// ================================================================= WORLD: layers placed at true positions. x across, y down (0 = ground), z toward the camera; at distance D (2200) one unit is one pixel. The camera eye is (cam.x, cam.y, D-cam.push)
export function wl(s,{x=0,y=0,z=0,S=1,...o}){const L=s.layer({res:1,...o,x:0,y:0,z:0});Object.assign(L,{wx:x,wy:y,z,S,kx:1,ky:1});L.sync=function(){const m=this.mesh;m.position.set(this.wx,-this.wy,this.z);m.scale.set(this.S*this.kx,this.S*this.ky,1);m.rotation.set(this.rx,this.ry,-this.rot);m.visible=this.alpha>.002;this.mat.uniforms.op.value=this.alpha;};return L;}
// lens shift: moves the horizon by px without tilting the verticals (a shear of the whole scene)
export function shift(s,px){const k=px/D,cz=D-s.cam.push,m=s.scene;m.matrixAutoUpdate=false;m.matrix.set(1,0,0,0, 0,1,-k,k*cz, 0,0,1,0, 0,0,0,1);m.matrixWorldNeedsUpdate=true;}
export const plate=(w,h,k,fn)=>{const o=cnv(w*k,h*k),g=new Pen(o.getContext('2d'),o);g.c.scale(k,k);fn(g);return o;};
export const atop=(g,fn,op='source-atop')=>{g.c.save();g.c.globalCompositeOperation=op;fn(g);g.c.restore();};
export function rimAll(g,dx,dy,col,a=1){const cv=g.cv,w=cv.width,h=cv.height,o=cnv(w,h),q=o.getContext('2d');q.drawImage(cv,0,0);q.globalCompositeOperation='destination-out';q.drawImage(cv,dx,dy);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,w,h);g.c.save();g.c.setTransform(1,0,0,1,0,0);g.c.globalCompositeOperation='source-atop';g.c.globalAlpha=a;g.c.drawImage(o,0,0);g.c.restore();}
export const blinkAt=(t,...T)=>Math.max(0,...T.map(q=>1-Math.abs(t-q)*13));
export const kanji=(g,s,x,y,size,col,gap=1.04)=>{[...s].forEach((ch,i)=>g.text(ch,x,y+i*size*gap,size,col,{font:'Noto Serif CJK JP',weight:900}));};
// put the eye at (x,y,zc) looking at the subject plane `foc`; the engine sees an ordinary camera at distance zc-foc from z=0, so its motion blur and transitions keep the right scale
export function eyeAt(s,{x,y,zc,foc,sh=0,rot=0}){const c=s.cam,d=zc-foc,k=sh/D;c.x=x;c.y=y;c.push=D-d;c.zoom=1;c.rot=rot;const m=s.scene;m.matrixAutoUpdate=false;m.matrix.set(1,0,0,0, 0,1,-k,k*zc, 0,0,1,-foc, 0,0,0,1);m.matrixWorldNeedsUpdate=true;}
// ================================================================= SHOT 4
export const HZ0=2600,HZ1=-9600,HW=2200,HH=1950,COLX=1080;
export function hallFloor(g){const L=HZ0-HZ1;g.rect(-2000,0,4000,L,'#454c92');g.brush([-2000,0,2000,L],['#5a62b0','#363c7c','#6a5fa0','#4d5aa4'],{n:420,len:420,w:46,ang:0,a:.2,seed:3});
  // mats: seams
  for(let y=0;y<L;y+=460){g.line([[-2000,y],[-230,y]],9,rgba('#232a5c',.8),'butt');g.line([[230,y],[2000,y]],9,rgba('#232a5c',.8),'butt');}
  for(const x of[-1150,-690,690,1150])g.line([[x,0],[x,L]],16,rgba('#2a3068',.9),'butt');
  g.wood([-230,0,230,L],'#5a62ac',{plank:92,seed:5,dark:'#2a3068',light:'#8f97dc',gap:7});for(const x of[-236,236])g.line([[x,0],[x,L]],16,'#1f2552','butt');
  // sun through the open side: bay after bay, cut by the pillars, razor hard
  for(let z=1800;z>HZ1;z-=1000){const y0=HZ0-z,q=[[2000,y0-330],[2000,y0+330],[-2000,y0+1030],[-2000,y0+370]],p=new Path2D();q.forEach((a,i)=>i?p.lineTo(...a):p.moveTo(...a));p.closePath();g.clip(p,h=>{h.rect(-2000,0,4000,L,'#e07a62');h.brush([-2000,y0-400,2000,y0+1100],['#f09a74','#d8655a','#ffb088','#c9586a'],{n:70,len:420,w:44,ang:-.17,a:.3,seed:z+20000});h.wood([-230,y0-400,230,y0+1100],'#ee8c68',{plank:92,seed:5,dark:'#a8485a',light:'#ffc49a',gap:7});for(const x of[-236,236])h.line([[x,0],[x,L]],16,'#7a2f55','butt');for(const x of[-1150,-690,690,1150])h.line([[x,0],[x,L]],16,'#8a3a58','butt');for(let y=0;y<L;y+=460)for(const s of[-1,1])h.line([[s*230,y],[s*2000,y]],9,rgba('#8a3a58',.8),'butt');});}
}
export function hallCeil(g){const L=HZ0-HZ1;g.rect(-2000,0,4000,L,'#1a2352');for(let x=-2000;x<2000;x+=150){g.rect(x,0,34,L,'#0f1638');g.rect(x+34,0,10,L,'#35468c');}for(let y=0;y<L;y+=250){g.rect(-2000,y,4000,64,'#111940');g.rect(-2000,y+64,4000,16,y%1000<500?'#7a4470':'#35468c');}}
export function lintel(g,len,seed){ // long side beam with lattice under it, local x = depth
  g.wood([0,-HH,len,-HH+300],'#2a3878',{plank:75,dir:'h',seed,dark:'#121a42',light:'#5e7dc1'});g.rect(0,-HH+292,len,14,'#c9604f');for(let x=0;x<len;x+=64){g.rect(x,-HH+306,18,150,'#1a2352');}g.rect(0,-HH+370,len,12,'#1a2352');g.rect(0,-HH+452,len,34,'#22306a');g.rect(0,-HH+452,len,7,'#e8785a');}
export function sideWall(g,len,lit){g.rect(0,-HH,len,HH,'#26326e');for(let x=0;x<len;x+=1000){if(lit){g.rect(x+120,-1500,760,1500,'#ff9a6a');g.brush([x+120,-1500,x+880,0],['#ffc08a','#f07a5a','#ffb078'],{n:40,len:300,w:60,ang:1.57,a:.35,seed:x+1});for(let i=1;i<12;i++)g.rect(x+120+i*63,-1500,10,1500,'#5a2f5c');for(const y of[-1100,-700,-300])g.rect(x+120,y,760,12,'#5a2f5c');}
    else{for(let j=0;j<8;j++){const y=-1500+j*190;g.rect(x+60,y,880,18,'#141b45');const r=rng(x+j*7+3);for(let i=0;i<13;i++)g.rr(x+74+i*66,y-50-r()*70,58,48+r()*50,8,mix(BC[Math.floor(r()*BC.length)],'#26326e',.35));}}
    g.rect(x-70,-HH,140,HH,'#18204c');}}
// upright hanging board with big brush letters
export function board(g,w,h,txt,{bg='#d9c9b4',col='#17121c',mk=true,back='#a98a94'}={}){g.line([[-w*.32,-90],[-w*.32,0]],9,'#17121c');g.line([[w*.32,-90],[w*.32,0]],9,'#17121c');g.cel(`M${-w/2},0 L${w/2},0 L${w/2},${h} L${-w/2},${h}Z`,bg,{w:8,sh:[[`M${-w/2},0 L${-w*.1},0 L${-w*.42},${h} L${-w/2},${h}Z`,back]]});g.rect(-w/2+14,14,w-28,h-28,null,'#a8382f',6);if(mk)C.mark(g.at?g:g,0);const n=[...txt].length,s=Math.min(w*.72,(h-70)/n/1.03);g.at(0,0,q=>kanji(q,txt,0,h/2-(n-1)*s*1.03/2,s,col,1.03));}
export function hangCloth(g,w,h,col,pt){const d=`M${-w/2},0 L${w/2},0 L${w/2+6},${h*.5} L${w/2-2},${h} C${w*.2},${h+14} ${-w*.2},${h-12} ${-w/2+2},${h} L${-w/2-5},${h*.5}Z`;g.cel(d,col,{w:6,sh:[[`M${-w/2-9},0 L${-w*.12},0 C${-w*.02},${h*.4} ${-w*.24},${h*.7} ${-w*.1},${h+20} L${-w/2-9},${h+20}Z`,mix(col,'#22285c',.5)]],fn:q=>{const c=mix(col,'#ffe6c8',.6);
    if(pt===0)clothPat(q,-w/2+10,20,w/2,h,1.5);else if(pt===1)for(let y=24;y<h;y+=58)q.path(`M${-w/2-9},${y} q${w/8},-30 ${w/4+2},0 q${w/8},30 ${w/4+2},0 q${w/8},-30 ${w/4+2},0 q${w/8},30 ${w/4+2},0`,null,c,8);else if(pt===2)for(let y=10,j=0;y<h;y+=54,j++)for(let x=-w/2+(j%2)*27;x<w/2+30;x+=54)q.poly([[x-18,y],[x,y-18],[x+18,y],[x,y+18]],c);else if(pt===3)for(let x=-w/2+16;x<w/2;x+=30)q.line([[x,0],[x+3,h]],7,c,'butt');
    q.taper([w*.22,0],[w*.3,h*.3],[w*.2,h*.62],6,5,.6,INK);q.taper([-w*.2,h],[-w*.26,h*.7],[-w*.16,h*.46],5,4,.6,INK);}});g.cel(`M${-w/2-26},-14 L${w/2+26},-14 L${w/2+26},8 L${-w/2-26},8Z`,'#7a4a34',{w:5});}
export function s4(dur){const s=new Shot();s.look.vig=.35;s.bg='#1a2352';
  // ---- architecture
  s.ground({y:960,zn:HZ0,zf:HZ1,w:4000,res:.34,draw:hallFloor});
  s.ground({y:960-HH,zn:HZ0,zf:HZ1,w:4000,res:.2,blur:7,draw:hallCeil});
  const Q=[],add=(z,fn)=>Q.push([z,fn]);
  add(HZ1+1,()=>wl(s,{z:HZ1,box:[-HW,-HH,HW,0],res:.35,draw:g=>{g.rect(-HW,-HH,2*HW,HH,'#e8765a');g.brush([-HW,-HH,HW,0],['#ffb27a','#ffcf96','#d85a50'],{n:140,len:700,w:120,ang:1.57,a:.35,seed:2});g.rect(-HW,-HH,2*HW,330,'#22306a');g.rect(-900,-1500,1800,1500,'#ffc88c');g.path('M-900,-1500 L900,-1500 L900,-760 L-900,-760Z','#2e4a8c');for(let i=0;i<5;i++){g.rect(-900+i*360+4,-1500,344,760,i%2?'#34549a':'#2b4486');g.at(-720+i*360,-1130,q=>C.mark(q,120,'#ffe2c0'));}for(const x of[-1500,-900,900,1500])g.rect(x-50,-HH,100,HH,'#22306a');}}));
  for(const sd of[-1,1]){const w=wl(s,{x:sd*HW,z:HZ0-3000,box:[0,-HH,9200,0],res:.2,ry:PI/2,draw:g=>sideWall(g,9200,sd<0)});}
  // columns
  for(let i=0;i<11;i++){const z=-400-i*900;for(const sd of[-1,1])add(z,()=>wl(s,{x:sd*COLX,z,box:[-80,-HH,80,6],res:i<4?.7:.4,draw:g=>{g.wood([-62,-HH,62,0],'#33448c',{plank:41,seed:i*3+sd+5,dark:'#1a2352',light:'#7f95dc',gap:3});g.rect(sd<0?-62:28,-HH,34,HH,'#1a2352');g.rect(sd<0?46:-62,-HH,16,HH,'#f0806080');g.path(`M-62,${-900} L62,${-1180} L62,${-560} L-62,${-280}Z`,rgba('#f08a68',.78));g.rect(-74,-34,148,40,'#141b45');g.line([[-62,-HH],[-62,0]],6,INK,'butt');g.line([[62,-HH],[62,0]],7,INK,'butt');}}));}
  // hanging cloths and boards between the beams, all the way down the hall
  const sway=[],front=[],back=[];const two=(o,z)=>{const L=wl(s,{...o,z});front.push(L);if(z<=-2300){const B=wl(s,{...o,z,res:.36,blur:6});back.push(B);return[L,B];}return[L];};for(let i=0;i<9;i++){const z=-1050-i*900,r=rng(i*13+7);for(const[x,w]of[[-800,210],[-520,190],[520,190],[800,210]]){const r0=rng(i*31+x+900),h=(520+r()*330)*(i<2?.66:1),col=BC[Math.floor(r()*BC.length)],pt=Math.floor(r()*5);add(z,()=>{const ph=r0(),am=.012+r0()*.012;for(const L of two({x,y:-HH+120,box:[-w/2-40,-30,w/2+40,h+30],res:i<4?.62:.35,draw:g=>hangCloth(g,w,h,col,pt)},z))sway.push([L,ph*6,am]);});}}
  const bd=(x,y,z,w,h,t,o)=>add(z,()=>{for(const L of two({x,y,box:[-w/2-20,-100,w/2+20,h+20],res:.7,draw:g=>{board(g,w,h,t,{mk:false,...o});}},z))sway.push([L,x*.01,.006]);});
  bd(-660,-HH+360,-2050,250,860,'現銀掛値なし');bd(660,-HH+360,-2050,250,860,'一つの値段');bd(-560,-HH+240,-4300,250,860,'越後屋',{bg:'#cf4a34',col:'#ffe9cc',back:'#8a2f3c'});bd(560,-HH+240,-4300,250,860,'越後屋',{bg:'#cf4a34',col:'#ffe9cc',back:'#8a2f3c'});
  // lanterns in the axis
  const glows=[];for(let i=0;i<6;i++){const z=-1500-i*1500;for(const x of[-235,235])add(z+1,()=>{two({x,y:-1420,box:[-80,-540,80,210],res:.55,draw:g=>{g.line([[0,-540],[0,-110]],6,'#17121c');g.cel('M-44,-104 C-86,-60 -86,60 -44,104 L44,104 C86,60 86,-60 44,-104Z','#f9ba72',{w:6,sh:[['M-90,-110 L-40,-110 C-64,-40 -64,40 -34,110 L-90,110Z','#d9744a']],fn:q=>{q.el(6,0,34,70,'#ffd796');for(let j=-3;j<4;j++)q.curve(`M-80,${j*28-4} Q0,${j*28+10} 80,${j*28-4}`,3,rgba('#a85a38',.7));}});g.rect(-48,-116,96,18,'#17121c');g.rect(-48,98,96,18,'#17121c');}},z);glows.push(wl(s,{x,y:-1420,z,box:[-330,-330,330,330],res:.12,add:true,draw:g=>g.glow(0,0,330,'#ff8a4a',.34)}));});}
  // the crowd: selling places on both sides. sharp for the wide, a painted out-of-focus copy for the closer framings
  const rowsA=[],rowsB=[];const lights=['split','splitL','coral'];
  for(let i=0;i<14;i++){const z=-760-i*600;for(const sd of[-1,1]){const seed=i*2+(sd>0?1:0),light=sd<0?['split','coral'][i%2]:['split','coral','splitL'][i%3],ra=clamp(2200/(2500-z)*1.15,.28,.75);
      const mk=(x,res,blur,list,meta)=>add(z,()=>{const L=wl(s,{x,z,box:[-430,-640,430,40],res,blur,draw:g=>{station(g,seed+(Math.abs(x)>900?40:0),light);const o=sd<0?-60:60;
        atop(g,q=>{const P=new Path2D();P.rect(-600,-800,1200,1000);P.moveTo(o-10,-700);P.lineTo(o+260,-700);P.lineTo(o-90,100);P.lineTo(o-360,100);P.closePath();q.c.fillStyle=rgba('#252c70',blur?.5:.46);q.c.fill(P,'evenodd');});}});L.meta={z,sd,ph:seed*1.7};list.push(L);return L;});
      mk(sd*690,ra,0,rowsA);if(z<-2300)mk(sd*690,.42,7,rowsB);if(i>2){mk(sd*1500,ra*.8,0,rowsA);}}}
  // people walking up the middle
  const walk=[];for(const[x,z,seed,v,f]of[[-110,-2900,12,'back',1],[120,-4300,9,'3q',-1],[-60,-5200,22,'back',1],[90,-5900,17,'3q',1],[-120,-6700,14,'back',1],[60,-7500,20,'back',1]])add(z,()=>{for(const b of[0,1]){const L=wl(s,{x,z,box:[-190,-930,190,30],res:b?.42:.6,blur:b?7:0,draw:g=>{g.el(0,-2,110,16,rgba('#141433',.45));g.at(0,0,p=>C.townsman(p,{seed,view:v,light:'split',expr:'smile',t:z}),{sx:f,sy:1});}});L.meta={z,ph:x};(b?rowsB:rowsA).push(L);}});
  // ---- A: the master of the house
  const A={x:0,z:-400};let mA;add(A.z,()=>{wl(s,{x:0,z:A.z,box:[-320,-60,320,40],res:.4,draw:g=>g.path('M-120,-6 C-60,-22 60,-22 130,-4 L300,20 L-20,34Z',rgba('#1c2050',.75))});mA=wl(s,{x:A.x,z:A.z,box:[-430,-1010,430,30],anim:true,res:.95,draw:(g,t)=>{
    const o=kf(t,[[0,.0],[.12,-.10],[.42,1.06],[.62,1]]),br=sin(t*2.6)*4,P={view:'3q',t,light:'split',expr:['smile','laugh',kf(t,[[.1,.1],[.4,.75],[1.4,.5]])],mouth:.12,look:[-.2,.05],blink:blinkAt(t,.95),tilt:lerp(.04,-.07,o)+sin(t*2)*.012,lag:(1-clamp(o))*-26*(t<.5?1:0),blow:clamp(1-Math.abs(t-.32)*5)*.35,behind:[],
      armL:[lerp(-30,-258,o),lerp(-470,-600,o)+br],armR:[lerp(60,262,o),lerp(-466,-618,o)-br],handL:'open',handR:'open',rotL:lerp(PI*.9,-PI*.86,clamp(o))+(o>1?.0:0),rotR:lerp(.4,-.34,o),curl:.1};P.rotL=o<.5?undefined:PI+.32;if(o<.5)P.rotR=undefined;
    g.at(0,lerp(0,-6,clamp(o))+Math.max(0,sin(prog(t,.2,.46)*PI))*-16,p=>C.merchant(p,P));rimAll(g,-6,2,'#ffb27a',.9);}});});
  // ---- B: one tag for the samurai and the fishmonger
  const BX=640,BZ=-2300,tp=2.52;let gB=[];
  const samD=(g,t)=>{const turn=kf(t,[[2.86,0],[3.0,1]]),jump=kf(t,[[3.02,0],[3.09,1.35],[3.2,1]],lin),dn=kf(t,[[2.42,0],[2.56,1],[2.84,1],[2.98,0]]),bump=Math.exp(-Math.max(0,t-tp)*9)*(t>tp?1:0)*sin((t-tp)*34)*10;
    C.townsman(g,{seed:901,view:'3q',t,light:'split',expr:['calm','shock',clamp(turn*.3+jump*.55)],look:[lerp(.45,.98,turn),lerp(.0,1,dn)],raise:jump*2.1,mouth:0,blink:blinkAt(t,2.88),tilt:-.05+dn*.09+turn*.02-jump*.03+sin(t*1.8)*.008,armL:[-168,-452+sin(t*2)*2],handL:'fist',armR:[150,-500],handR:'grip',lag:bump});};
  const flop=t=>kf(t,[[2.4,0],[2.5,1],[2.6,-.7],[2.7,.5],[2.82,0],[3.24,0],[3.31,1.4],[3.40,-1],[3.5,.6],[3.62,0]]);
  const fisD=(g,t)=>{const inn=outBack(prog(t,2.22,tp),1.6),turn=kf(t,[[2.94,0],[3.08,1]]),dn=kf(t,[[2.5,0],[2.62,1],[2.9,1],[3.02,0]]),gr=kf(t,[[3.08,0],[3.2,1.1],[3.3,1]]),laugh=gr>0?sin(t*30)*2.5*gr:0;
    const hand={behind:[],armL:[-158,-394],handL:'none',armR:[122,-396],handR:'none'};
    g.at(lerp(150,0,inn),laugh,p=>{p.at(0,0,q=>C.townsman(q,{seed:902,view:'3q',t,light:'splitL',wet:true,expr:t<3.08?['calm','smile',.45]:['smile','laugh',clamp(gr)],mouth:gr*.12,look:[lerp(.3,.98,turn),lerp(.05,1,dn)*(1-gr*.8)],raise:gr*.4,blink:blinkAt(t,2.92),tilt:lerp(.02,.10,dn)-gr*.13+sin(t*2.2)*.01,...hand,
        mid:z=>z.at(-24,-452,b=>basket(C,b,120,q=>{const f=flop(t);q.at(-46,-34,v=>fish(C,v,190,'saba'),{rot:-2.25});q.at(-8,-52,v=>fish(C,v,200,'tai','coral',.2),{rot:-1.05});q.at(66,-22,v=>fish(C,v,170,'saba'),{rot:-.72});q.at(20,-18,v=>fish(C,v,236,'tai','coral',f,f*.8),{rot:-2.62-f*.12});}),{rot:.03+flop(t)*.012})}),{sx:-1,sy:1});
      // both hands hold the basket from outside, fingers over the rim
      for(const[x,y,r,fl]of[[158,-396,-2.96,true],[-122,-398,-.16,false]])p.at(x,y,q=>C.hand(q,{pose:'grip',light:x>0?'coral':'blue',size:80,rot:r,flip:fl,skin:{coral:FIS.pal.coral,blue:FIS.pal.blue}}));
      });};
  add(BZ-5,()=>gB.push(wl(s,{x:BX-140,z:BZ-5,box:[-300,-980,330,-150],anim:true,res:1.85,draw:(g,t)=>{samD(g,t);rimAll(g,-6,2,'#ffa568',.9);}})));
  add(BZ,()=>gB.push(wl(s,{x:BX+142,z:BZ,box:[-250,-930,330,-150],anim:true,res:1.85,draw:(g,t)=>{fisD(g,t);rimAll(g,-6,2,'#ffa568',.9);}})));
  // drops flying off the fish and the hair
  add(BZ+2,()=>gB.push(wl(s,{x:BX,z:BZ+2,box:[-330,-950,330,-200],anim:true,res:1.4,draw:(g,t)=>{for(const[t0,x0,y0,n,sd]of[[2.5,70,-520,12,5],[3.29,40,-500,16,9]]){const k=t-t0;if(k<0||k>.55)continue;const r=rng(sd);for(let i=0;i<n;i++){const vx=(r()-.62)*760,vy=-260-r()*520,x=x0+vx*k,y=y0+vy*k+1500*k*k,z=3+r()*5.5;g.at(x,y,q=>{q.path(`M0,${-z*2} C${z*.5},${-z} ${z},0 0,${z} C${-z},0 ${-z*.5},${-z} 0,${-z*2}Z`,'#dbe6ff',INK,1.8);},{rot:Math.atan2(vx,-(vy+3000*k))});}}
      for(let i=0;i<4;i++){const u=((t*1.5+i*.27)%1);g.at(60+i*52,-352+u*u*110,q=>q.path('M0,-9 C2,-4 4,0 0,4 C-4,0 -2,-4 0,-9Z','#dbe6ff',INK,1.4),{a:u<.95?1:0});}}})));
  // the counter
  add(BZ+60,()=>gB.push(wl(s,{x:BX,z:BZ+60,box:[-620,-420,620,20],res:1.7,draw:g=>{g.wood([-620,-318,620,20],'#8a4a58',{plank:84,dir:'h',seed:3,dark:'#4a2848',light:'#e88a68',gap:4});g.poly([[-620,-318],[-180,-318],[-420,20],[-620,20]],rgba('#26285c',.62));g.poly([[60,-318],[190,-318],[-50,20],[-180,20]],rgba('#26285c',.62));g.cel('M-640,-346 L640,-346 L640,-312 L-640,-312Z','#e08a62',{w:5,sh:[['M-640,-328 L640,-328 L640,-300 L-640,-300Z','#a8505a'],['M-640,-360 L-160,-360 L-190,-300 L-640,-300Z','#6a68ac']]});for(const[x,n,w]of[[-250,3,150],[262,2,140]])for(let i=0;i<n;i++)bolt(g,x-w/2+(i%2)*14,-374-i*27,w,28,BC[(i*3+(x>0?5:1))%10]);}})));
  // the hand with the tag comes up between them
  const tagY=t=>kf(t,[[2.2,520],[2.42,-18],[2.55,0]])+sin(t*2.4)*2;
  add(BZ+80,()=>gB.push(wl(s,{x:BX,z:BZ+80,box:[-170,-700,170,60],anim:true,res:2,draw:(g,t)=>{if(t<2.2)return;const y=tagY(t),rk=sin(t*2.1)*.012+kf(t,[[2.2,-.22],[2.42,.05],[2.57,0]]);g.at(-6,-352+y,q=>{
      q.cel('M-44,56 C-70,140 -96,240 -110,420 L104,420 C96,240 74,140 46,56 C14,70 -16,70 -44,56Z',C.M.coral.robe,{w:4.4,sh:[['M-90,40 L-14,60 C-30,180 -30,300 -40,430 L-160,430Z',C.M.coral.rsh]],lines:[['M22,84 C34,160 44,240 44,330',3]]});q.cel('M-50,40 C-18,56 20,56 52,40 L56,72 C20,88 -20,88 -56,72Z',C.M.coral.trim,{w:4,sh:[['M-60,40 L-16,50 L-20,90 L-60,90Z',C.M.coral.tsd]]});
      C.hand(q,{pose:'grip',light:'coral',size:84,rot:-PI/2,arm:46,hold:h=>{h.at(0,0,z=>{z.cel('M-7,-160 L7,-160 L7,44 L-7,44Z','#c08048',{w:3,sh:[['M-9,-160 L-1,-160 L-1,60 L-9,60Z','#7a4a3a']]});
          z.at(0,-150,v=>{v.cel('M-66,-92 L-50,-112 L50,-112 L66,-92 L66,74 L-66,74Z','#e6d2b4',{w:4.4,sh:[['M-70,-120 L-26,-120 L-58,80 L-70,80Z','#a89ac0']],fn:u=>{u.rect(-57,-84,114,150,null,'#c23e34',3);}});v.el(0,-98,5,5,'#5a2c30',0,INK,2);kanji(v,'三匁',0,-42,62,'#17121c',1.06);v.at(47,50,u=>C.mark(u,11,'#cf3a2c'));});});}});},{rot:rk});}})));
  // ---- C / D: the shears, and the little customer
  const CZ=-3600,SN=4.75,W0=2.6;let gC=[];
  const PX=238,PY=-664,CW=112,CX0=PX-CW/2,CUT=-556,CY1=-472; // the hanging length of cloth
  const cutK=t=>kf(t,[[4.10,0],[4.32,.42],[4.60,.46],[SN,1.02]],k=>k*k*(3-2*k)),ang=t=>kf(t,[[3.6,.34],[4.10,.36],[4.32,.10],[4.40,.10],[4.60,.40],[4.66,.41],[SN,.015],[5.05,.03],[5.2,.05]]);
  const shr=t=>{const k=cutK(t);return[lerp(CX0-52,CX0+CW-94,k)+kf(t,[[SN,0],[SN+.05,-4],[5.2,-104]]),CUT+1+kf(t,[[SN,0],[SN+.04,3],[SN+.12,0],[5.2,44]])+(t>5?sin((t-5)*2.2)*2:0),kf(t,[[SN,0],[SN+.1,.02],[5.2,-.42]])];};
  const mD=(g,t)=>{const k=kf(t,[[SN,0],[5.1,1]]),h=shr(t),q0=h[2]-.02,w=[h[0]+.86*(-184*cos(q0)-14*sin(q0)),h[1]+.86*(-184*sin(q0)+14*cos(q0))],lk=kf(t,[[4.9,0],[5.12,1]]);
    C.merchant(g,{view:'3q',t,light:'split',expr:['calm','smile',lerp(.55,1,lk)],mouth:0,raise:lk*.5,look:[.8,lerp(.6,.95,lk)],blink:blinkAt(t,4.93,5.95),tilt:lerp(.09,.15,lk)+sin(t*2)*.01,behind:[],armL:w,handL:'none',armR:[PX-52,PY+4+pinY(t)],handR:'none',rotR:.35,lag:0});};
  const pinY=t=>kf(t,[[SN,0],[SN+.05,-7],[SN+.2,0]]);
  add(CZ,()=>gC.push(wl(s,{x:0,z:CZ,box:[-260,-960,330,30],anim:true,res:2,draw:(g,t)=>{mD(g,t);rimAll(g,-7,2,'#ffb27a',.9);}})));
  // cloth piece shape: w wide, h high, falls and flutters. origin = middle of its top edge
  const piece=(g,h,dr,flut)=>{const w=CW,d=`M${-w/2},0 L${w/2},0 C${w/2+flut*8},${h*.4} ${w/2-flut*10},${h*.7} ${w/2+dr*.3},${h} C${w*.2},${h+10+flut*5} ${-w*.2},${h-8-flut*5} ${-w/2+dr*.3},${h+2} C${-w/2-flut*10},${h*.7} ${-w/2+flut*8},${h*.4} ${-w/2},0Z`;
    g.cel(d,'#ea5138',{w:W0,sh:[],fn:q=>{q.path(`M${-w/2-20},0 L${-w*.2},0 C${-w*.05},${h*.4} ${-w*.32},${h*.7} ${-w*.16},${h+20} L${-w/2-20},${h+20}Z`,'#a8303a');clothPat(q,-w/2+8,16,w/2+20,h+14,.78);q.taper([w*.12,0],[w*.2,h*.4],[w*.1,h*.8],2,3.2,.4,INK);q.taper([-w*.24,h],[-w*.3,h*.6],[-w*.2,h*.3],2,2.6,.4,INK);}});};
  const fall=t=>{const k=Math.max(0,t-SN);return[CUT+.5*2500*k*k,sin(k*22)*.10*clamp(k*8),k];};
  const CATCH=5.075;
  add(CZ+20,()=>gC.push(wl(s,{x:0,z:CZ+20,box:[-70,-790,400,-300],anim:true,res:3.6,draw:(g,t)=>{const h=shr(t),a=ang(t),sc=.86,p=C.M.coral,k=cutK(t),y0=pinY(t);
      const sh=q=>g.at(h[0],h[1],q,{s:sc,rot:h[2]-.02});
      g.at(PX-46,PY+y0,q=>pinchHand(q,p,W0,false),{rot:.2,s:.92});
      sh(q=>shear(q,0,a,{w:W0/sc}));
      // upper part in the hand
      const hh=CUT-PY,fr=i=>(i%2?2.2:0);let e='';for(let i=0;i<=14;i++)e+=` L${lerp(CW/2,-CW/2,i/14).toFixed(1)},${hh+fr(i)}`;
      g.at(PX,PY+y0,q=>{const d=`M-30,4 C-10,-8 24,-9 36,4 C46,34 ${CW/2-2},${hh*.5} ${CW/2},${hh}${e} C${-CW/2+2},${hh*.5} -44,34 -30,4Z`;q.cel(d,'#ea5138',{w:W0,fn:z=>{z.path(`M${-CW},0 L-14,0 C-14,40 -34,70 -30,${hh+10} L${-CW},${hh+10}Z`,'#a8303a');clothPat(z,-CW/2+8,16,CW/2+20,hh+6,.78);z.taper([2,0],[6,40],[-6,hh-8],2,3.6,.4,INK);z.taper([18,2],[34,40],[34,hh-20],2,3.2,.4,INK);z.taper([-16,2],[-30,40],[-30,hh-30],2,3,.4,INK);}});});
      // lower part: hangs from what is not cut yet, then falls
      if(t<CATCH){const fl=fall(t);if(t>=SN){g.at(PX+fl[2]*12,fl[0],z=>piece(z,CY1-CUT,18*(1-fl[2]*3),sin(fl[2]*26)*1.2),{rot:fl[1]});}else{const x=CX0+CW*k,op=k*.16;g.at(CX0+CW,CUT+y0,q=>q.at(-CW/2,0,z=>piece(z,CY1-CUT,k*18,sin(t*7)*.4+k*.4)),{rot:-op*.55});g.at(0,y0,q=>{const xe=CX0+CW-1.6,xs=PX-27;if(x<xs)q.rect(x+1,CUT-4,xs-x-1,8.5,'#a8303a');if(x<xe)q.rect(Math.max(x+1,xs),CUT-4,xe-Math.max(x+1,xs),8.5,'#ea5138');if(x<xe-14)q.taper([PX+CW*.13,CUT-5],[PX+CW*.14,CUT],[PX+CW*.13,CUT+5],2.6,2.6,2.6,x<PX+CW*.13?INK:'#ea5138');});}}
      sh(q=>{shear(q,1,a,{w:W0/sc});pivot(q,W0/sc);});
      sh(q=>{shearHand(q,a,p,W0/sc);loopFront(q,0,a,0,W0/sc);loopFront(q,1,a,0,W0/sc);});
      g.at(PX-46,PY+y0,q=>pinchHand(q,p,W0,true),{rot:.2,s:.92});
      // SNIP: white puff and spark at the tip
      const q0=t-SN;if(q0>=-.001&&q0<.17){const u=q0/.17,X=CX0+CW+6,Y=CUT;for(let i=0;i<9;i++){const an=-1.9+i*.47+(i%2)*.1,d0=14+u*20,l=(i%2?16:30)*(1-u*.7);g.taper([X+cos(an)*d0,Y+sin(an)*d0],[X+cos(an)*(d0+l*.5),Y+sin(an)*(d0+l*.5)],[X+cos(an)*(d0+l),Y+sin(an)*(d0+l)],6*(1-u),4*(1-u),.5,'#fff6e2');}const st=(1-u)*26;g.poly([[X-st,Y],[X-st*.14,Y-st*.14],[X,Y-st],[X+st*.14,Y-st*.14],[X+st,Y],[X+st*.14,Y+st*.14],[X,Y+st],[X-st*.14,Y+st*.14]],'#ffffff');}
      rimAll(g,-5,2,'#ffc79a',.5);}})));
  // the girl
  const GX=322,GS=1.25;
  const girlD=(g,t)=>{const reach=kf(t,[[4.8,0],[4.98,1.05],[5.03,1]]),hug=kf(t,[[CATCH,0],[CATCH+.17,1.06],[CATCH+.27,1]]),jy=t>CATCH?Math.abs(sin((t-CATCH)*8.6))*-13*Math.exp(-(t-CATCH)*.7):kf(t,[[4.9,0],[5.0,8],[CATCH,-6]]),sw=t>CATCH?sin((t-CATCH)*8.6)*.045:0,pre=t<4.82;
    // the piece in her hands: caught at arm's length on the left, gathered small under the chin
    const bx=lerp(-46,1,hug),by=lerp(-300,-317,hug),bk=lerp(.92,.45,hug);
    const al=t<CATCH?[lerp(-9,-74,reach),lerp(-286,-286,reach)]:[bx-46*bk-3,by+11],ar=t<CATCH?[lerp(12,-14,reach),lerp(-284,-270,reach)]:[bx+46*bk+3,by+9];
    const hand=(p,x,y,pose,rot,fl,k)=>p.at(x,y,v=>C.handShape(v,{pose,p:GP[k],s:.35,rot,flipY:fl,lw:.42}));
    g.at(0,jy,q=>q.at(0,-200,z=>z.at(0,200,p=>{girl(p,{view:'3q',t,light:'split',armL:al,armR:ar,handL:'none',handR:'none',behind:[],lag:t>CATCH?sin((t-CATCH)*8.6)*10:0,mid:m=>{
      m.at(4,-800+clamp(hug)*8,v=>girlHead(v,{t,light:'split',expr:t<CATCH?['smile','shock',kf(t,[[4.6,.3],[4.85,1]])]:['shock','laugh',clamp((t-CATCH)*11)],mouth:t>CATCH+.1?.1+.1*sin(t*21):0,look:[-.25,-.85],tilt:lerp(-.16,-.02,hug)+sw*1.6,swing:t>CATCH?sin((t-CATCH)*8.6-.6)*9:0}),{sx:-.80,sy:.64});}});
      if(t>=CATCH){p.at(bx,by,v=>{const d='M-50,-30 C-46,-50 -30,-42 -16,-50 C-2,-44 12,-52 26,-44 C40,-48 54,-38 52,-20 C60,-4 50,8 55,24 C46,40 34,30 26,44 C30,60 22,78 6,92 C2,74 -8,58 -20,42 C-36,48 -52,38 -48,20 C-58,4 -46,-8 -50,-30Z',w=1.9/bk;
        C.cel2(v,d,'#ea5138',{w,sh:[['M-70,-60 L-24,-60 C-10,-30 -34,0 -14,100 L-70,100Z','#a8303a']],fn:z=>{clothPat(z,-54,-46,64,100,1.15);z.taper([-16,-48],[-4,-20],[-16,8],w*1.1,w,.5,INK);z.taper([26,-44],[36,-16],[20,8],w*1.1,w,.5,INK);z.taper([26,44],[14,24],[24,4],w*1.1,w,.5,INK);}});},{sx:bk,sy:bk*lerp(.62,1,clamp(hug)),rot:sw*1.5});
        hand(p,al[0]-2,al[1]+2,'rest',-.38,false,'blue');hand(p,ar[0]+2,ar[1]+1,'rest',PI+.34,true,'coral');}
      else if(pre){hand(p,al[0],al[1],'fist',-1.2,false,'blue');hand(p,ar[0],ar[1],'fist',-1.9,true,'coral');}
      else{hand(p,al[0],al[1],'open',-2.0,true,'blue');hand(p,ar[0],ar[1],'open',-1.75,true,'coral');}}),{rot:sw}));};
  add(CZ+60,()=>gC.push(wl(s,{x:GX,z:CZ+60,box:[-210,-740,210,20],anim:true,res:2.1,draw:(g,t)=>{g.at(0,0,q=>girlD(q,t),{s:GS});rimAll(g,-6,2,'#ffb27a',.9);}})));
  // dust in the sun, near the subject
  const motes=(x,y,z,W,Hh,sd)=>add(z,()=>wl(s,{x,y,z,box:[-W,-Hh,W,Hh],anim:true,add:true,res:.6,draw:(g,t)=>{const r=rng(sd);for(let i=0;i<34;i++){const X=((r()*2*W+t*(14+r()*22))%(2*W))-W,Y=((r()*2*Hh-t*(10+r()*18)+9e3)%(2*Hh))-Hh,a=.25+.55*sin(t*2.4+i)**2;g.el(X,Y,1.4+r()*2.4,1.4+r()*2.4,rgba('#ffc890',a));}}}));
  motes(0,-900,-300,560,900,5);motes(BX,-560,BZ+90,300,480,7);motes(120,-560,CZ+90,300,480,9);
  // light shafts, hard edged
  for(const[z,x0]of[[-1300,-300],[-3400,-420],[-5200,-420]])add(z,()=>glows.push(wl(s,{x:0,z,box:[-1000,-HH,1000,0],res:.25,add:true,draw:g=>{for(const o of[0,430]){g.poly([[1000,-1750+o*.2],[1000,-1500+o*.2],[x0-500+o,0],[x0-900+o,0]],g.lg(1000,-1700,-500,0,rgba('#ff9a6a',.16),rgba('#ff9a6a',.03)));}}})));
  Q.sort((a,b)=>a[0]-b[0]);for(const q of Q)q[1]();
  for(const sd of[-1,1]){const L=wl(s,{x:sd*COLX,z:HZ0-600,box:[0,-HH,11600,-HH+500],res:.16,ry:PI/2,draw:g=>lintel(g,11600,sd+4)});const o=s.layers.pop();s.layers.splice(3,0,o);}
  s.layers.forEach((L,i)=>L.mesh.renderOrder=i);
  s.upd=t=>{const b1=kf(t,[[1.62,0],[2.42,1]],bell),b2=kf(t,[[3.56,0],[4.14,1]],bell),b3=kf(t,[[4.80,0],[5.32,1]],bell),mx=(a,b,c,d)=>lerp(lerp(lerp(a,b,b1),c,b2),d,b3);
    const zA=2520-ease3(t/1.7)*260,fB=lerp(1.70,1.84,clamp((t-2.3)/1.3)),zB=BZ+D/fB,zC=CZ+D/lerp(3.1,3.4,clamp((t-4)/.8)),zD=CZ+D/lerp(2.0,2.12,clamp((t-5.2)/1));
    eyeAt(s,{x:mx(sin(t*1.1)*14-8,BX+(t-2.4)*9,218,150+(t-5.3)*8),y:mx(-1190+t*20,-598,-560,-520),zc:mx(zA,zB,zC,zD),foc:mx(-400,BZ,CZ,CZ),sh:mx(330,0,0,0),rot:mx(.006,-.018,.03,-.012)+b1*(1-b2)*(t-2.4)*.01+(t>SN?Math.exp(-(t-SN)*16)*sin((t-SN)*90)*.008:0)});
    if(t>=SN)s.cam.y+=Math.exp(-(t-SN)*14)*sin((t-SN)*80)*5;
    const wide=t<2.04;for(const L of rowsA){L.alpha=wide?1:0;const m=L.meta;L.ky=1+sin(t*2.2+m.ph)*.006;L.rot=sin(t*1.3+m.ph)*.004;}for(const L of rowsB){L.alpha=wide?0:1;const m=L.meta;L.ky=1+sin(t*2.2+m.ph)*.006;L.rot=sin(t*1.3+m.ph)*.004;}
    for(const L of front)L.alpha=wide?1:0;for(const L of back)L.alpha=wide?0:1;for(const[L,p,a]of sway)L.rot=sin(t*1.6+p)*a;glows.forEach((L,i)=>L.alpha=.88+.12*sin(t*7+i*2)*sin(t*4.3+i));
    mA.alpha=t<2.1?1:0;for(const L of gB)L.alpha=t<3.95?1:0;for(const L of gC)L.alpha=t>=3.72?1:0;};
  return s;}
export const ease3=k=>{k=clamp(k);return k*(2-k);};
// ================================================================= SHOT 6
export const D0=-370,D1=690,DM=160,DH=1290,WZ6=-900; // door opening on the back wall
export const NAVY='#131a40';
// armoured guard: only ever seen as a shape. origin on the ground, h tall
export function guard(g,x,h,col,{lance=1,horn=1,lt=0}={}){g.at(x,0,q=>{const k=h/1000;q.c.scale(k,k);
  if(lance){const X=170*lance;q.path(`M${X-9},40 L${X-9},-1330 L${X+9},-1330 L${X+9},40Z`,col);q.path(`M${X-15},-1320 L${X+15},-1320 L${X+12},-1360 C${X+30},-1420 ${X+14},-1480 ${X},-1530 C${X-14},-1480 ${X-30},-1420 ${X-12},-1360Z`,col);q.path(`M${X-34},-1318 C${X-20},-1290 ${X+20},-1290 ${X+34},-1318 L${X+20},-1240 L${X-20},-1240Z`,col);q.path(`M${lance*60},-660 L${X+26},-600 L${X+22},-530 L${lance*60},-540Z`,col);}
  q.path('M-120,30 L-128,-420 C-150,-480 -150,-640 -128,-720 L-46,-770 L46,-770 L128,-720 C150,-640 150,-480 128,-420 L120,30Z',col);
  for(const s of[-1,1])q.path(`M${s*96},-752 L${s*196},-722 L${s*238},-520 L${s*140},-500 L${s*110},-640Z`,col);q.path('M-150,-470 L150,-470 L186,-250 L-186,-250Z',col);
  q.path('M-44,-740 L-44,-860 L44,-860 L44,-740Z',col); // neck
  q.path('M-66,-930 C-74,-850 -52,-806 -22,-790 L22,-790 C52,-806 74,-850 66,-930Z',col);for(const s of[-1,1])q.path(`M${s*52},-930 L${s*84},-926 C${s*92},-880 ${s*96},-840 ${s*88},-800 L${s*56},-812Z`,col); // face, cheek and neck plates
  q.path('M-118,-912 C-104,-930 -98,-940 -94,-956 C-84,-1012 -44,-1040 0,-1044 C44,-1040 84,-1012 94,-956 C98,-940 104,-930 118,-912 C60,-900 -60,-900 -118,-912Z',col); // round iron bowl with a brim
  q.path('M-9,-1036 L-6,-1070 L6,-1070 L9,-1036Z',col);if(horn)q.path('M0,-1062 C-34,-1068 -58,-1098 -60,-1140 C-42,-1108 -20,-1096 0,-1096 C20,-1096 42,-1108 60,-1140 C58,-1098 34,-1068 0,-1062Z',col);});}
export function innerWall(g){ // back wall seen from the dark shop: shelves of cloth left and right of the doors, lintel
  g.rect(-1700,-2000,3600,2010,'#1c2656');g.wood([-1700,-2000,1900,10],'#22306a',{plank:130,seed:6,dark:'#0f1638',light:'#4864a6',gap:6});
  for(const[X0,X1]of[[-1500,-470],[790,1800]])for(let j=0;j<7;j++){const y=-150-j*170;g.rect(X0,y-150,X1-X0,150,'#141b45');g.rect(X0,y,X1-X0,20,'#2e4276');g.rect(X0,y,X1-X0,5,'#5e7dc1');const r=rng(j*9+X0+5000);let x=X0+10;while(x<X1-80){const w=70+r()*50,n=2+Math.floor(r()*3);for(let i=0;i<n;i++)g.rr(x,y-(i+1)*34,w,31,8,mix(BC[Math.floor(r()*BC.length)],'#22307a',.58),'#0c1230',3);x+=w+12;}}
  g.rect(-1700,-2000,3600,420,'#18204c');g.rect(-1700,-1590,3600,14,'#4864a6');
  for(const x of[D0-52,D1+52]){g.wood([x-46,-2000,x+46,10],'#2a3a7c',{plank:46,seed:x+900,dark:'#121a42',light:'#5e7dc1'});}
  g.wood([D0-140,-DH-120,D1+140,-DH],'#2e4080',{plank:60,dir:'h',seed:4,dark:'#121a42',light:'#6f8bd0'});
  g.path(`M${D0},${-DH} L${D1},${-DH} L${D1},0 L${D0},0Z`,'#000');atop(g,q=>q.rect(D0,-DH,D1-D0,DH+20,'#fff'),'destination-out');}
export function s6(dur){const s=new Shot();s.look.vig=.45;s.bg='#0f1638';const KN=[.45,.75,1.05],hit=t=>KN.reduce((a,k)=>a+(t>=k?Math.exp(-(t-k)*17):0),0);
  const open=t=>kf(t,[[1.38,0],[1.44,-.012],[1.52,.10],[1.80,.97],[1.86,1.012],[1.94,1]],k=>k*(2-k)),op=t=>clamp(open(t)),bowK=t=>kf(t,[[1.92,0],[2.02,-.06],[2.26,1.06],[2.38,1]]);
  // ---- outside: gold
  wl(s,{z:-3200,box:[-1900,-2300,2200,300],res:.25,blur:4,draw:g=>{g.rect(-1900,-2300,4100,2600,g.lg(0,-2300,0,100,'#0f1838','#0f1838','#22325c','#2e3568','#3a3a70','#b8603c','#e89a48'));g.brush([-1900,-2100,2200,-900],['#1a2550','#2e4276','#22325c','#3f4a86'],{n:110,len:620,w:80,ang:.1,a:.22,seed:4});g.brush([-1900,-620,2200,100],['#f2a850','#d8703f','#b8603c'],{n:70,len:520,w:80,ang:.05,a:.2,seed:6});{const q=rng(21);for(let i=0;i<70;i++)g.el(-1900+q()*4100,-2200+q()*1150,2.5+q()*3.5,2.5+q()*3.5,rgba('#b9c8f4',.35+q()*.5));}for(let i=0;i<13;i++){const x=-1700+i*300,y=-1050-(i*37%5)*34;g.glow(x,y+330,190,'#e8863f',.42);}}});
  wl(s,{z:-2300,box:[-1500,-1900,1800,60],res:.35,blur:3,draw:g=>{for(let i=0;i<9;i++)guard(g,-1250+i*350,860+(i*53%3)*34,'#2c2856',{lance:i%2?1:-1,horn:i%3===0});}});
  s.ground({y:960,zn:WZ6,zf:-3200,w:3600,res:.25,draw:g=>{g.rect(-1800,0,3600,2300,g.lg(0,0,0,2300,'#c9764a','#e89a48'));g.brush([-1800,0,1800,2300],['#ffd890','#c9704a','#f2a04c'],{n:120,len:400,w:40,a:.25,seed:2});for(let i=0;i<9;i++){const x=-1250+i*350;g.poly([[x-150,1300],[x+150,1300],[x*1.5+230,0],[x*1.5-230,0]],rgba('#7a3f50',.8));}}});
  // guards behind, with the lanterns on poles
  wl(s,{z:-1720,box:[-900,-1800,1200,60],res:.6,draw:g=>{for(const[x,h,l,o]of[[-430,900,-1,0],[-190,935,0,1],[56,890,0,0],[314,935,0,1],[552,900,1,0],[810,930,1,1]])guard(g,x,h,NAVY,{lance:l,horn:o});rimAll(g,-6,5,'#ffb052',1);rimAll(g,5,4,'#e8783f',.8);}});
  const lans=[];for(const[x,y,p]of[[-330,-1190,0],[10,-1290,1.4],[330,-1290,2.6],[670,-1190,4]]){lans.push([wl(s,{x,y,z:-1600,box:[-110,-60,110,1230],res:.8,draw:g=>{g.line([[0,100],[0,1220]],13,INK);g.line([[1,100],[1,1220]],7,'#7a4a3a');lantern(CG,g,84);}}),p]);wl(s,{x,y:y+130,z:-1598,box:[-330,-330,330,330],res:.15,add:true,draw:g=>g.glow(0,0,330,'#ff8a3a',.42)});}
  // the officials
  const mkOff=(i,x,z,S,ph,lt,res=1)=>wl(s,{x,z,S,box:[-300,-960,300,30],anim:true,res:res*S,draw:(g,t)=>{if(t<1.3)return;const b=bowK(t-ph),P={seed:OFF[i],light:lt,t:t+i};g.path('M-190,-6 C-90,-26 90,-26 190,-6 C120,18 -120,18 -190,-6Z',rgba('#5a2a4a',.7));
    if(b<.42)CG.townsman(g,{...P,view:'front',expr:'calm',mouth:0,look:[-.3,0],bow:Math.max(0,b*2.2),armL:[-100,-430+b*150],armR:[100,-430+b*150],handL:'rest',handR:'rest'});else bowed(CG,g,P,(b-.42)/.58);atop(g,q=>q.rect(-400,-1000,800,1100,rgba('#2a1f58',lt==='blue'?.12:.26)));rimAll(g,-7,4,'#ffc868',1);rimAll(g,6,3,'#ff9a4a',.9);}});
  mkOff(3,-60,-1420,.93,.05,'blue',.9);mkOff(4,400,-1420,.93,.07,'blue',.9);mkOff(1,-235,-1190,.92,.03,'split');mkOff(2,560,-1190,.92,.045,'splitL');mkOff(0,162,-1130,.97,0,'coral');
  // ---- the dark shop
  s.ground({y:960,zn:2100,zf:WZ6,w:3600,res:.3,draw:g=>{g.wood([-1800,0,1800,3000],'#2a3a7a',{plank:150,seed:9,dark:'#10173a',light:'#5e7dc1',gap:9});g.brush([-1800,0,1800,3000],['#22325c','#3f5da0','#16224a'],{n:200,len:380,w:40,ang:1.57,a:.2,seed:3});}});
  // light on the floor: first a thin blade from under the doors, then the flood
  s.ground({y:960,zn:2100,zf:WZ6,w:3600,res:.22,anim:true,draw:(g,t)=>{const o=op(t),L=2100-WZ6,cx=0,fl=.9+.1*sin(t*23)*sin(t*11);const g0=g.lg(0,L,0,L-330,rgba('#ffb052',.95*fl),rgba('#e8653b',0));if(o<.02){g.poly([[D0,L],[D1,L],[D1+60,L-330],[D0-60,L-330]],g0);for(const x of[-200,60,150,420,610])g.poly([[x-34,L],[x+34,L],[x+44,L-330],[x-52,L-330]],rgba('#1b2456',.8));return;}
    const h=(D1-D0)/2*o,a=DM-h,b=DM+h,reach=clamp(o*3.2),y1=L*(1-reach),sp=1.9*reach;const q=[[a,L],[b,L],[b+h*sp*.75+140*reach,y1],[a-h*sp*.75-140*reach,y1]];g.poly(q,g.lg(0,L,0,0,'#f5b458','#e58a45','#c05f48'));const p=new Path2D();q.forEach((v,i)=>i?p.lineTo(...v):p.moveTo(...v));p.closePath();
    g.clip(p,z=>{for(let x=-1800;x<1800;x+=150)z.line([[x,0],[x,L]],9,rgba('#8a3f48',.75),'butt');const S=(x,w,l,k=1.9)=>{const d=x-DM;z.poly([[x-w,L],[x+w,L],[DM+d*k+w*1.6,L-l],[DM+d*k-w*1.6,L-l]],'#5a3166');};if(o>.3)for(const x of[-235,162,560])S(x,120,lerp(1300,800,clamp(bowK(t))),1.7);
      z.poly([[-215,L-900],[-125,L-900],[-480,0],[-800,0]],'#4a2c62');});}});
  const wall=wl(s,{z:WZ6,box:[-1700,-2000,1900,10],res:.5,blur:0,draw:innerWall});
  // the doors: paper lit from outside, shadows of helmets, lances and a knocking fist
  wl(s,{z:WZ6-6,box:[D0-600,-DH-10,D1+600,14],anim:true,res:.8,draw:(g,t)=>{const o=open(t),w=(D1-D0)/2+14,hh=hit(t),fl=1+.05*sin(t*19)*sin(t*7);if(o>1.2)return;
    const sway=sin(t*2.1)*16;for(const sd of[-1,1]){const x0=(sd<0?D0-8:DM-6)+sd*o*(w-26)+(hh>.02?sin(t*170)*hh*6*(sd>0?1:.5):0),x1=x0+w,y0=-DH,yp=-420;g.at(0,0,q=>{q.c.save();const cp=new Path2D();cp.rect(D0,-DH-20,D1-D0,DH+60);q.c.clip(cp);
      q.rect(x0,y0,w,DH,'#e88a4a');const pr=new Path2D();pr.rect(x0+34,y0+36,w-68,yp-y0-50);
      q.clip(pr,z=>{z.rect(x0,y0,w,DH,z.lg(0,y0,0,yp,'#c9604a','#f0a050','#f6bc68'));for(const[lx,ly,lr]of[[-220+sway*2,-640,330],[190+sway,-700,300],[560+sway*2.4,-650,340]])z.glow(lx,ly,lr*fl,'#ffd68a',.6);
        const c='#6a3660';for(const[x,h,l,hr]of[[-262,1010,-1,1],[-10,930,1,0],[548,985,1,1]])guard(z,x+sway*(h/1000)*.9,h,c,{lance:l,horn:hr});
        // knocking fist
        const pb=kf(t,[[.12,120],[.32,205],[.45,0],[.49,6],[.64,195],[.75,0],[.79,6],[.94,195],[1.05,0],[1.10,8],[1.30,230],[1.42,620]],k=>k*k*(3-2*k)),SH='#3a2050';if(t<1.42)z.at(DM+66+pb,-800-pb*.32,v=>{
          v.path('M-30,-25 C60,-30 170,-14 270,8 L270,62 C170,44 70,34 -30,27Z',SH);v.path('M236,-12 C330,2 480,40 760,120 L760,250 C560,190 400,176 262,150 C256,96 250,40 236,-12Z',SH);
          v.el(-52,-2,46,45,SH);C.handShape(v,{pose:'fist',p:{sk:SH,sh:SH,hi:SH},s:1.45,rot:PI-.12,flipY:true,lw:.01});},{rot:-pb*.0005});});
      // lattice and timber
      const tb='#22306a',hi='#5e7dc1',sh='#141b45';for(let i=1;i<6;i++)q.rect(x0+34+i*(w-68)/6-6,y0+30,12,yp-y0-40,tb);for(let j=1;j<7;j++)q.rect(x0+30,y0+36+j*(yp-y0-50)/7-5,w-60,10,tb);
      q.wood([x0,yp-14,x0+w,6],'#2a3a7c',{plank:62,seed:sd+5,dark:'#121a42',light:'#5e7dc1',gap:4});
      for(const[X,Y,WW,HH2]of[[x0,y0,36,DH],[x0+w-36,y0,36,DH],[x0,y0,w,38],[x0,yp-22,w,44],[x0,-46,w,52]]){q.rect(X,Y,WW,HH2,tb);q.rect(X,Y,WW>60?WW:6,WW>60?6:HH2,hi);q.rect(X+(WW>60?0:WW-7),Y+(WW>60?HH2-7:0),WW>60?WW:7,WW>60?7:HH2,sh);}
      q.rect(x0,y0,w,DH,null,INK,6);const hx=sd<0?x0+w-20:x0+20;q.rr(hx-12,-560,24,92,8,'#0f1638','#8f9cd0',3);if(o>.01&&o<1.1)q.rect(sd<0?x0+w-7:x0,y0,8,DH,'#ffd27a');q.c.restore();});}
    if(o<.02){g.rect(DM-3,-DH,6,DH,'#ffb052');}g.rect(D0,-9,D1-D0,12,rgba('#ffcf7a',1-op(t)));}});
  {const o=s.layers.pop();s.layers.splice(s.layers.indexOf(wall),0,o);}
  // ceiling and the posts between us and the door
  s.ground({y:960-2000,zn:2100,zf:WZ6,w:3600,res:.2,blur:5,draw:g=>{g.wood([-1800,0,1800,3000],'#18204c',{plank:110,seed:2,dark:'#0b1030',light:'#35468c'});for(let y=200;y<3000;y+=520)g.rect(-1800,y,3600,120,'#0f1638');}});
  // lantern light leaking through the paper
  const leak=wl(s,{x:DM,y:-700,z:WZ6+40,box:[-1000,-900,1000,900],res:.12,add:true,draw:g=>g.glow(0,0,900,'#e8653b',.36)});
  // the flood itself: hard edged sheets of light out of the opening
  const rays=wl(s,{x:0,y:0,z:WZ6+50,box:[-1500,-2000,1800,500],anim:true,add:true,res:.3,draw:(g,t)=>{const o=op(t);if(o<.02)return;const h=(D1-D0)/2*o,a=DM-h,b=DM+h,k=.3+.7*Math.exp(-Math.max(0,t-1.6)*3.2);g.poly([[a,-DH],[b,-DH],[b+900*o,-DH-700],[b+1300*o,500],[a-1300*o,500],[a-900*o,-DH-700]],rgba('#ff8a3a',.05*k));for(const[u,v,q]of[[.06,.2,.10],[.34,.42,.06],[.56,.74,.10],[.86,.95,.08]]){const x0=lerp(a,b,u),x1=lerp(a,b,v),e=(x,m)=>DM+(x-DM)*m;g.poly([[x0,-DH],[x1,-DH],[e(x1,3),500],[e(x0,3),500]],g.lg(0,-DH,0,500,rgba('#ffc060',q*.25*k),rgba('#ff9a4a',q*k)));}}});
  const gl=wl(s,{x:DM,y:-700,z:WZ6+60,box:[-1500,-1500,1500,1500],res:.1,add:true,draw:g=>g.glow(0,0,1500,'#ff8a3a',.30)});
  // dust shaken from the lintel
  wl(s,{x:DM,y:0,z:WZ6+70,box:[-700,-DH-140,700,30],anim:true,res:.6,draw:(g,t)=>{for(const[n,k]of KN.entries()){const u=t-k;if(u<0||u>1.25)continue;const r=rng(n*31+7);for(let i=0;i<10;i++){const x=(r()-.5)*1050,v=70+r()*90,q=clamp(u/(.7+r()*.5));if(q>=1)continue;const y=-DH-6+v*u*2.2+330*u*u*r(),z=(16+r()*30)*(.4+q*1.3);g.el(x+sin(u*4+i)*8,y,z,z*.72,rgba('#b99aa8',.55*(1-q)));}for(let i=0;i<46;i++){const x=(r()-.5)*1060,v=r()*160,y=-DH+v*u+700*u*u*(.5+r()),z=1.5+r()*4.5;if(y<0)g.el(x,y,z,z,rgba(i%3?'#d8b8a8':'#ffcf8a',.95*(1-u/1.3)));}}}});
  // ---- the merchant with his oil lamp
  const MXX=-205;
  const flame=(g,t,h)=>{const f=1+.12*sin(t*21)+.08*sin(t*33)-h*.35,lx=sin(t*13)*2.2+h*9;g.path(`M-8,0 C-13,-12 ${-6+lx*.4},${-22*f} ${lx},${-40*f} C${8+lx*.4},${-24*f} 13,-12 8,0 C4,5 -4,5 -8,0Z`,'#ff9a3a',INK,1.6);g.path(`M-4,0 C-6,-8 ${-2+lx*.3},${-14*f} ${lx*.6},${-24*f} C${4+lx*.3},${-14*f} 6,-8 4,0Z`,'#fff0b8');};
  const mer=(g,t,rim=true)=>{const h=hit(t),fz=prog(t,.42,.5),sc=kf(t,[[.43,0],[.50,1.1],[.58,1]]),dr=kf(t,[[1.46,0],[1.62,1]]),un=kf(t,[[2.16,0],[2.42,1]]),br=sin(t*2.5)*2*(1-fz*(1-un)*.8),jmp=KN.reduce((a,k,i)=>{const u=t-k;return a+(u>0&&u<.17?sin(u/.17*PI)*[24,13,9][i]:0);},0);
    const e=t<.43?['calm','calm',0]:t<1.46?['calm','shock',sc*kf(t,[[.62,1],[.74,.5],[.79,.8],[1.0,.42],[1.08,.7],[1.3,.36]])]:un<=0?['calm','shock',lerp(.36,1,dr)*(1-prog(t,1.75,2.1)*.3)]:['smile','shock',lerp(.7,.05,clamp(un))];
    const P={view:'3q',t,light:'split',expr:e,mouth:0,blink:blinkAt(t,.2,2.24,3.02),look:[lerp(.35,.95,fz),lerp(.05,-.12,fz)+un*.12],raise:kf(t,[[2.42,0],[2.56,1.75],[2.68,1.5]]),tilt:.02-sc*.05+dr*-.03+un*.10+sin(t*1.7)*.008,blow:Math.min(.5,h*.30)+(t>1.46?kf(t,[[1.46,0],[1.6,.55],[2.1,.06],[3.4,.03]]):0),lag:-dr*18*(1-un)+h*8,behind:[],
      armL:[lerp(lerp(-104,-214,sc),-96,un),lerp(lerp(-400,-606,sc),-404,un)+br],handL:sc>.5&&un<.6?'open':'rest',rotL:sc>.5&&un<.6?-1.9:undefined,armR:[lerp(196,206,sc),-548+br-jmp*.4],handR:'grip',rotR:-.12,
      holdR:q=>{q.at(4,0,z=>{z.cel('M-6,-58 L6,-58 L7,30 L-7,30Z','#8a5a3c',{w:2.8,sh:[['M-9,-58 L-1,-58 L-1,34 L-9,34Z','#4a3040']]});z.cel('M-40,-72 C-20,-60 20,-60 40,-72 C34,-52 16,-46 0,-46 C-16,-46 -34,-52 -40,-72Z','#cf8a4a',{w:3,sh:[['M-44,-72 L-10,-66 L-4,-40 L-44,-40Z','#6a4458']]});z.el(0,-72,40,8,'#7a3f30',0,INK,2.6);z.el(-4,-72,24,4,'#ffcf7a');z.at(8,-74,f=>flame(f,t,h));},{rot:sin(t*40)*h*.10});}};
    g.at(0,-jmp,q=>CG.merchant(q,P));if(rim)rimAll(g,-5-dr*4,2,mix('#ff9a5c','#ffd27a',dr),.95);};
  const hi6=2.42;
  wl(s,{x:MXX,z:2,box:[-260,-20,260,40],res:.4,draw:g=>g.path('M-130,0 C-70,-16 70,-16 130,0 C80,20 -80,20 -130,0Z',rgba('#0c1230',.8))});
  const mA=wl(s,{x:MXX,z:0,box:[-300,-1040,300,30],anim:true,res:1.75,draw:(g,t)=>mer(g,t)});
  // same drawing, same place, cropped to head and shoulders at close-up resolution (from the fastest frame of the burst on)
  const mB=wl(s,{x:MXX,z:0,box:[-290,-1010,300,-560],anim:true,res:4.4,draw:(g,t)=>mer(g,t)});
  const lg=wl(s,{x:MXX+232,y:-640,z:3,box:[-420,-420,420,420],res:.2,add:true,draw:g=>g.glow(0,0,420,'#ff8a3a',.55)});
  // embers of gold drifting in with the light
  wl(s,{x:0,y:-760,z:120,box:[-520,-700,520,700],anim:true,add:true,res:.5,draw:(g,t)=>{const o=op(t);if(o<.2)return;const r=rng(12);for(let i=0;i<40;i++){const v=30+r()*90,x=((r()*1040-(t-1.4)*v*1.6)%1040+1040)%1040-520,y=((r()*1400-(t-1.4)*v*.5)%1400+1400)%1400-700;g.el(x,y,1.2+r()*2.6,1.2+r()*2.6,rgba('#ffc870',o*(.25+.6*sin(t*3+i*2)**2)));}}});
  // a post crosses the lens on the way in
  wl(s,{x:-660,z:560,box:[-90,-2000,90,40],res:.25,blur:9,draw:g=>{g.rect(-70,-2000,140,2040,'#0f1638');g.rect(52,-2000,14,2040,'#c9763f');}});
  s.layers.forEach((L,i)=>L.mesh.renderOrder=i);
  s.upd=t=>{const b1=kf(t,[[1.30,0],[2.02,1]],bell),b2=kf(t,[[2.28,0],[2.88,1]],bell),mx=(a,b,c)=>lerp(lerp(a,b,b1),c,b2),h=hit(t);
    eyeAt(s,{x:mx(-20+t*10,64+(t-2)*10,-172+(t-2.9)*6)+sin(t*120)*h*5,y:mx(-640-t*6,-660,-790)+cos(t*140)*h*9,zc:mx(1960-t*50,1330-(t-2)*40,2200/lerp(4.25,4.6,clamp((t-2.7)/.8))),foc:mx(0,0,0),sh:mx(40,30,0),rot:mx(-.012,.012,-.03)+h*.004*sin(t*90)});
    const o=op(t);rays.alpha=o;gl.alpha=o*(.16+.8*Math.exp(-Math.max(0,t-1.62)*3))*(1-b2*.35);leak.alpha=(1-o)*(.9+.1*sin(t*17)*sin(t*7));lg.alpha=(.85+.15*sin(t*21)*sin(t*9)-h*.3)*(1-b2*.6);s.look.flash=t>1.5?.16*Math.exp(-Math.abs(t-1.66)*9):0;
    const c=t>=hi6+.2;mB.alpha=c?1:0;for(const[L,p]of lans)L.rot=0;};
  return s;}
