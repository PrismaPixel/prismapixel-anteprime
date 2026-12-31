// Paper-cutout 2.5D engine on three.js. All art is drawn by code. Author in SCREEN pixels, y down: 1080x1920 (9:16) or 1920x1080 (16:9).
import * as THREE from './node_modules/three/build/three.module.js';
export { THREE };
const QS=new URLSearchParams(location.search);
export const V=QS.get('f')!=='16x9';                 // verticale 9:16 (predefinito) oppure 16:9
export const W=V?1080:1920,H=V?1920:1080,D=2000,FPS=24;
export const Q=+(QS.get('q')||1);                     // 1 = finale, .5 = bozza: cambia solo la risoluzione, mai il disegno
// ---------- math / easing
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const prog=(t,a,b)=>clamp((t-a)/(b-a));
export const ease=k=>k*k*(3-2*k);
export const outCubic=k=>1-Math.pow(1-k,3);
export const inCubic=k=>k*k*k;
export const outBack=(k,s=1.9)=>k<=0?0:k>=1?1:1+(s+1)*Math.pow(k-1,3)+s*Math.pow(k-1,2);
// keyframes: kf(t,[[t0,v0],[t1,v1],...],easeFn) — v number or array
export function kf(t,ks,e=ease){if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const k=e(prog(t,ks[i-1][0],ks[i][0])),a=ks[i-1][1],b=ks[i][1];return Array.isArray(a)?a.map((v,j)=>lerp(v,b[j],k)):lerp(a,b,k);}return ks[ks.length-1][1];}
export function rng(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// ---------- colour
const hx=c=>{c=c.replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.slice(i,i+2),16));};
export const mix=(a,b,k)=>{const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],k)).toString(16).padStart(2,'0')).join('');};
export const dk=(c,k=.18)=>mix(c,'#0b1026',k);   // cool darken (the reference shades toward navy, never black)
export const lt=(c,k=.18)=>mix(c,'#fff3d6',k);   // warm lighten
export const rgba=(c,a)=>{const v=hx(c);return`rgba(${v[0]},${v[1]},${v[2]},${a})`;};
// ---------- drawing pen (wraps canvas2d)
export class Pen{
  constructor(ctx,cv){this.c=ctx;this.cv=cv;}
  // vertical / any linear gradient
  lg(x0,y0,x1,y1,...cs){const g=this.c.createLinearGradient(x0,y0,x1,y1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g;}
  rg(x,y,r0,r1,...cs){const g=this.c.createRadialGradient(x,y,r0,x,y,r1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g;}
  _f(p,f,s,w){const c=this.c;if(f){c.fillStyle=f;c.fill(p);}if(s){c.strokeStyle=s;c.lineWidth=w||3;c.lineJoin='round';c.lineCap='round';c.stroke(p);}return p;}
  path(d,f,s,w){return this._f(d instanceof Path2D?d:new Path2D(d),f,s,w);}
  poly(pts,f,s,w){const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return this._f(p,f,s,w);}
  // smooth closed blob through points
  blob(pts,f,s,w){const p=new Path2D(),n=pts.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let q=m(pts[n-1],pts[0]);p.moveTo(...q);for(let i=0;i<n;i++){q=m(pts[i],pts[(i+1)%n]);p.quadraticCurveTo(pts[i][0],pts[i][1],q[0],q[1]);}p.closePath();return this._f(p,f,s,w);}
  rect(x,y,w,h,f,s,lw){const p=new Path2D();p.rect(x,y,w,h);return this._f(p,f,s,lw);}
  rr(x,y,w,h,r,f,s,lw){const p=new Path2D();p.roundRect(x,y,w,h,r);return this._f(p,f,s,lw);}
  el(x,y,rx,ry,f,rot=0,s,lw){const p=new Path2D();p.ellipse(x,y,rx,ry??rx,rot,0,7);return this._f(p,f,s,lw);}
  line(pts,w,col,cap='round'){const c=this.c;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=w;c.strokeStyle=col;c.lineCap=cap;c.lineJoin='round';c.stroke();}
  curve(d,w,col,cap='round'){const c=this.c;c.lineWidth=w;c.strokeStyle=col;c.lineCap=cap;c.lineJoin='round';c.stroke(new Path2D(d));}
  // brush-like tapered stroke along quadratic a->b->c (thick in the middle/end) : brows, mouths, folds
  taper(a,b,q,w0,w1,w2,col){const L=[],R=[],N=18;for(let i=0;i<=N;i++){const t=i/N,u=1-t,x=u*u*a[0]+2*u*t*b[0]+t*t*q[0],y=u*u*a[1]+2*u*t*b[1]+t*t*q[1];let dx=2*u*(b[0]-a[0])+2*t*(q[0]-b[0]),dy=2*u*(b[1]-a[1])+2*t*(q[1]-b[1]);const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=(u*u*w0+2*u*t*w1+t*t*w2)/2;L.push([x-dy*w,y+dx*w]);R.unshift([x+dy*w,y-dx*w]);}return this.poly(L.concat(R),col);}
  text(s,x,y,size,col,{font='Inter Display',weight=700,align='center',rot=0,ls=0}={}){const c=this.c;c.save();c.translate(x,y);c.rotate(rot);c.font=`${weight} ${size}px "${font}"`;c.letterSpacing=ls+'px';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,0,0);c.restore();}
  clip(p,fn){this.c.save();this.c.clip(p);fn(this);this.c.restore();}
  at(x,y,fn,{rot=0,s=1,sx,sy,a=1}={}){const c=this.c;c.save();c.translate(x,y);c.rotate(rot);c.scale(sx??s,sy??s);c.globalAlpha*=a;fn(this);c.restore();}
  // PAPER CUT: draw a group to its own sheet and drop it with a soft shadow. Core of the look: use for every overlapping object.
  cut(fn,{blur=14,dx=6,dy=8,a=.28,col='#0a1024'}={}){const c=this.c,m=c.getTransform(),o=document.createElement('canvas');o.width=this.cv.width;o.height=this.cv.height;const oc=o.getContext('2d');oc.setTransform(m);const k=Math.hypot(m.a,m.b);fn(new Pen(oc,o));c.save();c.setTransform(1,0,0,1,0,0);c.shadowColor=rgba(col,a);c.shadowBlur=blur*k;c.shadowOffsetX=dx*k;c.shadowOffsetY=dy*k;c.drawImage(o,0,0);c.restore();}
  // blurred contact shadow / glow ellipse
  soft(x,y,rx,ry,col,a=.35,blur=12){const c=this.c;c.save();c.filter=`blur(${blur*Math.hypot(c.getTransform().a,c.getTransform().b)}px)`;this.el(x,y,rx,ry,rgba(col,a));c.restore();}
  glow(x,y,r,col,a=.8){const c=this.c;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.35,rgba(col,a*.35));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}
}
// ---------- three
THREE.ColorManagement.enabled=false;
const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS=`uniform sampler2D map;uniform float op;uniform vec3 tint;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv);gl_FragColor=vec4(c.rgb*tint,c.a)*op;}`;
export class Layer{
  constructor(sc,o){Object.assign(this,{x:W/2,y:H/2,z:0,rot:0,sx:1,sy:1,alpha:1,res:1,blur:0,anim:false,add:false},o);this.res*=Q;
    const b=this.box;this.w=b[2]-b[0];this.h=b[3]-b[1];this.cv=document.createElement('canvas');this.cv.width=Math.ceil(this.w*this.res);this.cv.height=Math.ceil(this.h*this.res);
    this.ctx=this.cv.getContext('2d');this.pen=new Pen(this.ctx,this.cv);
    this.tex=new THREE.CanvasTexture(this.cv);this.tex.premultiplyAlpha=true;this.tex.generateMipmaps=!this.anim;this.tex.minFilter=this.anim?THREE.LinearFilter:THREE.LinearMipmapLinearFilter;this.tex.anisotropy=1;
    this.mat=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{map:{value:this.tex},op:{value:1},tint:{value:new THREE.Color(1,1,1)}},transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:this.add?THREE.OneFactor:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide});
    const g=new THREE.PlaneGeometry(this.w,this.h);g.translate((b[0]+b[2])/2,-(b[1]+b[3])/2,0);
    this.mesh=new THREE.Mesh(g,this.mat);this.mesh.frustumCulled=false;sc.scene.add(this.mesh);this.mesh.renderOrder=sc.layers.length+(this.order||0)*1000;sc.layers.push(this);
    if(!this.anim)this.redraw(0);}
  redraw(t){const c=this.ctx,b=this.box;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.cv.width,this.cv.height);c.setTransform(this.res,0,0,this.res,-b[0]*this.res,-b[1]*this.res);
    this.draw(this.pen,t);if(this.blur){const o=document.createElement('canvas');o.width=this.cv.width;o.height=this.cv.height;o.getContext('2d').drawImage(this.cv,0,0);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,o.width,o.height);c.filter=`blur(${this.blur*this.res}px)`;c.drawImage(o,0,0);c.filter='none';}
    this.tex.needsUpdate=true;}
  sync(){const k=(D-this.z)/D,m=this.mesh;m.position.set((this.x-W/2)*k,(H/2-this.y)*k,this.z);m.scale.set(this.sx*k,this.sy*k,1);m.rotation.z=-this.rot;m.visible=this.alpha>.002;this.mat.uniforms.op.value=this.alpha;}
}
export class Shot{
  constructor(){this.scene=new THREE.Scene();this.layers=[];this.cam={x:0,y:0,push:0,zoom:1,rot:0};this.look={vig:.34,grain:.034,tint:[1,1,1],lift:.0,flash:0};this.bg='#000';this.upd=()=>{};}
  /* layer({x,y,z,box:[x0,y0,x1,y1],draw(pen,t),res,blur,anim,add,order})
     x,y = screen position of the layer's local origin; box = local extents of the drawing; z<0 is farther (parallax), z>0 nearer.
     A layer looks exactly as authored when the camera is at rest, whatever its z. Draw backgrounds ~150px past the frame.
     Paint order = insertion order (or `order`). anim:true => redrawn every 2nd frame ("on twos", 12fps) with draw(pen,t). */
  layer(o){return new Layer(this,o);}
  full(o){return this.layer({x:0,y:0,box:[-200,-150,W+200,H+150],...o});}   // full-frame plate in screen coords
  // slow floating paper dust/snow specks: present in nearly every reference shot
  dust({n=V?54:46,col='#ffffff',seed=5,size=3.2,speed=1,a=.75}={}){const r=rng(seed),ps=[...Array(n)].map(()=>({x:r()*(W+180)-90,y:r()*(H+160)-80,s:size*(.45+r()*1.0),vx:(r()-.5)*22,vy:-(4+r()*16),p:r()*6.28,a:a*(.35+r()*.65)}));
    const L=this.full({anim:true,every:1,res:.5,draw:(g,t)=>{for(const p of ps){const x=p.x+(p.vx*t+Math.sin(t*.9+p.p)*10)*speed,y=((p.y+p.vy*t*speed+80)%(H+160)+H+160)%(H+160)-80;g.el(x,y,p.s,p.s,rgba(col,p.a*(.7+.3*Math.sin(t*2+p.p))));}}});return L;}
  /* name label in the reference's exact manner: lowercase bold grotesque + curled arrow; no box. (x,y)=text centre; arrow: 'right' | 'left' | 'giu' (points straight down at dx*size from the text centre) */
  label(text,x,y,{size=clamp(620/(text.length*.56),104,168),col='#f7f3ea',arrow='right',z=60,len=150,dx=1.5}={}){const w=text.length*size*.56;const d=arrow==='right'?1:-1;
    return this.layer({x,y,z,box:[-w/2-260,-size,w/2+260,size*2.2],draw:g=>g.cut(p=>{p.text(text,0,0,size,col,{weight:700,ls:-1.5});
      if(arrow==='giu'){const x=dx*size,y0=size*.6,y1=y0+len;p.curve(`M ${x-size*.42} ${y0} C ${x-size*.5} ${y0+len*.55} ${x-size*.06} ${y0+len*.3} ${x} ${y1}`,size*.075,col);p.poly([[x+size*.03,y1+size*.36],[x-size*.17,y1-size*.04],[x+size*.18,y1-size*.07]],col);return;}
      const ax=d*w*.18,ay=size*.62;p.curve(`M ${ax} ${ay} C ${ax+d*4} ${ay+size*.55} ${ax+d*len*.45} ${ay+size*.66} ${ax+d*len} ${ay+size*.62}`,size*.075,col);
      const hx=ax+d*(len+size*.36),hy=ay+size*.6;p.poly([[hx,hy],[hx-d*size*.42,hy-size*.17],[hx-d*size*.42,hy+size*.17]],col);},{blur:8,dx:2,dy:3,a:.25})});}
  update(t,f){ // t seconds in shot, f = frame index in shot
    const t2=Math.floor(f/2)*2/FPS; this.t2=t2; this.upd(t,t2);
    for(const L of this.layers){if(L.anim&&(L.every===1||f%2===0||L._last===undefined||Math.floor(L._last/2)!==Math.floor(f/2))&&L.alpha>.002){L.redraw(L.every===1?t:t2);L._last=f;}L.sync();}}
}
// paper: fibre + uneven print, computed ONCE per run into a texture (was recomputed for every pixel of every frame)
const PAP=`varying vec2 vUv;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=vUv*vec2(${W}.,${H}.);float fib=n(p*vec2(.035,.5))*.5+n(p*vec2(.5,.035)+7.)*.5,blot=n(p*.006+3.);
 float m=(1.+(fib-.5)*.008)*(1.+(blot-.5)*.05);vec2 q=vUv-.5;float v=smoothstep(.28,.95,length(q*vec2(1.05,1.))*1.25);gl_FragColor=vec4((m-.96)/.08,v,0.,1.);}`;
const PFS=`uniform sampler2D map,pap;uniform float vig,grain,time,flash,q;uniform vec3 tint;varying vec2 vUv;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 px=vec2(1./${W}.,1./${H}.);vec3 c=texture2D(map,vUv).rgb*.5;
 c+=(texture2D(map,vUv+px*vec2(.9,0)).rgb+texture2D(map,vUv-px*vec2(.9,0)).rgb+texture2D(map,vUv+px*vec2(0,.9)).rgb+texture2D(map,vUv-px*vec2(0,.9)).rgb)*.125;
 vec2 p=vUv*vec2(${W}.,${H}.);vec2 k=texture2D(pap,vUv).rg;c*=k.r*.08+.96;
 c+=(h(p+floor(time*12.)*17.13)-.5)*grain;                                                    // grain on twos
 c*=1.-k.g*vig;
 c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.95); c=c*.965+.014; c*=tint; c=mix(c,vec3(1.),flash);
 gl_FragColor=vec4(c,1.);}`;
export class Stage{
  constructor(canvas){this.r=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});this.r.setSize(W*Q,H*Q,false);this.r.outputColorSpace=THREE.LinearSRGBColorSpace;
    this.rt=new THREE.WebGLRenderTarget(W*Q,H*Q);this.cam=new THREE.PerspectiveCamera(2*Math.atan(H/2/D)*180/Math.PI,W/H,10,20000);
    this.pm=new THREE.ShaderMaterial({vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:PFS,uniforms:{map:{value:this.rt.texture},pap:{value:null},vig:{value:.3},grain:{value:.05},time:{value:0},flash:{value:0},tint:{value:new THREE.Vector3(1,1,1)}},depthTest:false});
    this.ps=new THREE.Scene();this.ps.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.pm));this.oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    const pr=new THREE.WebGLRenderTarget(W*Q,H*Q),ss=new THREE.Scene();ss.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:this.pm.vertexShader,fragmentShader:PAP,depthTest:false})));this.r.setRenderTarget(pr);this.r.render(ss,this.oc);this.r.setRenderTarget(null);this.pm.uniforms.pap.value=pr.texture;}
  render(shot,t,f,T,over){shot.update(t,f);const c=shot.cam,k=this.cam;k.position.set(c.x,-c.y,D-c.push);k.rotation.z=c.rot;k.zoom=c.zoom;k.updateProjectionMatrix();
    this.r.setRenderTarget(this.rt);this.r.setClearColor(shot.bg,1);this.r.clear();this.r.render(shot.scene,k);this.r.setRenderTarget(null);
    const u=this.pm.uniforms,l=shot.look;u.vig.value=l.vig;u.grain.value=l.grain;u.time.value=T;u.flash.value=l.flash;u.tint.value.set(...l.tint);this.r.render(this.ps,this.oc);}
}
