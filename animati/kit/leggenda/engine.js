// INK-AND-PAINT engine on three.js for vertical 1080x1920, 24fps, everything ON ONES. All art is drawn by code. Author in SCREEN pixels (y down).
import * as THREE from './node_modules/three/build/three.module.js';
export { THREE };
export const W=1080,H=1920,D=2200,FPS=24;
export const Q=+(new URLSearchParams(location.search).get('q')||1);   // 1 = finale, .5 = bozza: cambia solo la risoluzione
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
export const INK='#0b0a10';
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
  P(d){return d instanceof Path2D?d:new Path2D(d);}
  /* INK LINE with a hand-made thick/thin: two offset strokes. w ~ 4-7 on a full-height figure, 7-11 on a close-up. */
  ink(d,w=5,col=INK){const c=this.c,p=this.P(d);c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w*.72;c.stroke(p);c.translate(w*.22,w*.2);c.lineWidth=w*.62;c.stroke(p);c.restore();return p;}
  /* CEL: flat base + HARD-EDGED shade shapes clipped inside + inner lines + ink outline + rim light.
     cel(path, base, {sh:[[path,colour],...] , lines:[path|[path,w],...], w, rim:{col,dx,dy,a}, fn(pen) drawn clipped before the outline, ink:false to skip outline}) */
  cel(d,base,{sh=[],lines=[],w=5,rim,fn,ink=true,col=INK}={}){const p=this.P(d),c=this.c;c.fillStyle=base;c.fill(p);
    this.clip(p,g=>{for(const[q,k]of sh){c.fillStyle=k;c.fill(g.P(q));}fn?.(g);if(rim)g.rim(p,rim);for(const l of lines)Array.isArray(l)?g.ink(l[0],l[1],l[2]||col):g.ink(l,w*.6,col);});
    if(ink)this.ink(p,w,col);return p;}
  // rim light: thin band on the side the light comes from (dx,dy = direction the band is pushed INTO the shape)
  rim(d,{col='#ff9a5c',dx=9,dy=3,a=1}={}){const c=this.c,p=this.P(d),big=new Path2D();big.rect(-9e3,-9e3,18e3,18e3);big.addPath(p,new DOMMatrix([1,0,0,1,dx,dy]));c.save();c.clip(p);c.globalAlpha*=a;c.fillStyle=col;c.fill(big,'evenodd');c.restore();}
  // short random dashes: cloth texture, ground scuffs. box=[x0,y0,x1,y1] in local coords, clipped to path if given
  ticks(d,[x0,y0,x1,y1],{n=30,seed=3,len=14,w=3,col=INK,ang=1.2,spread=.7,a=.85}={}){const r=rng(seed);const f=g=>{for(let i=0;i<n;i++){const x=lerp(x0,x1,r()),y=lerp(y0,y1,r()),q=ang+(r()-.5)*spread*2,l=len*(.4+r()*.8);g.line([[x,y],[x+Math.cos(q)*l,y+Math.sin(q)*l]],w*(.6+r()*.6),rgba(col,a));}};d?this.clip(this.P(d),f):f(this);}
  // white paint specks that live in every solid-black mass (hair, dark armour)
  specks(d,[x0,y0,x1,y1],{n=60,seed=5,col='#dfe4f2',size=1.7,a=.8}={}){const r=rng(seed);this.clip(this.P(d),g=>{for(let i=0;i<n;i++)g.el(lerp(x0,x1,r()),lerp(y0,y1,r()),size*(.4+r()),size*(.4+r()*.8),rgba(col,a*(.3+r()*.7)));});}
  // painted background texture: many translucent brush strokes of nearby hues inside a box (optionally clipped)
  brush([x0,y0,x1,y1],cols,{n=260,len=160,w=26,ang=0,spread=.12,a=.16,seed=1,clip}={}){const r=rng(seed);const f=g=>{for(let i=0;i<n;i++){const x=lerp(x0,x1,r()),y=lerp(y0,y1,r()),q=ang+(r()-.5)*2*spread,l=len*(.3+r()),W2=w*(.25+r());g.line([[x-Math.cos(q)*l/2,y-Math.sin(q)*l/2],[x+Math.cos(q)*l/2,y+Math.sin(q)*l/2]],W2,rgba(cols[Math.floor(r()*cols.length)],a*(.4+r()*.8)),r()<.5?'round':'butt');}};clip?this.clip(this.P(clip),f):f(this);}
  // painted timber wall: planks + grain. dir 'v' or 'h'
  wood([x0,y0,x1,y1],base,{plank=120,dir='v',seed=2,dark,light,gap=5,grain=1}={}){const r=rng(seed),dkc=dark||dk(base,.35),ltc=light||mix(base,'#8fa6e0',.22);this.rect(x0,y0,x1-x0,y1-y0,base);const v=dir==='v',A=v?x0:y0,B=v?x1:y1,L0=v?y0:x0,L1=v?y1:x1;
    for(let p=A;p<B;p+=plank){const q=(r()-.5)*.1;this.rect(...(v?[p,y0,plank,y1-y0]:[x0,p,x1-x0,plank]),rgba(q>0?ltc:dkc,Math.abs(q)*3));for(let i=0;i<7*grain;i++){const o=p+r()*plank,s0=lerp(L0,L1,r()),l=(L1-L0)*(.08+r()*.4),b=(r()-.5)*8;const pts=v?[[o,s0],[o+b,s0+l/2],[o,s0+l]]:[[s0,o],[s0+l/2,o+b],[s0+l,o]];this.line(pts,1.5+r()*3,rgba(r()<.6?dkc:ltc,.16+r()*.22));}
      this.line(v?[[p,y0],[p,y1]]:[[x0,p],[x1,p]],gap,rgba(dkc,.85),'butt');this.line(v?[[p+gap,y0],[p+gap,y1]]:[[x0,p+gap],[x1,p+gap]],gap*.5,rgba(ltc,.35),'butt');}}
  // blurred contact shadow / glow ellipse
  soft(x,y,rx,ry,col,a=.35,blur=12){const c=this.c;c.save();c.filter=`blur(${blur*Math.hypot(c.getTransform().a,c.getTransform().b)}px)`;this.el(x,y,rx,ry,rgba(col,a));c.restore();}
  glow(x,y,r,col,a=.8){const c=this.c;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.35,rgba(col,a*.35));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}
}
// ---------- three
THREE.ColorManagement.enabled=false;
const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS=`uniform sampler2D map;uniform float op;uniform vec3 tint;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv);gl_FragColor=vec4(c.rgb*tint,c.a)*op;}`;
export class Layer{
  constructor(sc,o){Object.assign(this,{x:W/2,y:H/2,z:0,rot:0,rx:0,ry:0,sx:1,sy:1,alpha:1,res:1,blur:0,anim:false,add:false,mul:false},o);this.res*=Q;
    const b=this.box;this.w=b[2]-b[0];this.h=b[3]-b[1];this.cv=document.createElement('canvas');this.cv.width=Math.ceil(this.w*this.res);this.cv.height=Math.ceil(this.h*this.res);
    this.ctx=this.cv.getContext('2d');this.pen=new Pen(this.ctx,this.cv);
    this.tex=new THREE.CanvasTexture(this.cv);this.tex.premultiplyAlpha=true;this.tex.generateMipmaps=!this.anim;this.tex.minFilter=this.anim?THREE.LinearFilter:THREE.LinearMipmapLinearFilter;this.tex.anisotropy=this.aniso||1;
    this.mat=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:this.mul?`uniform sampler2D map;uniform float op;uniform vec3 tint;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv)*op;gl_FragColor=vec4(vec3(1.-c.a)+c.rgb,1.);}`:FS,uniforms:{map:{value:this.tex},op:{value:1},tint:{value:new THREE.Color(1,1,1)}},transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:this.mul?THREE.ZeroFactor:THREE.OneFactor,blendDst:this.mul?THREE.SrcColorFactor:this.add?THREE.OneFactor:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide});
    const g=new THREE.PlaneGeometry(this.w,this.h);g.translate((b[0]+b[2])/2,-(b[1]+b[3])/2,0);
    this.mesh=new THREE.Mesh(g,this.mat);this.mesh.frustumCulled=false;sc.scene.add(this.mesh);this.mesh.renderOrder=sc.layers.length+(this.order||0)*1000;sc.layers.push(this);
    if(!this.anim)this.redraw(0);}
  redraw(t){const c=this.ctx,b=this.box;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.cv.width,this.cv.height);c.setTransform(this.res,0,0,this.res,-b[0]*this.res,-b[1]*this.res);
    this.draw(this.pen,t);if(this.blur){const o=document.createElement('canvas');o.width=this.cv.width;o.height=this.cv.height;o.getContext('2d').drawImage(this.cv,0,0);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,o.width,o.height);c.filter=`blur(${this.blur*this.res}px)`;c.drawImage(o,0,0);c.filter='none';}
    this.tex.needsUpdate=true;}
  sync(){const k=(D-this.z)/D,m=this.mesh;m.position.set((this.x-W/2)*k,(H/2-this.y)*k,this.z);m.scale.set(this.sx*k,this.sy*k,1);m.rotation.set(this.rx,this.ry,-this.rot);m.visible=this.alpha>.002;this.mat.uniforms.op.value=this.alpha;}
}
export class Shot{
  constructor(){this.scene=new THREE.Scene();this.layers=[];this.cam={x:0,y:0,push:0,zoom:1,rot:0};this.look={vig:.22,grain:.05,tint:[1,1,1],sat:1,mb:1,flash:0};this.bg='#101a30';this.upd=()=>{};}
  /* layer({x,y,z,box:[x0,y0,x1,y1],draw(pen,t),res,blur,anim,add,mul,rx,ry,order})
     x,y = screen position of the layer's local origin at rest; box = local extents of the drawing; z<0 is farther, z>0 nearer (strong parallax with the big camera moves).
     Paint order = insertion order. anim:true => redrawn every frame with draw(pen,t). add = light (additive), mul = multiply (shadows, colour washes). blur (px) for painted, out-of-focus backgrounds. */
  layer(o){return new Layer(this,o);}
  full(o){const m=o.margin??500;return this.layer({x:0,y:0,box:[-m,-m,W+m,H+m],...o});} // plate in screen coords with overscan for camera moves
  /* real perspective ground: horizontal plane whose near edge sits at screen y `y` when z=zn. draw in local px: x across (0 = screen centre), y = distance away from camera (0 at zn .. zn-zf at zf) */
  ground({y=1500,zn=400,zf=-5000,w=6000,res=.35,...o}){const len=zn-zf,wy=(H/2-y);const L=new Layer(this,{box:[-w/2,0,w/2,len],res,aniso:4,...o});L.mesh.geometry.dispose();const g=new THREE.PlaneGeometry(w,len);g.rotateX(-Math.PI/2);g.translate(0,wy,zn-len/2);
    const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));L.mesh.geometry=g;L.sync=function(){this.mesh.visible=this.alpha>.002;this.mat.uniforms.op.value=this.alpha;};return L;}
  // rain / petals / embers / dust. kind: 'rain'|'petal'|'ember'|'dust'
  fx(kind,{n=70,z=120,seed=4,a=.7,col,ang=.16,speed=1,...o}={}){const r=rng(seed),P=[...Array(n)].map(()=>[r(),r(),r(),r()]);const C=col||{rain:'#a9c0f2',petal:'#ffb0c4',ember:'#ffb052',dust:'#cfd8f2'}[kind];
    return this.full({z,anim:true,res:.6,margin:120,add:kind==='ember',...o,draw:(g,t)=>{for(const[p,q,u,v]of P){if(kind==='rain'){const L=70+u*130,s=(1900+v*900)*speed,y=((q*2400+t*s)%2400)-240,x=p*1500-200-(y*Math.tan(ang));g.line([[x,y],[x-Math.sin(ang)*L,y+L]],1.5+u*2.6,rgba(C,a*(.25+v*.6)));}
      else{const up=kind==='ember'?-1:kind==='petal'?1:.12,s=(60+u*130)*speed*up,y=(((q*2200+t*s)%2200)+2200)%2200-140,x=p*1300-110+Math.sin(t*(.8+v)+p*20)*40+t*(kind==='petal'?-70*speed:0);const X=((x+110)%1300+1300)%1300-110;kind==='petal'?g.el(X,y,9+u*9,5+v*5,rgba(C,a),t*2*(u-.5)+v*6):g.el(X,y,1.5+u*3,1.5+u*3,rgba(C,a*(.4+.6*Math.sin(t*3+v*9)**2)));}}}});}
  update(t,f){ // t seconds in shot, f = frame index in shot
    this.upd(Math.max(0,t-1/FPS));const c0={...this.cam};this.upd(t);const c1=this.cam,z=D-c1.push;this.vel=t>0?{x:(c1.x-c0.x)*c1.zoom*D/z,y:(c1.y-c0.y)*c1.zoom*D/z,s:(c1.zoom*(D-c0.push))/(c0.zoom*z)-1,r:c1.rot-c0.rot}:{x:0,y:0,s:0,r:0};
    for(const L of this.layers){if(L.anim&&L.alpha>.002)L.redraw(t);L.sync();}}
}
// post: camera motion blur (automatic from cam velocity), whip/zoom transition offset, warm glow, grain, grade
// paper unevenness + vignette, computed ONCE into a texture
const PAP=`varying vec2 vUv;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=vUv*vec2(1080.,1920.);float w=n(p*.09)*.5+n(p*.35)*.5;vec2 q=vUv-.5;gl_FragColor=vec4(w,smoothstep(.35,.95,length(q*vec2(.9,1.))*1.3),0.,1.);}`;
// lights only, at quarter size: same 10 taps and same radius, 16 times fewer pixels
const BFS=`uniform sampler2D map;varying vec2 vUv;void main(){vec2 px=vec2(1./1080.,1./1920.);vec3 g=vec3(0.);for(int i=0;i<10;i++){float a=float(i)*2.39996,r=sqrt(float(i)+.5)*9.;vec3 s=texture2D(map,vUv+px*r*vec2(cos(a),sin(a))).rgb;g+=max(s-vec3(.62),0.);}gl_FragColor=vec4(g*.2,1.);}`;
const PFS=`uniform sampler2D map,pap,blo;uniform float vig,grain,time,flash,sat,scl,zb;uniform vec2 sh,mb;uniform vec3 tint;varying vec2 vUv;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 px=vec2(1./1080.,1./1920.);vec2 u=(vUv-.5)/scl+.5+sh;vec3 c=vec3(0.);float L=length(mb)+abs(zb);
 if(L<.0012){c=texture2D(map,u).rgb*.6+(texture2D(map,u+px*vec2(.8,0)).rgb+texture2D(map,u-px*vec2(.8,0)).rgb+texture2D(map,u+px*vec2(0,.8)).rgb+texture2D(map,u-px*vec2(0,.8)).rgb)*.1;}
 else{float j=h(vUv*999.+time)-.5,N=clamp(ceil(length(mb*vec2(1080.,1920.))/2.2+abs(zb)*length(u-.5)*760.),6.,28.);  // as many samples as the blur is long
  for(float i=0.;i<28.;i++){if(i>=N)break;float k=(i+.5+j)/N-.5;vec2 q=u+mb*k;q=(q-.5)*(1.+zb*k)+.5;c+=texture2D(map,q).rgb;}c/=N;}
 c+=texture2D(blo,u).rgb*.5*vec3(.55,.42,.3);  // soft bloom on the lights only
 vec2 p=vUv*vec2(1080.,1920.),w=texture2D(pap,vUv).rg;c*=1.+(w.x-.5)*.035;
 c+=(h(p+floor(time*24.)*17.13)-.5)*grain*(1.-.5*dot(c,vec3(.33)));
 c*=1.-w.y*vig;
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=c*.97+vec3(.008,.01,.02);c*=tint;c=mix(c,vec3(1.),flash);gl_FragColor=vec4(c,1.);}`;
export class Stage{
  constructor(canvas){this.r=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});this.r.setSize(W*Q,H*Q,false);this.r.outputColorSpace=THREE.LinearSRGBColorSpace;
    this.rt=new THREE.WebGLRenderTarget(W*Q,H*Q,{wrapS:THREE.ClampToEdgeWrapping,wrapT:THREE.ClampToEdgeWrapping});this.cam=new THREE.PerspectiveCamera(2*Math.atan(H/2/D)*180/Math.PI,W/H,10,40000);
    const U=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}]));
    this.pm=new THREE.ShaderMaterial({vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:PFS,uniforms:U({map:this.rt.texture,pap:null,blo:null,vig:.2,grain:.05,time:0,flash:0,sat:1,scl:1,zb:0,sh:new THREE.Vector2(),mb:new THREE.Vector2(),tint:new THREE.Vector3(1,1,1)}),depthTest:false});
    this.ps=new THREE.Scene();this.ps.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.pm));this.oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    const one=(fs,un)=>{const x=new THREE.Scene();x.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:this.pm.vertexShader,fragmentShader:fs,uniforms:un||{},depthTest:false})));return x;};
    const pr=new THREE.WebGLRenderTarget(W*Q,H*Q);this.r.setRenderTarget(pr);this.r.render(one(PAP),this.oc);this.r.setRenderTarget(null);this.pm.uniforms.pap.value=pr.texture;
    this.br=new THREE.WebGLRenderTarget(W*Q/4,H*Q/4);this.bs=one(BFS,{map:{value:this.rt.texture}});this.pm.uniforms.blo.value=this.br.texture;}
  // tr = {sx,sy (uv shift), scl, bx,by (extra blur, uv), zb} from the transition code in main.js
  render(shot,t,f,T,tr){shot.update(t,f);const c=shot.cam,k=this.cam;k.position.set(c.x+(tr?.cx||0)*(D-c.push)/D/c.zoom,-c.y-(tr?.cy||0)*(D-c.push)/D/c.zoom,D-c.push);k.rotation.z=c.rot;k.zoom=c.zoom;k.updateProjectionMatrix();
    this.r.setRenderTarget(this.rt);this.r.setClearColor(shot.bg,1);this.r.clear();this.r.render(shot.scene,k);this.r.setRenderTarget(this.br);this.r.render(this.bs,this.oc);this.r.setRenderTarget(null);
    const u=this.pm.uniforms,l=shot.look,v=shot.vel,m=l.mb*.55;u.vig.value=l.vig;u.grain.value=l.grain;u.time.value=T;u.flash.value=l.flash;u.sat.value=l.sat;u.tint.value.set(...l.tint);
    u.sh.value.set(tr?.sx||0,tr?.sy||0);u.scl.value=tr?.scl||1;u.mb.value.set(v.x/W*m+(tr?.bx||0),-v.y/H*m+(tr?.by||0));u.zb.value=v.s*m*1.4+(tr?.zb||0);this.r.render(this.ps,this.oc);}
}
