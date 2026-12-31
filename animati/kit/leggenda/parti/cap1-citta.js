// shots 2, 3, 7: architecture, sky, crowds. Real 3D sets (1 unit = 1 cm, y up, camera looks to -z) painted with the pen, plugged into the engine camera.
import {THREE,Shot,Pen,W,H,D,FPS,clamp,lerp,prog,ease,outCubic,inCubic,kf,rng,mix,dk,lt,rgba,INK} from '../engine.js';
export const cast=await import('../cast.js').catch(e=>{console.warn('no cast',e);return {};});
export const V3=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
export const NB=['#16244a','#22325c','#2e4276','#305398','#4864a6'];
// ------------------------------------------------------------------ 3D plumbing
export const VS=`varying vec2 vUv;varying vec3 vP,vN;varying float vT;uniform mat4 uIW;uniform float uT,uWave;uniform vec3 uCam;
#ifdef CROWD
attribute vec4 a0,a1;
#endif
void main(){vUv=uv;vT=1.;vec3 p=position,n=normal;
#ifdef CROWD
 float z=a0.y-a0.z*uT,st=uT*3.1+a0.w*6.283,bob=abs(sin(st*1.5708))*4.;
 vT=a1.w;float s=sin(a1.z),c=cos(a1.z);
 #if CROWD==0
  p.xz=mat2(c,-s,s,c)*p.xz;n.xz=mat2(c,-s,s,c)*n.xz;float tl=.10*sin(st*.7+a0.w*9.);p.y+=tl*p.x-.25*p.z;p+=vec3(a0.x+sin(st*.8)*2.,a1.y+bob,z);
 #elif CROWD==1
  vec2 d=normalize(uCam.xz-vec2(a0.x,z)+vec2(1e-3));p=vec3(a0.x+p.x*d.y,p.y+bob*.5,z-p.x*d.x);n=vec3(0.,0.,1.);
  float cy=6.,ph=floor(mod(uT*9.+a0.w*6.,cy));vUv=vec2((a1.x+uv.x)/16.,1.-(ph+1.-uv.y)/cy);
 #else
  p=p+vec3(a0.x,0.,z);
 #endif
#endif
 if(uWave>0.){float k=1.-uv.y;p.z+=uWave*k*sin(uT*3.+position.x*.045)*.9;p.x+=uWave*k*.45*sin(uT*2.3+position.x*.02);}
 vec4 w=modelMatrix*vec4(p,1.);vP=(uIW*w).xyz;vN=n;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const FSH=`uniform sampler2D map;uniform vec2 rep;uniform float op,cut,uFogN,uFogD,uFogM,emi;uniform vec3 uCam,cool,uFog,uFogW,Lw;uniform vec4 split,uGlowP;uniform int lm;varying vec2 vUv;varying vec3 vP,vN;varying float vT;
vec3 warm(vec3 c){float l=dot(c,vec3(.35,.5,.15));return mix(c*vec3(1.7,1.,.75),vec3(1.12,.60,.46)*(l*1.55+.12),.72);}
void main(){vec4 t=texture2D(map,vUv*rep);if(t.a<cut)discard;vec3 c=t.rgb/max(t.a,.001);float m=0.;
 if(lm==1)m=smoothstep(-.6,.6,dot(vP,split.xyz)+split.w);
 if(lm==2)m=smoothstep(.10,.16,dot(normalize(vN),Lw));
 float bd=1.;if(lm>=3&&lm<=4){float q=fract((vP.z+vP.x*.42)/1240.+.80);bd=smoothstep(.36,.366,q)*smoothstep(1.,.994,q);bd=mix(bd,.72,smoothstep(5000.,9000.,-vP.z));}
 if(lm==3){float th=.16-.36*clamp(vP.x/700.,-1.,1.);m=smoothstep(th,th+.05,dot(normalize(vN),Lw))*bd;c*=mix(.80,1.,bd);}
 if(lm==4)m=bd*smoothstep(-620.,560.,vP.x)*.86;
 if(lm==5)m=smoothstep(.50,.56,dot(normalize(vN),Lw))*smoothstep(-1.,1.,dot(vP,split.xyz)+split.w);
 c=mix(c*cool,warm(c),m);
 #ifdef CROWD
 c*=vT;
 #endif
 float d=distance(vP,uCam),f=(1.-exp(-max(0.,d-uFogN)/uFogD))*uFogM;f*=1.-emi*smoothstep(.45,.8,c.r)*.75;
 float g=clamp(1.-abs(vP.y-uGlowP.y)/uGlowP.z,0.,1.)*uGlowP.w;c=mix(c,mix(uFog,uFogW,g),f);gl_FragColor=vec4(c*t.a,t.a)*op;}`;
export function tex(w,h,s,draw,rep=false,soft=0){const cv=document.createElement('canvas');cv.width=Math.round(w*s);cv.height=Math.round(h*s);const c=cv.getContext('2d'),p=new Pen(c,cv);c.scale(cv.width/w,cv.height/h);draw(p,w,h);if(soft){const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;o.getContext('2d').drawImage(cv,0,0);c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.filter=`blur(${soft}px)`;c.drawImage(o,0,0);c.restore();}const t=new THREE.CanvasTexture(cv);t.premultiplyAlpha=true;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.pen=p;t.w=w;t.h=h;return t;}
export const WHITE=(()=>{let t;return()=>t||(t=tex(4,4,1,g=>g.rect(0,0,4,4,'#fff')));})();
class Set3{
  constructor(shot,{fog='#4a62b0',fogW='#e0806a',fogN=1500,fogD=9000,fogM=.9,glow=[0,0,400,.6]}={}){this.shot=shot;this.g=new THREE.Group();this.g.matrixAutoUpdate=false;shot.scene.add(this.g);
    this.U={uIW:{value:new THREE.Matrix4()},uT:{value:0},uCam:{value:V3(0,0,0)},uFog:{value:new THREE.Color(fog)},uFogW:{value:new THREE.Color(fogW)},uFogN:{value:fogN},uFogD:{value:fogD},uFogM:{value:fogM},uGlowP:{value:new THREE.Vector4(...glow)}};
    this.fd=1000;const old=shot.update.bind(shot);shot.look.mb=1;
    shot.update=(t,f)=>{old(t,f);shot.vel=t>0?this.vel(t):{x:0,y:0,s:0,r:0};};}
  mat(map,{cool=[1,1,1],lm=0,split=[1,0,0,0],Lw=[.9,.35,.2],op=1,cut=.02,rep=[1,1],trans=false,add=false,mul=false,dt=true,dw=true,side=THREE.DoubleSide,fog=true,emi=0,wave=0,defs}={}){
    const u={...this.U,map:{value:map},rep:{value:new THREE.Vector2(...rep)},op:{value:op},cut:{value:cut},cool:{value:V3(...cool)},lm:{value:lm},split:{value:new THREE.Vector4(...split)},Lw:{value:V3(...Lw).normalize()},emi:{value:emi},uWave:{value:wave}};if(!fog)u.uFogM={value:0};
    return new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FSH,uniforms:u,defines:defs||{},transparent:trans||add||mul,depthTest:dt,depthWrite:dw&&!add&&!mul,side,blending:THREE.CustomBlending,blendSrc:mul?THREE.ZeroFactor:THREE.OneFactor,blendDst:mul?THREE.OneMinusSrcAlphaFactor:add?THREE.OneFactor:THREE.OneMinusSrcAlphaFactor});}
  add(geo,m,ord=0,grp=this.g){const x=new THREE.Mesh(geo,m);x.frustumCulled=false;x.renderOrder=ord;grp.add(x);return x;}
  // quad through 4 corners TL,TR,BR,BL ; uv rect
  quad(m,a,b,c,d,{uv=[0,0,1,1],ord=0,grp}={}){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...d],3));const[u0,v0,u1,v1]=uv;g.setAttribute('uv',new THREE.Float32BufferAttribute([u0,1-v0,u1,1-v0,u1,1-v1,u0,1-v1],2));g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();return this.add(g,m,ord,grp);}
  // upright billboard facing +z : cx, y0 bottom, w,h
  flat(m,cx,y0,z,w,h,o){return this.quad(m,[cx-w/2,y0+h,z],[cx+w/2,y0+h,z],[cx+w/2,y0,z],[cx-w/2,y0,z],o);}
  floor(m,x0,x1,zf,zn,y=0,o){return this.quad(m,[x0,y,zf],[x1,y,zf],[x1,y,zn],[x0,y,zn],o);}
  camM(c){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(c.pitch||0,c.yaw||0,c.roll||0,'YXZ'));m.setPosition(...c.p);return m;}
  setCam(t){const c=this.camFn(t),M=this.camM(c).invert();const E=new THREE.Matrix4().makeTranslation(0,0,D);this.g.matrix.multiplyMatrices(E,M);this.g.matrixWorldNeedsUpdate=true;this.U.uIW.value.copy(this.g.matrix).invert();this.U.uCam.value.set(...c.p);this.U.uT.value=t;const s=this.shot.cam;s.x=s.y=s.push=s.rot=0;s.zoom=c.zoom||1;}
  vel(t){const a=this.camFn(Math.max(0,t-1/FPS)),b=this.camFn(t),Mb=this.camM(b),Ma=this.camM(a).invert(),za=(a.zoom||1),zb=b.zoom||1,fd=b.fd||this.fd;let mx=0,my=0,s=0,n=0;const P=[[-.2,-.25],[.2,-.25],[.2,.25],[-.2,.25]];
    for(const[x,y]of P){const w=V3(x*W/D*fd/zb,-y*H/D*fd/zb,-fd).applyMatrix4(Mb).applyMatrix4(Ma);if(w.z>-5)return{x:0,y:0,s:.25,r:0};const px=w.x/-w.z*D*za,py=-w.y/-w.z*D*za,X=x*W,Y=y*H;mx+=X-px;my+=Y-py;const r0=Math.hypot(px,py),r1=Math.hypot(X,Y);s+=r1/Math.max(20,r0)-1;n++;}
    return{x:clamp(mx/n,-420,420),y:clamp(my/n,-420,420),s:clamp(s/n,-.35,.35),r:0};}
}
// soft additive light sprites, always facing the lens
export const GVS=`attribute vec4 gP;attribute vec4 gC;varying vec2 q;varying vec4 k;uniform float uT;void main(){q=position.xy*2.;k=gC;k.a*=.93+.07*sin(uT*9.+gP.x*.7+gP.z);vec4 v=modelViewMatrix*vec4(gP.xyz,1.);v.xyz*=1.-min(.5,gP.w*.35/max(1.,-v.z));v.xy+=position.xy*2.*gP.w;gl_Position=projectionMatrix*v;}`;
export const GFS=`varying vec2 q;varying vec4 k;uniform float op;void main(){float r=length(q);if(r>1.)discard;float a=pow(1.-r,2.4)*.8+smoothstep(.22,.0,r)*.35;gl_FragColor=vec4(k.rgb*a*k.a*op,0.);}`;
export function glows(S,L,ord=60,{dt=true,op=1}={}){const g=new THREE.InstancedBufferGeometry();g.index=null;const b=new THREE.PlaneGeometry(1,1);g.setIndex(b.index);g.setAttribute('position',b.attributes.position);const P=[],C=[];for(const[x,y,z,r,c,a]of L){P.push(x,y,z,r);const q=new THREE.Color(c);C.push(q.r,q.g,q.b,a);}g.setAttribute('gP',new THREE.InstancedBufferAttribute(new Float32Array(P),4));g.setAttribute('gC',new THREE.InstancedBufferAttribute(new Float32Array(C),4));g.instanceCount=L.length;
  const m=new THREE.ShaderMaterial({vertexShader:GVS,fragmentShader:GFS,uniforms:{uT:S.U.uT,op:{value:op}},transparent:true,depthWrite:false,depthTest:dt,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});return S.add(g,m,ord);}
// true 3D rain: perspective streaks around the camera. box = size of the wrapping volume
export const RVS=`attribute vec4 r;uniform vec3 uCam,uB,uV;uniform float uT,len,wd,near;varying float al;varying vec2 q;void main(){vec3 o=r.xyz*uB+uV*uT*(.85+.3*r.w);vec3 C0=uCam-uB*.5;vec3 p=mod(o-C0,uB)+C0;vec3 e=normalize(uV)*len*(.5+r.w);vec4 a=projectionMatrix*modelViewMatrix*vec4(p,1.),b=projectionMatrix*modelViewMatrix*vec4(p-e,1.);q=position.xy;al=0.;if(a.w<near||b.w<near||p.y<0.){gl_Position=vec4(9.,9.,9.,1.);return;}
 vec2 A=a.xy/a.w*vec2(540.,960.),B=b.xy/b.w*vec2(540.,960.),dd=B-A;float l=max(length(dd),.001);dd/=l;float wpx=clamp(wd*2200./a.w,1.4,15.);if(l<wpx*2.){B=A+dd*wpx*2.;}vec2 P=mix(A,B,position.y+.5)+vec2(-dd.y,dd.x)*position.x*wpx;vec4 c=mix(a,b,position.y+.5);gl_Position=vec4(P/vec2(540.,960.)*c.w,c.z,c.w);al=clamp(1.5-a.w/(uB.y*.55),.0,1.)*(.35+.65*r.w)*clamp(6./wpx,.25,1.);}`;
export const RFS=`varying float al;varying vec2 q;uniform vec3 col;uniform float op;void main(){float a=al*op*smoothstep(.5,.15,abs(q.x))*smoothstep(.5,.1,q.y)*(.4+.6*smoothstep(.5,-.5,q.y));gl_FragColor=vec4(col*a,a*.6);}`;
export function rain(S,{n=700,box=[1400,1600,1400],v=[-120,-1500,30],len=70,wd=.55,near=60,op=.8,col='#b9cdf8',seed=5,ord=80}={}){const g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(1,1),q=rng(seed);g.setIndex(b.index);g.setAttribute('position',b.attributes.position);g.setAttribute('r',new THREE.InstancedBufferAttribute(new Float32Array(n*4).map(()=>q()),4));g.instanceCount=n;
  const m=new THREE.ShaderMaterial({vertexShader:RVS,fragmentShader:RFS,uniforms:{uT:S.U.uT,uCam:S.U.uCam,uB:{value:V3(...box)},uV:{value:V3(...v)},len:{value:len},wd:{value:wd},near:{value:near},op:{value:op},col:{value:new THREE.Color(col)}},transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});return S.add(g,m,ord);}
// splash rings on a plane y=0 around a centre
export const PVS=`attribute vec4 r;uniform float uT;uniform vec4 R;varying vec2 q;varying float k,s;void main(){float c=uT*(1.6+r.w)+r.z*7.,i=floor(c);k=fract(c);s=r.w;vec2 h=fract(vec2(r.x+i*.618,r.y+i*.382));vec3 p=vec3(mix(R.x,R.y,h.x),1.5,mix(R.z,R.w,h.y));q=position.xy*2.;p.xz+=q*(6.+30.*k*(.6+s));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
export const PFS=`varying vec2 q;varying float k,s;uniform float op;void main(){float r=length(q),w=.10+.05*k;float a=smoothstep(w,w*.4,abs(r-.85))*(1.-k)*(1.-k);a+=smoothstep(.3,.1,r)*step(k,.16)*.9;gl_FragColor=vec4(vec3(.72,.82,1.)*a,a*.6)*op;}`;
export function rings(S,R,n=260,op=.7,ord=20){const g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(1,1),q=rng(31);g.setIndex(b.index);g.setAttribute('position',b.attributes.position);g.setAttribute('r',new THREE.InstancedBufferAttribute(new Float32Array(n*4).map(()=>q()),4));g.instanceCount=n;return S.add(g,new THREE.ShaderMaterial({vertexShader:PVS,fragmentShader:PFS,uniforms:{uT:S.U.uT,R:{value:new THREE.Vector4(...R)},op:{value:op}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}),ord);}
// ------------------------------------------------------------------ painters (units = cm)
export const add=(g,fn)=>{g.c.save();g.c.globalCompositeOperation='lighter';fn(g);g.c.restore();};
export const mul=(g,fn)=>{g.c.save();g.c.globalCompositeOperation='multiply';fn(g);g.c.restore();};
export const blurred=(g,b,fn)=>{const o=document.createElement('canvas');o.width=g.cv.width;o.height=g.cv.height;const oc=o.getContext('2d'),m=g.c.getTransform();oc.setTransform(m);fn(new Pen(oc,o));g.c.save();g.c.setTransform(1,0,0,1,0,0);g.c.filter=`blur(${b*m.a}px)`;g.c.drawImage(o,0,0);g.c.restore();};
export function MARK(g,r,col='#e2553d'){if(cast.mark)try{return cast.mark(g,r,col);}catch(e){}
  g.c.save();g.el(0,0,r*.86,r*.86,null,0,col,r*.2);g.path(`M0 ${-r*.62}C${r*.12} ${-r*.2} ${r*.42} 0 ${r*.42} ${r*.22}A${r*.42} ${r*.42} 0 0 1 ${-r*.42} ${r*.22}C${-r*.42} 0 ${-r*.12} ${-r*.2} 0 ${-r*.62}Z`,col);g.c.restore();}
export const KF={font:'Noto Serif CJK JP',weight:900};
// hon-gawara roof tiles seen from above: v runs down the slope
export function roofTex(seed=1){const P=26,Q=30,NX=10,NY=10;return tex(P*NX,Q*NY,4,(g,w,h)=>{const r=rng(seed);g.rect(0,0,w,h,'#263a70');
  for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const x=i*P,y=j*Q,k=r();const b=mix('#1d2d5c','#34508f',k*.8);
      g.rect(x,y,P,Q,mix(b,'#141f42',.35));                                   // flat trough tile
      g.path(`M${x+1} ${y}Q${x+5} ${y+Q-3} ${x+1} ${y+Q}`,null,rgba('#0e1836',.8),2);
      g.line([[x+15,y+Q-3.5],[x+P,y+Q-3.5]],3.2,rgba('#0b1330',.75),'butt');g.line([[x+15,y+Q-6.2],[x+P,y+Q-6.2]],1.2,rgba('#5f7cc4',.55),'butt');
      g.rect(x+1,y,14,Q,b);g.rect(x+1,y,3.4,Q,rgba('#101a3a',.75));g.rect(x+11.8,y,3.4,Q,rgba('#13204a',.55)); // round cover tile
      g.rect(x+5.6,y+2,3.2,Q-6,rgba('#7f9be0',.35+.35*r()));g.rect(x+6.4,y+5+r()*6,1.5,8+r()*8,rgba('#b9ccf6',.5));
      g.path(`M${x+.6} ${y+Q-4}Q${x+8} ${y+Q+1.5} ${x+15.4} ${y+Q-4}`,null,'#0c1534',2.2);g.path(`M${x+1.6} ${y+Q-6.4}Q${x+8} ${y+Q-1.4} ${x+14.4} ${y+Q-6.4}`,null,rgba('#86a0e2',.6),1.1);}
  g.brush([0,0,w,h],['#1b2a58','#4a66b0','#5b4a86','#22325c'],{n:260,len:70,w:9,ang:Math.PI/2,spread:.25,a:.2,seed:seed+5});},true);}
export const shingleTex=(seed=1)=>tex(520,600,2.2,(g,w,h)=>{const r=rng(seed);g.rect(0,0,w,h,'#2f3d6e');for(let y=0;y<h;y+=30)for(let x=-20;x<w;){const q=16+r()*26,c=mix('#2a3668',r()<.2?'#6a5a80':'#5870b0',r()*.8);g.rect(x,y,q-1.4,30,c);g.rect(x,y,1.6,30,'#121b3e');g.rect(x,y+26,q,4,rgba('#0c1434',.8));g.rect(x,y+24.6,q,1.4,rgba('#8fa6e6',.45));x+=q;}g.brush([0,0,w,h],['#1c2a5c','#6a82c8','#5b4a86'],{n:200,len:70,w:12,ang:1.57,spread:.2,a:.2,seed});for(const y of[70,220,370,520]){g.rect(0,y,w,9,'#1a2550');g.rect(0,y,w,2.4,'#7d96da');for(let i=0;i<5;i++){const x=40+i*104+r()*30;g.el(x+4,y+10,17,11,rgba('#0d1536',.7));g.cel(`M${x-15} ${y+4}Q${x-12} ${y-9} ${x+2} ${y-8}Q${x+17} ${y-6} ${x+15} ${y+6}Q${x} ${y+13} ${x-15} ${y+4}Z`,'#6478b4',{w:1.8,sh:[[`M${x-20} ${y+3}Q${x} ${y-2} ${x+20} ${y+3}V${y+20}H${x-20}Z`,'#364a86']]});}}},true);
// end caps of the eave: row of round tiles + fascia, 26 cm pitch
export const eaveTex=()=>tex(260,40,4,(g,w,h)=>{g.rect(0,0,w,h,'#141f44');g.rect(0,22,w,18,'#2c3d6e');g.rect(0,22,w,2.5,'#0c1430');g.rect(0,36,w,4,'#101a3a');g.brush([0,24,w,36],['#4864a6','#1b2a58'],{n:60,len:50,w:4,a:.4});for(let i=0;i<10;i++){const x=i*26+8;g.path(`M${x+7} 6Q${x+13} 17 ${x+19} 6L${x+19} 13Q${x+13} 24 ${x+7} 13Z`,'#2f4684','#0b1330',1.4);g.el(x,11,9.4,9.4,'#4a65a8',0,'#0b1330',2);g.el(x,11,5.6,5.6,'#2b4080',0,'#101a3a',1.2);g.el(x-2,8,3,2,rgba('#a9c0f2',.7));}},true);
export const underTex=()=>tex(200,120,3,(g,w,h)=>{g.rect(0,0,w,h,'#1a2446');for(let i=0;i<5;i++){const x=i*40;g.rect(x+6,0,17,h,'#3a3a68');g.rect(x+6,0,5,h,'#b4614f');g.rect(x+20,0,3,h,'#141b38');}g.brush([0,0,w,h],['#0f1836','#7a4152','#2e4276'],{n:80,len:90,w:7,ang:Math.PI/2,a:.25});},true);
// one storey of a merchant house. windows glow.
export function storey(g,w,h,{bay=190,seed=1,lit=.75,rail=false,shop=false,deep=false}={}){const r=rng(seed);g.wood([0,0,w,h],'#2b4180',{plank:31,dir:'v',seed,gap:1.3,grain:2,dark:'#15224a',light:'#5470b6'});
  g.brush([0,0,w,h],['#1b2a5c','#3d5aa6','#4b3f7c','#22356c'],{n:240,len:90,w:16,ang:1.57,spread:.3,a:.2,seed});
  g.lits=[];const n=Math.round(w/bay),bw=w/n,y0=h*(shop?.2:.17),y1=h*(shop?.97:.8);
  for(let i=0;i<n;i++){const x=i*bw+13,x1=(i+1)*bw-13,q=r();
    if(q<lit){g.lits.push([i*bw+13,(i+1)*bw-13]);const yel=r()<.35,c=yel?['#e0763f','#ffc05c','#ffdc86']:['#b8483c','#ee7f52','#ffb070'];
      g.rect(x,y0,x1-x,y1-y0,g.lg(0,y0,0,y1,c[0],c[1],c[2]));g.brush([x,y0,x1,y1],[c[0],c[2],'#ffe0a0'],{n:26,len:40,w:16,ang:1.57,spread:.5,a:.2,seed:seed+i,clip:`M${x} ${y0}H${x1}V${y1}H${x}Z`});
      if(r()<.42){const px=lerp(x+30,x1-30,r()),s=(y1-y0)/150;g.at(px,y1,p=>p.path('M-34 0C-34 -50 -24 -74 -8 -80C-18 -92 -14 -112 0 -112C14 -112 18 -92 8 -80C24 -74 34 -50 34 0Z',rgba('#7a2b38',.72)),{s:Math.min(1.25,s)});}
      const kos=r()<.5;if(kos)for(let a=x+4;a<x1;a+=11)g.rect(a,y0,4.2,y1-y0,rgba('#2a1c3c',.92));else{for(let a=x;a<x1;a+=(x1-x)/6)g.rect(a-1.4,y0,2.8,y1-y0,rgba('#6a2a38',.85));for(let b=y0;b<y1;b+=(y1-y0)/5)g.rect(x,b-1.3,x1-x,2.6,rgba('#6a2a38',.8));g.rect((x+x1)/2-4,y0,8,y1-y0,'#3a2244');}
    }else{g.wood([x,y0,x1,y1],deep?'#0c1228':'#22336a',{plank:24,dir:'h',seed:seed+i,gap:1.6,dark:deep?'#05070d':'#111c40',...(deep?{light:'#2e4276'}:{})});}
    g.rect(x-3,y0-7,x1-x+6,8,'#1a2854');g.rect(x-3,y0-7,x1-x+6,2,'#5d7ac2');g.rect(x-4,y1,x1-x+8,9,'#1a2752');g.rect(x-4,y1,x1-x+8,2.4,'#7388c6');}
  for(let i=0;i<=n;i++){const x=clamp(i*bw,8,w-8);g.rect(x-9,0,18,h,'#1d2d5e');g.rect(x+3,0,5,h,rgba('#a95a58',.8));g.rect(x-9,0,3,h,'#101a3c');g.brush([x-8,0,x+8,h],['#101a3c','#4864a6'],{n:18,len:70,w:3,ang:1.57,a:.4,seed:i});}
  g.rect(0,0,w,h*.07,'#17244c');g.rect(0,h*.07,w,h*.045,'#31498c');g.rect(0,h*.07,w,2,'#6c86c8');g.rect(0,h*.115,w,3,'#0d1532');
  if(rail){const ry=h*.72;for(let x=6;x<w;x+=23)g.rect(x,ry,4.5,h-ry,'#16224a');g.rect(0,ry-5,w,10,'#2c4282');g.rect(0,ry-5,w,2.6,'#e07f62');g.rect(0,h-34,w,6,'#22356e');g.rect(0,h-8,w,8,'#121c40');}
  add(g,p=>blurred(p,13,b=>{const r2=rng(seed);for(let i=0;i<n;i++){const q=r2();if(q<lit)b.rect(i*bw+4,y0-8,bw-8,y1-y0+16,rgba('#c04c30',.35));}}));
  if(deep){g.rect(0,0,w,h*.13,rgba('#05080c',.93));g.rect(0,h*.13,w,h*.17,g.lg(0,h*.13,0,h*.30,rgba('#060a0b',.72),rgba('#060a0b',0)));for(let i=0;i<=n;i++)g.rect(i*bw-10,h*.1,9,h*.9,rgba('#060a0b',.8));}else g.rect(0,0,w,h*.3,g.lg(0,0,0,h*.3,rgba('#0a1230',.62),rgba('#0a1230',0)));}
// irregular wet flagstones; alpha map: lower alpha = wetter (mirror shows through)
export function flagTex(w,h,s,{seed=4,wet=.4,base='#33498a'}={}){return tex(w,h,s,g=>{const r=rng(seed);g.rect(0,0,w,h,'#16234c');const nr=Math.round(h/60);for(let j=0;j<nr;j++){const rh=h/nr,y=j*rh,off=r()*w,W0=[];let tot=0;while(tot<w-60){const q=70+r()*95;W0.push(q);tot+=q;}let x=0;for(const q of W0){const rw=q*w/tot,c=mix(mix('#273c78',base,r()),'#5468b4',r()*.35),j1=r()*3,j2=r()*3,j3=r()*4,sd=(r()*1e6)|0;for(const ox of[-w,0]){const X=x+off+ox;if(X>w||X+rw<0)continue;const p=`M${X+3} ${y+3+j1}L${X+rw-3} ${y+2+j2}L${X+rw-3-j3} ${y+rh-3}L${X+3+j3} ${y+rh-3-j1}Z`;g.path(p,c);g.clip(new Path2D(p),k=>{k.brush([X,y,X+rw,y+rh],['#1f3168','#6076be','#51488c','#3a529c'],{n:9,len:60,w:12,ang:.06,a:.3,seed:sd});k.line([[X+4,y+4.5+j1],[X+rw-4,y+3.5+j2]],1.8,rgba('#8ba3e4',.5));});}x+=rw;}}
    g.brush([0,0,w,h],['#1a2958','#5f76c0','#4a3f7e'],{n:170,len:190,w:28,ang:.05,spread:.1,a:.12,seed:seed+1});
    if(wet){g.c.save();g.c.globalCompositeOperation='destination-out';blurred(g,3,b=>{const q=rng(seed+9);for(let i=0;i<26;i++){const x=q()*w,y=q()*h,a=40+q()*150;for(const ox of[-w,0,w])for(const oy of[-h,0,h])b.blob([[x+ox-a,y+oy],[x+ox-a*.5,y+oy-a*.22],[x+ox+a*.3,y+oy-a*.16],[x+ox+a,y+oy+a*.05],[x+ox+a*.4,y+oy+a*.25],[x+ox-a*.4,y+oy+a*.17]],rgba('#000000',wet));}});g.c.restore();}},true);}
export function cloud(g,x,y,w,h,seed,{d='#2c4484',m='#4a68b4',l='#8fa9e6',hi='#cfdcfa',lx=.35}={}){const r=rng(seed),A=[],B=[];const n=11;
  for(let i=0;i<n;i++){const u=(i+.5)/n*2-1+(r()-.5)*.14,e=Math.pow(1-Math.min(1,Math.abs(u))**1.8,.7),R=h*(.16+.30*e*(.55+.45*r())),px=x+u*w*.44,py=y-R*.55-e*h*.22*r();A.push([px,py,R]);for(let j=0;j<15;j++){const q=-Math.PI*(.02+.96*r()),k=.75+.3*r();B.push([px+Math.cos(q)*R*k*1.15,py+Math.sin(q)*R*k*.82,R*(.13+.22*r()),q]);}}
  const o=document.createElement('canvas');o.width=g.cv.width;o.height=g.cv.height;const oc=o.getContext('2d');oc.setTransform(g.c.getTransform());const b=new Pen(oc,o);
  for(const[X,Y,R]of A){b.el(X,Y,R*1.25,R*.86,d);}for(const[X,Y,R]of B)b.el(X,Y,R*1.2,R*.86,d);b.el(x,y-h*.06,w*.46,h*.13,d);
  oc.globalCompositeOperation='source-atop';for(const[X,Y,R]of A){b.el(X+R*lx*.3,Y-R*.3,R*1.1,R*.66,rgba(m,.55));}for(const[X,Y,R,q]of B)if(Math.cos(q)*lx*1.4-Math.sin(q)>.35)b.el(X+R*.2,Y-R*.12,R*.98,R*.68,rgba(l,.34));for(const[X,Y,R,q]of B)if(Math.cos(q)*lx*2-Math.sin(q)>.95)b.el(X+R*.25,Y-R*.42,R*.72,R*.30,rgba(hi,.42));
  b.brush([x-w/2,y-h,x+w/2,y+h*.1],[d,m,l,m],{n:150,len:w*.09,w:h*.045,ang:-.12,spread:.35,a:.26,seed});
  oc.globalCompositeOperation='destination-out';oc.fillStyle=b.lg(0,y-h*.16,0,y+h*.08,'rgba(0,0,0,0)','rgba(0,0,0,1)');oc.fillRect(x-w,y-h*.16,w*2,h);const r2=rng(seed+3);for(let i=0;i<26;i++){const X=x+(r2()-.5)*w*1.05;b.el(X,y-h*.02-r2()*h*.1,w*(.03+.06*r2()),h*(.012+.03*r2()),rgba('#000000',.5));}
  g.c.save();g.c.setTransform(1,0,0,1,0,0);g.c.filter=`blur(${h*.011*g.cv.width/1500*1.4}px)`;g.c.drawImage(o,0,0);g.c.restore();}
export function skyTex(w,h,s,{moon,stars=120,cols=['#1a2a5c','#2a4486','#456ab4','#7d8fd0','#c08a9e'],seed=3}={}){return tex(w,h,s,g=>{g.rect(0,0,w,h,g.lg(0,0,0,h,...cols));const r=rng(seed);g.brush([0,0,w,h],['#1c2e66','#3a5aa8','#4c4a94','#5a78c4'],{n:320,len:w*.3,w:h*.035,ang:-.04,spread:.08,a:.10,seed});for(let i=0;i<stars;i++){const y=r()**1.6*h*.75,q=w*.0009*(.5+r()*1.4);g.el(r()*w,y,q,q,rgba('#e6eeff',.25+r()*.6));}if(moon){const[mx,my,mr]=moon;g.glow(mx,my,mr*7,'#8fb0f0',.5);g.glow(mx,my,mr*2.4,'#dfe9ff',.55);g.el(mx,my,mr,mr,'#f4f3e2');g.el(mx-mr*.25,my-mr*.1,mr*.3,mr*.2,rgba('#c9d3e6',.6));g.el(mx+mr*.3,my+mr*.35,mr*.22,mr*.16,rgba('#c9d3e6',.5));}});}
// ---- a tiny walking townsman, cm units, feet at 0,0 ; phase 0..1
export function walker(g,{seed=0,back=false,ph=0,pole=true}={}){const r=rng(seed*77+5),K=['#5b6fae','#3c4f8e','#8799d0','#6d5a92','#39406e','#a5645f','#7f8fb8','#4d5f74'][seed%8],O=['#e8653b','#d8a63a','#d8d9cc','#22325c'][(seed*3+1)%4],s=Math.sin(ph*TAU),c=Math.cos(ph*TAU),fem=seed%3===1,sk=back?'#b0644f':'#c77d64',w=2.3;
  const foot=(x,l)=>{g.cel(`M${x-5} -34L${x-5} ${-6-l}L${x+5} ${-6-l}L${x+5} -34Z`,back?'#8a5a60':'#c08074',{w:1.8});g.cel(`M${x-8} ${-6-l}h16v5h-16z`,'#2a1c22',{w:1.6});};foot(-9,Math.max(0,s)*13);foot(9,Math.max(0,-s)*13);
  const sw=s*4,body=`M-19 -132C-27 -118 -28 -96 -26 -74C-27 -50 -${26-0} -36 ${-23+sw*.4} ${-22-Math.max(0,s)*4}Q0 -16 ${23+sw*.4} ${-22-Math.max(0,-s)*4}C26 -40 27 -52 26 -74C28 -96 27 -118 19 -132Q0 -139 -19 -132Z`;
  g.cel(body,K,{w,sh:[[`M-40 -150L${-4} -150L${-8+sw} -20L-40 -10Z`,dk(K,.42)]],rim:{col:'#ff9a68',dx:-4,dy:1.5},lines:[[`M${sw} -72Q${3+sw} -46 ${sw*1.4} -20`,1.6],[`M-12 -70Q-16 -48 -13 -28`,1.3],[`M13 -70Q17 -50 14 -30`,1.3]],fn:p=>{if(seed%4===2)for(let i=0;i<8;i++)p.rect(-30,-130+i*14,60,3,rgba('#d8d9cc',.35));if(seed%4===3)for(let i=0;i<16;i++)p.el(-22+(i*17)%46,-126+i*6.7,2.6,2.6,rgba('#d8a63a',.7));p.rect(-32,-94,64,fem?22:11,O);p.rect(-32,-94,30,fem?22:11,dk(O,.4));if(!back){p.path('M-9 -137L3 -96L8 -96L-2 -137Z','#d8d9cc');p.path('M9 -137L-4 -98L0 -96L12 -134Z',lt(K,.3),INK,1.2);}else if(fem)p.rr(-13,-100,26,26,4,O,INK,1.6);}});
  // sleeves: one hangs and swings, one holds the pole
  g.cel(`M-17 -130C-30 -122 -35 -100 ${-36-sw} -84L${-20-sw} -80C-18 -98 -14 -112 -12 -122Z`,dk(K,.3),{w:2});g.el(-28-sw,-80,4.5,5,dk(sk,.2),0,INK,1.5);
  if(pole){g.line([[4,-92],[4,-212]],3.4,INK);g.line([[4.6,-92],[4.6,-212]],1.7,'#c98a54');}
  g.cel('M16 -131C31 -126 33 -112 26 -98L6 -104L10 -116Z',K,{w:2,rim:{col:'#ff9a68',dx:-3.5,dy:1.5}});g.el(4,-108,5.5,5.5,sk,0,INK,1.6);
  // head
  g.cel('M-5 -146h10v14h-10z',dk(sk,.25),{w:1.4});g.cel('M-11 -158C-12 -172 12 -172 11 -158C12 -146 5 -140 0 -140C-5 -140 -12 -146 -11 -158Z',sk,{w:2,sh:[['M-14 -176H-1L-3 -136H-14Z',dk(sk,.35)]]});
  if(back){g.path('M-12.5 -156C-13 -174 13 -174 12.5 -156C10 -146 -10 -146 -12.5 -156Z','#0d0f1c');}else{g.path('M-12.5 -157C-14 -175 14 -175 12.5 -157C11 -166 5 -167 0 -167C-5 -167 -11 -166 -12.5 -157Z','#0d0f1c');g.line([[-7,-157],[-2.5,-156]],1.6,INK);g.line([[3,-156],[7.5,-157]],1.6,INK);g.line([[.5,-156],[1.6,-151]],1.1,INK);g.line([[-3,-147],[3.5,-147]],1.3,INK);}
  fem?g.el(0,-176,8,6,'#0d0f1c'):g.path('M-3 -170Q-4 -181 0 -182Q5 -181 3 -170Z','#0d0f1c');if(fem)g.line([[-10,-176],[11,-179]],1.8,'#d8a63a');}
export function walkerAtlas(pole=true,s=1.35){return tex(16*110,6*218,s,g=>{for(let i=0;i<16;i++)for(let j=0;j<6;j++)g.at(i*110+55,j*218+214,p=>{const ph=j/6,sw=Math.sin(ph*TAU);
  if(!cast.townsman)return walker(p,{seed:i>>1,back:i%2===1,ph,pole});
  if(pole){p.line([[3,-88],[3,-176]],4,INK);p.line([[3.4,-88],[3.4,-176]],2.2,'#b9804e');}
  try{p.at(0,0,q=>cast.townsman(q,{seed:i>>1,view:i%2?'back':'front',expr:pole?'calm':['calm','smile','shock'][(i>>1)%3],t:ph*3.3,light:'split',...(pole?{armR:[16,-520],handR:'grip',armL:[-120-sw*26,-400]}:{armL:[-118-sw*18,-400],armR:[118-sw*18,-400]})}),{s:.193,rot:sw*.018});}catch(e){walker(p,{seed:i>>1,back:i%2===1,ph,pole});}
  if(pole&&!(i%2)){}});});}
// crowd: L=[{x,z,v(+ = away from camera),ph,col,y,rot,tint}] ; far first
export function crowd(S,geo,mat,L,ord,grp=S.g){const g=new THREE.InstancedBufferGeometry();g.setIndex(geo.index);for(const k of['position','uv','normal'])g.setAttribute(k,geo.attributes[k]);const A=[],B=[];for(const q of L){A.push(q.x,q.z,q.v,q.ph);B.push(q.col*2+(q.v>0?1:0),q.y,q.rot,q.tint);}g.setAttribute('a0',new THREE.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('a1',new THREE.InstancedBufferAttribute(new Float32Array(B),4));g.instanceCount=L.length;return S.add(g,mat,ord,grp);}
export const bodyGeo=()=>{const g=new THREE.PlaneGeometry(110,218);g.translate(0,107,0);return g;};
// slope: roof sheet from high edge to low edge (points), with eave caps and lit underside
export function slope(S,T,aH,bH,bL,aL,{len,run,lm=0,split,cool,ord=0,grp,over=true}={}){const L=len??Math.hypot(bH[0]-aH[0],bH[2]-aH[2]),R=run??Math.hypot(aH[0]-aL[0],aH[1]-aL[1],aH[2]-aL[2]);const mk=(k,t,o)=>S._m?.[k]||((S._m||(S._m={}))[k]=S.mat(t,o));const key=JSON.stringify([lm,split,cool]);
  S.quad(mk('r'+key,T.roof,{lm,split,cool}),aH,bH,bL,aL,{uv:[0,0,L/260,R/300],ord,grp});
  if(over){const d=q=>[q[0],q[1]-6,q[2]],e=q=>[q[0],q[1]-26,q[2]],u=q=>[q[0],q[1]+13,q[2]];S.quad(mk('u',T.under,T.dark?{cool:[.50,.36,.36],fog:false}:{}),d(aH),d(bH),d(bL),d(aL),{uv:[0,0,L/200,1],ord,grp});S.quad(mk('e'+key,T.eave,{lm,split,cool}),u(aL),u(bL),e(bL),e(aL),{uv:[0,0,L/260,1],ord,grp});}}
export const _k={Set3,tex,storey,roofTex,flagTex,cloud,skyTex,walker,walkerAtlas,glows,rain,rings,slope};
export const washTex=()=>tex(1600,400,.9,(g,w,h)=>{const r=rng(17);blurred(g,5,b=>{for(let i=0;i<150;i++){const x=r()*w,y=r()*h,q=r(),l=60+r()*200;b.line([[x,y-l/2],[x+(r()-.5)*14,y+l/2]],10+r()*46,q<.4?rgba('#8fb0f4',.07+r()*.15):q<.85?rgba('#0e1a48',.10+r()*.22):rgba('#7a4f8a',.12));}});g.rect(0,h-120,w,120,g.lg(0,h-120,0,h,'rgba(232,96,60,0)','rgba(240,120,80,.42)'));g.rect(0,0,w,26,rgba('#a9c4fa',.30));for(let i=0;i<70;i++){const x=r()*w,y=r()*h;g.line([[x,y],[x,y+14+r()*46]],1.6+r()*2,rgba('#cfe0ff',.25+r()*.3));}},true);
// a distant painted row of roofs, with a fire tower and few lit windows (units: 1600 x 800)
export function rowTex(seed,{c0='#2c448c',c1='#22356f',lit=.5,tower=true,W0=1600,H0=800}={}){return tex(W0,H0,1,g=>{const r=rng(seed);const one=(x,y,w,h)=>{const e=w*.09,p=`M${x-e} ${y}Q${x+w*.08} ${y-h*.25} ${x+w*.17} ${y-h}H${x+w*.83}Q${x+w*.92} ${y-h*.25} ${x+w+e} ${y}Z`;g.rect(x+w*.05,y-4,w*.9,H0,g.lg(0,y,0,y+260,c1,c0));g.path(p,g.lg(0,y-h,0,y,mix(c0,'#7f9be0',.32),c1));g.clip(new Path2D(p),k=>{for(let i=0;i<w/11;i++)k.line([[x+w*.17+i*11*.66,y-h],[x-e+i*11*1.18,y]],1.8,rgba('#121d48',.5));k.brush([x-e,y-h,x+w+e,y],[c0,'#7088cc','#1b2a5c'],{n:24,len:w*.3,w:9,a:.25,seed:(r()*1e5)|0});});g.rect(x+w*.15,y-h-9,w*.7,12,'#1a2856');g.rect(x+w*.15,y-h-10,w*.7,3,'#8ea8ea');g.line([[x-e,y+1],[x+w+e,y+1]],7,'#131d46');g.line([[x-e,y-3],[x+w+e,y-3]],1.8,rgba('#8ea8ea',.6));
      for(let i=0;i<4;i++)if(r()<lit){const wx=x+w*(.14+.19*i),ww=w*.13,wy=y+18;g.rect(wx,wy,ww,42,r()<.4?'#ffc566':'#ee7c50');for(let k=1;k<4;k++)g.rect(wx+ww*k/4,wy,2,42,'#5a2a40');g.glow(wx+ww/2,wy+20,70,'#e8653b',.35);}};
    for(let j=0;j<3;j++){let x=-120+j*60;while(x<W0){const w=210+r()*230;one(x,H0*.36+j*H0*.17+r()*46,w,64+r()*40);x+=w*1.06;}
      if(!j&&tower){const x0=W0*.24,y0=H0*.36;g.path(`M${x0-26} ${y0+120}L${x0-15} ${y0-150}H${x0+15}L${x0+26} ${y0+120}Z`,c1);for(let i=0;i<6;i++){g.line([[x0-24+i*1.6,y0+90-i*42],[x0+22-i*1.4,y0+50-i*42]],3,'#5c78c4');}g.path(`M${x0-44} ${y0-196}L${x0} ${y0-236}L${x0+44} ${y0-196}Z`,'#1a2856');g.rect(x0-26,y0-196,52,44,'#16224c');g.rect(x0-20,y0-190,40,26,'#f0915a');g.rect(x0-2,y0-190,4,26,'#16224c');g.rect(x0-34,y0-156,68,8,'#6a84d0');}}
    g.rect(0,H0*.62,W0,H0*.38,g.lg(0,H0*.62,0,H0,'rgba(74,98,176,0)','rgba(90,112,190,.9)'));});}
// ================================================================== SHOT 2 : the crumb between the castles
export function shopTex(){return tex(300,330,4,(g,w,h)=>{const F=h-6; // front wall with an opening; x 15..285
  g.wood([12,20,288,F],'#35508f',{plank:20,dir:'v',seed:8,gap:1.1,dark:'#16244c',light:'#6c86c8'});g.brush([12,20,288,F],['#22366e','#5b78bd','#4e4384'],{n:120,len:60,w:8,ang:1.57,a:.25});
  g.c.clearRect(34,92,232,F-92-14);
  g.rect(12,24,276,62,'#24376e');g.brush([12,24,288,86],['#16244c','#3f5ba2'],{n:40,len:90,w:6,a:.35});
  // signboard: only the mark and a small name
  g.rect(66,34,168,44,'#c99a63','#0b0a10',2.4);g.brush([67,35,233,77],['#e6bd84','#a56f48','#d8a872'],{n:40,len:70,w:5,a:.45,clip:'M67 35H233V77H67Z'});g.text('越後屋',163,57,31,'#231319',{...KF,ls:3});g.at(93,56,p=>MARK(p,15));
  for(const x of[12,34,266])g.rect(x,84,x===34?12:x===12?12:12,F-84,'#1f2f62');for(const[x,k]of[[14,1],[262,1],[276,1]]){g.rect(x,24,14,F-24,'#263a74');g.rect(x+10,24,4,F-24,'#d1705a');g.rect(x,24,2,F-24,'#0f1836');}g.rect(30,24,8,F-24,'#263a74');
  g.rect(12,82,276,13,'#1c2b5a');g.rect(12,82,276,2.6,'#e0805f');g.rect(12,F-14,276,14,'#2b3d76');g.rect(12,F-14,276,3,'#ef8d66');g.brush([12,F-11,288,F],['#16244c','#c4604c'],{n:20,len:60,w:3,a:.5});
  },false,1.3);}
export function shopInside(){return tex(300,240,3.4,(g,w,h)=>{g.rect(0,0,w,h,g.lg(0,0,0,h,'#c65a42','#f0935c','#ffc27c'));g.brush([0,0,w,h],['#b04a3c','#ffcf8a','#e87a4e'],{n:140,len:80,w:16,a:.22,ang:1.4,spread:.4});
  const r=rng(12),C=['#e8653b','#8799d0','#d8a63a','#7a4f8a','#d8d9cc','#3f5aa4','#c4504c','#7fae9c'];
  for(let k=0;k<3;k++){const y=66+k*46;g.rect(20,y,260,6,'#5a2a30');g.rect(20,y,260,1.8,'#ffd08a');let x=26;while(x<262){const c=C[(r()*C.length)|0],n=2+(r()*2|0);for(let j=0;j<n;j++){g.rr(x,y-11-j*10.5,28,10,4,dk(c,.12),'#2a1420',1.5);g.el(x+5,y-6-j*10.5,3,3.6,lt(c,.4),0,'#2a1420',1);}x+=34+r()*6;}}
  g.rect(0,186,w,54,'#8a4038');g.rect(0,186,w,4,'#ffd9a0');for(let i=0;i<8;i++)g.rect(i*40,190,1.8,50,'#5a2830');
  g.rect(0,0,w,30,g.lg(0,0,0,30,'rgba(60,20,40,.8)','rgba(60,20,40,0)'));},false,2);}
export function norenTex(){return tex(240,92,4.5,(g,w,h)=>{for(let i=0;i<3;i++){const x=i*80,p=`M${x+1} 0H${x+79}L${x+78.5} ${h-3}Q${x+40} ${h} ${x+1.5} ${h-3}Z`;g.cel(p,'#dfe4ee',{w:1.5,col:'#1a1c3e',sh:[[`M${x} 0H${x+80}V13Q${x+40} 19 ${x} 12Z`,'#9aa9d6'],[`M${x} 0H${x+14}L${x+9} ${h}H${x}Z`,'#aab6dc']],lines:[[`M${x+58} 2Q${x+62} 40 ${x+57} 88`,.9,'#6c7ab4'],[`M${x+22} 3Q${x+19} 30 ${x+22} 52`,.8,'#6c7ab4']],fn:k=>{k.rect(x,h-13,80,4,'#e2553d');}});g.at(x+40,47,k=>MARK(k,24));}g.rect(0,0,w,5,'#5b3640');},false,1.2);}
export function boardTex(txt,{bg='#131a36',fg='#e9b84a',w=130,h=560,gold=true,mono}={}){return tex(w,h,2.6,g=>{g.rect(3,3,w-6,h-6,bg,INK,5);g.brush([6,6,w-6,h-6],[mix(bg,'#4864a6',.4),'#0b1026',mix(bg,'#a04a50',.35)],{n:90,len:120,w:14,ang:1.57,a:.28});g.rect(9,9,w-18,h-18,null,gold?'#c98f36':'#e2745a',4.5);g.rect(16,16,w-32,h-32,null,rgba('#c98f36',.5),1.6);const n=[...txt].length,st=(h-50)/n;[...txt].forEach((c,i)=>{g.text(c,w/2+2.5,25+st*(i+.5)+3,Math.min(w*.72,st*.92),'#080a18',KF);g.text(c,w/2,25+st*(i+.5),Math.min(w*.72,st*.92),fg,KF);});});}
export function lanternTex(txt='大',col='#e8653b'){return tex(64,96,4,g=>{const p='M14 12Q2 28 3 48Q2 70 14 84H50Q62 70 61 48Q62 28 50 12Z';g.cel(p,g.lg(0,0,0,96,'#e2603c','#ffc06a','#f07a48'),{w:1.8,col:'#2a1430',fn:k=>{for(let i=1;i<8;i++)k.curve(`M0 ${12+i*9}Q32 ${16+i*9} 64 ${12+i*9}`,1.2,rgba('#8a2c28',.55));k.el(22,46,8,20,rgba('#ffe6a8',.5));}});g.rect(16,6,32,7,'#1a1428');g.rect(18,83,28,7,'#1a1428');txt==='*'?g.at(32,48,k=>MARK(k,15,'#8c2320')):g.text(txt,32,48,32,'#5a1420',KF);});}
export function gableTex(W0=560,H0=250){return tex(W0,H0,2,g=>{const c=W0/2;g.path(`M0 ${H0}Q${c*.72} ${H0*.62} ${c} 6Q${W0-c*.72} ${H0*.62} ${W0} ${H0}Z`,'#1d2d5e');g.path(`M70 ${H0}Q${c*.8} ${H0*.7} ${c} 62Q${W0-c*.8} ${H0*.7} ${W0-70} ${H0}Z`,'#2f4788');g.brush([60,60,W0-60,H0],['#1d2d5e','#4c67b0','#5b4a86'],{n:80,len:60,w:12,ang:1.57,a:.3,clip:`M70 ${H0}Q${c*.8} ${H0*.7} ${c} 62Q${W0-c*.8} ${H0*.7} ${W0-70} ${H0}Z`});for(let x=-3;x<=3;x++)g.rect(c+x*42-3,110+Math.abs(x)*34,6,H0,'#15224a');g.rect(110,H0-46,W0-220,12,'#17244c');
  g.curve(`M8 ${H0-6}Q${c*.72} ${H0*.6} ${c} 14Q${W0-c*.72} ${H0*.6} ${W0-8} ${H0-6}`,20,'#141f44');g.curve(`M8 ${H0-12}Q${c*.72} ${H0*.58} ${c} 9Q${W0-c*.72} ${H0*.58} ${W0-8} ${H0-12}`,4,'#7f9be0');g.curve(`M${c} 26Q${W0-c*.72} ${H0*.66} ${W0-30} ${H0-4}`,6,'#d9694c');g.blob([[c-26,34],[c,24],[c+26,34],[c+20,66],[c,84],[c-20,66]],'#c98f36',INK,3);g.el(c,52,9,9,'#ffd98a');});}
export const GROUND0='#33498a';
export const spillTex=()=>tex(620,300,1,g=>{g.path('M620 4L620 296L0 296L0 4Z',g.lg(620,0,0,0,rgba('#ff9466',.95),rgba('#ef6f4c',.72),rgba('#d85a4e',0)));g.c.globalCompositeOperation='destination-out';g.brush([0,0,620,300],['#000000'],{n:60,len:120,w:6,ang:.08,a:.5});for(let i=1;i<4;i++)g.rect(0,i*74-6,620,12,rgba('#000000',.8));});
export function castle(S,T,o){ // o:{x,z(inner corner),dir:-1 left/+1 right, ang, W, floors, seed, split}
  const {x,z,dir,ang,W,floors,seed}=o,grp=new THREE.Group();grp.position.set(x,0,z);grp.rotation.y=dir<0?ang:-ang;S.g.add(grp);
  const X=u=>dir*u,sl={lm:1,split:o.split,cool:o.cool};let y=0,back=0;const put=(m,u0,u1,yb,yt,zz,uv)=>S.quad(m,[X(dir>0?u0:u1),yt,zz],[X(dir>0?u1:u0),yt,zz],[X(dir>0?u1:u0),yb,zz],[X(dir>0?u0:u1),yb,zz],{uv,grp});
  const lan=[];
  for(let f=0;f<floors;f++){const h=f?400-f*8:560,u0=f*26,u1=W-f*22,t=tex(u1-u0,h,.95,(g,w,hh)=>storey(g,w,hh,{deep:true,seed:seed+f*7,bay:f?165:235,lit:f===0?.6:.86,rail:f>0,shop:!f}));
    put(S.mat(t,{...sl,emi:1}),u0,u1,y,y+h,-back);
    if(!f)for(const[a,b]of t.pen.lits){const m=o.spill||(o.spill=S.mat(spillTex(),{trans:true,dw:false,fog:false,op:dir>0?.95:.55})),q=dir>0?1:-1,sk=190;S.quad(m,[X(b)-q*sk*2.2,1.6,1500],[X(b),1.6,0],[X(a),1.6,0],[X(a)-q*sk*2.9,1.6,1500],{grp,ord:-17,uv:[0,0,1,1]});}
    // the inner side wall (thickness)
    S.quad(S.mat(T.side,sl),...(dir>0?[[X(u0),y+h,-back-700],[X(u0),y+h,-back],[X(u0),y,-back],[X(u0),y,-back-700]]:[[X(u0),y+h,-back],[X(u0),y+h,-back-700],[X(u0),y,-back-700],[X(u0),y,-back]]),{grp});
    const ov=f===floors-1?230:165,rise=f===floors-1?330:112,run=f===floors-1?560:0,a=u0-95,b=u1+80,yl=y+h-20,yh=yl+rise,zl=-back+ov,zh=-back-(run||38);
    const L=[X(dir>0?a:b),0,0],R=[X(dir>0?b:a),0,0];slope(S,T,[L[0]+(dir>0?40:-40)*(f===floors-1?2:0),yh,zh],[R[0],yh,zh],[R[0],yl,zl],[L[0],yl,zl],{...sl,grp});
    for(let u=u0+70;u<u1;u+=f?210:150)lan.push([X(u),yl-(f?64:84),zl-46,f?52:78,f]);
    if(f===floors-1){for(let i=0;i<2;i++){const gu=u0+W*(.24+.46*i);put(T.gable,gu-260,gu+260,yl+66,yl+330,zl-150);}S.quad(S.mat(T.ridge,sl),[L[0],yh+62,zh+6],[R[0],yh+62,zh+6],[R[0],yh-10,zh+6],[L[0],yh-10,zh+6],{grp,uv:[0,0,W/300,1]});}
    y+=h-20+(f===floors-1?0:rise*.62);back+=38;}
  // lanterns under every eave
  for(const[lx,ly,lz,s]of lan)S.flat(T.lan,lx,ly,lz,s*.67,s,{grp,ord:3});
  grp.updateMatrix();return{grp,lan:lan.map(([lx,ly,lz,s])=>{const v=V3(lx,ly+s/2,lz+8).applyMatrix4(grp.matrix);return[v.x,v.y,v.z,s*2.6,'#ff7a3c',.42];}),h:y,at:(u,yy,zz)=>V3(X(u),yy,zz).applyMatrix4(grp.matrix)};}
export const sideTex=()=>tex(700,420,.6,(g,w,h)=>{g.wood([0,0,w,h],'#22346c',{plank:36,dir:'v',seed:6,gap:2,dark:'#101a3c',light:'#4864a6'});g.rect(0,h*.45,w,14,'#15224a');g.rect(w-20,0,20,h,'#c0604e');});
export const ridgeTex=()=>tex(300,72,2.4,(g,w,h)=>{g.rect(0,8,w,h-8,'#1a2752');for(let j=0;j<4;j++){g.rect(0,14+j*14,w,3,'#0d1532');g.rect(0,17+j*14,w,2,rgba('#7f9be0',.6));}for(let i=0;i<10;i++)g.path(`M${i*30} 14Q${i*30+15} -6 ${i*30+30} 14Z`,'#2f4684','#0b1330',2);},true);
export function sB(dur){const sh=new Shot();sh.bg='#1c2c60';sh.look.vig=.3;const S=new Set3(sh,{fog:'#5a74c0',fogW:'#d98a86',fogN:1500,fogD:5200,fogM:.55,glow:[0,0,700,.55]});
  const T={roof:roofTex(3),eave:eaveTex(),under:underTex(),side:sideTex(),ridge:ridgeTex()};T.gable=S.mat(gableTex(),{trans:true});T.lan=S.mat(lanternTex('大'),{trans:true,emi:1});T.dark=true;
  // sky
  const sky=skyTex(1600,1900,1,{moon:[1010,330,58],cols:['#16265a','#24407e','#3a5ca8','#6f7fc6','#b98aa6'],seed:5,stars:170});S.flat(S.mat(sky,{fog:false,dw:false,dt:false}),0,-2600,-9000,14500,16500,{ord:-100});
  const cl=[tex(1500,520,.7,g=>cloud(g,750,440,1300,400,7,{d:'#2b4586',m:'#4766b0',l:'#89a2e0'})),tex(1500,520,.7,g=>cloud(g,750,420,1250,330,21,{d:'#33509a',m:'#5673bc',l:'#a7bbea'}))];
  const cm=cl.map(t=>S.mat(t,{trans:true,fog:false,dw:false,op:.92}));const C1=S.flat(cm[0],-2900,900,-8600,7600,2500,{ord:-90}),C2=S.flat(cm[1],3100,2600,-8400,6600,2100,{ord:-89}),C3=S.flat(cm[0],200,-300,-8000,9500,2300,{ord:-88});
  // ground
  const gt=flagTex(1200,1200,1.5,{seed:4,wet:0});const gm=S.mat(gt,{rep:[4,4],cool:[1,1,1.02]});S.floor(gm,-2400,2400,-1400,3400,0,{ord:-20});
  // painted light on the ground: hard coral shapes
  const spill=tex(2400,1800,.7,g=>{const w='#ff8a5c';const beam=(x0,x1,y0,sp,len,a)=>{g.path(`M${x0} ${y0}L${x1} ${y0}L${x1+sp+len*.28} ${y0+len}L${x0-sp*.2+len*.18} ${y0+len}Z`,g.lg(0,y0,0,y0+len,rgba('#ff9a68',a),rgba('#e8653b',a*.75),rgba('#c04a50',0)));};beam(1200-104,1200+104,60,120,760,.92);
    g.c.globalCompositeOperation='destination-out';g.brush([0,0,2400,1800],['#000000'],{n:90,len:260,w:10,ang:.05,a:.3});g.c.globalCompositeOperation='source-over';});
  S.floor(S.mat(spill,{trans:true,dw:false,fog:false,op:.85}),-1200,1200,-40,1760,1.5,{ord:-18});
  // the giants, in a V that points at the shop
  const cR=castle(S,T,{x:172,z:90,dir:1,ang:.50,W:1700,floors:5,seed:11,split:[-.0045,-.0028,.0032,1.5],cool:[1,1,1.05]});
  const cL=castle(S,T,{x:-172,z:90,dir:-1,ang:.46,W:1700,floors:6,seed:29,split:[-.004,-.004,.001,-9.5],cool:[.86,.92,1.06]});
  // colossal hanging signs
  const lights=[...cR.lan,...cL.lan];const sg=(c,u,y,z,txt,w,h,o)=>{const p=c.at(u,y,z);const t=boardTex(txt,{w,h,...o,bg:o.bg==='#8c2f34'?o.bg:'#05070d'});S.flat(S.mat(t,{trans:true,emi:.3,cool:o?.cool||[1,1,1]}),p.x,p.y,p.z,w,h,{ord:4});for(const s of[-1,1])S.flat(S.dark||(S.dark=S.mat(tex(4,4,2,g=>g.rect(0,0,4,4,'#0d1430')))),p.x+s*w*.32,p.y+h,p.z,7,90,{ord:4});};
  sg(cR,330,640,330,'万福屋',250,820,{});sg(cR,1040,1150,350,'呉服',270,640,{bg:'#8c2f34',fg:'#f3d9a0'});sg(cL,300,960,330,'大金屋',240,830,{bg:'#1a2550',fg:'#d8d9cc',gold:false});sg(cL,900,560,380,'大店',300,700,{bg:'#0f1733'});sg(cL,560,1980,300,'金',300,320,{bg:'#141c3c'});sg(cR,560,1700,300,'福',300,320,{bg:'#141c3c'});
  // ground noren of the giants
  const nts=['大金屋の印','万福屋の印'].map(W5=>tex(820,170,1.6,g=>{for(let i=0;i<5;i++){g.cel(`M${i*164+2} 0h160l-1 164q-80 6 -158 0z`,'#0b1026',{w:4,sh:[[`M${i*164} 0h40l-14 170h-26z`,'#05070d']],rim:{col:'#ff9a5c',dx:-6,dy:0}});g.text(W5[i],i*164+82,86,104,'#d8d9cc',KF);}}));for(const c of[cL,cR]){for(let k=0;k<2;k++){const a=c.at(120+k*760,470,20),b=c.at(860+k*760,470,20),l=c===cL?b:a,r=c===cL?a:b;S.quad(S.mat(nts[c===cL?0:1],{trans:true,wave:5}),[l.x,470,l.z],[r.x,470,r.z],[r.x,310,r.z],[l.x,310,l.z],{ord:3});}}
  // ---- the tiny shop : x -140..140, front at z=0
  const st=shopTex();S.flat(S.mat(shopInside(),{emi:.6}),0,0,-120,262,226,{ord:1});for(const s of[-1,1])S.quad(S.mat(WHITE(),{cool:s<0?[.74,.33,.27]:[.93,.5,.33]}),[s*128,230,-120],[s*128,230,0],[s*128,0,0],[s*128,0,-120]);S.floor(S.mat(WHITE(),{cool:[.86,.45,.32]}),-130,130,-120,0,14);
  S.flat(S.mat(st,{trans:true,cut:.5,lm:1,split:[.06,-.045,0,-6.2],cool:[1.02,1.02,1.05]}),0,0,0,300,330,{ord:2});
  const NM=S.mat(norenTex(),{trans:true,wave:5});S.flat(NM,0,152,10,236,90,{ord:3});
  slope(S,T,[-150,392,-90],[150,392,-90],[158,318,72],[-158,318,72],{lm:1,split:[.03,-.02,0,3.4],cool:[1.15,1.15,1.12],ord:2});S.quad(S.mat(T.ridge,{}),[-152,420,-88],[152,420,-88],[152,388,-88],[-152,388,-88]);
  S.flat(S.mat(tex(4,4,1,g=>g.rect(0,0,4,4,'#05080c')),{fog:false}),0,0,-140,420,430); // dark gaps
  const far=rowTex(41);S.flat(S.mat(far,{trans:true}),-330,-60,-900,2600,1300,{ord:-14});
  const LT=S.mat(lanternTex('*'),{trans:true,emi:1});const LN=S.flat(LT,0,0,0,40,60,{ord:6});LN.position.set(112,232,58);
  lights.push([112,262,70,120,'#ff8a4a',.8],[0,120,-60,190,'#ff7a3c',.28]);
  // splinters of the broken stool
  const spl=tex(260,60,4,g=>{const r=rng(6);for(let i=0;i<17;i++){const x=20+r()*220,y=16+r()*34,a=(r()-.5)*1.8,l=8+r()*20;g.at(x,y,p=>p.cel(`M${-l/2} -2L${l/2} -3.4L${l/2+3} 1L${-l/2-3} 3Z`,r()<.5?'#d99a68':'#9c6a78',{w:1.1}),{rot:a});}});S.flat(S.mat(spl,{trans:true,dt:false}),36,-6,66,215,50,{ord:5});
  // ---- merchant with a broom, redrawn on ones
  const MW=250,MH=230,mt=tex(MW,MH,3.6,()=>{}),MM=S.mat(mt,{trans:true,cut:.01,dt:false});const MQ=S.flat(MM,0,-14,80,MW,MH,{ord:7});
  const shd=tex(220,120,2,g=>{g.path('M100 6Q120 0 130 10L214 96Q170 124 120 104Z',rgba('#151c48',.72));g.el(108,12,34,9,rgba('#10163a',.7));});S.floor(S.mat(shd,{trans:true,dw:false}),-110,110,60,190,2.5,{ord:-10});
  // the arms end at the wrist (hands 'none'); pole is drawn whole, then each fist is closed over it with its own piece of pole between palm and fingers
  const drawM=t=>{const g=mt.pen,c=g.c;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,g.cv.width,g.cv.height);c.scale(g.cv.width/MW,g.cv.height/MH);const a=Math.sin(t*5.2),k=ease(.5+a*.5),bx=lerp(2,50,k),hx=lerp(8,20,k),T0=[hx-6,-131],T1=[bx+4,-28],on=q=>[lerp(T0[0],T1[0],q),lerp(T0[1],T1[1],q)],sc=165/860,th=Math.atan2(T1[1]-T0[1],T1[0]-T0[0]),PALM=38*.76*sc;
    const G1=on(.17),G2=on(.47),r1=th-Math.PI/2-.12,r2=th+Math.PI/2+.10,w1=[G1[0]-Math.cos(r1)*PALM,G1[1]-Math.sin(r1)*PALM],w2=[G2[0]-Math.cos(r2)*PALM,G2[1]-Math.sin(r2)*PALM];
    const pole=(p,A,B,u=1)=>{p.line([A,B],4.1*u,INK);p.line([A,B],2.6*u,'#d59a5e');p.line([[A[0]+.7*u,A[1]],[B[0]+.7*u,B[1]]],.8*u,'#ffc58c');};
    g.at(MW/2-14,MH-14,p=>{if(cast.merchant)p.at(0,0,z=>cast.merchant(z,{view:'3q',expr:'calm',look:[.4,.8],t,light:'split',bow:.20+.05*a,armL:[w1[0]/sc,w1[1]/sc],armR:[w2[0]/sc,w2[1]/sc],rotL:r1,rotR:r2,handL:'none',handR:'none',tilt:.10+.03*a}),{s:sc});else walker(p,{seed:2,pole:false});
      pole(p,T0,T1);const d0=[Math.cos(th),Math.sin(th)];
      if(cast.hand)for(const[w,r,fl]of[[w2,r2,true],[w1,r1,false]])p.at(w[0],w[1],z=>cast.hand(z,{who:'merchant',pose:'grip',light:'coral',size:76,rot:r,flip:fl,hold:q=>pole(q,[-d0[0]*27,-d0[1]*27],[d0[0]*27,d0[1]*27],1/sc)}),{s:sc});
      const f=lerp(-1,1,k)*-7;p.at(bx,0,q=>{q.cel(`M1 -31L11 -31Q14 -18 ${23+f} 1L${17+f} 4L${13+f} 1L${8+f} 5L${3+f} 1L${-2+f} 5L${-9+f} 1Q-1 -16 1 -31Z`,'#c98a4a',{w:1.6,lines:[[`M4 -28Q2 -14 ${-1+f} 1`,.9],[`M6 -28Q7 -12 ${8+f} 1`,.9],[`M9 -28Q12 -12 ${16+f} 0`,.9]],sh:[[`M-4 -31L5 -31Q3 -14 ${3+f} 6L-16 6Z`,'#8c5a4a']]});q.line([[.5,-26],[11.5,-26]],2.4,'#e2553d');q.line([[.8,-22],[11.4,-22]],1.2,'#e2553d');});
      const d=clamp(Math.sin(t*5.2+1.1));if(d>.2)for(let i=0;i<5;i++)p.blob([[bx+26+i*8+d*12-6*d,-3-i*2.6*d],[bx+26+i*8+d*12,-3-i*2.6*d-5*d],[bx+26+i*8+d*12+6*d,-3-i*2.6*d],[bx+26+i*8+d*12,-i*2.6*d]],rgba('#f3cdb8',.6));});mt.needsUpdate=true;};
  // ---- tiny crowds under the giants
  const at=walkerAtlas(false,1.2),r=rng(8),L=[];for(let i=0;i<150;i++){const s=r()<.5?-1:1,u=r();const x=s*(300+u*1150),z=150+Math.abs(x)*.60+(r()**1.7)*520;L.push({x,z,v:(r()<.5?-1:1)*(24+r()*50),ph:r(),col:(r()*8)|0,y:0,rot:0,tint:.72+r()*.4});}L.sort((a,b)=>a.z-b.z);
  crowd(S,bodyGeo(),S.mat(at,{trans:true,cut:.3,defs:{CROWD:1}}),L,8);
  const sq=new THREE.PlaneGeometry(150,70);sq.rotateX(-Math.PI/2);sq.translate(-50,2,-18);const sT=tex(150,70,1,g=>g.path('M146 60Q130 70 108 60L4 16Q20 2 60 12Z',rgba('#131a44',.62)));crowd(S,sq,S.mat(sT,{trans:true,dw:false,defs:{CROWD:2}}),L,-9);
  for(const q of L)if(q.col%3===0)lights.push([q.x+16,58,q.z+4,60,'#ff8a44',.55]);
  glows(S,lights,40);
  // low night mist between the houses
  const mist=tex(1600,300,.5,g=>blurred(g,26,b=>{const q=rng(4);for(let i=0;i<34;i++)b.el(120+q()*1360,170+q()*70,80+q()*170,16+q()*26,rgba(q()<.5?'#8fa5e6':'#d7909c',.10+.1*q()));}));const M1=S.flat(S.mat(mist,{trans:true,dw:false,fog:false}),0,-60,560,3600,520,{ord:41}),M2=S.flat(S.mat(mist,{trans:true,dw:false,fog:false,op:.8}),300,700,-300,5200,900,{ord:-15});
  // near lens foreground: a dark out-of-focus pillar and a lantern swept past during the burst
  const fgT=tex(200,900,.5,g=>blurred(g,12,b=>{b.rect(-60,-40,200,980,'#05070a');b.rect(130,-40,9,980,'#c4604c');}));S.flat(S.mat(fgT,{trans:true,fog:false,dw:false,dt:false}),-425,-2300,1500,170,4600,{ord:70});S.flat(S.mat(fgT,{trans:true,fog:false,dw:false}),560,-100,2050,170,1700,{ord:71});
  // onlookers close to the lens: black, out of focus, coral rim
  const hd=tex(900,420,.5,g=>blurred(g,4.5,b=>{for(const[x,y,q,kd]of[[60,150,1.25,0],[250,215,1,1],[640,235,.95,0],[830,140,1.3,1]]){b.at(x,y,z=>{const P='M-150 420C-152 190 -110 120 -46 104C-66 70 -66 0 -40 -24Q0 -52 40 -24C66 0 66 70 46 104C110 120 152 190 150 420Z';z.path(P,'#05070a');z.path(kd?'M-34 -22C-60 -60 -30 -86 0 -84C30 -86 60 -60 34 -22Z':'M-12 -30Q-20 -76 2 -80Q22 -74 12 -30Z','#05070a');z.rim(P,{col:'#d9694c',dx:-7,dy:4});},{s:q});}}));S.flat(S.mat(hd,{trans:true,fog:false,dw:false,dt:false}),40,-172,1900,960,420,{ord:69});
  S.camFn=t=>{const a=kf(t,[[0,0],[.95,.06],[1.45,1]]),b=ease(prog(t,1.72,2.72)),d=t-1.45,e=prog(t,2.6,dur);
    const z0=lerp(lerp(455,430,prog(t,0,.95)),lerp(720,700,prog(t,1.45,1.75)),a);
    const z=lerp(z0,2650+e*280,b);
    return{p:[lerp(lerp(26,-6,a)+t*5,30-e*46,b),lerp(lerp(118,166,a),330+e*200,b),z],pitch:lerp(lerp(-.015,.02,a),.150-e*.028,b),yaw:lerp(lerp(.03,0,a),0,b),roll:Math.sin(b*Math.PI)*-.05+lerp(.008,-.006,a),zoom:lerp(1,.63,b),fd:lerp(z0,2300,b)};};
  sh.upd=t=>{S.setCam(t);if(t<3.2||1)drawM(t);C1.position.x=t*190;C2.position.x=t*260;C3.position.x=t*120;M1.position.x=t*60;M2.position.x=-t*80;LN.rotation.z=Math.sin(t*2.4)*.05;};
  return sh;}
// ================================================================== SHOT 3 : the first drop
export function ribGeo(W0,A,B,{pitch=26,rad=8,seg=7,cs=9}={}){ // corrugated tile roof between ridge line A and eave line B (y,z) ; slight concave curve
  const P=[],N=[],U=[],I=[];const n=Math.round(W0/pitch),sl=Math.hypot(A[0]-B[0],A[1]-B[1]),ty=(B[0]-A[0])/sl,tz=(B[1]-A[1])/sl,ny=tz,nz=-ty;let v=0;
  for(let i=0;i<n;i++){const prof=[[0,0,0,1],[1,0,0,1]];const cx=pitch*.31;for(let k=0;k<=cs;k++){const a=Math.PI*(1-k/cs);prof.push([cx+Math.cos(a)*rad*.92,Math.sin(a)*rad,Math.cos(a),Math.sin(a)]);}prof.push([pitch-1,0,0,1],[pitch,0,0,1]);const m=prof.length;
    for(let j=0;j<=seg;j++){const q=j/seg,sag=-Math.sin(q*Math.PI)*sl*.045,y=lerp(A[0],B[0],q)+ny*sag,z=lerp(A[1],B[1],q)+nz*sag;for(const[x,h,nx,nn]of prof){P.push(-W0/2+i*pitch+x,y+ny*h,z+nz*h);N.push(nx,ny*nn,nz*nn);U.push((i*pitch+x)/260,1-q*sl/300);}}
    for(let j=0;j<seg;j++)for(let k=0;k<m-1;k++){const a=v+j*m+k,b=a+m;I.push(a,b,a+1,b,b+1,a+1);}v+=m*(seg+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g;}
export const capTex=()=>tex(26,34,9,(g,w,h)=>{g.path('M17 14Q21.5 25 26 14V22Q21.5 32 17 22Z','#33498a',INK,1.1);g.path('M0 14Q1 25 0 25Z','#33498a');g.el(8,12,8.4,8.4,'#5a76bc',0,INK,1.5);g.el(8,12,5.6,5.6,'#34508f',0,'#141f48',.9);g.at(8,12.4,p=>p.path('M0 -4C1 -1 2.7 0 2.7 1.6A2.7 2.7 0 0 1 -2.7 1.6C-2.7 0 -1 -1 0 -4Z','#8ba3e4'));g.path('M1.6 8Q5 3.6 11 5',null,'#cfdcfa',1.1);g.path('M14.6 15Q12.6 19.4 8 19.4',null,'#ff9a68',1.3);},true);
export function dropDraw(g){ // the hero drop, 300 units, a whole street upside-down inside
  const p='M0 -190C26 -120 92 -52 100 22C106 92 58 140 0 140C-58 140 -106 92 -100 22C-92 -52 -26 -120 0 -190Z';
  g.cel(p,g.lg(0,-190,0,140,'#4864a6','#2e4a98','#6f8fe0','#a9c0f6'),{w:9,fn:k=>{k.path('M-120 30Q-30 76 120 6V170H-120Z','#7f9ce8');k.path('M-120 74Q-10 112 120 52V170H-120Z','#b9cdfa');
    k.path('M10 -120C52 -60 92 -16 92 30C92 70 74 100 52 116C70 70 62 10 34 -34Z','#f0785a');k.path('M30 -66C58 -26 78 6 78 34C78 58 70 80 60 92C66 56 56 14 40 -20Z','#ffb27a');
    k.path('M-60 -4L-34 -26H8L30 -4L24 4V34H-54V4Z','#1c2c62');k.rect(-44,8,20,18,'#ffb052');k.rect(-14,8,20,18,'#ff9a5c');}});
  g.path('M-74 34C-78 -6 -52 -48 -30 -80C-44 -34 -60 0 -58 38C-57 62 -48 82 -36 96C-60 84 -72 62 -74 34Z','#ffffff');g.el(-46,112,9,6,'#ffffff',.6);g.el(46,-6,8,12,'#fff3d6',-.4);}
export function sC(dur){const sh=new Shot();sh.bg='#22357a';sh.look.vig=.32;const S=new Set3(sh,{fog:'#5670c4',fogW:'#c4808c',fogN:1200,fogD:6000,fogM:.7,glow:[0,0,500,.5]});
  const MOON=[-1500,6400,-20000];S.flat(S.mat(skyTex(1500,1500,1,{cols:['#14224e','#1f3673','#37569f','#6176c0','#a08cb8'],stars:130,seed:12}),{fog:false,dw:false,dt:false}),0,-9000,-22000,34000,36000,{ord:-100});
  const mt=tex(600,600,1,g=>{g.glow(300,300,300,'#9dbcf6',.6);g.glow(300,300,170,'#e6eeff',.6);g.el(300,300,84,84,'#f6f4e2');g.el(276,284,24,16,rgba('#c3cee4',.7),.3);g.el(322,330,18,12,rgba('#c3cee4',.6));g.el(330,272,10,8,rgba('#c3cee4',.5));});S.flat(S.mat(mt,{trans:true,fog:false,dw:false,dt:false}),MOON[0],MOON[1]-4300,MOON[2],8600,8600,{ord:-99});
  const cc=[[5,340,{}],[13,300,{d:'#23397c',m:'#3c57a4',l:'#7c97dc'}],[31,380,{d:'#1b2c66',m:'#31498f',l:'#6a86cf',hi:'#a9c0f2'}]].map(([k,h,o])=>S.mat(tex(1500,520,.8,g=>cloud(g,750,450,1380,h,k,{lx:-.2,...o})),{trans:true,fog:false,dw:false,dt:false,op:.96}));
  const CL=[[cc[0],-5200,7600,15000,5200,3400],[cc[1],7400,5600,13000,4500,2700],[cc[0],9000,900,16000,4800,2100],[cc[1],-6800,700,15000,5000,1900],[cc[2],3000,9800,19000,6200,4700],[cc[2],-9500,3600,15000,4400,4300]].map(([m,x,y,w,h,v],i)=>{const q=S.flat(m,0,0,-19000+i*100,w,h,{ord:-98+i});q.position.set(x,y,0);q.v=v;q.x0=x;return q;});
  // roofs of the city behind
  S.flat(S.mat(rowTex(5,{c0:'#4a66b4',c1:'#36509a',lit:.35}),{trans:true,fog:false}),200,-700,-5200,7600,3300,{ord:-40});S.flat(S.mat(rowTex(23,{c0:'#33509c',c1:'#273f80',lit:.5,tower:false}),{trans:true,fog:false}),-150,-500,-2400,4000,1750,{ord:-38});
  // our roof, real relief
  const W0=1092,RT=roofTex(5);S.add(ribGeo(W0,[640,-240],[418,170],{seg:8}),S.mat(RT,{lm:5,Lw:[.92,-.1,.42],split:[.012,-.03,.02,8.6],cool:[.92,.96,1.1]}),0);
  const RG=S.mat(ridgeTex(),{cool:[1.05,1.05,1.12]});S.quad(RG,[-W0/2,716,-236],[W0/2,716,-236],[W0/2,628,-228],[-W0/2,628,-228],{uv:[0,0,4,1]});
  const oni=tex(120,150,2,g=>{g.cel('M8 146Q0 84 26 58Q30 18 60 6Q90 18 94 58Q120 84 112 146Z','#2b4080',{w:2.5,sh:[['M0 0H48L40 150H0Z','#1a2856']],rim:{col:'#a9c0f2',dx:5,dy:6},lines:[['M30 66Q60 44 90 66',3]]});g.at(60,92,p=>{p.el(0,0,25,25,'#3f5aa4',0,INK,3.5);p.path('M0 -15C4 -5 10 0 10 6A10 10 0 0 1 -10 6C-10 0 -4 -5 0 -15Z','#a9c0f2');});});S.flat(S.mat(oni,{trans:true,cut:.4}),-190,630,-222,104,130,{ord:1});
  const cap=capTex();S.quad(S.mat(cap,{trans:true,cut:.4,rep:[W0/26,1]}),[-W0/2,433,176],[W0/2,433,176],[W0/2,399,178],[-W0/2,399,178],{ord:2});
  S.quad(S.mat(underTex(),{cool:[1.25,1,.95]}),[-W0/2,402,172],[W0/2,402,172],[W0/2,360,-30],[-W0/2,360,-30],{uv:[0,0,W0/200,1]});S.quad(S.mat(eaveTex(),{lm:1,split:[.02,-.05,0,16]}),[-W0/2,404,174],[W0/2,404,174],[W0/2,380,170],[-W0/2,380,170],{uv:[0,.5,W0/260,1]});
  // shop front below
  S.flat(S.mat(tex(1092,400,1.6,(g,w,h)=>storey(g,w,h,{bay:182,seed:66,lit:.5,shop:true})),{emi:1,cool:[.72,.74,.98]}),0,0,-30,W0,400);const NM=S.mat(norenTex(),{trans:true,wave:9});S.flat(NM,-40,236,6,400,150,{ord:3});
  const LT=S.mat(lanternTex('*'),{trans:true,emi:1}),lan=[[-300,300],[168,300],[420,300]].map(([x,y])=>{const L=S.flat(LT,0,-86,0,62,92,{ord:6});L.position.set(x,y+86,126);return L;});
  const G=glows(S,[[168,345,132,260,'#ff7f42',.75],[-300,345,132,240,'#ff7f42',.65],[420,345,132,240,'#ff7f42',.6],[0,150,20,420,'#e8603a',.35]],40);
  // wooden step and wet stones
  const gt=flagTex(1200,1200,1.7,{seed:22,wet:.7,base:'#3a529c'});const mir=new THREE.Group();mir.scale.y=-1;mir.updateMatrix();S.g.add(mir);S.floor(S.mat(WHITE(),{cool:[.12,.17,.40]}),-900,900,-60,1500,-900,{ord:-60});
  S.flat(S.mat(tex(1092,400,.5,(g,w,h)=>storey(g,w,h,{bay:182,seed:66,lit:.5,shop:true})),{emi:1,cool:[.8,.8,.95]}),0,0,-30,W0,400,{grp:mir,ord:-50});const stT=tex(100,420,1,g=>{const q=rng(6);for(let i=0;i<44;i++){const y=q()*420,k=1-Math.abs(y/420-.35),w=(8+q()*26)*k;g.el(50+(q()-.5)*16,y,w,2.5+q()*4,rgba(q()<.3?'#ffd08a':'#ff8a50',.35+.5*q()*k));}},false,1.5),SM=S.mat(stT,{trans:true,dw:false,fog:false,op:.75});for(const x of[-300,168,420])S.floor(SM,x-60,x+60,150,760,1,{ord:-26});
  S.floor(S.mat(gt,{trans:true,dw:false,cool:[.9,.92,1.05]}),-900,900,-30,1770,0,{ord:-30,uv:[0,0,1.5,1.5]});
  const step=tex(1092,60,1.6,(g,w,h)=>g.wood([0,0,w,h],'#54528c',{plank:20,dir:'h',seed:9,gap:1.6,dark:'#1a2350',light:'#f08a68'}));S.floor(S.mat(step,{lm:1,split:[.02,0,.0,2]}),-546,546,-30,70,34,{ord:1});S.quad(S.mat(step,{cool:[.55,.55,.8]}),[-546,34,70],[546,34,70],[546,0,70],[-546,0,70],{ord:1});
  const sp=S.mat(spillTex(),{trans:true,dw:false,fog:false,op:.9});for(const[a,b]of[[-330,-200],[230,330]])S.quad(sp,[b+150,1.2,640],[b,1.2,72],[a,1.2,72],[a+90,1.2,640],{ord:-28});
  // the puddle
  const PX=40,PZ=330;const pud=tex(420,240,1.8,g=>{const p='M20 120C10 70 90 60 130 40C190 10 260 34 310 40C380 48 412 90 398 130C388 180 320 190 270 204C200 224 130 214 90 196C50 180 26 160 20 120Z';g.path(p,g.lg(0,20,0,220,'#4a5cb0','#2a4490','#1c2f72'),'#131d48',5);g.clip(new Path2D(p),k=>{k.brush([0,0,420,240],['#6f8fe0','#5a4a90','#3f5fb4','#16245c'],{n:120,len:150,w:9,a:.3,ang:.03});for(let i=0;i<15;i++){const y=i*17,w=(30-i*.9)*(.7+.5*Math.sin(i*2.7)),x=300+Math.sin(i*1.9)*7;k.el(x,y,w,6.4,rgba(i%3?'#ff9458':'#ffd08a',.92));}for(let i=0;i<15;i++)k.el(84+Math.sin(i*2.1)*5,i*17,(17-i*.6)*(.7+.4*Math.sin(i*3.1)),5,rgba('#f0785a',.7));k.curve('M30 118C24 82 92 70 134 50C190 22 256 42 306 48',4,rgba('#cfdcfa',.8));});});S.floor(S.mat(pud,{trans:true,dw:false,fog:false}),PX-160,PX+160,PZ-92,PZ+92,2,{ord:-24});
  const HIT=1.42,ringT=tex(200,200,2,g=>{g.el(100,100,88,88,null,0,'#0f1a44',13);g.el(100,100,88,88,null,0,'#d6e2ff',7);}),RM=[0,1,2].map(i=>S.mat(ringT,{trans:true,dw:false,fog:false})),RQ=RM.map(m=>S.floor(m,-1,1,-1,1,3,{ord:-22}));RQ.forEach(q=>q.position.set(PX,0,PZ));
  const CW=200,CH=170,ct=tex(CW,CH,4,()=>{}),CM=S.mat(ct,{trans:true,fog:false,cut:.01,dt:false}),CQ=S.flat(CM,PX,-14,PZ+4,CW,CH,{ord:20});
  const crown=t=>{const g=ct.pen,c=g.c,k=t-HIT;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,g.cv.width,g.cv.height);CQ.visible=k>=0;if(k<0)return;c.scale(4,4);const up=Math.sin(clamp(k/.34)*Math.PI),R=lerp(12,50,outCubic(clamp(k/.3))),h=46*up,x0=CW/2,y0=CH-22;
    if(k<.42){const wall=back=>{const n=back?7:6,N=84,B=[],T=[],Z=[],W2=clamp(k/.12);for(let i=0;i<=N;i++){const a=(back?Math.PI:0)+Math.PI*i/N,q=Math.pow(.5+.5*Math.cos(i/N*n*TAU+Math.PI+(back?0:.4)),4.6),j=.72+.42*Math.sin(Math.floor(i/N*n)*2.6+(back?1:0)),H=h*(.24+.86*q*j)*Math.min(1,.45+Math.abs(Math.sin(a))*1.2),rx=R*(1.04+.26*H/50);B.push([x0+Math.cos(a)*R,y0-8+Math.sin(a)*R*.30]);T.push([x0+Math.cos(a)*rx,y0-8+Math.sin(a)*rx*.30-H]);if(q>.985&&(!Z.length||i-Z[Z.length-1][2]>4))Z.push([...T[i],i,Math.cos(a)]);}
        const d='M'+[...B,...T.reverse()].map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z';g.c.save();g.c.globalAlpha=back?.9:.94;
        g.cel(d,back?'#4f70cc':'#8fb0f4',{w:1.25,sh:back?[[`M${x0+R*.25} 0H${CW}V${CH}H${x0+R*.4}Z`,'#b86064']]:[[`M0 0H${x0-R*.5}L${x0-R*.3} ${CH}H0Z`,'#5f80dc'],[`M${x0+R*.55} 0H${CW}V${CH}H${x0+R*.4}Z`,'#ff9f74']],fn:back?null:z=>{z.curve(`M${x0-R*.9} ${y0-6}Q${x0} ${y0+R*.36-6} ${x0+R*.9} ${y0-6}`,1.6,'#e8f0ff');}});g.c.restore();
        for(const[X,Y,,c0]of Z)g.el(X+c0*4,Y-6-5*W2-10*clamp(k-.1),2.6,3.3,back?'#9db8f4':'#e3ecff',0,INK,1);};wall(true);wall(false);}
    const r=rng(8);for(let i=0;i<16;i++){const vx=(r()-.5)*300,vy=130+r()*190,X=x0+vx*(k+.03),Y=y0-8-(vy*k-480*k*k),q=(1.4+r()*2.6)*(1-k*.8);if(Y<y0+4&&q>.3)g.el(X,Y,q*.8,q*1.25,i%3?'#cfdcff':'#ffc29a',vx*.002,INK,1);}
    if(k>.22&&k<.66){const j=Math.sin((k-.22)/.44*Math.PI)*40;g.cel(`M${x0-11} ${y0-4}Q${x0-4} ${y0-j*.5} ${x0-3.4} ${y0-j}Q${x0} ${y0-j-10} ${x0+3.4} ${y0-j}Q${x0+4} ${y0-j*.5} ${x0+11} ${y0-4}Z`,'#a9c0f6',{w:1.5,rim:{col:'#ff9a68',dx:-3,dy:0}});}
    ct.needsUpdate=true;
  };
  const R1=rain(S,{n:420,box:[1100,1300,1100],v:[-90,-1800,40],len:80,wd:.5,near:70,op:.85}),R2=rain(S,{n:700,box:[2600,3000,2600],v:[-90,-2000,40],len:130,wd:1.1,near:600,op:.6,seed:9}),RR=rings(S,[-540,540,90,900],240,.6,-20);
  const haze=S.flat(S.mat(tex(400,300,.5,g=>blurred(g,30,b=>{const q=rng(3);for(let i=0;i<20;i++)b.el(60+q()*280,60+q()*180,60+q()*60,20+q()*20,rgba(q()<.5?'#8fa5e6':'#e79a94',.12));})),{trans:true,fog:false,dw:false}),0,-40,300,1500,900,{ord:30});
  // hero drop lives in screen space, just in front of the lens
  const DR=sh.layer({x:540,y:900,box:[-130,-210,130,160],res:1.6,draw:g=>dropDraw(g)});DR.mesh.renderOrder=200;
  S.camFn=t=>{const a=ease(prog(t,.74,1.46)),e=prog(t,1.45,dur),u=prog(t,0,.74);
    const y=lerp(700+u*16,196,a)-e*8,z=lerp(690-u*26,640,a)-e*26,pit=kf(t,[[0,.33],[.62,.30],[1.06,-.38],[1.46,-.50]]);
    return{p:[lerp(-40+u*14,PX+6,a),y,z],pitch:pit,yaw:lerp(.02,-.01,a),roll:lerp(.03,-.02,a)+Math.sin(a*Math.PI)*.05,zoom:1,fd:lerp(900,420,a)};};
  sh.upd=t=>{S.setCam(t);CL.forEach(c=>c.position.x=c.x0+c.v*t);crown(t);lan.forEach((l,i)=>l.rotation.z=Math.sin(t*3+i)*.06);
    const op=ease(prog(t,.7,1.35));R1.material.uniforms.op.value=.9*op;R2.material.uniforms.op.value=.65*op;RR.material.uniforms.op.value=.7*ease(prog(t,1,1.5));haze.material.uniforms.op.value=.9*op;G.material.uniforms.op.value=1+.35*op;
    RQ.forEach((q,i)=>{const k=t-HIT-.02-i*.10,r=k>0?150*outCubic(clamp(k/.75)):.01;q.scale.set(r,1,r*.92);RM[i].uniforms.op.value=k>0?Math.pow(1-clamp(k/.75),1.2)*.95:0;});
    // drop: born beside the moon, rushes at the lens, then falls with us and hits
    const b=prog(t,.26,.74),f=inCubic(b),c=S.camFn(t);DR.alpha=t>.24&&t<HIT?1:0;let s=lerp(.012,1.75,f),x=lerp(410,560,b),y=lerp(330,860,Math.pow(b,1.6));if(t>.74){const q=ease(prog(t,.74,1.02));s=lerp(1.75,.92,q);y=lerp(860,790,q);x=lerp(560,552,q);const w=prog(t,1.18,HIT);if(w>0){const M=new THREE.Matrix4().copy(S.camM(c)).invert(),v=V3(PX,6,PZ).applyMatrix4(M),tx=540+v.x/-v.z*D,ty=960-v.y/-v.z*D;const e=inCubic(w);x=lerp(x,tx,e);y=lerp(y,ty,e);s=lerp(.92,.16,e);}}
    const st=t<.74?1+.1*Math.sin(t*30):1+.10*Math.sin(prog(t,.74,1.1)*Math.PI)+.03*Math.sin(t*34);DR.x=x;DR.y=y;DR.sx=s/Math.sqrt(st);DR.sy=s*st;};
  return sh;}
// ================================================================== SHOT 7 : a river of umbrellas
export function umbTex(){const R=70;return tex(2*R,2*R,7.4,g=>{g.c.translate(R,R);const n=20,r=rng(3);g.el(0,0,R-2,R-2,'#f1e8d6');
  for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,q=R-1.5;g.path(`M0 0L${Math.cos(a)*q} ${Math.sin(a)*q}Q${Math.cos((a+b)/2)*(q-2.6)} ${Math.sin((a+b)/2)*(q-2.6)} ${Math.cos(b)*q} ${Math.sin(b)*q}Z`,i%2?'#f3ecdc':'#e3dccf');
    g.path(`M0 0L${Math.cos(a)*q} ${Math.sin(a)*q}L${Math.cos(a+.10)*(q-1)} ${Math.sin(a+.10)*(q-1)}Z`,rgba('#9aa3cc',.45));}
  g.el(0,0,R-3.4,R-3.4,null,0,'#3a4f92',4.2);
  MARK(g,55,'#e04a35');
  for(let i=0;i<n;i++){const a=i/n*TAU;g.line([[Math.cos(a)*5,Math.sin(a)*5],[Math.cos(a)*(R-2),Math.sin(a)*(R-2)]],.75,rgba('#3a2440',.55));}
  for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,q=R-1.8;g.curve(`M${Math.cos(a)*q} ${Math.sin(a)*q}Q${Math.cos((a+b)/2)*(q-2.6)} ${Math.sin((a+b)/2)*(q-2.6)} ${Math.cos(b)*q} ${Math.sin(b)*q}`,2.6,INK);}
  for(let i=0;i<46;i++){const a=r()*TAU,q=10+r()*(R-18),l=.8+r()*1.5;g.at(Math.cos(a)*q,Math.sin(a)*q,p=>{p.el(0,0,l*1.7,l,rgba('#6a7fc0',.55),0);p.el(-l*.3,-l*.25,l*.7,l*.35,'#ffffff');},{rot:a});}
  g.el(0,0,5,5,'#2a1c30',0,INK,1.6);g.el(-1,-1,2,2,'#e8a070');});}
export function umbGeo(R=70,hh=17,seg=40,rings=3){const P=[],N=[],U=[],I=[];const prof=k=>hh*(1-k)*(1+.35*k);for(let j=0;j<=rings;j++)for(let i=0;i<=seg;i++){const k=j/rings,a=i/seg*TAU,x=Math.cos(a)*k*R,z=Math.sin(a)*k*R;P.push(x,prof(k),z);const nx=Math.cos(a)*.42,nz=Math.sin(a)*.42;N.push(nx,.9,nz);U.push(.5+x/R/2*.985,.5-z/R/2*.985);}
  for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;I.push(a,b,a+1,b,b+1,a+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g;}
export function fujiTex(){return tex(2400,900,.7,(g,w,h)=>{const p='M0 900L0 800Q640 690 960 250Q1010 168 1070 160L1110 172L1150 158L1200 170Q1260 178 1320 262Q1640 690 2400 800V900Z';g.path(p,g.lg(0,150,0,850,'#6f86d0','#4f69b8','#5a6fc0'));g.clip(new Path2D(p),k=>{k.brush([300,200,2000,900],['#3f5aa8','#7f95d8','#5b5aa6'],{n:130,len:260,w:26,ang:1.0,spread:.5,a:.2});k.path('M900 340Q1010 168 1070 150L1200 150Q1270 190 1380 340L1330 330L1300 380L1262 322L1230 420L1196 330L1160 372L1130 318L1090 430L1060 330L1010 380L985 330L940 366Z','#dfe6fa');k.path('M900 340Q1010 168 1070 150L1120 150L1096 260L1060 330L1010 380L985 330L940 366Z','#a9b9ec');k.path('M1230 150L1270 190L1400 360L1330 330L1300 380L1262 322Z','#f2b7a8');});g.c.globalCompositeOperation='destination-out';g.rect(0,560,w,340,g.lg(0,560,0,800,'rgba(0,0,0,0)','rgba(0,0,0,1)'));});}
export function sG(dur){const sh=new Shot();sh.bg='#22357a';sh.look.vig=.3;const S=new Set3(sh,{fog:'#5b74c8',fogW:'#e58d7c',fogN:900,fogD:7000,fogM:.86,glow:[0,0,900,.5]});
  const T={roof:roofTex(9),eave:eaveTex(),under:underTex(),side:sideTex(),ridge:ridgeTex()};T.gable=S.mat(gableTex(),{trans:true});const T2={...T,roof:shingleTex(4)};const LAN=S.mat(lanternTex('*'),{trans:true,emi:1}),LAN2=S.mat(lanternTex('酒'),{trans:true,emi:1});
  const ZF=-15000,ZN=2800,SW=720;
  // sky, moonlit clouds, Fuji at the end of the avenue
  S.flat(S.mat(skyTex(1500,900,1,{cols:['#1d2f6c','#2f4c98','#5470c0','#8e96d6','#d79aa2'],stars:40,seed:8}),{fog:false,dw:false,dt:false}),0,-3800,-30000,40000,16500,{ord:-100});
  const ct=[tex(1500,520,.7,g=>cloud(g,750,440,1350,360,5,{d:'#2a4488',m:'#4a69b6',l:'#8fa6e4'})),tex(1500,520,.7,g=>cloud(g,750,430,1300,300,13,{d:'#385298',m:'#6179c2',l:'#b0bdec'}))].map(t=>S.mat(t,{trans:true,fog:false,dw:false,dt:false,op:.9}));
  S.flat(S.mat(fujiTex(),{trans:true,fog:false,dw:false,dt:false}),60,-900,-28000,15000,5600,{ord:-96});const CL=[S.flat(ct[0],-6500,2600,-27500,14000,4600,{ord:-95}),S.flat(ct[1],7200,3300,-27400,13000,4000,{ord:-94}),S.flat(ct[0],1500,6200,-27300,17000,4200,{ord:-93})];
  // wet street
  const mir=new THREE.Group();mir.scale.y=-1;mir.updateMatrix();
  const under=S.floor(S.mat(WHITE(),{cool:[.13,.19,.42]}),-SW-60,SW+60,ZF,ZN,-1300,{ord:-60});
  const gt=flagTex(1440,1440,1.42,{seed:14,wet:.62,base:'#3a529c'});S.floor(S.mat(gt,{trans:true,dw:false,rep:[1,(ZN-ZF)/1440],lm:4,cool:[.82,.86,1.0],op:1}),-SW-60,SW+60,ZF,ZN,0,{ord:-30});
  // houses
  const r=rng(21),lights=[],spillL=[];const fac=[0,1,2,3].map(i=>[tex(760,330,1.15,(g,w,h)=>storey(g,w,h,{bay:150+i*20,seed:40+i*9,lit:.72,shop:true})),tex(760,260,1.15,(g,w,h)=>storey(g,w,h,{bay:190,seed:80+i*7,lit:.6,rail:true}))]);
  const FM=[-1,1].map(d=>fac.map(f=>f.map(t=>S.mat(t,{emi:1,cool:d<0?[.8,.88,1.08]:[1.02,.98,1.06]}))));
  const nor=['#22336e','#8c2f34','#d8d9cc'].map((c,i)=>S.mat(tex(300,80,2,g=>{for(let k=0;k<3;k++){g.cel(`M${k*100+1} 0h98v76q-49 5 -98 0z`,c,{w:3,sh:[[`M${k*100} 0h26l-8 80h-18z`,dk(c,.4)]]});g.text(['酒','米','茶'][i],k*100+50,40,46,i===2?'#22336e':'#d8d9cc',KF);}}),{trans:true,wave:4}));
  for(const d of[-1,1]){let z=ZN;while(z>ZF){const far=z<-9000,w=far?1500:560+r()*420,h1=300+r()*40,h2=210+r()*70,k=(r()*4)|0,x=d*(SW+20+r()*40),z1=z-w,F=FM[(d+1)/2][k],lm={lm:1,split:d>0?[0,.02,.0,-13.5]:[0,-.02,0,-40]};
      const q=(m,xx,yb,yt,za,zb,grp,ord=0)=>S.quad(m,d<0?[xx,yt,zb]:[xx,yt,za],d<0?[xx,yt,za]:[xx,yt,zb],d<0?[xx,yb,za]:[xx,yb,zb],d<0?[xx,yb,zb]:[xx,yb,za],{grp,ord,uv:[0,0,far?2:1,1]});
      for(const G of[S.g,mir]){q(F[0],x,0,h1,z,z1,G,G===mir?-50:0);if(G===mir&&z<-5000)continue;q(F[1],x+d*50,h1-10,h1+h2,z,z1,G,G===mir?-50:0);}
      const TT=r()<.36?T2:T;S._m=TT===T2?(S.m2||(S.m2={})):(S.m1||(S.m1={}));const C=[[.72,.78,1.0],[1.05,1.05,1.1],[.6,.68,.98]][(r()*3)|0];
      const sl=(xh,yh,xl,yl)=>slope(S,TT,d<0?[xh,yh,z]:[xh,yh,z1],d<0?[xh,yh,z1]:[xh,yh,z],d<0?[xl,yl,z1]:[xl,yl,z],d<0?[xl,yl,z]:[xl,yl,z1],{cool:C,over:!far});
      sl(x+d*60,h1+62,x-d*95,h1-14);                                     // pent roof over the shop front
      const e=h1+h2,rx=x+d*330;sl(rx,e+190,x-d*55,e-10);slope(S,TT,[rx,e+190,z],[rx,e+190,z1],[rx+d*420,e-60,z1],[rx+d*420,e-60,z],{cool:[.62,.7,.95],over:false});
      {const u=r(),w0=z-z1,WS=S.wash||(S.wash=S.mat(washTex(),{trans:true,dw:false}));S.quad(WS,d<0?[rx,e+193,z]:[rx,e+193,z1],d<0?[rx,e+193,z1]:[rx,e+193,z],d<0?[x-d*55,e-7,z1]:[x-d*55,e-7,z],d<0?[x-d*55,e-7,z]:[x-d*55,e-7,z1],{ord:2,uv:[u,0,u+w0/1600,1]});}
      S.quad(S.mt||(S.mt=S.mat(T.ridge,{cool:[1.1,1.1,1.1]})),[rx-d*10,e+214,z],[rx-d*10,e+214,z1],[rx-d*10,e+176,z1],[rx-d*10,e+176,z],{uv:[0,0,w/300,1]});S.floor(S.mr||(S.mr=S.mat(WHITE(),{cool:[.36,.46,.78]})),rx-14,rx+14,z1,z,e+214);
      S.quad(S.mg||(S.mg=S.mat(T.side,{cool:[.9,.95,1.1]})),[x,e-24,z],[rx+d*300,e-24,z],[rx+d*300,0,z],[x,0,z]);
      if(!far){const n=2+((r()*2)|0);for(let i=0;i<n;i++){const lz=z-w*(i+.5)/n;for(const G of[S.g,mir]){const L=S.flat(r()<.6?LAN:LAN2,0,-30,0,42,62,{grp:G,ord:G===mir?-49:4});L.position.set(x-d*78,h1-54,lz);}lights.push([x-d*84,h1-54,lz,d>0?165:120,'#ff7f42',d>0?.62:.45]);if(d>0||i%2)spillL.push([d,lz,w/n*.62,d>0?1:.62]);}
        if(r()<.8){const m=nor[(r()*3)|0];q(m,x-d*22,h1-125,h1-45,z-w*.2,z-w*.2-300,S.g,3);}
        if(r()<.45){const bt=boardTex(['呉服','薬種','両替','酒','扇'][(r()*5)|0],{w:80,h:240});const B=S.flat(S.mat(bt,{trans:true}),x-d*62,h1+20,z-w*.75,80,240,{ord:4});}}
      z=z1-14;}}
  S.g.add(mir);mir.traverse(o=>{if(o.material&&o.material.uniforms?.cool&&!o.material._m){}});
  // coral light thrown on the wet stones: hard trapezoids + long mirror streaks
  const sp=tex(620,300,1,g=>{g.path('M620 70L620 230L40 300L0 40Z',g.lg(620,0,0,0,rgba('#ff9466',.95),rgba('#ef6f4c',.72),rgba('#d85a4e',.0)));g.c.globalCompositeOperation='destination-out';g.brush([0,0,620,300],['#000000'],{n:60,len:120,w:6,ang:.08,a:.5});for(let i=1;i<4;i++)g.path(`M620 ${70+i*40-4}L620 ${70+i*40+4}L${20} ${40+i*65+9}L0 ${40+i*65-9}Z`,rgba('#000000',.8));});
  const SPM=S.mat(sp,{trans:true,dw:false,op:.8});for(const[d,z,w,a]of spillL){const len=d>0?760:430,x=d*(SW-10);S.quad(a>.8?SPM:(S.sp2||(S.sp2=S.mat(sp,{trans:true,dw:false,op:.5}))),[x-d*len,1,z-w],[x,1,z-w],[x,1,z+w],[x-d*len,1,z+w],{ord:-25,uv:[0,0,1,1]});}
  // the crowd: columns, each with its own pace
  const L=[],NC=11,q=rng(77);const HX=0,HZ=0;for(let c=0;c<NC;c++){const x=(c-(NC-1)/2)*122,dir=c===5?1:(c%2?1:-1)*(q()<.85?1:-1),v=dir*(c===5?105:95+q()*70);let z=c===5?HZ:1500-q()*140;if(c===5){for(let zz=HZ+150;zz<1700;zz+=138+q()*70)L.push({x:x+(q()-.5)*24,z:zz,v,ph:q(),col:(q()*8)|0,y:160+q()*16,rot:(q()-.5)*.9,tint:.86+q()*.16});}
    let first=c===5;while(z>-10500){const hero=first;const wx=x+Math.sin(z*.0021+c*.9)*26+(q()-.5)*34,gap=Math.abs(wx-150*Math.sin(z*.0016+1)-(z>-400&&z<400?170:60))<62;if(hero||(!gap&&q()>.10))L.push({x:hero?HX:wx,z,v,ph:hero?.1:q(),col:(q()*8)|0,y:hero?186:156+q()*22,rot:hero?0:(q()-.5)*.9,tint:hero?1:.84+q()*.18});first=false;z-=(hero?150:134)+q()*q()*(z<-4000?60:130);}}
  L.sort((a,b)=>a.z-b.z);
  const ut=umbTex(),UG=umbGeo(),AT=walkerAtlas(true,1.45),BM=S.mat(AT,{trans:true,cut:.3,defs:{CROWD:1}}),UM=S.mat(ut,{trans:true,cut:.35,lm:3,Lw:[.92,.12,.34],cool:[.64,.66,1.02],defs:{CROWD:0}});
  crowd(S,bodyGeo(),BM,L.filter(l=>l.z>-5000),-48,mir);crowd(S,UG,UM,L.filter(l=>l.z>-5000),-47,mir);
  const sg=new THREE.PlaneGeometry(250,150);sg.rotateX(-Math.PI/2);sg.translate(-78,2,14);const sT=tex(250,150,1,g=>g.path('M246 76Q236 126 186 130L60 142Q4 130 6 88Q8 40 70 34L190 26Q244 34 246 76Z',rgba('#101844',.62)));crowd(S,sg,S.mat(sT,{trans:true,dw:false,defs:{CROWD:2}}),L,-20);
  crowd(S,bodyGeo(),BM,L,8);crowd(S,UG,UM,L,9);
  rings(S,[-SW,SW,-1800,1500],420,.55,-15);
  glows(S,lights,40);
  const mist=tex(1600,300,.5,g=>blurred(g,26,b=>{const q=rng(4);for(let i=0;i<34;i++)b.el(120+q()*1360,170+q()*70,80+q()*170,16+q()*26,rgba(q()<.5?'#8fa5e6':'#e79a94',.10+.1*q()));}));for(let i=0;i<5;i++)S.flat(S.mat(mist,{trans:true,dw:false,fog:false,op:.9}),(i%2?300:-300),-40,-3200-i*1900,3800+i*700,700+i*160,{ord:12});
  rain(S,{n:900,box:[1500,1700,1500],v:[-170,-1700,60],len:75,wd:.5,near:70,op:.75});rain(S,{n:700,box:[4200,4600,4200],v:[-170,-1900,60],len:150,wd:1.5,near:900,op:.5,seed:9});
  const hz=t=>HZ-105*t;
  S.camFn=t=>{const a=ease(prog(t,.28,1.15)),b=ease(prog(t,1.72,2.48)),e=prog(t,2.4,dur),d0=t*22;
    const y=lerp(lerp(505-d0,4350+Math.max(0,t-1.0)*130,a),880-e*70,b),z=lerp(lerp(hz(t),hz(t)*.5-300,a),1750-e*230,b);
    return{p:[lerp(lerp(0,-20,a),40+e*20,b),y,z],pitch:lerp(-Math.PI/2,-.27-e*.012,b),yaw:0,roll:lerp(lerp(.30-t*.10,-.26-Math.max(0,t-1.2)*.05,a),.012,b),zoom:lerp(1,.86,b),fd:lerp(lerp(300,4200,a),2600,b)};};
  sh.upd=t=>{S.setCam(t);S.U.uFogM.value=lerp(.30,.86,ease(prog(t,1.72,2.48)));CL.forEach((c,i)=>c.position.x=t*(260+i*90));};
  return sh;}
