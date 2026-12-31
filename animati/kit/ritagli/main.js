import {Stage,FPS} from './engine.js';import {TL,story,start,get,mount} from './comune.js';
const st=new Stage(document.getElementById('c'));
await Promise.all(['700 40px "Inter Display"','800 40px "Inter Display"','900 40px "Fraunces"','700 40px "Outfit"',...(story.font||[])].map(f=>document.fonts.load(f,'Aà').catch(()=>0)));
// plain cuts; tr:{type:'dissolve',n:8} = cross-dissolve from the previous shot (only for a jump in time or place)
mount(async(i,f,T,cx,gl)=>{const d=TL[i].tr?.type==='dissolve'?(TL[i].tr.n||8):0;cx.globalAlpha=1;
  if(f<d&&i){const p=await get(i-1,[i]),pf=TL[i-1].frames+f;st.render(p,pf/FPS,pf,T);cx.drawImage(gl,0,0);const s=await get(i,[i-1]);st.render(s,f/FPS,f,T);cx.globalAlpha=(f+1)/(d+1);}
  else st.render(await get(i),f/FPS,f,T);cx.drawImage(gl,0,0);cx.globalAlpha=1;});
