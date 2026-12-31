import {Stage,FPS,W,H,Q,clamp} from './engine.js';import {TL,start,get,mount} from './comune.js';
const st=new Stage(document.getElementById('c'));
await Promise.all(['800 40px Jost','900 40px "Noto Serif CJK JP"','700 40px "Inter Display"'].map(f=>document.fonts.load(f,'Aà').catch(()=>0)));
// A transition is ONE bell-shaped move spread over both shots: accelerate out of the old picture, land in the new one. The swap happens at peak speed, hidden by the blur.
function trans(i,f){const o={cx:0,cy:0,sx:0,sy:0,scl:1,bx:0,by:0,zb:0};const go=(tr,k,dir)=>{ // k 0..1 closeness to the swap, dir -1 leaving, +1 arriving
    if(!tr||tr.type==='cut'||k<=0)return;const e=k*k*k,v=3*k*k/((tr.n||14)/2);
    if(tr.type==='whip'){o.cx+=dir*-(tr.dx||0)*e*430;o.cy+=dir*-(tr.dy||0)*e*470;o.bx+=(tr.dx||0)*v*1.05;o.by+=(tr.dy||0)*v*1.05;o.post={dx:tr.dx||0,dy:tr.dy||0};}
    if(tr.type==='zoom'){const s=tr.s||1;o.scl*=dir<0?1+e*1.3*s:1/(1+e*.55*s)*1.0;o.zb+=(dir<0?.35:.75)*k*k*s;}};
  const n=TL[i].frames,a=TL[i].tr,b=TL[i+1]?.tr;if(a){const h=(a.n||14)/2;go(a,clamp(1-(f+.5)/h),1);}if(b){const h=(b.n||14)/2;go(b,clamp(1-(n-f-.5)/h),-1);}return o;}
// a dark, out-of-focus post (or beam) sweeps across the lens on the 6 frames around the swap, like the pillar in the reference
function post(cx,i,f){const n=TL[i].frames,a=TL[i].tr,b=TL[i+1]?.tr;let tr,q;if(a?.type==='whip'&&f<4){tr=a;q=f+.5;}else if(b?.type==='whip'&&n-f<=4){tr=b;q=f-n+.5;}else return;const hz=!!tr.dx,L=hz?W:H,d=hz?tr.dx:tr.dy,c=L/2-d*q*L*.27,w=L*.62;const g=hz?cx.createLinearGradient(c-w,0,c+w,0):cx.createLinearGradient(0,c-w,0,c+w);
  for(const[p,al]of[[0,0],[.22,.55],[.36,.97],[.64,.97],[.78,.55],[1,0]])g.addColorStop(p,`rgba(12,15,30,${al})`);cx.save();cx.scale(Q,Q);cx.globalAlpha=1;cx.fillStyle=g;cx.fillRect(0,0,W,H);cx.restore();}
mount(async(i,f,T,cx,gl)=>{st.render(await get(i),f/FPS,f,T,trans(i,f));cx.globalAlpha=1;cx.drawImage(gl,0,0);post(cx,i,f);});
