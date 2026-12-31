import {Shot,rgba,mix,dk,lt,rng,kf,outBack,outCubic,ease,prog,clamp,W,H} from '../engine.js';
import {drawChar,CAST,idle} from '../char.js';
export const snap=k=>outBack(k,1.6);
// 4 drawings on twos (8 frames): ease-out with a small overshoot, then settle
export const dr=(t,t0)=>{const n=Math.floor((t-t0)*12+.01);return n<0?0:[.4,.8,1.07,1][Math.min(n,3)];};
export const mixp=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];
// ------------------------------------------------------------ shared props
export function skyline(g,x0,x1,base,cols,seed,{hmin=90,hmax=260,wmin=46,wmax=96,lit='#ffd977',litP=.3,dim}={}){const r=rng(seed);let x=x0;while(x<x1){const w=wmin+r()*(wmax-wmin),h=hmin+r()*(hmax-hmin),c=cols[Math.floor(r()*cols.length)],y=base-h;
  g.rect(x,y,w,h,c);g.rect(x+w*.62,y,w*.38,h,dk(c,.12));const k=r();if(k<.25)g.rect(x+w*.2,y-14,w*.35,14,c);else if(k<.45){g.line([[x+w*.5,y],[x+w*.5,y-34]],3,c);}else if(k<.6)g.poly([[x,y],[x+w*.5,y-24],[x+w,y]],c);
  for(let yy=y+14;yy<base-14;yy+=21)for(let xx=x+9;xx<x+w-12;xx+=17){const q=r();if(q<litP)g.rect(xx,yy,8,11,lit);else if(dim&&q<.85)g.rect(xx,yy,8,11,dim);}x+=w+(r()<.3?6:-2);}}
export function cloud(g,x,y,s,c='#ffffff',c2){g.at(x,y,p=>{if(c2)p.path('M -100 6 C -104 -20 -76 -34 -56 -26 C -46 -62 8 -66 24 -36 C 46 -52 82 -38 80 -12 C 104 -14 110 6 100 6 Z',c2);p.path('M -100 -4 C -104 -28 -76 -40 -56 -30 C -46 -66 8 -70 24 -40 C 46 -54 78 -42 76 -18 C 60 -22 40 -20 30 -8 C 0 -24 -40 -16 -50 -2 Z',c);},{s});}
export function books(g,x,y,w,seed,cols,hmax=92){const r=rng(seed);let q=x;while(q<x+w-16){const bw=15+r()*17,bh=hmax*(.62+r()*.38),c=cols[Math.floor(r()*cols.length)],tilt=r()<.12&&q>x+30;g.at(q,y,p=>{p.rect(0,-bh,bw,bh,c);p.rect(bw*.62,-bh,bw*.38,bh,dk(c,.16));p.rect(0,-bh+10,bw,5,lt(c,.35));if(r()<.5)p.rect(0,-20,bw,4,lt(c,.35));},{rot:tilt?.12:0});q+=bw+(tilt?12:2);}}
export function shelf(g,x,y,w,c){g.cut(p=>{p.rect(x,y,w,15,c);p.rect(x,y+15,w,6,dk(c,.35));for(const s of[.12,.86])p.poly([[x+w*s,y+21],[x+w*s+12,y+21],[x+w*s+12,y+40]],dk(c,.3));},{blur:14,dx:8,dy:14,a:.35});}
export function leafPlant(g,x,y,s,{leaf='#3f7a5c',pot='#c2694a',n=9,seed=3}={}){g.at(x,y,p=>{p.cut(q=>{const r=rng(seed);for(let i=0;i<n;i++){const a=-Math.PI/2+(i/(n-1)-.5)*2.3+(r()-.5)*.16,L=120+r()*70,c=i%2?leaf:dk(leaf,.16);q.at(0,-78,z=>{z.path(`M 0 0 C ${L*.3} ${-L*.24} ${L*.75} ${-L*.2} ${L} 0 C ${L*.75} ${L*.12} ${L*.3} ${L*.16} 0 0 Z`,c);z.path(`M 0 0 C ${L*.3} ${L*.16} ${L*.75} ${L*.12} ${L} 0 Z`,dk(c,.18));z.line([[8,0],[L*.86,0]],2.4,lt(c,.22));},{rot:a});}},{blur:8,dx:4,dy:6,a:.25});
  p.cut(q=>{q.path('M -50 -86 L 50 -86 L 38 0 L -38 0 Z',pot);q.path('M 14 -86 L 50 -86 L 38 0 L 10 0 Z',dk(pot,.18));q.rr(-56,-98,112,22,5,lt(pot,.12));q.rr(14,-98,42,22,5,dk(pot,.08));},{blur:8,dx:4,dy:5,a:.28});},{s});}
export function mug(g,x,y,s,c,ic){g.at(x,y,p=>{p.soft(8,0,44,8,'#0a1024',.4,6);p.path('M 28 -46 C 60 -50 60 -8 26 -14',null,dk(c,.1),9);p.path('M -32 -62 L 32 -62 L 29 -3 Q 0 4 -29 -3 Z',c);p.path('M 10 -62 L 32 -62 L 29 -3 Q 20 1 8 1 Z',dk(c,.16));p.el(0,-62,32,7,lt(c,.3));p.el(0,-61,26,5,'#4a2c20');if(ic)p.path('M 0 -20 C -20 -34 -10 -46 0 -37 C 10 -46 20 -34 0 -20 Z',ic);},{s});}
export function pencils(g,x,y,s,c){g.at(x,y,p=>{p.soft(6,0,34,7,'#0a1024',.35,6);[[-14,-.18,'#d9a23a'],[-4,-.05,'#c9524a'],[6,.08,'#3f8f94'],[15,.2,'#e6dcc6']].forEach(([a,r,k])=>p.at(a,-40,q=>{q.rect(-4,-62,8,66,k);q.rect(1,-62,3,66,dk(k,.2));q.poly([[-4,-62],[4,-62],[0,-74]],'#ecd2a8');},{rot:r}));p.rect(-25,-54,50,54,c);p.rect(6,-54,19,54,dk(c,.17));p.rect(-25,-40,50,5,lt(c,.35));},{s});}
export function breadArt(g,x,y,s,glow){g.at(x,y,p=>{ // clean "photo" loaf on a board
  p.soft(10,54,190,16,'#2a140a',.55,12);p.rr(-190,34,380,26,12,'#8a5534');p.rr(-190,50,380,10,5,'#64391f');
  const L=p.path('M -160 36 C -186 -20 -140 -84 -40 -96 C 50 -106 150 -70 166 -6 C 170 20 160 36 150 38 Z',p.lg(0,-100,0,40,'#eab061','#c67a35','#8c4a1f'));
  p.clip(L,q=>{q.path('M 60 -110 C 120 -60 120 0 90 50 L 200 50 L 200 -110 Z',rgba('#5a2a12',.25));q.path('M -150 -20 C -110 -80 -10 -96 60 -84 C -20 -78 -90 -60 -130 0 Z',rgba('#fff0c8',.35));
   for(let i=0;i<4;i++)q.path(`M ${-104+i*62} ${-62-(i%3?10:0)} C ${-80+i*62} -50 ${-70+i*62} -20 ${-76+i*62} 10 C ${-92+i*62} -10 ${-106+i*62} -34 ${-104+i*62} ${-62-(i%3?10:0)} Z`,'#f6dca4');
   const r=rng(4);for(let i=0;i<40;i++)q.el(-140+r()*280,-80+r()*70,2+r()*3,1.5+r()*2,'rgba(255,250,235,.6)');});},{s});}

// ============================================================ s05  "Ma online, non lo trova nessuno."
export function s05(dur){const s=new Shot();s.bg='#0c1433';const WOOD='#5a4152';
 // wall
 s.full({z:-600,draw:g=>{g.rect(-200,-150,2320,1000,g.lg(0,-100,0,850,'#1a2857','#2a4280','#2c477f'));for(let x=-190;x<2120;x+=84)g.rect(x,-150,42,900,'rgba(160,190,255,.032)');
   g.rect(-200,706,2320,300,'#1b2a58');g.cut(p=>{p.rect(-200,694,2320,18,'#3a5494');p.rect(-200,708,2320,7,'#17234a');},{blur:10,dx:0,dy:6});for(let x=-160;x<2120;x+=210){g.rr(x,736,170,240,6,'#203266');g.path(`M ${x} 976 L ${x} 736 L ${x+170} 736 L ${x+162} 744 L ${x+8} 744 L ${x+8} 976 Z`,'#142045');}
   g.glow(960,360,900,'#6fb6ff',.42);
   // window with night town
   const wx=1545,wy=96,ww=330,wh=490;g.cut(p=>p.rr(wx-20,wy-20,ww+40,wh+40,6,'#46619c'),{blur:20,dx:8,dy:12,a:.4});const w=new Path2D();w.rect(wx,wy,ww,wh);g.clip(w,p=>{p.rect(wx,wy,ww,wh,p.lg(0,wy,0,wy+wh,'#0a1034','#1c2768','#46448a'));const r=rng(8);for(let i=0;i<46;i++)p.el(wx+r()*ww,wy+r()*300,1+r()*1.9,1+r()*1.9,rgba('#e8ecff',.35+r()*.6));
     p.glow(wx+235,wy+90,130,'#cfd8ff',.4);p.el(wx+235,wy+90,37,37,'#eae6d2');p.path(`M ${wx+248} ${wy+55} a 37 37 0 0 1 0 70 a 60 60 0 0 0 0 -70`,'#c2c0be');p.el(wx+224,wy+82,8,7,'#cfcaba');p.el(wx+238,wy+104,6,5,'#cfcaba');
     skyline(p,wx-10,wx+ww+20,wy+wh,['#2c3478','#333c84'],5,{hmin:150,hmax:290,litP:.16,lit:'#c9a765'});skyline(p,wx-20,wx+ww+20,wy+wh+10,['#151b48','#1a2152','#111740'],21,{hmin:70,hmax:190,litP:.34});});
   g.rect(wx+ww/2-6,wy,12,wh,'#46619c');g.rect(wx,wy+wh*.42,ww,12,'#46619c');g.rect(wx+ww/2+2,wy,4,wh,'#30467c');g.cut(p=>{p.rr(wx-38,wy+wh+14,ww+76,22,4,'#5570ad');p.rect(wx-38,wy+wh+28,ww+76,8,'#2c4176');});
   // curtains + rod
   g.cut(p=>{p.rr(wx-90,wy-54,ww+190,13,6,'#a7845a');p.el(wx-90,wy-48,13,13,'#c9a36c');},{});for(const m of[0,1])g.cut(p=>{const x=m?wx+ww+66:wx-66,d=m?-1:1;p.path(`M ${x} ${wy-44} L ${x+d*112} ${wy-44} C ${x+d*108} ${wy+200} ${x+d*72} ${wy+330} ${x+d*34} ${wy+380} C ${x+d*62} ${wy+470} ${x+d*66} ${wy+560} ${x+d*58} 706 L ${x} 706 Z`,'#7a4a72');for(const k of[24,52,80])p.path(`M ${x+d*k} ${wy-44} C ${x+d*k} ${wy+200} ${x+d*k*.8} ${wy+300} ${x+d*(18+k*.18)} ${wy+376} L ${x+d*(24+k*.2)} ${wy+376} C ${x+d*(k+6)} ${wy+250} ${x+d*(k+14)} ${wy+100} ${x+d*(k+13)} ${wy-44} Z`,'#5f3760');p.rr(m?x-46:x-6,wy+368,52,16,7,'#d2a75f');},{blur:16,dx:8,dy:8,a:.35});
   // posters left (abstract, no brands)
   g.at(120,150,q=>{q.cut(p=>{p.rect(-92,-128,184,256,'#e6dcc6');p.rect(-80,-116,160,232,'#2c7d86');p.el(6,-30,52,52,'#f0b254');p.path('M -80 40 L -20 -20 L 24 34 L 48 6 L 80 44 L 80 116 L -80 116 Z','#1d4a63');p.path('M -80 74 Q 0 40 80 80 L 80 116 L -80 116 Z','#143349');},{a:.4});q.rr(-22,-136,44,16,2,'rgba(240,225,180,.7)');},{rot:-.035});
   g.at(316,126,q=>q.cut(p=>{p.rect(-66,-86,132,172,'#3b2a4d');p.rect(-56,-76,112,152,'#d8604f');for(let i=0;i<5;i++)p.el(0,8,50-i*10,50-i*10,i%2?'#d8604f':'#f2dcae');},{a:.4}),{rot:.04});
   for(const [x,y,c,r] of[[262,262,'#f1d36a',.06],[330,268,'#8ed0c4',-.05],[392,250,'#f0a48a',.08]])g.at(x,y,q=>q.cut(p=>{p.rect(-26,-26,52,52,c);p.line([[-15,-8],[14,-8]],3,dk(c,.4));p.line([[-15,4],[6,4]],3,dk(c,.4));},{blur:6}),{rot:r});
   // shelves
   shelf(g,-60,440,440,'#6b4d58');books(g,-50,440,230,11,['#c7584d','#3f8f94','#d9a23a','#e2d6bd','#4a5fa0','#7a4a72'],104);g.cut(p=>{p.el(250,404,34,34,'#4f9ccf');p.path('M 226 392 Q 240 372 262 378 Q 258 396 244 404 Q 236 420 226 412 Z','#7db873');p.path('M 262 406 Q 280 398 280 416 Q 268 432 258 424 Z','#7db873');p.path('M 226 380 a 38 38 0 1 0 50 50',null,'#c9a36c',5);p.rect(246,434,8,6,'#c9a36c');},{blur:6});leafPlant(g,336,440,.52,{leaf:'#4f8f6a',seed:6});
   shelf(g,-60,640,420,'#6b4d58');books(g,150,640,190,31,['#4a5fa0','#e2d6bd','#c7584d','#3f8f94','#8a5a86'],100);g.cut(p=>{p.rr(-20,566,140,74,6,'#c08a5a');p.rect(70,566,50,74,'#a06f48');p.rect(-20,584,140,8,'#8b5c3c');p.rr(34,600,30,20,3,'#e6dcc6');},{blur:8});
 }});
 // string lights
 const LP=[...Array(15)].map((_,i)=>{const x=-120+i*154,k=((x+120)%1080)/1080;return[x,-6+Math.sin(k*Math.PI)*62];});
 s.full({z:-420,box:[-200,-60,2120,140],anim:true,res:.6,draw:(g,t)=>{g.line(LP,4,'#141c3c');LP.forEach(([x,y],i)=>{const b=.55+.2*Math.sin(t*3+i*2.1);g.glow(x,y+20,52,'#ffc765',b);g.rect(x-5,y,10,10,'#141c3c');g.el(x,y+20,9,12,'#ffe6a6');});}});
 // desk
 s.full({z:-160,draw:g=>{g.rect(-200,900,2320,400,'#2c2140');for(const x of[-60,1420])g.cut(p=>{p.rect(x,930,560,300,'#3a2a48');p.rr(x+26,952,508,96,6,'#4a3654');p.rr(x+240,990,80,14,7,'#c9a36c');p.rr(x+26,1064,508,120,6,'#4a3654');});
   g.cut(p=>{p.poly([[-200,786],[2120,786],[2120,902],[-200,902]],p.lg(0,786,0,902,'#6a4c5c','#7d5a64'));p.rect(-200,902,2320,24,'#46314a');p.rect(-200,902,2320,5,'#94707a');for(const y of[816,858])p.line([[-200,y],[2120,y]],2.4,'rgba(50,28,50,.35)');for(const [x,y] of[[260,786],[700,816],[1330,786],[1660,816],[520,858],[1190,858]])p.line([[x,y],[x-6,y+(y>850?44:y>800?42:30)]],2.4,'rgba(50,28,50,.35)');},{blur:22,dx:0,dy:16,a:.5});
   g.soft(960,846,520,46,'#8fd0ff',.38,30);
   g.soft(985,824,250,20,'#0a1024',.55,10);g.cut(p=>{p.path('M 900 640 L 1020 640 L 1034 800 L 886 800 Z','#39435f');p.path('M 975 640 L 1020 640 L 1034 800 L 985 800 Z','#2a3350');p.rr(770,796,380,26,12,'#4a5675');p.rr(770,810,380,12,6,'#2a3350');},{});
   // lamp left
   g.soft(262,836,96,12,'#0a1024',.5,8);g.cut(p=>{p.rr(186,818,140,20,10,'#c8574b');p.line([[256,820],[206,690],[298,590]],13,'#c8574b');p.el(206,690,13,13,'#e6dcc6');p.at(306,588,q=>{q.path('M -30 -26 L 26 -30 L 72 44 L -62 58 Z','#d9675a');q.path('M 6 -29 L 26 -30 L 72 44 L 28 49 Z','#b04a48');q.path('M -62 58 L 72 44 L 60 56 L -46 66 Z','#fff0b8');},{rot:-.12});});
   g.soft(385,846,96,20,'#ffd98a',.5,16);
   // left stuff
   books;g.cut(p=>{[[24,812,150,'#3f8f94'],[34,788,132,'#d9a23a'],[20,764,146,'#c7584d'],[38,742,116,'#e2d6bd']].forEach(([x,y,w,c])=>{p.rr(x,y,w,23,4,c);p.rect(x+w-16,y+4,14,15,'#efe6d2');p.rect(x,y+15,w-16,8,dk(c,.16));});},{});mug(g,96,743,.86,'#e6dcc6','#c7584d');
   mug(g,470,862,1.05,'#3f8f94','#e6dcc6');pencils(g,574,824,1.1,'#d9a23a');
   // right : cat asleep on the desk, plant, phone
   leafPlant(g,1790,832,1.22,{leaf:'#4a8a66',seed:12});
   g.soft(1480,858,150,14,'#0a1024',.5,8);g.cut(p=>{const c='#d98a4a',d='#b86a38';p.path('M 1600 850 C 1650 846 1650 800 1612 806 C 1600 808 1606 824 1618 820',null,d,17);p.path('M 1352 856 C 1350 792 1420 752 1500 760 C 1584 766 1626 806 1616 856 Z',c);p.path('M 1520 763 C 1590 772 1626 806 1616 856 L 1540 856 C 1562 820 1552 786 1520 763 Z',d);for(const x of[1470,1502,1534])p.path(`M ${x} 761 q 12 22 4 42 q -14 -18 -14 -42 Z`,d);p.path('M 1340 806 L 1346 764 L 1374 786 L 1404 784 L 1430 760 L 1438 806 C 1446 850 1334 852 1340 806 Z',c);p.path('M 1408 785 L 1430 760 L 1438 806 C 1440 830 1424 840 1408 842 C 1420 822 1420 800 1408 785 Z',d);p.curve('M 1356 812 q 10 9 20 0 M 1400 812 q 10 9 20 0',4,'#3a2018');p.path('M 1382 822 L 1394 822 L 1388 829 Z','#e8a79a');p.curve('M 1388 829 q -7 8 -13 3 M 1388 829 q 7 8 13 3',3,'#3a2018');p.path('M 1376 842 q 30 -12 54 4 q -4 12 -30 12 q -24 0 -24 -16 Z','#efd9b8');});
   g.at(1250,868,q=>{q.soft(4,6,60,8,'#0a1024',.4,6);q.poly([[-46,-12],[38,-12],[52,12],[-52,12]],'#1a2040');q.poly([[-40,-8],[33,-8],[44,8],[-45,8]],'#3f6fa8');});
 }});
 // monitor
 const X=452,Y=104,SW=1016,SH=536;
 s.layer({x:0,y:0,z:-90,box:[380,40,1540,700],draw:g=>{g.cut(p=>{p.rr(X-32,Y-28,SW+64,SH+64,20,'#4a5675');p.path(`M ${X+SW*.7} ${Y-28} L ${X+SW+12} ${Y-28} Q ${X+SW+32} ${Y-28} ${X+SW+32} ${Y-8} L ${X+SW+32} ${Y+SH+16} Q ${X+SW+32} ${Y+SH+36} ${X+SW+12} ${Y+SH+36} L ${X+SW*.56} ${Y+SH+36} Z`,'#3a4565');p.rr(X-10,Y-10,SW+20,SH+20,8,'#141a34');p.el(W/2,Y+SH+22,6,6,'#7fe3d6');},{blur:26,dx:10,dy:16,a:.55});
   const scr=new Path2D();scr.roundRect(X,Y,SW,SH,6);g.clip(scr,p=>{p.rect(X,Y,SW,SH,p.lg(0,Y,0,Y+SH,'#eef6fc','#d3e4f4'));p.rect(X,Y,SW,46,'#2f6f9f');p.rr(X+18,Y+10,210,40,8,'#eef6fc');p.rr(X+40,Y+24,120,10,5,'#9db9cf');for(const [i,c] of[[0,'#f0b254'],[1,'#8ed0c4'],[2,'#e06a5a']])p.el(X+SW-100+i*34,Y+23,9,9,c);
     p.cut(q=>q.rr(X+48,Y+78,SW-96,104,52,'#ffffff','#2f8fbf',6),{blur:14,dx:0,dy:6,a:.2,col:'#1a3a66'});
     p.text('forno buono vicino a me',X+100,Y+131,64,'#1c2a4a',{weight:600,align:'left',ls:-1});
     p.el(X+SW-104,Y+130,40,40,'#1f86b4');p.el(X+SW-109,Y+124,14,14,null,0,'#fff',7);p.line([[X+SW-98,Y+135],[X+SW-84,Y+149]],8,'#fff');
     p.path(`M ${X+SW*.66} ${Y+46} L ${X+SW} ${Y+46} L ${X+SW} ${Y+SH} L ${X+SW*.36} ${Y+SH} Z`,'rgba(255,255,255,.10)');
     // empty town map behind the result
     p.at(X,Y+212,q=>{q.rect(0,0,SW,330,'#c5d9ea');for(const [a,b,c,d,w] of[[0,60,SW,20,20],[0,250,SW,200,26],[180,0,260,330,20],[770,0,700,330,22],[930,0,960,330,14]])q.line([[a,b],[c,d]],w,'#dcebf6');for(const [a,b,w,h] of[[36,90,110,80],[50,280,100,60],[840,60,70,90],[790,240,130,60],[290,62,120,50]])q.rr(a,b,w,h,8,'#b5ccdf');q.path('M 0 190 Q 60 160 130 200 T 200 330 L 0 330 Z','#b3d6cd');});p.rect(X,Y,SW,SH,'rgba(11,16,38,.17)');
   });}});
 const dots=s.layer({x:960,y:Y+330,z:-88,box:[-140,-60,140,60],anim:true,draw:(g,t)=>{for(let i=0;i<3;i++)g.el(-62+i*62,-Math.max(0,Math.sin(t*11-i*.9))*24,17,17,'#1f86b4');}});
 const res=s.layer({x:960,y:Y+316,z:-70,box:[-480,-150,480,150],draw:g=>g.cut(p=>{p.rr(-438,-98,876,196,30,'#d6d9dc');p.rr(-438,-98,30,196,14,'#e0584a');p.rect(-420,-98,14,196,'#e0584a');p.rect(-406,-98,8,196,'#d6d9dc');
    p.at(-316,-8,q=>{q.line([[34,40],[64,72]],22,'#33466e');q.el(0,0,54,54,'#c0d0de',0,'#33466e',13);q.el(-17,-8,6,8,'#33466e');q.el(17,-8,6,8,'#33466e');q.curve('M -18 24 Q 0 6 18 24',7,'#33466e');});
    p.text('0 risultati',66,4,124,'#d2443a',{weight:800,ls:-3});},{blur:20,dx:4,dy:10,a:.34})});
 // light spilling off the screen
 s.full({z:-60,add:true,res:.25,draw:g=>{g.glow(960,380,820,'#4a86c8',.05);g.glow(356,690,330,'#ffb45a',.34);}});
 // keyboard
 s.layer({x:960,y:876,z:20,box:[-320,-60,320,60],draw:g=>g.cut(p=>{p.poly([[-248,-24],[248,-24],[268,26],[-268,26]],'#cfd8e6');p.poly([[-268,26],[268,26],[268,36],[-268,36]],'#8d99b4');for(let r=0;r<3;r++)for(let i=0;i<14;i++)p.rr(-236-r*5+i*(34+r*.8),-18+r*14,28,11,3,'#8fa0be');})});
 // girl from behind
 const gx=960,gy=1262;const girl=s.layer({x:gx,y:gy,z:70,box:[-270,-600,270,20],res:1.42,sx:1.42,sy:1.42,anim:true,draw:(g,t)=>{const I=idle(t,2,.6);
   const a=dr(t,.9167),b=dr(t,1.4167),b2=dr(t,1.5),n2=Math.floor(t*12+.01),ty=a?0:(n2%2?6:-6),ty2=-ty;
   const tl=(a?0:[-.045,-.045,-.02,.02,.045,.045,.03,0,-.03,-.045][n2%10])+I.tilt*.5+.15*b;
   const hl=mixp(mixp([-112,-268+ty],[-84,-446],a),[-182,-300],b),hr=mixp(mixp([112,-268+ty2],[84,-446],a),[184,-296],b2);const up=a>.3&&b<.3,up2=a>.3&&b2<.3;let n=0;const G={...CAST.ragazza,get skin(){return n++?CAST.ragazza.hairCol:CAST.ragazza.skin;}};
   drawChar(g,G,{back:true,sit:true,noShadow:true,bob:I.bob*(1-b*.6)-9*a+34*b,headY:-8*a+56*b,tilt:tl,lean:.03*b,armL:{h:hl,hand:up?'open':'mitt',behind:!up,len:up?92:78,bend:up||b?1:-1,rot:up?-1.15:b?3.0:undefined},armR:{h:hr,hand:up2?'open':'mitt',behind:!up2,len:up2?92:78,bend:up2||b2?-1:1,rot:up2?-2:b2?.14:undefined},hold:q=>q.at(0,-322,z=>z.at(0,-83-8*a+56*b,h=>{const c='rgba(116,80,84,.55)';h.curve('M 4 -84 C -30 -70 -46 -20 -44 40 C -44 80 -46 110 -40 138',4,c);h.curve('M 8 -84 C 0 -40 -10 30 -4 140',4,c);h.curve('M 14 -82 C 40 -60 52 -10 46 50 C 42 90 46 110 42 136',4,c);h.path('M -58 -44 C -46 -76 -18 -84 0 -80 C -24 -70 -42 -56 -50 -32 Z','rgba(130,120,160,.5)');}),{rot:tl})});}});
 girl.mat.uniforms.tint.value.set(.80,.85,1.0);
 // chair
 s.layer({x:960,y:1010,z:90,box:[-240,-120,240,260],draw:g=>g.cut(p=>{p.rr(-150,-52,300,260,46,'#35639a');p.path('M 40 -52 L 104 -52 Q 150 -52 150 -6 L 150 208 L 60 208 C 84 110 78 20 40 -52 Z','#28497c');p.rr(-126,-28,252,190,34,null,'#4d80bb',5);p.curve('M -60 -26 C -66 40 -66 100 -58 160 M 0 -28 L 0 162 M 60 -26 C 66 40 66 100 58 160',3.4,'rgba(20,36,76,.4)');},{blur:18,dx:6,dy:10,a:.45})});
 // foreground, cropped
 s.full({z:330,draw:g=>{g.cut(p=>{const r=rng(5);for(let i=0;i<9;i++){const a=-1.75+i*.24,L=300+r()*130,c=i%2?'#1c4a4a':'#235a54';p.at(-20,1130,z=>{z.path(`M 0 0 C ${L*.3} ${-L*.2} ${L*.75} ${-L*.16} ${L} 0 C ${L*.75} ${L*.1} ${L*.3} ${L*.13} 0 0 Z`,c);z.path(`M 0 0 C ${L*.3} ${L*.13} ${L*.75} ${L*.1} ${L} 0 Z`,dk(c,.25));z.line([[10,0],[L*.85,0]],3,lt(c,.12));},{rot:a});}},{blur:20,a:.4});
   // guitar leaning at right
   g.at(1812,1010,q=>q.cut(p=>{p.rect(-15,-470,30,420,'#4a2c34');p.rect(4,-470,11,420,'#38202c');for(let y=-440;y<-120;y+=36)p.rect(-15,y,30,3,'#c9a36c');p.path('M -24 -545 L 24 -545 L 18 -465 L -18 -465 Z','#6b3f38');for(const s2 of[-1,1])for(const y of[-530,-508,-486])p.el(s2*28,y,7,5,'#d8c9a8');p.path('M -64 -120 C -104 -80 -92 -34 -78 -8 C -120 30 -140 100 -110 160 C -80 210 80 210 110 160 C 140 100 120 30 78 -8 C 92 -34 104 -80 64 -120 C 30 -146 -30 -146 -64 -120 Z','#b8683c');p.path('M 64 -120 C 104 -80 92 -34 78 -8 C 120 30 140 100 110 160 C 90 196 50 200 20 200 C 70 120 60 -40 24 -138 Q 50 -132 64 -120 Z','#94502f');p.el(0,-20,34,34,'#2c1822');p.el(0,-20,40,40,null,0,'#e2c48c',4);p.rr(-34,76,68,14,4,'#3a2028');for(const x of[-9,-3,3,9])p.line([[x,-465],[x,78]],1.6,'#e6dcc6');}),{rot:.13});
 }});
 s.dust({n:44,col:'#cfe2ff',a:.5,seed:9});s.look.vig=.42;
 s.upd=(t,t2)=>{s.cam.push=t*60;s.cam.x=-10+t*9;s.cam.y=-t*3;const on=t2>=.75;dots.alpha=on?0:1;const k=snap(prog(t,.75,1.05));res.alpha=on?1:0;res.sx=res.sy=Math.max(.001,k);res.rot=(1-prog(t,.75,1.1))*-.05;};
 return s;}

// ============================================================ s06  "Il suo sito è del 2009."
// the ugly 2009 page, 1018x640 local px (shared by s06 and s07)
export const VX=1018,VY=640;const cf='Comic Relief';const PIX=['....bbbbbbbb....','..bblwlllwllbb..','.bllwwllwwllwbb.','bllwwllwwllwwldb','bllwlllwlllwlldb','bdlllllllllllddb','.bdddddddddddbb.','..bbbbbbbbbbbb..'];const PC={b:'#502f1a',l:'#d29d59',w:'#f9e9b9',d:'#a76d37'};
 const star=(p,x,y,r0,r1,n,c,rot=0)=>p.poly([...Array(n*2)].map((_,i)=>{const a=rot+i*Math.PI/n,q=i%2?r1:r0;return[x+Math.cos(a)*q,y+Math.sin(a)*q];}),c);
export function uglyStatic(g){const c=new Path2D();c.roundRect(0,0,VX,VY,30);g.clip(c,p=>{
    p.rect(0,0,VX,VY,'#3abab4');for(let y=0;y<VY+60;y+=62)for(let x=(y/62%2)*46;x<VX+60;x+=92){p.path(`M ${x-22} ${y+8} Q ${x-26} ${y-14} ${x} ${y-15} Q ${x+26} ${y-14} ${x+22} ${y+8} Z`,'#efdf70');p.line([[x-8,y-10],[x-4,y+2]],3,'#c75aa4');p.line([[x+6,y-10],[x+10,y+2]],3,'#c75aa4');}
    p.rect(0,50,VX,250,'#28259d');for(let y=66;y<300;y+=36)for(let x=(y%72<36?10:34);x<VX;x+=48)star(p,x,y,8,3,5,'#5056c9');
    // window chrome
    p.rect(0,0,VX,50,p.lg(0,0,VX,0,'#192364','#598cc7'));p.text('Il mio sito',34,27,32,'#ffffff',{font:'Liberation Sans',weight:700,align:'left'});for(let i=0;i<3;i++){const x=VX-168+i*46;p.rect(x,9,38,33,'#c8c5be');p.line([[x,42],[x,9],[x+38,9]],4,'#ffffff','butt');p.line([[x+38,9],[x+38,42],[x,42]],4,'#6c6a66','butt');}p.rect(VX-160,31,18,5,'#222222');p.rect(VX-113,17,20,16,null,'#222222',4);p.line([[VX-66,17],[VX-50,34]],5,'#222222');p.line([[VX-50,17],[VX-66,34]],5,'#222222');
    // scrollbar
    p.rect(VX-40,50,40,VY-50,'#dddad3');p.rect(VX-38,92,36,150,'#c8c5be');p.line([[VX-38,242],[VX-38,92],[VX-2,92]],4,'#ffffff','butt');p.line([[VX-2,92],[VX-2,242],[VX-38,242]],4,'#6c6a66','butt');p.poly([[VX-30,80],[VX-10,80],[VX-20,64]],'#333333');
    // rainbow rules
    ['#d73b3b','#e89e41','#f6e954','#45c550','#3962d5','#9d3bcb'].forEach((k,i)=>p.rect(0,300+i*5,VX-40,5,k));
    // counter
    p.rect(316,552,356,76,'#111111');p.rect(316,552,356,76,null,'#c8c5be',7);
    // barrier
    p.at(822,428,q=>{for(const x of[-116,104]){q.rect(x,-6,14,112,'#8a8a8a');q.rect(x-14,98,42,12,'#555555');}const b=new Path2D();b.rect(-150,-44,300,62);q.clip(b,z=>{z.rect(-150,-44,300,62,'#f1d04a');for(let i=-5;i<8;i++)z.poly([[i*52-20,18],[i*52+10,18],[i*52+46,-44],[i*52+16,-44]],'#161616');});q.rect(-150,-44,300,62,null,'#161616',5);q.rect(-150,32,300,44,'#e28128',"#161616",5);q.text('LAVORI IN CORSO',0,55,31,'#ffffff',{font:'Liberation Sans',weight:800});},{s:.9});
   });}
export function uglyFx(g,t){const bl=Math.floor(t*4)%2;const c=new Path2D();c.roundRect(-40,-40,VX+40,VY+40,30);g.clip(c,p=>{
    const T2=(tx,x,y,sz,a,b)=>{for(const[dx,dy,k]of[[7,7,'#192364'],[-3,0,b],[3,0,b],[0,-3,b],[0,3,b],[0,0,a]])p.text(tx,x+dx,y+dy,sz,k,{font:cf,weight:700});};
    T2('BENVENUTI',489,132,142,bl?'#d83593':'#d63b2f','#ffffff');T2('NEL MIO SITO!!!',489,247,100,bl?'#f7f05c':'#f3dd4c','#af237c');
    // pixel loaf, hopping
    const S=17,px=36,py=372-(Math.floor(t*6)%2)*16;PIX.forEach((row,j)=>[...row].forEach((ch,i)=>{if(PC[ch])p.rect(px+i*S,py+j*S,S+.6,S+.6,PC[ch]);}));for(let i=0;i<3;i++)p.rect(px+70+i*56+((Math.floor(t*6)+i)%2)*10,py-46+((Math.floor(t*6)+i)%2)*8,11,26,'#ffffff');
    // odometer
    '000012'.split('').forEach((d,i)=>{p.rect(328+i*56,560,50,60,'#112714');p.text(d,353+i*56,593,58,'#6aec73',{font:'DejaVu Sans Mono',weight:700});});
    p.rect(331,490,326,48,'#dc40b9');p.text('VISITATORI',494,515,46,'#ffffff',{font:cf,weight:700});
    // NEW burst + stars
    p.at(494,398,q=>{star(q,0,0,122,80,14,bl?'#d42d2d':'#6e27cf');star(q,0,0,104,70,14,bl?'#f6e954':'#ffffff');q.text('NUOVO!',0,2,37,bl?'#d42d2d':'#6e27cf',{font:cf,weight:700,rot:-.14});},{rot:bl?.12:-.06,s:.88});
    for(const[x,y,k]of[[42,96,0],[930,96,1],[60,236,1],[925,240,0]])star(p,x,y,(bl^k)?26:14,(bl^k)?12:6,5,(bl^k)?'#ffffff':'#dc40b9',-.314);
   });}
export function s06(dur){const s=new Shot();s.bg='#2a1c18';const BE='#d8c79c',BD='#b39d74',BL='#e9dcb8';
 // back office wall
 s.full({z:-600,draw:g=>{g.rect(-200,-150,2320,1300,g.lg(0,-100,0,1000,'#6f5140','#8d6a4e','#7a5842'));for(let x=-180;x<2120;x+=120){g.rect(x,-150,60,900,'rgba(255,225,170,.035)');}
   g.rect(-200,720,2320,400,'#5a3f34');g.cut(p=>{p.rect(-200,708,2320,20,'#9a7654');p.rect(-200,724,2320,7,'#4a322a');},{dx:0});for(let x=-150;x<2120;x+=128)g.line([[x,731],[x,1100]],3,'rgba(40,22,20,.35)');
   // window sliver at top left with day light
   g.glow(120,60,520,'#ffd58a',.35);
   shelf(g,-60,196,560,'#6b4630');const jar=(x,c,l,h=104)=>g.cut(p=>{p.rr(x,196-h,78,h,12,c);p.rect(x+50,196-h+8,28,h-10,dk(c,.14));p.rr(x-3,196-h-16,84,22,6,'#8b5a38');p.rr(x+12,196-h+34,52,36,4,l);p.line([[x+20,196-h+47],[x+54,196-h+47]],4,dk(l,.5));p.line([[x+20,196-h+58],[x+44,196-h+58]],4,dk(l,.5));},{blur:8});jar(6,'#e6dcc6','#c7a36a');jar(100,'#b98a54','#efe6d2',88);jar(196,'#a85c3a','#efe6d2',114);
   g.cut(p=>{p.rr(306,120,150,76,5,'#a5603e');p.rect(400,120,56,76,'#8a4a34');p.rr(330,140,54,24,3,'#efe6d2');},{});
   // calendar + pinned receipts + cork board
   g.cut(p=>{p.rr(16,560,300,230,6,'#8a5a3a');p.rect(30,574,272,202,'#c49a66');},{});for(const[x,y,w,h,c,r]of[[90,640,76,94,'#efe6d2',-.06],[186,630,84,70,'#e8c86a',.05],[250,706,80,88,'#efe6d2',.09],[140,724,70,50,'#c9d8c0',.03]])g.at(x,y,q=>q.cut(p=>{p.rect(-w/2,-h/2,w,h,c);for(let i=0;i<3;i++)p.line([[-w/2+10,-h/2+20+i*14],[w/2-14-i*8,-h/2+20+i*14]],4,dk(c,.35));p.el(0,-h/2+5,6,6,'#c0483c');},{blur:6}),{rot:r});
   g.rect(-200,-150,2320,1300,'rgba(164,132,108,.2)');
   // right side sliver: hanging apron and hook
   g.cut(p=>{p.rr(1800,120,260,18,6,'#6b4630');p.path('M 1836 140 C 1826 240 1816 400 1822 560 L 1960 560 L 1960 140 Z','#d9c8a4');p.path('M 1900 140 L 1960 140 L 1960 560 L 1890 560 C 1910 400 1910 260 1900 140 Z','#b8a583');},{});
 }});
 // desk
 s.full({z:-260,draw:g=>{g.cut(p=>{p.rect(-200,890,2320,400,p.lg(0,890,0,1130,'#7c4f32','#9a6640'));p.rect(-200,890,2320,8,'#b57e52');for(const y of[936,1000,1076])p.line([[-200,y],[2120,y]],3,'rgba(60,30,18,.35)');for(const[x,y,h]of[[180,898,38],[480,936,64],[60,1000,76],[1790,936,64],[1880,1000,76]])p.line([[x,y],[x-8,y+h]],3,'rgba(60,30,18,.35)');},{dx:0,dy:-6,blur:20,a:.4});
   g.soft(1240,958,650,40,'#1a0c08',.6,16);
   // paper stack & flour bag on the left
   g.soft(210,928,190,16,'#1a0c08',.5,8);g.cut(p=>{const r=rng(7);for(let i=0;i<11;i++)p.at(200+r()*14-7,914-i*11,q=>{q.rect(-128,-10,256,10,i%4==2?'#e8c86a':'#efe6d2');q.rect(-128,-3,256,3,'#b9a98c');},{rot:(r()-.5)*.035});},{});
   g.at(200,790,q=>{q.cut(p=>{p.path('M -64 0 L -64 -44 Q -60 -96 -34 -110 L 34 -110 Q 60 -96 64 -44 L 64 0 Z','#8b2f2a');p.path('M 20 -110 L 34 -110 Q 60 -96 64 -44 L 64 0 L 30 0 Z','#6e2426');p.rr(-88,-128,176,30,15,'#a33b33');p.el(0,-46,34,34,'#efe6d2');p.el(0,-46,12,12,'#8b2f2a');for(let i=0;i<8;i++)p.el(Math.cos(i*.785)*23,-46+Math.sin(i*.785)*23,4.6,4.6,'#6e2426');},{});});
 }});
 // CRT ---------------------------------------------------------------
 const L=548,R=1806,T=34,B=900;const SX=668,SY=138,SWW=1018,SHH=640;
 s.layer({x:0,y:0,z:-40,box:[440,-120,2060,1060],draw:g=>{
   g.cut(p=>{p.path('M 900 880 L 1460 880 L 1530 962 L 830 962 Z',BD);p.path('M 1240 880 L 1460 880 L 1530 962 L 1270 962 Z',dk(BD,.18));p.rr(800,948,760,30,14,mix(BE,BD,.4));p.rr(800,964,760,14,7,dk(BD,.25));},{});
   // deep back hump
   g.cut(p=>{p.path(`M ${L+90} ${T+30} L ${L+170} -40 L ${R+60} -40 L ${R+150} 60 L ${R+140} 720 L ${R} ${B-60} Z`,'#a08b66');p.path(`M ${R} ${T+30} L ${R+150} 60 L ${R+140} 720 L ${R} ${B-60} Z`,'#8b7758');for(let i=0;i<9;i++)p.line([[L+250+i*104,-26],[L+310+i*104,14]],9,'#76644c');for(let i=0;i<11;i++)p.line([[R+26,160+i*42],[R+112,176+i*38]],8,'#6d5c47');},{});
   g.cut(p=>{p.path(`M ${L+36} ${T} L ${R-36} ${T} Q ${R} ${T} ${R+4} ${T+40} L ${R-8} ${B-44} Q ${R-10} ${B} ${R-54} ${B} L ${L+54} ${B} Q ${L+10} ${B} ${L+8} ${B-44} L ${L-4} ${T+40} Q ${L} ${T} ${L+36} ${T} Z`,BE);
     p.path(`M ${R-230} ${T} L ${R-36} ${T} Q ${R} ${T} ${R+4} ${T+40} L ${R-8} ${B-44} Q ${R-10} ${B} ${R-54} ${B} L ${R-360} ${B} Z`,mix(BE,BD,.5));p.path(`M ${L+36} ${T} L ${R-36} ${T} L ${R-46} ${T+16} L ${L+46} ${T+16} Z`,BL);},{blur:28,dx:12,dy:16,a:.45});
   // bezel steps
   g.rr(SX-58,SY-50,SWW+116,SHH+102,54,dk(BE,.2));g.path(`M ${SX-58+20} ${SY+SHH+34} L ${SX-20} ${SY+SHH+14} L ${SX+SWW+20} ${SY+SHH+14} L ${SX+SWW+40} ${SY+SHH+34} Q ${SX+SWW+20} ${SY+SHH+52} ${SX+SWW} ${SY+SHH+52} L ${SX} ${SY+SHH+52} Q ${SX-26} ${SY+SHH+52} ${SX-38} ${SY+SHH+34} Z`,BL);g.rr(SX-26,SY-24,SWW+52,SHH+48,44,'#4c4034');g.rr(SX-14,SY-13,SWW+28,SHH+26,38,'#1c1a1c');
   // controls
   g.rr(L+70,B-54,150,26,6,dk(BE,.28));g.text('PANE 95',L+145,B-40,22,BL,{weight:700,ls:2});for(let i=0;i<4;i++){g.rr(R-480+i*62,B-55,44,24,6,dk(BD,.22));g.rr(R-480+i*62,B-58,44,20,6,BL);}g.el(R-190,B-42,9,9,'#74c24a');g.rr(R-150,B-64,76,40,9,dk(BD,.3));g.rr(R-150,B-68,76,38,9,BL);g.path(`M ${R-122} ${B-58} a 12 12 0 1 0 20 0`,null,dk(BD,.4),4);g.line([[R-112,B-64],[R-112,B-50]],4,dk(BD,.4));
   // grime, scratches, sticker, note
   for(const[x,y,rx,ry]of[[L+40,B-120,30,70],[R-40,T+90,24,80],[L+30,T+260,14,50]])g.soft(x,y,rx,ry,'#7a5a30',.22,14);
   g.at(L+56,T+440,q=>q.cut(p=>{p.rect(-44,-46,88,92,'#f0d65c');p.path('M 44 46 L 10 46 L 44 12 Z','#cbb040');p.line([[-28,-20],[26,-22]],5,'#7a5a2a');p.line([[-28,0],[20,-2]],5,'#7a5a2a');p.line([[-28,20],[4,19]],5,'#7a5a2a');},{blur:7,dx:4,dy:6}),{rot:-.09});
   // dust on the top edge
   const r=rng(3);for(let i=0;i<70;i++){const x=L+60+r()*(R-L-120);g.el(x,T+3+r()*7,14+r()*34,3+r()*6,rgba('#f4ead4',.55));}for(const[x,w]of[[760,90],[1010,120],[1390,100],[1600,70]])g.path(`M ${x-w} ${T+8} Q ${x-w*.4} ${T-22} ${x} ${T-15} Q ${x+w*.6} ${T-20} ${x+w} ${T+8} Z`,'#d9cdb4');
 }});
 // the glorious page
 const VX=SWW,VY=SHH;
 const page=s.layer({x:SX,y:SY,z:-38,box:[0,0,VX,VY],draw:uglyStatic});
 const fx=s.layer({x:SX,y:SY,z:-37,box:[0,50,VX-40,VY],anim:true,draw:uglyFx});
 // glass
 s.layer({x:SX,y:SY,z:-36,box:[0,0,VX,VY],draw:g=>{const c=new Path2D();c.roundRect(0,0,VX,VY,30);g.clip(c,p=>{for(let y=0;y<VY;y+=6)p.rect(0,y,VX,2,'rgba(10,14,40,.09)');p.rect(0,0,VX,VY,p.rg(VX/2,VY/2,300,680,'rgba(10,10,40,0)','rgba(10,10,40,.38)'));p.path(`M 60 0 L 330 0 L 90 ${VY} L 0 ${VY} L 0 160 Z`,'rgba(255,255,255,.10)');p.path(`M 390 0 L 440 0 L 190 ${VY} L 145 ${VY} Z`,'rgba(255,255,255,.08)');});}});
 // cobwebs
 s.layer({x:0,y:0,z:-20,box:[440,-150,2120,420],draw:g=>{const web=(cx,cy,a0,a1,R0,n)=>{const c='rgba(250,246,236,.82)';const A=[...Array(n)].map((_,i)=>a0+(a1-a0)*i/(n-1));A.forEach((a,i)=>g.line([[cx,cy],[cx+Math.cos(a)*R0*(i%2?.92:1.06),cy+Math.sin(a)*R0*(i%2?.92:1.06)]],3,c));for(let k=1;k<6;k++)for(let i=0;i<n-1;i++){const r=R0*k/5.6,p=[cx+Math.cos(A[i])*r,cy+Math.sin(A[i])*r],q=[cx+Math.cos(A[i+1])*r,cy+Math.sin(A[i+1])*r],m=(A[i]+A[i+1])/2;g.curve(`M ${p[0]} ${p[1]} Q ${cx+Math.cos(m)*r*.84} ${cy+Math.sin(m)*r*.84} ${q[0]} ${q[1]}`,2.6,c);}};
    web(R-2,T+4,Math.PI*.5,Math.PI,250,6);web(L+6,T+10,.02,Math.PI*.5,130,4);}});
 // spider on its thread
 const sp=s.layer({x:R-96,y:T+120,z:-10,box:[-50,-300,50,70],anim:true,draw:(g,t)=>{g.line([[0,-300],[0,0]],2.6,'rgba(250,246,236,.85)');const k=Math.sin(t*9)*3;for(const d of[-1,1])for(let i=0;i<4;i++)g.curve(`M 0 ${12+i*3} Q ${d*24} ${-10+i*11+k} ${d*(30-i*2)} ${16+i*12}`,3.4,'#2a1c1c');g.el(0,20,17,20,'#3a2626');g.path('M 4 1 A 17 20 0 0 1 4 39 A 26 26 0 0 0 4 1','#241616');for(const d of[-1,1]){g.el(d*7,28,6,6,'#fff');g.el(d*7,30,2.6,2.6,'#111');}}});
 // moth
 const moth=s.layer({x:560,y:560,z:80,box:[-80,-80,80,80],anim:true,draw:(g,t)=>{const f=[1,.45,.8][Math.floor(t*12)%3];g.cut(p=>{for(const d of[-1,1]){p.path(`M 0 -6 C ${d*24*f} -56 ${d*66*f} -50 ${d*62*f} -16 C ${d*60*f} 4 ${d*26*f} 10 0 8 Z`,d>0?'#a89274':'#c9b48f');p.path(`M 0 4 C ${d*22*f} 6 ${d*46*f} 18 ${d*36*f} 38 C ${d*22*f} 48 ${d*6*f} 30 0 18 Z`,d>0?'#8f7a60':'#b39d7a');p.el(d*38*f,-24,7*f,7,'#5f4a3a');p.curve(`M 0 -18 q ${d*8} -18 ${d*20} -22`,3,'#4a382c');}p.el(0,2,8,24,'#5f4a3a');},{blur:8});}});
 // foreground: keyboard + mouse, cropped
 s.layer({x:0,y:0,z:240,box:[-200,880,2120,1240],draw:g=>{g.soft(1010,1090,620,40,'#1a0c08',.6,14);g.cut(p=>{p.poly([[470,984],[1500,984],[1570,1180],[400,1180]],BE);p.poly([[1180,984],[1500,984],[1570,1180],[1220,1180]],mix(BE,BD,.35));p.poly([[470,984],[1500,984],[1503,994],[467,994]],BL);for(let r=0;r<4;r++)for(let i=0;i<17;i++){const x=496-r*9+i*(58+r*1),y=1008+r*40;p.rr(x,y+5,50,30,6,dk(BD,.2));p.rr(x+1,y,48,28,6,(i*7+r*3)%11===0?'#c9b283':BL);}},{blur:20,dx:0,dy:8,a:.45});
   g.cut(p=>{p.path('M 1650 1000 C 1640 930 1760 930 1756 1000 L 1770 1180 L 1640 1180 Z',BE);p.path('M 1710 948 C 1750 950 1756 970 1756 1000 L 1770 1180 L 1720 1180 Z',mix(BE,BD,.5));p.line([[1703,950],[1703,1024]],4,dk(BD,.3));p.line([[1650,1024],[1757,1024]],4,dk(BD,.3));},{});}});
 // floppy + crumbs fg left
 s.layer({x:0,y:0,z:300,box:[-200,820,460,1240],draw:g=>{g.cut(p=>p.at(150,1070,q=>{q.rr(-120,-110,240,230,10,'#2f5a8f');q.rect(60,-110,60,230,'#274a78');q.rect(-70,-110,130,72,'#c9ccd2');q.rect(18,-100,26,52,'#2f3a4a');q.rect(-88,0,176,120,'#efe6d2');q.text('SITO',0,44,58,'#a33b33',{font:cf,weight:700});},{rot:-.16}),{blur:18});}});
 // year tag
 const lab=s.label('2009',292,418,{size:152,len:112});
 s.dust({n:70,col:'#fff0cf',a:.75,seed:14,size:3.8});s.look.vig=.36;
 s.upd=(t,t2)=>{s.cam.push=t*10;s.cam.x=-24+t*25;const k=snap(prog(t,.36,.66));lab.alpha=t>=.36?1:0;lab.sx=lab.sy=Math.max(.001,k);lab.rot=(1-prog(t,.36,.75))*-.09;
   sp.y=T+110+Math.sin(t*1.7)*34;sp.rot=Math.sin(t*2.3)*.05;moth.x=kf(t2,[[0,1760],[.6,1650],[1.2,1720],[1.92,1610]]);moth.y=815+Math.sin(t2*7)*30-t2*24;moth.rot=Math.sin(t2*5)*.35;};
 return s;}

// ============================================================ s08  "Poi, un giorno, arriva PrismaPixel."
export function s08(dur){const s=new Shot();s.bg='#dfe8ee';const TE='#1d7c7f',TL='#27a8ad';
 // wall + windows
 s.full({z:-900,draw:g=>{g.rect(-200,-150,2320,1000,g.lg(0,-100,0,850,'#e9f2f6','#fafcfc'));
   const wx=560,wy=-10,ww=1010,wh=610;g.cut(p=>p.rect(wx-22,wy-60,ww+44,wh+82,'#ffffff'),{blur:20,a:.25});const w=new Path2D();w.rect(wx,wy,ww,wh);g.clip(w,p=>{p.rect(wx,wy,ww,wh,p.lg(0,wy,0,wy+wh,'#8fc4e8','#cfe7f5'));p.glow(wx+800,40,320,'#fff6d8',.75);cloud(p,wx+190,150,1.25,'#ffffff','#e3eff7');cloud(p,wx+850,210,1.05,'#ffffff','#e3eff7');cloud(p,wx+540,90,.8,'#ffffff','#e3eff7');
     skyline(p,wx-10,wx+ww+30,wy+wh,['#b4cee2','#abc7dd','#bdd5e6'],14,{hmin:200,hmax:400,wmin:60,wmax:110,lit:'#d6e6f1',litP:.55});skyline(p,wx-20,wx+ww+30,wy+wh,['#8fb0ca','#86a8c4','#9ab8cf'],33,{hmin:110,hmax:290,wmin:64,wmax:120,lit:'#c4d9e8',litP:.5});for(let x=wx-20;x<wx+ww+40;x+=74)p.el(x+20,wy+wh+4,54,44,x%148<74?'#8fb79c':'#80aa90');
     p.path(`M ${wx+60} ${wy} L ${wx+230} ${wy} L ${wx-20} ${wy+wh} L ${wx-190} ${wy+wh} Z`,'rgba(255,255,255,.16)');p.path(`M ${wx+640} ${wy} L ${wx+730} ${wy} L ${wx+470} ${wy+wh} L ${wx+380} ${wy+wh} Z`,'rgba(255,255,255,.14)');});
   for(const k of[1/3,2/3]){g.rect(wx+ww*k-9,wy,18,wh,'#ffffff');g.rect(wx+ww*k+3,wy,6,wh,'#cdd9e0');}g.rect(wx,168,ww,14,'#ffffff');g.rect(wx,178,ww,5,'#cdd9e0');g.cut(p=>{p.rect(wx-50,wy+wh+16,ww+100,24,'#ffffff');p.rect(wx-50,wy+wh+32,ww+100,8,'#c3d0d8');},{});
   // teal band + wall seam
   g.rect(-200,690,2320,220,'#e1ebef');g.rect(-200,690,2320,12,TE);
   // right: pinned moodboard
   g.cut(p=>{p.rr(1640,70,420,330,6,'#f7f9f8');p.rr(1640,70,420,330,6,null,'#b9c7ce',8);},{});for(const[x,y,w2,h2,c]of[[1664,96,96,120,TL],[1772,96,110,70,'#e3b46e'],[1772,178,110,96,'#cd7867'],[1664,228,96,74,'#2b3f5c'],[1894,96,90,178,'#bfe3e2'],[1664,314,218,60,'#e8dcc4']])g.cut(p=>{p.rect(x,y,w2,h2,c);p.path(`M ${x+w2*.55} ${y} L ${x+w2} ${y} L ${x+w2} ${y+h2} L ${x+w2*.35} ${y+h2} Z`,rgba(dk(c,.4),.16));},{blur:6,dx:3,dy:4});
   shelf(g,1620,520,440,'#c89a68');books(g,1640,520,130,41,[TE,'#e3b46e','#cd7867','#e8edee','#2b3f5c'],88);leafPlant(g,1838,520,.62,{leaf:'#4f9a72',pot:'#ffffff',seed:4});
 }});
 // whiteboard, back desks
 s.full({z:-520,draw:g=>{
   g.cut(p=>{p.rr(-80,250,590,400,10,'#fbfdfd');p.rr(-80,250,590,400,10,null,'#a9bac4',12);p.rect(-40,650,500,14,'#8fa2ae');p.rr(380,640,60,12,4,TE);p.rr(300,642,60,10,4,'#cd7867');},{blur:20,dx:8,dy:12});
   // wireframes on it
   const k='#5b7c92';for(const[x,y]of[[-30,290],[330,290]]){}g.rr(20,300,170,300,10,null,k,5);g.rect(36,318,138,60,'#cfe7e9');g.line([[40,400],[170,400]],5,k);g.line([[40,422],[130,422]],5,k);g.rr(40,446,58,58,4,null,k,4);g.rr(112,446,58,58,4,null,k,4);g.rr(56,530,98,32,16,TL);g.curve('M 210 450 C 250 420 280 430 306 448 M 292 432 L 308 450 L 286 456',6,'#cd7867');g.rr(326,318,156,190,8,null,k,5);g.rect(326,344,156,5,k);g.rect(342,362,124,62,'#f6e0b8');for(const i of[0,1,2])g.rr(342+i*44,440,36,36,4,null,k,4);g.line([[342,494],[430,494]],5,k);for(const[x,y,c,a]of[[356,570,'#e3b46e',-.06],[430,574,'#aad7d7',.05]])g.at(x,y,q=>q.cut(p=>{p.rect(-28,-28,56,56,c);p.line([[-16,-8],[14,-8]],4,dk(c,.4));p.line([[-16,6],[4,6]],4,dk(c,.4));},{blur:6}),{rot:a});
   // floor
   g.rect(-200,850,2320,500,'#d7e0e4');
   // long white desk with drawers across the back
   g.soft(960,866,1300,26,'#28455c',.4,14);g.cut(p=>{p.rect(-200,672,2320,24,'#ffffff');p.rect(-200,696,2320,10,'#b4c2ca');p.rect(-200,706,2320,170,'#edf3f5');for(let x=-180;x<2120;x+=232){p.rr(x+8,718,216,68,5,'#fbfdfd');p.rr(x+8,794,216,74,5,'#fbfdfd');p.rect(x+150,718,74,68,'#eff5f7');p.rect(x+150,794,74,74,'#eff5f7');p.rr(x+92,744,48,10,5,TE);p.rr(x+92,822,48,10,5,TE);}},{dx:0,dy:4});
   const mon=(x,w,h,fn)=>{g.soft(x+10,674,w*.4,9,'#28455c',.4,7);g.cut(p=>{p.rect(x-16,610,32,56,'#aebcc5');p.rr(x-62,660,124,13,6,'#c7d2d8');p.rr(x-w/2,640-h,w,h,10,'#2b3f52');p.rect(x-w/2+10,650-h,w-20,h-20,'#eafafa');fn(p,x-w/2+10,650-h,w-20,h-20);},{});};
   mon(1190,290,190,(p,x,y,w,h)=>{p.rect(x,y,w,26,TE);p.rr(x+14,y+42,110,88,6,'#e3b46e');for(let i=0;i<4;i++)p.line([[x+144,y+54+i*22],[x+w-18-(i%2)*34,y+54+i*22]],8,'#a9c9cc');p.rr(x+144,y+h-32,70,20,10,TL);});
   mon(1700,270,180,(p,x,y,w,h)=>{p.rect(x,y,w,h,'#17344a');for(let i=0;i<6;i++)p.line([[x+18+(i%3)*18,y+24+i*21],[x+110+(i*37%110),y+24+i*21]],8,[TL,'#e3b46e','#e8edee','#cd7867'][i%4]);});
   pencils(g,1420,674,.9,TL);mug(g,1480,674,.8,'#ffffff',TE);mug(g,985,674,.8,'#e3b46e');books(g,1846,672,110,51,['#cd7867','#ffffff',TE,'#e3b46e'],70);
   // pendant lamps
   for(const x of[640,1130,1640])g.cut(p=>{p.line([[x,-160],[x,20]],5,'#5a7080');p.path(`M ${x-70} 74 Q ${x-60} 10 ${x} 10 Q ${x+60} 10 ${x+70} 74 Z`,TE);p.path(`M ${x+14} 11 Q ${x+60} 14 ${x+70} 74 L ${x+30} 74 Q ${x+34} 36 ${x+14} 11 Z`,dk(TE,.22));p.el(x,74,70,9,'#fff4cf');},{a:.22});
 }});
 s.full({z:-500,add:true,res:.25,draw:g=>{for(const x of[640,1130,1640])g.glow(x,100,190,'#ffeec0',.22);}});
 // plant right & stool
 s.full({z:-260,draw:g=>{leafPlant(g,1880,930,2.05,{leaf:'#4a9270',pot:'#f3f6f6',n:11,seed:15});}});
 // Pino
 const PS=1.92,pin=s.layer({x:1500,y:1236,z:20,box:[-250,-640,250,20],res:PS,sx:PS,sy:PS,anim:true,draw:(g,t)=>{const I=idle(t,4,.7);const a=dr(t,.75),d=a>0,c=dr(t,1.4167),g2=dr(t,1.8333),gr=g2>0;
   const hL=mixp(mixp([-86,-170],[-134,-400],a),[-76,-352],c),hR=mixp(mixp([90,-168],[134,-400],a),[76,-352],c);
   drawChar(g,CAST.pino,{...I,blink:(t>.2&&t<.32)||(t>1.62&&t<1.74),noShadow:true,bob:I.bob-13*a+9*c-8*g2,tilt:I.tilt+(d?-.09*a:.05)+.05*c+.05*g2,lean:-.03*a+.02*c,look:!d?[-.75,.15]:t>1.24&&t<1.42?[-.55,-.05]:[-1,gr?.05:-.1],lid:d?(gr?.1:0):.3,wide:d&&!gr,brow:d?1.0*a-.2*c:.3,browRot:d?-.18:0,mouth:gr?'grin':d?'o':'flat',mw:gr?1+.25*g2:1.25+.35*a-.2*c,mbob:d?-5*a-3*g2:0,
     armL:{h:hL,hand:d?'open':'mitt',rot:d?-1.75+.3*c:undefined,len:c?84:92,bend:a>.5?1:-1},armR:{h:hR,hand:d?'open':'mitt',rot:d?-1.4-.3*c:undefined,len:c?84:94,bend:a>.5?-1:1}});}});
 const CX=378,CY=500;
 const beam=s.layer({x:0,y:0,z:38,add:true,box:[40,240,720,860],anim:true,res:.5,draw:(g,t)=>{const k=clamp(outCubic(prog(t,.45,.7)));if(k<=0)return;const hx=488,hy=742;g.poly([[hx-24,hy],[hx+24,hy],[CX+250*k,hy-60],[CX-250*k,hy-60]],g.lg(0,hy,0,hy-70,rgba(TL,.75*k),rgba(TL,.12*k)));g.glow(hx,hy,120*k,'#53cacc',.7);g.glow(CX,CY,390*k,'#35adb2',.24);}});
 // Prisma
 const QS=1.96,prX=905,prY=1206;const HL=t=>{const k=prog(t,.12,.42),q=ease(k);return[[-92,-160],[-150,-330],[-214,-206]].reduce((o,p,i)=>{const b=[(1-q)*(1-q),2*q*(1-q),q*q][i];return[o[0]+p[0]*b,o[1]+p[1]*b];},[0,0]);};
 const pri=s.layer({x:prX,y:prY,z:40,box:[-280,-640,240,20],res:QS,sx:QS,sy:QS,anim:true,draw:(g,t)=>{const I=idle(t,1,.7);const up=prog(t,.12,.42),c=t>=.55,pt=dr(t,1.5833);const nod=dr(t,1.0),bk=dr(t,1.3333);
   drawChar(g,CAST.prisma,{...I,noShadow:true,bob:I.bob-(c?7*snap(prog(t,.55,.8)):0),tilt:I.tilt+(c?-.07:.05)+.1*nod-.12*bk,lean:-.025*up,look:t<.3?[.1,.1]:t<1?[-.95,.1]:t<1.33?[.95,.05]:t<1.4?[.1,.1]:t<2?[-.95,.1]:[.1,.05],blink:t>1.95&&t<2.1,lid:.1,brow:c?.9:.3,browUpR:c?6:0,mouth:c?'grin':'smile',
     armL:{h:HL(t),hand:up>.2?'open':'mitt',len:100,bend:-1,rot:up>.6?3.5:undefined,flip:up>.6},armR:{h:mixp(c?[78,-196]:[92,-170],[-34,-268],pt),hand:pt>.5?'point':c?'fist':'mitt',rot:pt>.5?3.42:c?2.6:undefined,len:86,bend:pt>.5?-1:1,flip:pt>.5}});}});
 // hologram beam + card
 const card=s.layer({x:CX,y:CY,z:70,box:[-330,-260,330,260],draw:g=>{g.cut(p=>{p.rr(-272,-190,544,380,24,'#ffffff');},{blur:44,dx:0,dy:0,a:.95,col:TL});const c=new Path2D();c.roundRect(-272,-190,544,380,24);g.clip(c,p=>{p.rect(-272,-190,544,380,'#fffaf0');
     const ph=new Path2D();ph.rect(-272,-156,544,176);p.clip(ph,q=>{q.rect(-272,-156,544,176,q.lg(0,-156,0,20,'#5a2f1c','#a8643a'));q.glow(-150,-130,190,'#ffcf7a',.75);q.glow(210,-110,120,'#ffb45a',.35);for(const[x,y,r]of[[-210,-120,14],[120,-130,18],[232,-70,12],[-60,-140,9]])q.el(x,y,r,r,'rgba(255,226,160,.22)');breadArt(q,0,-26,.86);});
     p.rect(-272,-190,544,34,TE);for(const[i,k]of[[0,'#fff'],[1,'#abe1e1'],[2,'#e3b46e']])p.el(-246+i*24,-173,7,7,k);p.rr(-150,-181,300,17,8,'rgba(255,255,255,.28)');
     p.text('FORNO DA PINO',0,58,58,'#4a2414',{font:'Lora',weight:700,ls:-.5});
     for(let i=0;i<5;i++){const x=-232+i*40,y=133;p.poly([...Array(10)].map((_,j)=>{const a=-Math.PI/2+j*Math.PI/5,r=j%2?8.4:19;return[x+Math.cos(a)*r,y+Math.sin(a)*r];}),'#f2a92c');}
     p.rr(-36,100,282,66,33,TE);p.rr(-36,100,282,58,29,'#1c9297');p.text('Ordina ora',105,131,42,'#fff',{weight:700});});
   g.rr(-272,-190,544,380,24,null,'rgba(140,240,240,.9)',5);}});
 const sparks=s.layer({x:CX,y:CY,z:90,box:[-420,-330,420,330],anim:true,res:.7,draw:(g,t)=>{const k=prog(t,.52,1.0);const st=(x,y,r,c)=>g.path(`M ${x} ${y-r} Q ${x} ${y} ${x+r} ${y} Q ${x} ${y} ${x} ${y+r} Q ${x} ${y} ${x-r} ${y} Q ${x} ${y} ${x} ${y-r} Z`,c);const R=rng(2);if(k>0&&k<1)for(let i=0;i<16;i++){const a=i/16*6.28+R()*.3,d=250+outCubic(k)*(60+R()*70);g.el(Math.cos(a)*d*1.05,Math.sin(a)*d*.75,(5+R()*8)*(1-k),(5+R()*8)*(1-k),i%2?TL:'#ffd977');}
    if(t>.7)[[-306,-190,1],[302,-120,2.4],[-300,150,4],[296,196,5.5]].forEach(([x,y,p])=>st(x,y,14+16*Math.abs(Math.sin(t*3+p)),'#ffffff'));}});
 // foreground desk
 s.full({z:260,box:[-200,860,2120,1260],draw:g=>{g.cut(p=>{p.rect(-200,1010,2320,40,'#ffffff');p.rect(-200,1034,2320,200,'#c6d3da');p.rect(-200,1034,2320,8,'#9fb1bb');},{dx:0,dy:-8,blur:24,a:.3});
   // swatches fan, tablet, mug, pencil pot
   g.soft(230,1022,150,10,'#28455c',.4,8);g.cut(p=>{[TE,TL,'#bfe3e2','#e3b46e','#cd7867','#8c3b4a'].forEach((c,i)=>p.at(120,1024,q=>{q.rr(0,-26,190,46,5,'#fff');q.rr(6,-22,136,38,3,c);},{rot:-.62+i*.13}));},{blur:8});
   mug(g,1730,1026,1.35,TE,'#fff');pencils(g,1850,1024,1.45,'#ffffff');
   g.soft(1240,1030,190,10,'#28455c',.45,8);g.cut(p=>{p.path('M 1118 1016 L 1132 884 Q 1134 868 1150 868 L 1326 868 Q 1342 868 1344 884 L 1358 1016 Z','#33495e');p.path('M 1262 868 L 1326 868 Q 1342 868 1344 884 L 1358 1016 L 1290 1016 Z','#283b4e');p.rr(1100,1012,276,14,7,'#8fa2ae');p.rr(1100,1020,276,6,3,'#6d808d');},{});}});
 s.label('prismapixel',384,132,{size:102,col:'#1a1714',len:150,z:80});
 s.dust({n:44,col:'#ffffff',a:.9,seed:22});s.look.vig=.22;
 s.upd=(t,t2)=>{s.cam.push=t*26;s.cam.x=-10+t*9;const k=snap(prog(t,.5,.82));card.alpha=t>=.5?1:0;card.sx=card.sy=Math.max(.001,k);card.rot=(1-prog(t,.5,.95))*.12+Math.sin(t*1.6)*.012;card.y=CY+(1-ease(prog(t,.5,.8)))*170+Math.sin(t*2.4)*6;card.x=CX+(1-ease(prog(t,.5,.8)))*110;sparks.y=CY;};
 return s;}
