// Shared by the two styles: timeline, word-synced context, subtitles. story.json is written by prepara.py, never by hand.
import {W,H,Q,FPS,clamp,kf} from './engine.js';
export const story=await (await fetch('story.json',{cache:'no-store'})).json();
export const TL=story.shots;                                     // {mod,fn,frames,tr,arg,parole,voci}
export const start=i=>TL.slice(0,i).reduce((a,b)=>a+b.frames,0);
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
/* ctx = second argument of every shot function: fn(dur, ctx)
   ctx.a('baffi')        seconds (in this shot) at which that word is spoken; ctx.a('baffi',1) = its 2nd occurrence; missing word -> throws, so a rewrite of the script cannot silently break the sync
   ctx.bocca(t,'M')      0..1.2 loudness of that speaker at time t: feed it to the mouth
   ctx.parla(t,'M')      true while that speaker is talking        ctx.arg = free object from film.json */
export function context(i){const s=TL[i];return{dur:s.frames/FPS,arg:s.arg||{},parole:s.parole,
  a(w,n=0){const k=s.parole.filter(p=>plain(p[0]).startsWith(plain(w))||p[0].split(/['’]/).slice(1).some(q=>plain(q).startsWith(plain(w))))[n];if(!k)throw new Error(`piano ${i+1} (${s.fn}): la parola "${w}" non è nel testo`);return k[1];},
  bocca(t,v){let m=0;for(const e of s.voci||[]){if(v&&e.v!==v)continue;const k=(t-e.t)*FPS,a=Math.floor(k),f=k-a;if(a>=0&&a<e.env.length)m=Math.max(m,e.env[a]*(1-f)+(e.env[a+1]||0)*f);}return m;},
  parla(t,v){return(s.voci||[]).some(e=>(!v||e.v===v)&&t>=e.t&&t<e.t+e.env.length/FPS);}};}
/* one shot at a time; the previous one is kept only for a dissolve */
const cache={};export async function get(i,keep=[]){if(!cache[i]){for(const k in cache)if(!keep.includes(+k)){free(cache[k]);delete cache[k];}const mod=await import('./scene/'+TL[i].mod+'.js');if(!mod[TL[i].fn])throw new Error(`scene/${TL[i].mod}.js non esporta ${TL[i].fn}`);cache[i]=mod[TL[i].fn](TL[i].frames/FPS,context(i));}return cache[i];}
function free(s){for(const L of s.layers){L.tex?.dispose();L.mat?.dispose();L.mesh?.geometry?.dispose();if(L.cv)L.cv.width=L.cv.height=0;}}
// subtitles. ritagli: cream grotesque, dark halo. leggenda: yellow Jost, thick black outline
const SUB={ritagli:{font:'800 62px "Inter Display"',lh:70,y:V=>V?1440:985,fill:'#fbf6ea',line:'#141a2e',lw:13,off:'#d9d2c4'},leggenda:{font:'800 80px Jost',lh:84,y:()=>1480,fill:'#dba51b',line:'#0c0a08',lw:17,off:'#a99a78'}};
export function caption(cx,T){const S=SUB[story.stile];for(const c of story.captions){const d=T-c.t;if(d<0||T>=c.e)continue;const k=clamp((d*FPS+1)/4);cx.save();cx.scale(Q,Q);cx.font=S.font;cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.wordSpacing='7px';const L=c.x.split('\n');L.forEach((s,i)=>{const y=(story.subY||S.y(H>W))+(i-(L.length-1)/2)*S.lh;cx.globalAlpha=.25+.75*k;cx.strokeStyle=S.line;cx.lineWidth=S.lw;cx.strokeText(s,W/2,y+3);cx.fillStyle=k<1?S.off:S.fill;cx.fillText(s,W/2,y);});cx.restore();}}
export function mount(draw){const cc=document.createElement('canvas');cc.width=W*Q;cc.height=H*Q;const cx=cc.getContext('2d'),gl=document.getElementById('c');
  window.TL=TL;window.frame=async(i,f)=>{await draw(i,f,(start(i)+f)/FPS,cx,gl);if(!window.NOCAP)caption(cx,(start(i)+f)/FPS);return 1;};window.grab=q=>cc.toDataURL('image/jpeg',q||.95).slice(23);window.ready=1;}
