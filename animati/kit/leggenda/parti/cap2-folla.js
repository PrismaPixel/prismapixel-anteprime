// shots 3, 5, 7 of chapter 2. First half: painters and 3D plumbing of chapter 1 (lib/b.js) with small additions; second half: the new sets and shots.
import {THREE,Shot,Pen,W,H,D,FPS,clamp,lerp,prog,ease,outCubic,inCubic,outBack,kf,rng,mix,dk,lt,rgba,INK} from '../engine.js';
export const cast=await import('../cast.js').catch(e=>{console.warn('no cast',e);return {};});
export const V3=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
export const NB=['#16244a','#22325c','#2e4276','#305398','#4864a6'];
// ------------------------------------------------------------------ 3D plumbing
export const VS=`varying vec2 vUv;varying vec3 vP,vN;varying float vT;uniform mat4 uIW;uniform float uT,uWave;uniform vec3 uCam;
#ifdef CROWD
attribute vec4 a0,a1;attribute vec2 a2;
#endif
void main(){vUv=uv;vT=1.;vec3 p=position,n=normal;
#ifdef CROWD
 float z=a0.y-a0.z*uT,st=uT*3.1+a0.w*6.283,bob=abs(sin(st*1.5708))*4.;
 vT=a1.w;float s=sin(a1.z),c=cos(a1.z);
 #if CROWD==0
  float oo=clamp((uT-a2.y)/.34,0.,1.);oo=1.+2.9*pow(oo-1.,3.)+1.9*pow(oo-1.,2.);if(uT<a2.y)vT=0.;p.xz*=mix(.10,1.,oo);p.y*=mix(3.2,1.,oo);p.xz=mat2(c,-s,s,c)*p.xz;n.xz=mat2(c,-s,s,c)*n.xz;float tl=.10*sin(st*.7+a0.w*9.);p.y+=tl*p.x-.25*p.z;p+=vec3(a0.x+a2.x*uT+sin(st*.8)*2.,a1.y+bob,z);if(uT<a2.y)p=vec3(0.,-9999.,0.);
 #elif CROWD==1
  float X=a0.x+a2.x*uT;vec2 d=normalize(uCam.xz-vec2(X,z)+vec2(1e-3));p=vec3(X+p.x*d.y,p.y+bob*.5+(a2.y>10.?a2.y:0.),z-p.x*d.x);n=vec3(0.,0.,1.);
  float cy=6.,ph=floor(mod(uT*9.+a0.w*6.,cy));vUv=vec2((a1.x+uv.x)/16.,1.-(ph+1.-uv.y)/cy);
 #else
  p=p+vec3(a0.x+a2.x*uT,0.,z);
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
 if(lm==6){float q=smoothstep(.50,.56,dot(normalize(vN),Lw));c*=mix(vec3(.66,.70,.86),vec3(1.25,1.28,1.22),q);}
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
  setCam(t){const c=this.camFn(t),M=this.camM(c).invert();const dd=(c.fd||this.fd),E=new THREE.Matrix4().makeTranslation(0,0,dd);this.g.matrix.multiplyMatrices(E,M);this.g.matrixWorldNeedsUpdate=true;this.U.uIW.value.copy(this.g.matrix).invert();this.U.uCam.value.set(...c.p);this.U.uT.value=t;const s=this.shot.cam;s.x=s.y=s.rot=0;s.push=D-dd;s.zoom=c.zoom||1;}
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
export function crowd(S,geo,mat,L,ord,grp=S.g){const g=new THREE.InstancedBufferGeometry();g.setIndex(geo.index);for(const k of['position','uv','normal'])g.setAttribute(k,geo.attributes[k]);const A=[],B=[],E=[];for(const q of L){E.push(q.vx||0,q.open??-99);A.push(q.x,q.z,q.v,q.ph);B.push(q.col*2+(q.v>0?1:0),q.y,q.rot,q.tint);}g.setAttribute('a0',new THREE.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('a1',new THREE.InstancedBufferAttribute(new Float32Array(B),4));g.setAttribute('a2',new THREE.InstancedBufferAttribute(new Float32Array(E),2));g.instanceCount=L.length;return S.add(g,mat,ord,grp);}
export const bodyGeo=()=>{const g=new THREE.PlaneGeometry(110,218);g.translate(0,107,0);return g;};
// slope: roof sheet from high edge to low edge (points), with eave caps and lit underside
export function slope(S,T,aH,bH,bL,aL,{len,run,lm=0,split,cool,ord=0,grp,over=true}={}){const L=len??Math.hypot(bH[0]-aH[0],bH[2]-aH[2]),R=run??Math.hypot(aH[0]-aL[0],aH[1]-aL[1],aH[2]-aL[2]);const mk=(k,t,o)=>S._m?.[k]||((S._m||(S._m={}))[k]=S.mat(t,o));const key=JSON.stringify([lm,split,cool]);
  S.quad(mk('r'+key,T.roof,{lm,split,cool}),aH,bH,bL,aL,{uv:[0,0,L/260,R/300],ord,grp});
  if(over){const d=q=>[q[0],q[1]-6,q[2]],e=q=>[q[0],q[1]-26,q[2]],u=q=>[q[0],q[1]+13,q[2]];S.quad(mk('u',T.under,T.dark?{cool:[.50,.36,.36],fog:false}:{}),d(aH),d(bH),d(bL),d(aL),{uv:[0,0,L/200,1],ord,grp});S.quad(mk('e'+key,T.eave,{lm,split,cool}),u(aL),u(bL),e(bL),e(aL),{uv:[0,0,L/260,1],ord,grp});}}
export const washTex=()=>tex(1600,400,.9,(g,w,h)=>{const r=rng(17);blurred(g,5,b=>{for(let i=0;i<150;i++){const x=r()*w,y=r()*h,q=r(),l=60+r()*200;b.line([[x,y-l/2],[x+(r()-.5)*14,y+l/2]],10+r()*46,q<.4?rgba('#8fb0f4',.07+r()*.15):q<.85?rgba('#0e1a48',.10+r()*.22):rgba('#7a4f8a',.12));}});g.rect(0,h-120,w,120,g.lg(0,h-120,0,h,'rgba(232,96,60,0)','rgba(240,120,80,.42)'));g.rect(0,0,w,26,rgba('#a9c4fa',.30));for(let i=0;i<70;i++){const x=r()*w,y=r()*h;g.line([[x,y],[x,y+14+r()*46]],1.6+r()*2,rgba('#cfe0ff',.25+r()*.3));}},true);
export function rowTex(seed,{c0='#2c448c',c1='#22356f',lit=.5,tower=true,W0=1600,H0=800}={}){return tex(W0,H0,1,g=>{const r=rng(seed);const one=(x,y,w,h)=>{const e=w*.09,p=`M${x-e} ${y}Q${x+w*.08} ${y-h*.25} ${x+w*.17} ${y-h}H${x+w*.83}Q${x+w*.92} ${y-h*.25} ${x+w+e} ${y}Z`;g.rect(x+w*.05,y-4,w*.9,H0,g.lg(0,y,0,y+260,c1,c0));g.path(p,g.lg(0,y-h,0,y,mix(c0,'#7f9be0',.32),c1));g.clip(new Path2D(p),k=>{for(let i=0;i<w/11;i++)k.line([[x+w*.17+i*11*.66,y-h],[x-e+i*11*1.18,y]],1.8,rgba('#121d48',.5));k.brush([x-e,y-h,x+w+e,y],[c0,'#7088cc','#1b2a5c'],{n:24,len:w*.3,w:9,a:.25,seed:(r()*1e5)|0});});g.rect(x+w*.15,y-h-9,w*.7,12,'#1a2856');g.rect(x+w*.15,y-h-10,w*.7,3,'#8ea8ea');g.line([[x-e,y+1],[x+w+e,y+1]],7,'#131d46');g.line([[x-e,y-3],[x+w+e,y-3]],1.8,rgba('#8ea8ea',.6));
      for(let i=0;i<4;i++)if(r()<lit){const wx=x+w*(.14+.19*i),ww=w*.13,wy=y+18;g.rect(wx,wy,ww,42,r()<.4?'#ffc566':'#ee7c50');for(let k=1;k<4;k++)g.rect(wx+ww*k/4,wy,2,42,'#5a2a40');g.glow(wx+ww/2,wy+20,70,'#e8653b',.35);}};
    for(let j=0;j<3;j++){let x=-120+j*60;while(x<W0){const w=210+r()*230;one(x,H0*.36+j*H0*.17+r()*46,w,64+r()*40);x+=w*1.06;}
      if(!j&&tower){const x0=W0*.24,y0=H0*.36;g.path(`M${x0-26} ${y0+120}L${x0-15} ${y0-150}H${x0+15}L${x0+26} ${y0+120}Z`,c1);for(let i=0;i<6;i++){g.line([[x0-24+i*1.6,y0+90-i*42],[x0+22-i*1.4,y0+50-i*42]],3,'#5c78c4');}g.path(`M${x0-44} ${y0-196}L${x0} ${y0-236}L${x0+44} ${y0-196}Z`,'#1a2856');g.rect(x0-26,y0-196,52,44,'#16224c');g.rect(x0-20,y0-190,40,26,'#f0915a');g.rect(x0-2,y0-190,4,26,'#16224c');g.rect(x0-34,y0-156,68,8,'#6a84d0');}}
    g.rect(0,H0*.62,W0,H0*.38,g.lg(0,H0*.62,0,H0,'rgba(74,98,176,0)','rgba(90,112,190,.9)'));});}
export function norenTex(){return tex(240,92,4.5,(g,w,h)=>{for(let i=0;i<3;i++){const x=i*80,p=`M${x+1} 0H${x+79}L${x+78.5} ${h-3}Q${x+40} ${h} ${x+1.5} ${h-3}Z`;g.cel(p,'#dfe4ee',{w:1.5,col:'#1a1c3e',sh:[[`M${x} 0H${x+80}V13Q${x+40} 19 ${x} 12Z`,'#9aa9d6'],[`M${x} 0H${x+14}L${x+9} ${h}H${x}Z`,'#aab6dc']],lines:[[`M${x+58} 2Q${x+62} 40 ${x+57} 88`,.9,'#6c7ab4'],[`M${x+22} 3Q${x+19} 30 ${x+22} 52`,.8,'#6c7ab4']],fn:k=>{k.rect(x,h-13,80,4,'#e2553d');}});g.at(x+40,47,k=>MARK(k,24));}g.rect(0,0,w,5,'#5b3640');},false,1.2);}
export function boardTex(txt,{bg='#131a36',fg='#e9b84a',w=130,h=560,gold=true,mono}={}){return tex(w,h,2.6,g=>{g.rect(3,3,w-6,h-6,bg,INK,5);g.brush([6,6,w-6,h-6],[mix(bg,'#4864a6',.4),'#0b1026',mix(bg,'#a04a50',.35)],{n:90,len:120,w:14,ang:1.57,a:.28});g.rect(9,9,w-18,h-18,null,gold?'#c98f36':'#e2745a',4.5);g.rect(16,16,w-32,h-32,null,rgba('#c98f36',.5),1.6);const n=[...txt].length,st=(h-50)/n;[...txt].forEach((c,i)=>{g.text(c,w/2+2.5,25+st*(i+.5)+3,Math.min(w*.72,st*.92),'#080a18',KF);g.text(c,w/2,25+st*(i+.5),Math.min(w*.72,st*.92),fg,KF);});});}
export function lanternTex(txt='大',col='#e8653b'){return tex(64,96,4,g=>{const p='M14 12Q2 28 3 48Q2 70 14 84H50Q62 70 61 48Q62 28 50 12Z';g.cel(p,g.lg(0,0,0,96,'#e2603c','#ffc06a','#f07a48'),{w:1.8,col:'#2a1430',fn:k=>{for(let i=1;i<8;i++)k.curve(`M0 ${12+i*9}Q32 ${16+i*9} 64 ${12+i*9}`,1.2,rgba('#8a2c28',.55));k.el(22,46,8,20,rgba('#ffe6a8',.5));}});g.rect(16,6,32,7,'#1a1428');g.rect(18,83,28,7,'#1a1428');txt==='*'?g.at(32,48,k=>MARK(k,15,'#8c2320')):g.text(txt,32,48,32,'#5a1420',KF);});}
export function gableTex(W0=560,H0=250){return tex(W0,H0,2,g=>{const c=W0/2;g.path(`M0 ${H0}Q${c*.72} ${H0*.62} ${c} 6Q${W0-c*.72} ${H0*.62} ${W0} ${H0}Z`,'#1d2d5e');g.path(`M70 ${H0}Q${c*.8} ${H0*.7} ${c} 62Q${W0-c*.8} ${H0*.7} ${W0-70} ${H0}Z`,'#2f4788');g.brush([60,60,W0-60,H0],['#1d2d5e','#4c67b0','#5b4a86'],{n:80,len:60,w:12,ang:1.57,a:.3,clip:`M70 ${H0}Q${c*.8} ${H0*.7} ${c} 62Q${W0-c*.8} ${H0*.7} ${W0-70} ${H0}Z`});for(let x=-3;x<=3;x++)g.rect(c+x*42-3,110+Math.abs(x)*34,6,H0,'#15224a');g.rect(110,H0-46,W0-220,12,'#17244c');
  g.curve(`M8 ${H0-6}Q${c*.72} ${H0*.6} ${c} 14Q${W0-c*.72} ${H0*.6} ${W0-8} ${H0-6}`,20,'#141f44');g.curve(`M8 ${H0-12}Q${c*.72} ${H0*.58} ${c} 9Q${W0-c*.72} ${H0*.58} ${W0-8} ${H0-12}`,4,'#7f9be0');g.curve(`M${c} 26Q${W0-c*.72} ${H0*.66} ${W0-30} ${H0-4}`,6,'#d9694c');g.blob([[c-26,34],[c,24],[c+26,34],[c+20,66],[c,84],[c-20,66]],'#c98f36',INK,3);g.el(c,52,9,9,'#ffd98a');});}
export const sideTex=()=>tex(700,420,.6,(g,w,h)=>{g.wood([0,0,w,h],'#22346c',{plank:36,dir:'v',seed:6,gap:2,dark:'#101a3c',light:'#4864a6'});g.rect(0,h*.45,w,14,'#15224a');g.rect(w-20,0,20,h,'#c0604e');});
export const ridgeTex=()=>tex(300,72,2.4,(g,w,h)=>{g.rect(0,8,w,h-8,'#1a2752');for(let j=0;j<4;j++){g.rect(0,14+j*14,w,3,'#0d1532');g.rect(0,17+j*14,w,2,rgba('#7f9be0',.6));}for(let i=0;i<10;i++)g.path(`M${i*30} 14Q${i*30+15} -6 ${i*30+30} 14Z`,'#2f4684','#0b1330',2);},true);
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
export function fujiTex(){return tex(2400,900,.7,(g,w,h)=>{const p='M0 900L0 800Q640 690 960 250Q1010 168 1070 160L1110 172L1150 158L1200 170Q1260 178 1320 262Q1640 690 2400 800V900Z';g.path(p,g.lg(0,150,0,850,'#6f86d0','#4f69b8','#5a6fc0'));g.clip(new Path2D(p),k=>{k.brush([300,200,2000,900],['#3f5aa8','#7f95d8','#5b5aa6'],{n:130,len:260,w:26,ang:1.0,spread:.5,a:.2});k.path('M900 340Q1010 168 1070 150L1200 150Q1270 190 1380 340L1330 330L1300 380L1262 322L1230 420L1196 330L1160 372L1130 318L1090 430L1060 330L1010 380L985 330L940 366Z','#dfe6fa');k.path('M900 340Q1010 168 1070 150L1120 150L1096 260L1060 330L1010 380L985 330L940 366Z','#a9b9ec');k.path('M1230 150L1270 190L1400 360L1330 330L1300 380L1262 322Z','#f2b7a8');});g.c.globalCompositeOperation='destination-out';g.rect(0,560,w,340,g.lg(0,560,0,800,'rgba(0,0,0,0)','rgba(0,0,0,1)'));});}const spillTex=()=>tex(620,300,1,g=>{g.path('M620 4L620 296L0 296L0 4Z',g.lg(620,0,0,0,rgba('#ff9466',.95),rgba('#ef6f4c',.72),rgba('#d85a4e',0)));g.c.globalCompositeOperation='destination-out';g.brush([0,0,620,300],['#000000'],{n:60,len:120,w:6,ang:.08,a:.5});for(let i=1;i<4;i++)g.rect(0,i*74-6,620,12,rgba('#000000',.8));});

// ================================================================== CHAPTER 2 : shared sets
const {giant,merchant,giantHead,merchantHead,townsman,umbrella,hand,mark}=cast;
export const GU=.167,MU=.192; // cm per unit: giant 2.5 m, merchant 1.65 m
export const PI=Math.PI,CORAL='#e8653b';
export const seg=(t,a,b)=>ease(prog(t,a,b));
export const noise=(t,s=0)=>Math.sin(t*13.1+s)*.5+Math.sin(t*23.7+s*2.3)*.3+Math.sin(t*41.3+s*1.7)*.2;
/* BILL: an upright drawing in the 3D set, redrawn on ones at exactly the resolution the lens needs. draw(pen,t) in cm, origin = ground point, y down. */
class Bill{constructor(S,{x=0,y=0,z=0,yaw=0,box,cw=1180,ch=1900,k=1,ord=10,mat={},draw}){Object.assign(this,{S,box,draw,kq:k});this.t=tex(cw,ch,1,()=>{});this.t.minFilter=THREE.LinearFilter;this.t.generateMipmaps=false;this.m=S.mat(this.t,{trans:true,cut:.01,dt:false,dw:false,fog:false,...mat});this.G=new THREE.Group();this.G.position.set(x,y,z);this.G.rotation.y=yaw;S.g.add(this.G);this.q=S.quad(this.m,[0,1,0],[1,1,0],[1,0,0],[0,0,0],{grp:this.G,ord});this.vis=true;}
  upd(t){this.q.visible=this.vis;if(!this.vis)return;const{S,t:T}=this,c=S.camFn(t),b=this.box,cw=T.w,ch=T.h,z0=c.zoom||1;this.G.updateMatrix();const M=S.camM(c),I=new THREE.Matrix4().copy(this.G.matrix).invert().multiply(M),o=V3(0,0,0).applyMatrix4(I);let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9,ok=true;const e=.5+.09+(t<.42||t>S.dur-.42?.27:0);
    for(const[u,v]of[[-e,-e],[e,-e],[e,e],[-e,e]]){const p=V3(u*W/D/z0,v*H/D/z0,-1).applyMatrix4(I).sub(o),q=-o.z/p.z;if(!(q>0)){ok=false;break;}X0=Math.min(X0,o.x+p.x*q);X1=Math.max(X1,o.x+p.x*q);Y0=Math.min(Y0,o.y+p.y*q);Y1=Math.max(Y1,o.y+p.y*q);}
    if(!ok){X0=b[0];X1=b[2];Y0=b[1];Y1=b[3];}X0=Math.max(X0,b[0]);X1=Math.min(X1,b[2]);Y0=Math.max(Y0,b[1]);Y1=Math.min(Y1,b[3]);if(X1-X0<1||Y1-Y0<1){this.q.visible=false;return;}
    const w=X1-X0,h=Y1-Y0,k=Math.min(z0*D/Math.max(30,o.z)*this.kq*1.05,(cw-2)/w,(ch-2)/h),x=T.pen.c;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cw,ch);x.save();x.setTransform(k,0,0,k,1-X0*k,ch-1+Y0*k);this.draw(T.pen,t,k);x.restore();
    this.q.position.set(X0-1/k,Y0-1/k,0);this.q.scale.set(w+2/k,h+2/k,1);this.m.uniforms.rep.value.set((w*k+2)/cw,(h*k+2)/ch);T.needsUpdate=true;}}
// ---- merged geometry
class Geo{constructor(){this.P=[];this.N=[];this.U=[];this.I=[];}
  q(a,b,c,d,n,[u0,v0,u1,v1]=[0,0,1,1]){const i=this.P.length/3;this.P.push(...a,...b,...c,...d);for(let k=0;k<4;k++)this.N.push(...n);this.U.push(u0,1-v0,u1,1-v0,u1,1-v1,u0,1-v1);this.I.push(i,i+2,i+1,i,i+3,i+2);}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.U,2));g.setIndex(this.I);return g;}}
// eight painted storeys on one sheet
export const wallAtlas=(lit,s=1)=>tex(2048,1040,s,g=>{for(let i=0;i<8;i++)g.at((i%4)*512,(i>>2)*520,p=>{p.clip((()=>{const q=new Path2D();q.rect(0,0,512,512);return q;})(),z=>storey(z,512,512,{bay:[170,256,128,170][i%4],seed:301+i*13,lit:lit*(.55+.13*(i%4)),rail:i===2||i===5}));});});
/* the city: every house is a real gabled volume, ridge along z (ax 0) or x (ax 1). H = list of {x,z,w,d,h,r,ax,b,f} */
export function buildCity(S,T,HS,{cools=[[1,1,1],[.9,.95,1.08],[1.05,.96,1]],Lw=[.9,.35,.2],lm=5,wall=[1,1,1],edge=[.55,.62,.95],emi=1,seed=7,wlm=0,wsplit=[1,0,0,0]}={}){const r=rng(seed),R=cools.map(()=>new Geo()),Wl=new Geo(),E=new Geo(),lights=[];
  for(const o of HS){const{x,z,w,d,h,r:ri,ax=0,b=0}=o,ov=34,f=o.f||1;const tr=ax?(u,y,v)=>[x+v,y,z+u]:(u,y,v)=>[x+u,y,z+v],tn=ax?(a,b,c)=>[c,b,a]:(a,b,c)=>[a,b,c],hw=(ax?d:w)/2,hd=(ax?w:d)/2,sl=Math.hypot(hw+ov,ri),nx=ri/sl,ny=(hw+ov)/sl,yo=-ov*ri/hw,G=R[b%R.length],L=(hd+ov)*2/260,q0=r();
    for(const s of[-1,1])G.q(tr(0,h+ri,-hd-ov),tr(0,h+ri,hd+ov),tr(s*(hw+ov),h+yo,hd+ov),tr(s*(hw+ov),h+yo,-hd-ov),tn(s*nx,ny,0),[q0,0,q0+L,sl/300]);
    // ridge box and barge boards
    E.q(tr(-13,h+ri+20,-hd-ov),tr(13,h+ri+20,-hd-ov),tr(13,h+ri+20,hd+ov),tr(-13,h+ri+20,hd+ov),[0,1,0],[0,0,.24,1]);for(const s of[-1,1])E.q(tr(s*13,h+ri+20,-hd-ov),tr(s*13,h+ri+20,hd+ov),tr(s*13,h+ri-8,hd+ov),tr(s*13,h+ri-8,-hd-ov),tn(s,0,0),[.26,0,.49,1]);
    for(const e of[-1,1])for(const s of[-1,1])E.q(tr(0,h+ri+6,e*(hd+ov+1)),tr(s*(hw+ov),h+yo+6,e*(hd+ov+1)),tr(s*(hw+ov),h+yo-20,e*(hd+ov+1)),tr(0,h+ri-22,e*(hd+ov+1)),tn(0,0,e),[.51,0,.74,1]);
    for(const s of[-1,1])E.q(tr(s*(hw+ov+1),h+yo+5,-hd-ov),tr(s*(hw+ov+1),h+yo+5,hd+ov),tr(s*(hw+ov+1),h+yo-14,hd+ov),tr(s*(hw+ov+1),h+yo-14,-hd-ov),tn(s,0,0),[.76,0,.99,1]);
    for(let j=0;j<f;j++){const y0=h*j/f,y1=h*(j+1)/f;const cell=(k,len)=>{const i=k%8,u=(i%4)/4,v=(i>>2)/2,uw=Math.min(1,len/(h/f)/1.15);return[u+.003,v+.003,u+.247*uw,v+.488];};
      const fr=(e,k)=>Wl.q(tr(-hw,y1,e*hd),tr(hw,y1,e*hd),tr(hw,y0,e*hd),tr(-hw,y0,e*hd),tn(0,0,e),cell(k,hw*2)),sd=(s,k)=>Wl.q(tr(s*hw,y1,-hd),tr(s*hw,y1,hd),tr(s*hw,y0,hd),tr(s*hw,y0,-hd),tn(s,0,0),cell(k,hd*2));const k=(r()*8)|0;fr(1,k);sd(1,k+3);sd(-1,k+5);}
    for(const e of[1]){const i=(r()*8)|0,u=(i%4)/4,v=(i>>2)/2,g=Wl,a=tr(0,h+ri-10,e*hd),b0=tr(hw,h,e*hd),c0=tr(-hw,h,e*hd);g.q(a,a,b0,c0,tn(0,0,e),[u+.10,v+.42,u+.14,v+.485]);}}
  const et=tex(400,40,1,g=>{g.rect(0,0,400,40,'#5f78bd');g.brush([0,0,400,40],['#8fa8e8','#33498a'],{n:60,len:40,w:5,a:.4});g.rect(100,0,100,40,'#1d2b5c');g.rect(100,0,100,7,'#6c86c8');g.rect(200,0,100,40,'#2c3f7a');g.rect(200,0,100,9,'#93abea');g.rect(300,0,100,40,'#1a2752');g.rect(300,0,100,10,'#6f8ad0');});
  const rm=R.map((g,i)=>S.add(g.geo(),S.mat(T.roof,{lm,Lw,split:[0,0,0,1],cool:cools[i]}),0));const wm=S.mat(T.wall,{emi,cool:wall,lm:wlm,split:wsplit,Lw});S.add(Wl.geo(),wm,0);S.add(E.geo(),S.mat(et,{cool:edge,lm:lm===5?5:0,Lw:[.9,.55,.45],split:[0,0,0,1]}),0);return{wm};}
// scatter of houses. free(x,z,w,d) -> false where a street or a square must stay open
export function scatter(z0,z1,{seed=3,xw=z=>900+Math.abs(z)*.32,x0=0,free=()=>true,row=[620,900],hs=[330,560],gap=70,cross=5,crossW=330,mixAx=.22}={}){const r=rng(seed),L=[];let z=z0,i=0;while(z>z1){const d=lerp(row[0],row[1],r());let x=x0-xw(z)-r()*400;const X1=x0+xw(z);while(x<X1){const w=430+r()*430,h=lerp(hs[0],hs[1],r()*r()*1.2),xc=x+w/2,zc=z-d/2+(r()-.5)*50;if(free(xc,zc,w,d))L.push({x:xc,z:zc,w:w-gap*(.3+r()),d:d-gap*(.4+r()),h,r:w*(.24+.08*r()),ax:r()<mixAx?1:0,b:(r()*3)|0,f:h>430?2:1});x+=w+(r()<.12?200:0);}z-=d;if(++i%cross===0)z-=crossW;}return L;}
// ---- sheets of paper by the thousand. L: [x,y,z,t0, vx,vy,vz,seed, size]; box = wrap volume (0 = no wrap)
export const SHV=`attribute vec4 p0,p1;attribute float sz;uniform float uT;uniform vec3 uB,uC,uV,uL;varying vec2 vUv;varying vec3 vP;varying float lit;
void main(){vUv=uv;float a=uT-p0.w,s=p1.w;vec3 c;if(uB.x>0.){c=mod(p0.xyz+uV*(.7+.6*fract(s*7.3))*uT-uC,uB)+uC;float qz=c.z*.00052;c.x+=sin(qz*3.1+1.2)*560.*smoothstep(0.,-1800.,c.z);c.y+=sin(qz*2.3+.5)*130.;}else{float K=1.5;c=p0.xyz+p1.xyz*(1.-exp(-K*max(a,0.)))/K+uV*max(a,0.)*smoothstep(0.,1.4,a);}
 c+=vec3(sin(uT*(1.3+s)+s*40.),sin(uT*(1.9+s)+s*17.)*.7,cos(uT*(1.1+s)+s*23.))*26.;
 float A=s*6.283+uT*(2.+5.*fract(s*13.7)),B=s*37.7+uT*(1.2+3.*fract(s*5.1)),G=s*91.;vec3 q=vec3(position.x*.70,position.y,0.)*sz;float k=(uv.y-.5);q.z=(sin(uT*7.+s*50.+uv.y*3.)*.10+k*k*.5)*sz;vec3 n=normalize(vec3(0.,-k*1.1,1.));
 mat3 Rx=mat3(1.,0.,0.,0.,cos(A),sin(A),0.,-sin(A),cos(A)),Ry=mat3(cos(B),0.,-sin(B),0.,1.,0.,sin(B),0.,cos(B)),Rz=mat3(cos(G),sin(G),0.,-sin(G),cos(G),0.,0.,0.,1.);mat3 R=Ry*Rx*Rz;q=R*q;n=R*n;if(uB.x<=0.&&a<0.)q*=0.;
 vec4 w=vec4(c+q,1.);vP=w.xyz;vec4 v=modelViewMatrix*w;vec3 e=normalize((modelViewMatrix*vec4(n,0.)).xyz);vec3 nn=e.z<0.?-n:n;lit=dot(nn,uL);gl_Position=projectionMatrix*v;}`;
export const SHF=`uniform sampler2D map;uniform vec3 uCam,uFog,uFogW,cA,cB;uniform float uFogN,uFogD,uFogM,op,near;uniform vec4 uGlowP;varying vec2 vUv;varying vec3 vP;varying float lit;void main(){float d=distance(vP,uCam);if(d<near)discard;vec4 t=texture2D(map,vUv);vec3 c=t.rgb;if(!gl_FrontFacing)c=mix(c,vec3(.74,.70,.64),.93);c*=mix(cA,cB,smoothstep(.12,.2,lit));float f=(1.-exp(-max(0.,d-uFogN)/uFogD))*uFogM*.8;float g=clamp(1.-abs(vP.y-uGlowP.y)/uGlowP.z,0.,1.)*uGlowP.w;gl_FragColor=vec4(mix(c,mix(uFog,uFogW,g),f),1.)*op;}`;
export function sheets(S,L,map,{box,c=[0,0,0],v=[0,0,0],Lw=[.8,.5,.3],cA=[.42,.48,.86],cB=[1.02,.84,.72],near=120,ord=30}={}){const g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(1,1,1,3);g.setIndex(b.index);g.setAttribute('position',b.attributes.position);g.setAttribute('uv',b.attributes.uv);const A=[],B=[],Z=[];for(const q of L){A.push(q[0],q[1],q[2],q[3]);B.push(q[4],q[5],q[6],q[7]);Z.push(q[8]);}g.setAttribute('p0',new THREE.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('p1',new THREE.InstancedBufferAttribute(new Float32Array(B),4));g.setAttribute('sz',new THREE.InstancedBufferAttribute(new Float32Array(Z),1));g.instanceCount=L.length;
  return S.add(g,new THREE.ShaderMaterial({vertexShader:SHV,fragmentShader:SHF,uniforms:{...S.U,map:{value:map},uB:{value:V3(...(box||[0,0,0]))},uC:{value:V3(...c)},uV:{value:V3(...v)},uL:{value:V3(...Lw).normalize()},cA:{value:V3(...cA)},cB:{value:V3(...cB)},op:{value:1},near:{value:near}},side:THREE.DoubleSide,transparent:true,depthTest:true,depthWrite:true}),ord);}
/* THE HANDBILL, woodblock print, 900 x 1290 */
export function handbill(g,w=900,h=1290){const r=rng(17),K='#17131c';g.rect(0,0,w,h,'#cdbf9f');g.brush([0,0,w,h],['#bfae8a','#d8ccae','#b9a27e','#d2c3a2'],{n:420,len:240,w:22,ang:.02,spread:.1,a:.22,seed:4});
  for(let i=0;i<260;i++){const x=r()*w,y=r()*h,l=14+r()*52,a=r()*TAU;g.curve(`M${x} ${y}q${Math.cos(a)*l*.5+r()*8} ${Math.sin(a)*l*.5-r()*8} ${Math.cos(a)*l} ${Math.sin(a)*l}`,.8+r()*1.4,rgba(r()<.5?'#8d7750':'#efe6cc',.32));}
  // printed ink on its own sheet, then worn like a wooden block
  const o=document.createElement('canvas');o.width=g.cv.width;o.height=g.cv.height;const oc=o.getContext('2d');oc.setTransform(g.c.getTransform());const p=new Pen(oc,o),B='#263a78';
  p.rect(34,34,w-68,h-68,null,B,13);p.rect(56,56,w-112,h-112,null,B,4);for(const[x,y]of[[45,45],[w-45,45],[45,h-45],[w-45,h-45]]){p.rect(x-24,y-24,48,48,B);p.el(x,y,11,11,'#cdbf9f');}
  const kj=(s,x,y,S0,rot=0)=>{for(const[dx,dy]of[[0,0],[2.5,1],[-2,1.5]])p.text(s,x+dx,y+dy,S0,K,{...KF,rot});};
  [...'現銀'].forEach((c,i)=>kj(c,w*.635,240+i*346,352,[-.02,.015][i]));[...'掛値なし'].forEach((c,i)=>kj(c,w*.275,200+i*256,270,[.02,-.015,.03,-.02][i]));
  // red stamp with the mark
  p.at(w*.635,930,q=>{q.el(0,0,150,150,'#cdbf9f');MARK(q,134,'#d8432c');},{rot:-.05});
  // small columns: draper, cash, cheap / name and street
  const small=(s,x,y,S0,c=K)=>[...s].forEach((k,i)=>p.text(k,x,y+i*S0*1.08,S0,c,KF));small('呉服物',w-102,150,50,B);small('越後屋',w-102,860,54);
  for(let i=0;i<8;i++){const x=122+i*88;p.line([[x-22,1106],[x-22,1214]],2,rgba('#263a78',.6),'butt');small(['木綿','絹物','反物','染物','帯地','足袋','羽織','傘'][i],x+20,1130,46);}
  oc.globalCompositeOperation='destination-out';const r2=rng(33);for(let i=0;i<900;i++){const x=r2()*w,y=r2()*h,l=10+r2()*90;p.line([[x,y],[x+l,y+(r2()-.5)*5]],.6+r2()*2.2,rgba('#000000',.28+r2()*.5));}for(let i=0;i<1500;i++){const q=.7+r2()*r2()*4;p.el(r2()*w,r2()*h,q,q*.8,rgba('#000000',.6+r2()*.4));}
  g.c.save();g.c.setTransform(1,0,0,1,0,0);g.c.globalCompositeOperation='multiply';g.c.drawImage(o,0,0);g.c.restore();
  for(const[a,b]of[[[0,430],[w,438]],[[0,862],[w,856]]]){g.line([a,b],3,rgba('#8a7552',.55));g.line([[a[0],a[1]+4],[b[0],b[1]+4]],4,rgba('#f2ead2',.5));}g.line([[452,0],[448,h]],2.5,rgba('#8a7552',.45));g.rect(0,0,w,h,null,INK,9);}
export const billSmall=()=>tex(90,129,1.6,(g,w,h)=>{g.c.save();g.c.scale(.1,.1);g.rect(0,0,900,1290,'#d3c5a6');g.rect(40,40,820,1210,null,'#263a78',30);for(const[c,x,y,s]of[['現',595,262,400],['銀',595,640,400],['掛',250,206,300],['値',250,474,300],['な',250,742,290],['し',250,1010,290]])g.text(c,x,y,s,'#17131c',KF);g.at(600,960,p=>MARK(p,160,'#d8432c'));g.c.restore();g.rect(0,0,w,h,null,INK,4);});
// ---- crowds with raised arms / walking, both faces and backs
export function cheerAtlas(s=1.3){return tex(16*110,6*218,s,g=>{for(let i=0;i<16;i++)for(let j=0;j<6;j++)g.at(i*110+55,j*218+214,p=>{const a=Math.sin(j/6*TAU),b=Math.cos(j/6*TAU),two=(i>>1)%3!==1;p.at(0,-Math.max(0,a)*5,q=>townsman(q,{seed:i>>1,view:i%2?'back':'front',expr:['laugh','smile','shock'][(i>>1)%3],t:j*.5,light:'split',look:[0,-.8],armR:[96+a*14,-870-b*34],armL:two?[-96-a*12,-850+b*36]:[-118,-400],handR:'open',handL:'open'}),{s:.193});});});}
export const shadowTex=(w=70,h=230)=>tex(w,h,1,(g)=>{g.path(`M${w*.3} 4Q${w*.5} -4 ${w*.7} 4L${w*.86} ${h*.72}Q${w*.82} ${h*.82} ${w*.64} ${h*.84}Q${w*.66} ${h} ${w*.5} ${h}Q${w*.34} ${h} ${w*.36} ${h*.84}Q${w*.18} ${h*.82} ${w*.14} ${h*.72}Z`,rgba('#141a48',.62));});
export function shadows(S,L,{w=70,h=230,ang=0,len=1,ord=-9}={}){const g=new THREE.PlaneGeometry(w,h*len);g.rotateX(-PI/2);g.translate(0,2,h*len/2-8);g.rotateY(ang);const t=shadowTex(w,h);return crowd(S,g,S.mat(t,{trans:true,dw:false,defs:{CROWD:2}}),L,ord);}
// ---- a street wall of houses along z, facades facing the street. d=-1 left, +1 right, SW = half width
export function streetSide(S,T,d,SW,z0,z1,{seed=5,FM,cools=[[.8,.85,1.02]],lm=5,Lw,lights,LAN,nor,litTop=false,hs=[300,340]}={}){const r=rng(seed);let z=z0;while(z>z1){const w=520+r()*420,h1=lerp(hs[0],hs[1],r()),h2=200+r()*80,k=(r()*FM.length)|0,x=d*(SW+r()*30),e=z-w,F=FM[k];const q=(m,xx,yb,yt,za,zb,ord=0,uv)=>S.quad(m,d<0?[xx,yt,zb]:[xx,yt,za],d<0?[xx,yt,za]:[xx,yt,zb],d<0?[xx,yb,za]:[xx,yb,zb],d<0?[xx,yb,zb]:[xx,yb,za],{ord,uv});
    q(F[0],x,0,h1,z,e);q(F[1],x+d*50,h1-10,h1+h2,z,e);const cool=cools[(r()*cools.length)|0],sl=(xh,yh,xl,yl,o={})=>slope(S,T,d<0?[xh,yh,z]:[xh,yh,e],d<0?[xh,yh,e]:[xh,yh,z],d<0?[xl,yl,e]:[xl,yl,z],d<0?[xl,yl,z]:[xl,yl,e],{lm:o.lm||0,split:o.lm?[0,0,0,1]:undefined,cool:o.cool||cool,over:o.over??true});
    sl(x+d*60,h1+62,x-d*95,h1-14);const y=h1+h2,rx=x+d*330;sl(rx,y+190,x-d*55,y-10,{lm:litTop?1:0});slope(S,T,[rx,y+190,z],[rx,y+190,e],[rx+d*420,y-60,e],[rx+d*420,y-60,z],{cool,over:false});
    S.quad(S.mt||(S.mt=S.mat(T.ridge,{cool:[1.1,1.1,1.1]})),[rx-d*10,y+214,z],[rx-d*10,y+214,e],[rx-d*10,y+176,e],[rx-d*10,y+176,z],{uv:[0,0,w/300,1]});S.floor(S.mr||(S.mr=S.mat(WHITE(),{cool:[.42,.5,.8]})),rx-14,rx+14,e,z,y+214);
    S.quad(S.mg||(S.mg=S.mat(T.side,{cool:[.9,.95,1.1]})),[Math.min(x,rx+d*300),y-24,z],[Math.max(x,rx+d*300),y-24,z],[Math.max(x,rx+d*300),0,z],[Math.min(x,rx+d*300),0,z]);
    if(LAN)for(let i=0;i<2;i++){const lz=z-w*(i+.5)/2;S.flat(LAN,x-d*78,h1-84,lz,42,62,{ord:4});lights?.push([x-d*84,h1-54,lz,150,'#ff7f42',.5]);}if(nor&&r()<.85)q(nor[(r()*nor.length)|0],x-d*22,h1-125,h1-45,z-w*.2,z-w*.2-300,3);z=e-14;}}
export const norSet=S=>['#22336e','#8c2f34','#d8d9cc'].map((c,i)=>S.mat(tex(300,80,2,g=>{for(let k=0;k<3;k++){g.cel(`M${k*100+1} 0h98v76q-49 5 -98 0z`,c,{w:3,sh:[[`M${k*100} 0h26l-8 80h-18z`,dk(c,.4)]]});g.text(['酒','米','茶'][i],k*100+50,40,46,i===2?'#22336e':'#d8d9cc',KF);}}),{trans:true,wave:4}));

// ================================================================== SHOT 3 : the city rains paper
// the bale of fresh handbills, carried overhead: warm paper edges, coral cords, the top sheet folded over the front with the mark on it
export function bale(g,n){const w=236,h=n*8;for(let i=0;i<n;i++){const o=(i*7%5)*3-6;g.cel(`M${-w+o} ${-i*8-1}L${w+o} ${-i*8-4}L${w+o+4} ${-i*8+6}L${-w+o+3} ${-i*8+9}Z`,i%4===2?'#c9a988':i%2?'#e0cda6':'#d3bd96',{w:2.6});}
  if(n<14)return;for(const x of[-150,150]){g.line([[x,6],[x+3,-h]],19,INK);g.line([[x,6],[x+3,-h]],11,'#e2553d');}
  g.cel(`M-86 ${-h-4}L86 ${-h-6}L92 34L-90 38Z`,'#e6d6b2',{w:5,sh:[[`M-100 ${-h-10}H-50L-58 60H-100Z`,'#b8a7b4']]});g.rect(-74,-h+8,148,h+14,null,'#263a78',5);g.at(1,-h/2+15,p=>MARK(p,66,'#d8432c'));}
export const heroVS=`varying vec2 vUv;varying vec3 vN;void main(){vUv=uv;vN=normalize((modelViewMatrix*vec4(normal,0.)).xyz);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const heroFS=`uniform sampler2D map;uniform float op,th,lock;uniform vec3 uL;varying vec2 vUv;varying vec3 vN;void main(){vec3 n=normalize(vN);bool f=n.z>0.;if(!f)n=-n;vec4 t=texture2D(map,vUv);vec3 c=t.rgb;if(!f)c=mix(vec3(.74,.69,.58),texture2D(map,vUv).rgb,.16);float m=smoothstep(th,th+.006,dot(n,uL)),e=smoothstep(th-.008,th,dot(n,uL))-m;m=mix(m,1.,lock);e*=1.-lock;c*=mix(vec3(.50,.52,.86),vec3(.97,.88,.80),m);c=mix(c,vec3(.95,.42,.26),e*.55);float s=smoothstep(.55,.95,abs(n.z));c*=mix(f?.80:1.05,1.,s);gl_FragColor=vec4(c,1.)*op;}`;
class Hero{constructor(sh,S){this.S=S;const t=tex(900,1290,1.25,handbill);t.anisotropy=8;this.g=new THREE.PlaneGeometry(900,1290,16,22);this.b=this.g.attributes.position.array.slice();this.m=new THREE.ShaderMaterial({vertexShader:heroVS,fragmentShader:heroFS,uniforms:{map:{value:t},op:{value:1},lock:{value:0},th:{value:.57},uL:{value:V3(.62,.38,.69).normalize()}},side:THREE.DoubleSide,transparent:true,depthTest:false,depthWrite:false});this.q=new THREE.Mesh(this.g,this.m);this.q.frustumCulled=false;this.q.renderOrder=200;sh.scene.add(this.q);}
  // o:{x,y (screen), s (1 = 900 px wide), rx,ry,rz, bend(fn(u,v)->z)}
  set(o){this.q.visible=!!o;if(!o)return;const z0=this.S.shot.cam.zoom||1,d=z0*D/o.s,P=this.g.attributes.position.array;for(let i=0;i<P.length;i+=3){const u=this.b[i]/450,v=this.b[i+1]/645;P[i+2]=o.bend(u,v);P[i]=this.b[i]*(1-.10*Math.min(1,Math.abs(P[i+2])/400));}this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals();this.q.position.set((o.x-W/2)*d/D/z0,(H/2-o.y)*d/D/z0,D-(this.S.shot.cam.push||0)-d);this.q.rotation.set(o.rx,o.ry,o.rz,'ZYX');}}
export function s3(dur){const sh=new Shot();sh.bg='#3a5296';sh.look.vig=.3;sh.look.tint=[1,.97,.98];const S=new Set3(sh,{fog:'#7d83c4',fogW:'#ee9c84',fogN:2200,fogD:11000,fogM:.9,glow:[0,0,1300,.85]});S.dur=dur;
  const T={roof:roofTex(9),eave:eaveTex(),under:underTex(),side:sideTex(),ridge:ridgeTex(),wall:wallAtlas(.32)};T.gable=S.mat(gableTex(),{trans:true});
  const SW=560,LW=[.86,.42,.30];
  // dawn sky
  S.flat(S.mat(skyTex(1500,1100,1,{cols:['#2a4590','#4a68b8','#8f8cc8','#e08f8c','#f3b184','#f6c08c'],stars:0,seed:8}),{fog:false,dw:false,dt:false}),0,-4200,-34000,46000,24000,{ord:-100});
  const ct=[tex(1500,520,.7,g=>cloud(g,750,440,1350,360,5,{d:'#5a63ae',m:'#a27cb4',l:'#ee9f92',hi:'#ffd2a4',lx:.6})),tex(1500,520,.7,g=>cloud(g,750,430,1300,300,13,{d:'#6f72b8',m:'#c28aae',l:'#f6b096',hi:'#ffdcae',lx:.6}))].map(t=>S.mat(t,{trans:true,fog:false,dw:false,op:.94}));
  const CL=[S.flat(ct[0],-7600,3300,-31500,15000,4600,{ord:-95}),S.flat(ct[1],8600,4700,-31400,15000,4300,{ord:-94}),S.flat(ct[1],-2600,8600,-31300,19000,5000,{ord:-93})];
  S.flat(S.mat(fujiTex(),{trans:true,fog:false,dw:false,lm:1,split:[.004,.0009,0,-7],cool:[1.02,1.0,1.06]}),-300,-1500,-31000,19000,7100,{ord:-96});
  // ground
  S.floor(S.mat(WHITE(),{cool:[.30,.36,.62]}),-16000,16000,-30000,2600,-3,{ord:-60});
  S.floor(S.mat(flagTex(1120,1120,1.3,{seed:14,wet:0,base:'#4a60a8'}),{rep:[1,14],lm:1,split:[.0042,0,0,-.2],cool:[1,1,1.05]}),-SW-60,SW+60,-13000,2680,0,{ord:-30});
  // the avenue
  const fac=[0,1,2,3].map(i=>[tex(760,330,1.15,(g,w,h)=>storey(g,w,h,{bay:150+i*20,seed:40+i*9,lit:.42,shop:true})),tex(760,260,1.15,(g,w,h)=>storey(g,w,h,{bay:190,seed:80+i*7,lit:.25,rail:true}))]);
  const FL=fac.map(f=>f.map(t=>S.mat(t,{emi:1,lm:1,split:[0,-.006,.0,2.1],cool:[1.04,1,1.05]}))),FR=fac.map(f=>f.map(t=>S.mat(t,{emi:1,cool:[.80,.84,1.06]}))),nor=norSet(S);
  const TL={...T};streetSide(S,TL,-1,SW,1500,-12000,{seed:21,FM:FL,cools:[[1,1,1],[.94,.92,1.02],[1.04,.98,.96]],nor,litTop:true});S._m=null;streetSide(S,TL,1,SW,1500,-12000,{seed:33,FM:FR,cools:[[.78,.84,1.05],[.7,.78,1.02],[.86,.88,1.05]],nor});
  // Edo to the horizon
  buildCity(S,T,scatter(1500,-26000,{seed:12,xw:z=>1700+Math.abs(z)*.30,free:(x,z,w)=>Math.abs(x)-w/2>SW+790,gap:60}).concat(scatter(-13000,-26000,{seed:5,xw:()=>1500})),{Lw:LW,cools:[[1,1,1.02],[.88,.94,1.08],[1.08,1,1.02]],wall:[.95,.95,1.08],seed:9});
  // pagoda and castle on the skyline
  const pg=tex(520,1100,1,g=>pagoda(g));S.flat(S.mat(pg,{trans:true,lm:1,split:[.02,0,0,48],cool:[1,1,1.05]}),-2600,0,-7800,900,1900,{ord:1});
  // people
  const r=rng(8),L=[];for(let i=0;i<330;i++){const s=r()<.5?-1:1,z=-260-r()**1.5*9000,x=s*(120+r()*400);if(z>-700&&Math.abs(x)<230)continue;L.push({x,z,v:0,ph:r(),col:(r()*8)|0,y:0,rot:0,tint:.86+r()*.2,vx:0});if(r()<.45)L[L.length-1].v=.01;}L.sort((a,b)=>a.z-b.z);shadows(S,L,{ang:-1.05,h:210,len:1.2});crowd(S,bodyGeo(),S.mat(cheerAtlas(1.3),{trans:true,cut:.3,defs:{CROWD:1}}),L,8);
  // paper: a fountain from his hands and a river already flowing over the roofs
  const bt=billSmall(),q=rng(3),F=[],R=[];
  for(let i=0;i<900;i++){const u=q(),t0=.385+(u<.45?q()*.10:q()*1.5),a=q()*TAU,sp=q();F.push([(q()-.5)*110,330+q()*60,(q()-.5)*70,t0,Math.cos(a)*sp*1150,1150+q()*2300,-700+Math.sin(a)*900+(u<.45?500*q():-1300*q()),q(),44+q()*16]);}
  for(let i=0;i<1700;i++){const g=()=>(q()+q()+q()-1.5)/1.5;R.push([2600+g()*1900,1050+g()*820,q()*13000,0,0,0,0,q(),48+q()*20]);}
  sheets(S,F,bt,{v:[-140,120,-420],Lw:LW,near:130,ord:31});sheets(S,R,bt,{box:[5200,2300,13000],c:[-2600,330,-12600],v:[0,0,-1150],Lw:LW,ord:6});
  // the friends who throw it all in the air
  const thr=t=>t<.29?lerp(0,-.3,ease(prog(t,.12,.29))):kf(t,[[.29,-.3],[.42,1]],outCubic),stack=(g,n,w)=>{for(let i=0;i<n;i++)g.at((i*7%5)*3-6,-i*7,p=>p.cel(`M${-w} -2L${w} -5L${w+5} 5L${-w+3} 8Z`,i%3?'#d3c5a6':'#a9a6c4',{w:2.6}));};
  const B=new Bill(S,{z:0,box:[-190,-8,190,430],cw:1180,ch:1560,ord:20,draw:(g,t)=>{const k=thr(t),up=clamp(k),sq=1-.05*clamp(-k*4)+.03*Math.sin(prog(t,.28,.54)*PI),hop=Math.sin(prog(t,.30,.58)*PI)*9;
      g.path('M20 -4L150 -34L186 -30L150 4L60 12Z',rgba('#1a2458',.55));
      g.at(-52,-3-hop*.2,p=>{const hy=kf(t,[[0,-1600],[.12,-1600],[.29,-1552],[.40,-1655],[.7,-1580]])+16*Math.sin(t*5)*clamp(k),hx=lerp(250,300,clamp(k)),lift=outCubic(prog(t,.35,.46))*330;giant(p,{view:'front',expr:['smile','laugh',clamp(k*1.5)],mouth:.35+.3*Math.max(0,Math.sin(t*22)),look:[0,-.7],t,light:'split',armL:[-hx,hy],armR:[hx,hy],handL:'open',handR:'open',rotL:-PI/2-.35,rotR:-PI/2+.35,lag:-30*Math.cos(prog(t,.28,.7)*PI*2)*(1-prog(t,.4,.8))});if(t<.41)p.at(0,hy+6-lift,z=>bale(z,Math.round(lerp(24,5,prog(t,.36,.46)))),{rot:.05*Math.sin(t*9)});},{sx:GU,sy:GU*sq});
      g.at(92,2-hop,p=>{const hy=lerp(-520,-930,k)+14*Math.sin(t*6+1);merchant(p,{view:'3q',expr:['smile','laugh',clamp(k)],look:[-.4,-.8],t,light:'split',tilt:-.10*up,armL:[-120-30*up,hy],armR:[120+40*up,hy-20],handL:'open',handR:'open',lag:-26*(1-prog(t,.38,.8))*up});},{sx:-MU,sy:MU*sq});}});
  // foreground: eaves that slide past while we climb
  const fg=tex(500,160,.6,g=>blurred(g,9,b=>{b.rect(-40,30,600,150,'#0c1230');b.rect(-40,30,600,9,'#e8785a');for(let i=0;i<9;i++)b.el(30+i*60,44,24,24,'#141c44');}));S.flat(S.mat(fg,{trans:true,fog:false,dw:false,dt:false}),-420,560,900,560,180,{ord:70});
  const HB=new Hero(sh,S);
  S.camFn=t=>{const a=seg(t,.60,1.42),d=prog(t,1.3,dur);return{p:[lerp(4-t*8,-120+d*90,a),lerp(172+t*14,1840+d*70,a),lerp(640-t*30,820-d*560,a)],pitch:lerp(.085+t*.03,-.255+d*.02,a),yaw:lerp(0,.05-d*.04,a)+Math.sin(a*PI)*.10,roll:Math.sin(a*PI)*-.07+lerp(.012,-.01,a),zoom:lerp(1,.80,a),fd:lerp(640,3600,a)};};
  sh.upd=t=>{S.setCam(t);CL.forEach((c,i)=>c.position.x=t*(160+i*60));B.vis=t<1.25;B.upd(t);
    // the hero sheet: leaves the stack, rides with us, slaps the lens at 2.2
    if(t<.46){HB.set(null);return;}const HIT=2.2,a=prog(t,.46,1.36),k=inCubic(prog(t,1.9,HIT)),land=prog(t,HIT,HIT+.36),im=t>HIT?Math.exp(-(t-HIT)*9)*Math.cos((t-HIT)*42):0,w=1-k;
    const s0=lerp(.10,.40,ease(a))+.03*Math.sin(t*3.1),x0=lerp(520,690,ease(a))+70*Math.sin(t*2.6+1),y0=lerp(640,640,a)+60*Math.sin(t*3.7);
    const out=inCubic(prog(t,dur-.36,dur));HB.m.uniforms.lock.value=seg(t,2.02,2.13);HB.set({s:lerp(s0,1.0+.035*prog(t,HIT,dur)+.05*im,k),x:lerp(x0,540+8*im-122*out,k),y:lerp(y0,772+4*Math.sin(t*2.2)-97*out,k),rx:w*(-.38+.55*Math.sin(t*3.3+.6))+.05*im,ry:w*(.15+.62*Math.sin(t*2.7))+k*.035*Math.sin(t*2.4),rz:w*(.35*Math.sin(t*2.1))+k*(-.022+.012*Math.sin(t*1.9)),
      bend:(u,v)=>w*(150*Math.sin(v*2.2+t*9)+90*u*u*Math.sin(t*7))+k*(-46*(u*u+.4*v*v)*(1+2.2*im)+34*Math.max(0,-u-v*.6-.55)*(2.4+.7*Math.sin(t*9))+26*Math.max(0,u+v*.7-.8)*(2+Math.sin(t*11+1))+7*Math.sin(v*4+t*10)*(1-Math.abs(u)*.3))});};
  return sh;}
export function pagoda(g){const c=260;for(let i=4;i>=0;i--){const y=1080-i*180,w=230-i*24;g.rect(c-w*.55,y-130,w*1.1,130,'#7d3440');g.brush([c-w*.55,y-130,c+w*.55,y],['#5a2a44','#b4543f'],{n:30,len:60,w:8,ang:1.57,a:.4});for(let k=-2;k<=2;k++)g.rect(c+k*w*.22-4,y-130,8,130,'#4a2038');g.rect(c-w*.5,y-60,w,8,'#d98a5c');g.path(`M${c-w-40} ${y-118}Q${c-w*.7} ${y-140} ${c-w*.4} ${y-190}H${c+w*.4}Q${c+w*.7} ${y-140} ${c+w+40} ${y-118}L${c+w} ${y-108}H${c-w}Z`,'#33498c',INK,3);g.line([[c-w-36,y-117],[c+w+36,y-117]],6,'#8fa6e4');}
  g.line([[c,170],[c,20]],9,'#2a3a78');for(let i=0;i<7;i++)g.el(c,60+i*15,18-Math.abs(3-i)*2,4,'#c99a4c');}

// ================================================================== the friend in a borrowed haori
export const GC={coral:{sk:'#d2696a',sh:'#bb4f31',ro:'#f1d3cf',rs:'#9fb6dc',tr:'#ee4f36',td:'#b3342f',pl:'#4a1f3a',un:'#f8dcd6'},blue:{sk:'#8a5488',sh:'#74415a',ro:'#92b4de',rs:'#658cc4',tr:'#b53c48',td:'#7c2c4c',pl:'#2b2348',un:'#a5a2d8'}};
export const GRG=[[-60,-1400],[-40,-1100],[-110,-760],[40,-420],[-60,0],[-60,200],[1500,200],[1500,-2200],[-60,-2200]];
export const twoLights=(g,light,fn)=>{if(light==='split'||light==='splitL'){fn('blue');const s=light==='split'?1:-1;g.clip(new Path2D('M'+GRG.map(([x,y])=>`${x*s} ${y}`).join('L')+'Z'),()=>fn('coral'));}else fn(light);};
export function tubeS(P,Wd){const n=P.length,L=[],R=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=Wd[i]/2;L.push([P[i][0]-dy*w,P[i][1]+dx*w]);R.push([P[i][0]+dy*w,P[i][1]-dx*w]);}return[L,R];}
export const smooth=A=>{let d=`M${A[0][0]} ${A[0][1]}`;for(let i=1;i<A.length-1;i++)d+=`Q${A[i][0]} ${A[i][1]} ${(A[i][0]+A[i+1][0])/2} ${(A[i][1]+A[i+1][1])/2}`;return d+`L${A[A.length-1][0]} ${A[A.length-1][1]}`;};
export function tubeP(P,Wd){const n=P.length,L=[],R=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=Wd[i]/2;L.push([P[i][0]-dy*w,P[i][1]+dx*w]);R.unshift([P[i][0]+dy*w,P[i][1]-dx*w]);}
  const sm=A=>{let d=`${A[0][0]} ${A[0][1]}`;for(let i=1;i<A.length-1;i++)d+=`Q${A[i][0]} ${A[i][1]} ${(A[i][0]+A[i+1][0])/2} ${(A[i][1]+A[i+1][1])/2}`;return d+`L${A[A.length-1][0]} ${A[A.length-1][1]}`;};return'M'+sm(L)+'L'+sm(R)+'Z';}
export const bez=(a,b,c,n=8)=>[...Array(n+1)].map((_,i)=>{const t=i/n,u=1-t;return[u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]];});
/* giant (1500 units) squeezed in the merchant's ice-blue haori: sleeves stop above the elbow, the cord is about to snap, a seam has gone.
   P:{light,t,expr,mouth,look,tilt,blink,L:[x,y],R:[x,y] hand targets, pL,pR hand poses, rL,rR hand rotation, holdL,holdR, back:true for the view from behind} */
export function giantH(pen,P){const t=P.t||0,lt0=P.light||'split',br=Math.sin(t*2)*3,back=!!P.back,k0=pen.c.getTransform(),sc=Math.hypot(k0.a,k0.b),lw=clamp(1.9/(5*sc),1,2.4);
  const PB=P.part!=='arms',PA=P.part!=='body';if(PB)giant(pen,{view:back?'back':'front',headless:true,light:lt0,t,armL:[-10,-900],armR:[10,-900],handL:'none',handR:'none',behind:['L','R']});
  const arm=(s,H,pose,rot,hold)=>{const S=[s*300,-1062+br],U=292,F=278;let dx=H[0]-S[0],dy=H[1]-S[1],d=Math.hypot(dx,dy)||1;const m=(U+F)*.985,dd=Math.min(d,m);dx/=d;dy/=d;const HH=[S[0]+dx*dd,S[1]+dy*dd],a=Math.acos(clamp((U*U+dd*dd-F*F)/(2*U*dd),-1,1)),th=Math.atan2(dy,dx)+a*(H[1]<S[1]-40?s:-s)*(s<0?P.bendL??1:1),E=[S[0]+Math.cos(th)*U,S[1]+Math.sin(th)*U],c=GC[lt0==='split'?(s>0?'coral':'blue'):lt0==='splitL'?(s<0?'coral':'blue'):lt0];
    const X=(q)=>[lerp(S[0],E[0],q),lerp(S[1],E[1],q)],A=[...bez(S,E,HH,10)],W1=A.map((_,i)=>lerp(196,82,Math.pow(i/10,.9))+22*Math.sin(Math.min(1,i/5)*PI)*(i>2?1:.4)),nrm=[-(E[1]-S[1])/U,(E[0]-S[0])/U],dn=nrm[1]>0?1:-1;
    const under=A.map(([x,y],i)=>[x+nrm[0]*dn*W1[i]*.42,y+nrm[1]*dn*W1[i]*.42]);
    pen.cel(tubeP(A,W1),c.sk,{w:6.5*lw,sh:[[tubeP(under,W1.map(w=>w*.66)),c.sh]],fn:g=>{if(sc>.35){const r=rng(9+s);for(let i=0;i<26;i++){const q=(.58+r()*.32)*10,i0=Math.floor(q),p=[lerp(A[i0][0],A[i0+1][0],q-i0),lerp(A[i0][1],A[i0+1][1],q-i0)],o=(r()-.5)*84;g.line([[p[0]+nrm[0]*o,p[1]+nrm[1]*o],[p[0]+nrm[0]*o+(E[0]-S[0])*.05,p[1]+nrm[1]*o+(E[1]-S[1])*.05+9]],2.6,rgba(INK,.55));}}}});
    pen.at(HH[0],HH[1],g=>hand(g,{who:'giant',pose:pose||'open',light:c===GC.coral?'coral':'blue',size:200,rot:rot??Math.atan2(HH[1]-E[1],HH[0]-E[0]),flip:s>0?HH[1]>S[1]:HH[1]<S[1],hold}));
    // the little sleeve: a sausage skin that stops half way, with its coral hem biting the biceps
    const B=[back?[S[0]-s*130,S[1]+34]:[S[0]-s*70,S[1]-20-dy*10],X(.12),X(.42),X(.70)],W2=[back?150:236,back?214:232,214,196],d2=tubeP(B,W2);
    pen.cel(d2,c.ro,{ink:false,w:6.5*lw,sh:[[tubeP(B.map(([x,y],i)=>[x+nrm[0]*dn*W2[i]*.40,y+nrm[1]*dn*W2[i]*.40]),W2.map(w=>w*.6)),c.rs]],fn:g=>{const u=[(E[0]-S[0])/U,(E[1]-S[1])/U],at=(q,o)=>{const p=X(q);return[p[0]+nrm[0]*o,p[1]+nrm[1]*o];};g.poly([at(.60,-130),at(.72,-130),at(.72,130),at(.60,130)],c.tr);g.line([at(.60,-120),at(.61,0),at(.60,120)],4*lw,INK);for(const[q,o,l]of[[.50,-84,.20],[.52,-30,.26],[.50,34,.22],[.52,84,.16]])g.taper(at(q+.06,o),at(q-l*.4,o*.7),at(q-l,o*.45),7*lw,5*lw,1,INK);}});
    for(const q of tubeS(B,W2)){const lower=((q[2][0]-B[2][0])*nrm[0]+(q[2][1]-B[2][1])*nrm[1])*dn>0;pen.ink(smooth(lower&&!back?[[lerp(q[0][0],q[1][0],.8),lerp(q[0][1],q[1][1],.8)],...q.slice(1)]:q),8*lw);}
    if(s>0&&!back){const z=[],y=[],rp=.06*(P.rip||0);for(let i=0;i<=7;i++){const o=(i/7-.5)*170,j=i%2?13:-9;z.push([X(-.10-rp)[0]+nrm[0]*o+j,X(-.10-rp)[1]+nrm[1]*o]);y.unshift([X(.02+rp)[0]+nrm[0]*o-j*.8,X(.02+rp)[1]+nrm[1]*o]);}pen.poly([...z,...y],c.pl,INK,5*lw);for(let i=1;i<7;i++){const o=(i/7-.5)*170;pen.line([[X(-.13)[0]+nrm[0]*o,X(-.13)[1]+nrm[1]*o],[X(.05)[0]+nrm[0]*(o+8),X(.05)[1]+nrm[1]*(o+8)]],4.5*lw,c.un);}}
    pen.line([[X(.70)[0]+nrm[0]*98,X(.70)[1]+nrm[1]*98],[X(.70)[0]-nrm[0]*98,X(.70)[1]-nrm[1]*98]],8*lw,INK);};
  if(!PB){}else if(back){twoLights(pen,lt0,k=>{const c=GC[k];pen.cel('M-110 -1222C-190 -1206 -318 -1176 -352 -1080C-366 -1000 -350 -900 -326 -806C-160 -770 160 -770 326 -806C350 -900 366 -1000 352 -1080C318 -1176 190 -1206 110 -1222C40 -1196 -40 -1196 -110 -1222Z',c.ro,{w:7*lw,sh:[['M-370 -1230H-210C-180 -1080 -230 -920 -190 -760H-370Z',c.rs],['M-370 -880C-120 -820 160 -830 370 -900V-760H-370Z',c.rs]],fn:g=>{g.path('M-360 -846C-160 -808 160 -808 360 -846V-740H-360Z',c.tr);g.ink('M-360 -846C-160 -808 160 -808 360 -846',4.5*lw);g.ink('M0 -1190C6 -1080 -6 -980 2 -826',4*lw);for(const s of[-1,1]){g.taper([s*280,-1120],[s*200,-1060],[s*130,-1070],9*lw,6*lw,1,INK);g.taper([s*320,-980],[s*230,-940],[s*150,-960],9*lw,6*lw,1,INK);g.taper([s*300,-880],[s*220,-880],[s*120,-900],8*lw,5*lw,1,INK);}}});pen.at(0,-1010,g=>{g.el(0,0,92,92,c.ro);MARK(g,86,c.tr);});});}
  else twoLights(pen,lt0,k=>{const c=GC[k];for(const s of[-1,1]){const f=d=>d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>`${x*s} ${y}`);
      pen.cel(f('M100 -1226C186 -1206 316 -1178 354 -1082C368 -1000 352 -900 330 -800C300 -788 262 -782 232 -782C226 -900 182 -1060 100 -1226Z'),c.ro,{w:7*lw,sh:[[f('M330 -1180C250 -1040 330 -900 270 -760L380 -760L380 -1180Z'),c.rs],[f('M100 -1230L132 -1220C200 -1080 240 -950 246 -770L200 -770Z'),c.rs]],fn:g=>{g.path(f('M380 -838C320 -826 262 -820 200 -822L200 -760L380 -760Z'),c.tr);g.ink(f('M380 -838C320 -826 262 -820 200 -822'),4.5*lw);
          for(const[x0,y0,x1,y1,x2,y2]of[[232,-968,276,-990,322,-1050],[236,-952,286,-950,344,-968],[234,-938,280,-906,334,-890],[176,-1130,220,-1130,270,-1150]])g.taper([s*x0,y0],[s*x1,y1],[s*x2,y2],2,6*lw,9*lw,INK);}});
      pen.cel(f('M92 -1232L124 -1224C196 -1080 246 -930 252 -782L212 -780C206 -930 162 -1080 92 -1232Z'),c.tr,{w:5.5*lw,sh:[[f('M116 -1230C190 -1080 236 -930 240 -776L262 -776L262 -1230Z'),c.td]]});
      pen.at(s*292,-1034,g=>{MARK(g,30,c.tr);},{rot:s*.1});}
    // the cord: a straight line under tension
    const v=3*Math.sin(t*46)*(P.strain??1);pen.line([[-232,-952],[0,-946+v],[232,-952]],17*lw,INK);pen.line([[-232,-952],[0,-946+v],[232,-952]],9.5*lw,c.tr);pen.el(0,-946+v,19,16,c.tr,0,INK,5*lw);pen.el(-15,-922+v,8,17,c.tr,.5,INK,4*lw);pen.el(15,-922+v,8,17,c.tr,-.5,INK,4*lw);
    for(const s of[-1,1])for(const q of[-1,0,1])pen.line([[s*(34+Math.abs(q)*4),-946+q*24],[s*(62+(q?0:8)),-946+q*38]],4*lw,INK);});
  if(PB)pen.at(0,-1318+br*.6,g=>giantHead(g,{view:back?'back':(P.view||'front'),expr:P.expr||'laugh',mouth:P.mouth,look:P.look,blink:P.blink,t,light:lt0,neck:false}),{s:.66,rot:P.tilt||0});
  if(PA&&P.L)arm(-1,P.L,P.pL,P.rL,P.holdL);if(PA&&P.R)arm(1,P.R,P.pR,P.rR,P.holdR);}

// ================================================================== the new Echigoya : one facade as long as the street. Local frame: x along the front, +z = street
export function bayTex(night){return tex(760,560,1.7,(g,w,h)=>{g.wood([0,0,w,h],'#2b4180',{plank:38,dir:'v',seed:12,gap:1.6,grain:2,dark:'#15224a',light:'#5470b6'});g.brush([0,0,w,h],['#1b2a5c','#3d5aa6','#4b3f7c'],{n:200,len:120,w:18,ang:1.57,spread:.3,a:.2,seed:4});
  // transom with paper windows
  for(let i=0;i<8;i++){const x=22+i*92;g.rect(x,128,72,74,i%5===3?'#22336a':g.lg(0,128,0,202,'#c9553c','#f4a05e'));for(let k=0;k<7;k++)g.rect(x+k*11,128,3.6,74,'#1d2b5c');g.rect(x-3,124,78,5,'#6c86c8');g.rect(x-3,202,78,5,'#141f44');}
  g.rect(0,0,w,60,'#131d42');g.rect(0,60,w,16,'#31498c');g.rect(0,60,w,3,'#7f9be0');
  g.rect(0,214,w,34,'#24376e');g.brush([0,214,w,248],['#4864a6','#16244c'],{n:40,len:160,w:6,a:.4});g.rect(0,214,w,4,'#e0805f');g.rect(0,245,w,4,'#0d1532');
  g.c.clearRect(26,249,w-52,h-249);
  for(const x of[0,734]){g.rect(x,60,26,h-60,'#22336a');g.rect(x+(x?0:18),60,8,h-60,'#c4604c');g.rect(x+(x?22:0),60,4,h-60,'#0f1836');g.brush([x,60,x+26,h],['#101a3c','#4864a6'],{n:30,len:120,w:4,ang:1.57,a:.4});}
  g.rect(0,h-16,w,16,'#1a2752');g.rect(0,h-16,w,3,'#ef8d66');},true);}
export function insideTex(){return tex(760,330,1.7,(g,w,h)=>{g.rect(0,0,w,h,g.lg(0,0,0,h,'#a84a3e','#e88452','#ffb866'));g.brush([0,0,w,h],['#b04a3c','#ffcf8a','#e87a4e'],{n:200,len:120,w:20,a:.22,ang:1.4,spread:.4});const r=rng(12),C=['#c9503a','#6c82c4','#c8963a','#6a4680','#c8c4b4','#34509a','#a8404a','#5f9088'];
  for(let k=0;k<3;k++){const y=120+k*58;g.rect(0,y,w,8,'#5a2a30');g.rect(0,y,w,2,'#ffd08a');let x=8;while(x<w-20){const c=C[(r()*C.length)|0],n=2+(r()*2|0);for(let j=0;j<n;j++)g.rr(x,y-13-j*13,34,12.5,5,dk(c,.12),'#2a1420',1.8);x+=40+r()*10;}}
  for(let i=0;i<9;i++){const x=40+i*86,c=C[(i*3+1)%8];g.path(`M${x} 0H${x+46}L${x+42} 74Q${x+22} 80 ${x+4} 74Z`,dk(c,.15),'#2a1420',2);g.rect(x+30,0,10,72,dk(c,.4));}
  g.rect(0,292,w,38,'#7a3636');g.rect(0,292,w,4,'#ffd9a0');},true,2);}
export const noren3=()=>tex(300,120,4,(g,w,h)=>{for(let i=0;i<3;i++){const x=i*100,p=`M${x+1} 0H${x+99}L${x+98.5} ${h-3}Q${x+50} ${h} ${x+1.5} ${h-3}Z`;g.cel(p,'#c9cfe2',{w:2,col:'#1a1c3e',sh:[[`M${x} 0H${x+100}V15Q${x+50} 23 ${x} 14Z`,'#8696cc'],[`M${x} 0H${x+17}L${x+11} ${h}H${x}Z`,'#97a5d4']],lines:[[`M${x+74} 2Q${x+79} 50 ${x+72} 114`,1.2,'#6c7ab4']],fn:k=>k.rect(x,h-17,100,5,'#e2553d')});g.at(x+51,60,k=>MARK(k,33));}g.rect(0,0,w,5,'#5b3640');},false,1.2);
export function upperTex(){return tex(760,330,1.5,(g,w,h)=>{storey(g,w,h,{bay:190,seed:77,lit:.8,rail:true});},true);}
export function bigSign(w=760,h=250){return tex(w,h,2,g=>{g.rect(4,4,w-8,h-8,'#3a2030',INK,8);g.rect(18,18,w-36,h-36,'#b98a54');g.brush([18,18,w-18,h-18],['#d9ae74','#94653f','#c4935c'],{n:130,len:220,w:14,a:.4,clip:`M18 18H${w-18}V${h-18}H18Z`});g.rect(18,18,w-36,h-36,null,'#e0b04a',7);g.at(118,h/2,p=>MARK(p,78,'#d8432c'));[...'越後屋'].forEach((c,i)=>{g.text(c,300+i*172,h/2+6,168,rgba('#ffd98a',.5),KF);g.text(c,297+i*172,h/2+2,168,'#1c1118',KF);});});}
export const nobori=(txt,c)=>tex(90,470,2.2,(g,w,h)=>{g.line([[8,0],[8,h]],7,INK);g.line([[8,2],[8,h]],4,'#c98a54');g.cel(`M12 12H${w-6}L${w-9} ${h-60}Q50 ${h-54} 12 ${h-60}Z`,c,{w:3,sh:[[`M12 12H34L30 ${h}H12Z`,dk(c,.35)]]});g.at(51,62,p=>MARK(p,30,c==='#c9cfe2'?'#e2553d':'#e8dcc8'));[...txt].forEach((k,i)=>g.text(k,51,140+i*62,56,c==='#c9cfe2'?'#1a2450':'#e8dcc8',KF));});
export function shopFront(S,T,{x0,x1,grp,warmTop=true,split,cool=[1,1,1],upCool}){const w=x1-x0,n=Math.round(w/760),sl=warmTop?{lm:1,split:split||[0,0,0,1]}:{lm:0},Q=(m,y0,y1,z,ru,ord=0)=>S.quad(m,[x0,y1,z],[x1,y1,z],[x1,y0,z],[x0,y0,z],{uv:[0,0,ru??n,1],ord,grp});
  Q(S.mat(insideTex(),{emi:.8}),0,330,-300);S.quad(S.mat(WHITE(),{cool:[.72,.36,.27]}),[x0,16,-300],[x1,16,-300],[x1,16,-8],[x0,16,-8],{grp});
  const b=bayTex();Q(S.mat(b,{trans:true,cut:.5,emi:.8,cool,...(T.lowSplit?{lm:1,split:T.lowSplit}:{})}),0,560,0,n,1);
  const nm=S.mat(noren3(),{trans:true,cut:.3,wave:7});for(let i=0;i<n;i++)for(let k=0;k<2;k++){const x=x0+i*760+42+k*348;S.quad(nm,[x,322,14],[x+328,322,14],[x+328,192,14],[x,192,14],{grp,ord:3});}
  // pent roof, upper storey, great roof
  slope(S,T,[x0,646,-40],[x1,646,-40],[x1,540,210],[x0,540,210],{...sl,cool,grp,ord:2});
  Q(S.mat(upperTex(),{emi:.8,...sl,cool:upCool||cool}),620,950,-46);
  slope(S,T,[x0,1330,-640],[x1,1330,-640],[x1,934,170],[x0,934,170],{...sl,cool,grp,ord:2});
  S.quad(S.mat(T.ridge,{...sl,cool:[1.1,1.1,1.15]}),[x0,1410,-638],[x1,1410,-638],[x1,1320,-638],[x0,1320,-638],{grp,uv:[0,0,w/380,1]});
  const gb=S.mat(gableTex(),{trans:true,cut:.4,...(warmTop?{lm:1,split:[0,.01,0,-11.2]}:{})}),gr=[-1,1].map(s=>S.mat(T.roof,s<0&&warmTop?{lm:1,split:[0,0,0,1],cool:[1.15,1.1,1.1]}:{cool:[.95*cool[0],1.0*cool[1],1.15*cool[2]]}));for(let i=0;i<n;i+=2){const c=x0+i*760+760;for(const s of[-1,1])S.quad(gr[(s+1)/2],[c,1352,186],[c,1352,-640],[c+s*409,985,-640],[c+s*409,985,186],{uv:[0,0,826/260,2.1],grp,ord:3});for(const s of[-1,1])S.quad(S.gu||(S.gu=S.mat(WHITE(),{cool:[.10,.13,.28]})),[c,1340,184],[c,1340,-640],[c+s*407,973,-640],[c+s*407,973,184],{grp,ord:2});S.quad(gb,[c-440,1376,190],[c+440,1376,190],[c+440,974,190],[c-440,974,190],{grp,ord:3});S.quad(S.mt||(S.mt=S.mat(T.ridge,{cool:[1.1,1.1,1.1]})),[c,1384,196],[c,1384,-640],[c,1346,-640],[c,1346,196],{grp,ord:3,uv:[0,0,3,1]});}
  // lanterns under the eaves
  const lm=S.lanM||(S.lanM=S.mat(lanternTex('*'),{trans:true,emi:1})),out=[];for(let i=0;i<n*3;i++){const x=x0+127+i*253;S.quad(lm,[x-31,520,160],[x+31,520,160],[x+31,428,160],[x-31,428,160],{grp,ord:4});out.push([x,474,166]);}return out;}
// townspeople on their way to the shop: walking, waving, carrying bundles
export function mixAtlas(s){return tex(16*110,6*218,s,g=>{for(let i=0;i<16;i++)for(let j=0;j<6;j++)g.at(i*110+55,j*218+214,p=>{const k=i>>1,sw=Math.sin(j/6*TAU),pose=[0,1,2,0,2,1,0,2][k];
  const A=pose===1?{armR:[104+sw*14,-850+sw*20],armL:[-98-sw*22,-380],handR:'open'}:pose===2?{armL:[-46,-452],armR:[62,-446]}:{armL:[-92-sw*26,-372+Math.max(0,sw)*24],armR:[92-sw*26,-372+Math.max(0,-sw)*24]},b=['#c8963a','#c9503a','#6a4680','#5f9088'][k%4];
  const pack=q=>{q.cel('M-62 -430C-74 -500 -40 -540 0 -536C42 -540 76 -500 64 -430C40 -404 -38 -404 -62 -430Z',b,{w:4,sh:[['M-80 -450C-20 -430 40 -440 80 -470V-390H-80Z',dk(b,.4)]],lines:[['M-30 -532C-10 -500 -4 -470 0 -420',3]]});q.path('M-14 -534L-34 -566L-2 -548L30 -568L14 -534Z',b,INK,4);};
  p.at(0,-Math.abs(sw)*2,q=>{if(pose===2&&i%2)pack(q);townsman(q,{seed:k,view:i%2?'back':'front',expr:['smile','laugh','calm'][k%3],t:j*.55,light:'splitL',...A});if(pose===2&&!(i%2))pack(q);},{s:.193,rot:sw*.02});});});}
// ================================================================== SHOT 5 : all of Edo arrives
export function s5(dur){const sh=new Shot();sh.bg='#c0605a';sh.look.vig=.3;const S=new Set3(sh,{fog:'#a06a96',fogW:'#f08a64',fogN:2600,fogD:10000,fogM:.82,glow:[0,300,1500,.9]});S.dur=dur;
  const T={roof:roofTex(9),eave:eaveTex(),under:underTex(),side:sideTex(),ridge:ridgeTex(),wall:wallAtlas(.5)};T.lowSplit=[-.004,-.0052,.0011,3.4];const XF=560;
  // coral sky, a huge sun beside Fuji
  S.flat(S.mat(skyTex(1500,1100,1,{cols:['#4a4a94','#8a5a94','#cf5f62','#ea6a50','#f28a54','#f8b066'],stars:0,seed:18}),{fog:false,dw:false,dt:false}),0,-5200,-34000,52000,26000,{ord:-100});
  const sun=tex(600,600,1,g=>{g.glow(300,300,300,'#ffb060',.75);g.el(300,300,112,112,g.lg(0,190,0,412,'#ffc873','#fba955','#ee7448'));g.c.globalCompositeOperation='destination-out';for(const[y,h]of[[352,5],[372,8],[392,10]])g.rect(180,y,240,h,'rgba(0,0,0,.75)');});S.flat(S.mat(sun,{trans:true,fog:false,dw:false}),2450,450,-33500,9200,9200,{ord:-97});
  const ct=[tex(1500,520,.7,g=>cloud(g,750,440,1350,360,5,{d:'#7a4a84',m:'#b8586c',l:'#f08a5c',hi:'#ffcf8c',lx:-.4})),tex(1500,520,.7,g=>cloud(g,750,430,1300,300,13,{d:'#8a4f86',m:'#cc6468',l:'#f59a66',hi:'#ffd89a',lx:-.4}))].map(t=>S.mat(t,{trans:true,fog:false,dw:false,op:.94}));
  const CL=[S.flat(ct[0],-5200,6200,-31500,15000,4400,{ord:-93}),S.flat(ct[1],5400,8200,-31400,17000,4600,{ord:-92}),S.flat(ct[1],-1200,11500,-31300,21000,5600,{ord:-91})];
  S.flat(S.mat(fujiTex(),{trans:true,fog:false,dw:false,cool:[.86,.62,.92]}),-1500,-1500,-32000,19000,7600,{ord:-96});
  S.floor(S.mat(WHITE(),{cool:[.36,.30,.52]}),-16000,16000,-30000,3600,-3,{ord:-60});
  S.floor(S.mat(flagTex(1500,1500,1.2,{seed:14,wet:0,base:'#4a60a8'}),{rep:[1,14],lm:4,cool:[.92,.92,1.04]}),-940,XF+20,-17000,4000,0,{ord:-30});
  // the facade
  const G=new THREE.Group();G.position.set(XF,0,0);G.rotation.y=-PI/2;S.g.add(G);G.updateMatrix();const lan=shopFront(S,T,{x0:-15200,x1:3040,grp:G,split:[-.004,.012,.0016,-6.2]}),lights=[];for(const[x,y,z]of lan){const v=V3(x,y,z).applyMatrix4(G.matrix);if(v.z>-7000)lights.push([v.x,v.y,v.z,120,'#ff8a44',.42]);}
  const sg=bigSign();S.quad(S.mat(sg,{trans:true,cut:.4,lm:1,split:[0,.01,0,-6]}),[-380-60,880,232],[380-60,880,232],[380-60,630,216],[-380-60,630,216],{grp:G,ord:4});
  for(const x of[-2280,-4560,-7600])S.quad(S.mat(sg,{trans:true,cut:.4}),[x-380,880,232],[x+380,880,232],[x+380,630,216],[x-380,630,216],{grp:G,ord:4});
  // banners that face us, all the way down the street
  const nb=[nobori('現銀安売','#c9cfe2'),nobori('呉服反物','#b8453a'),nobori('一寸切売','#c9cfe2')].map(t=>S.mat(t,{trans:true,cut:.3,wave:6}));for(let i=0;i<22;i++){const z=-420-i*560;if(i%3===2&&i<3)continue;S.flat(nb[i%3],XF-250,20,z,104,540,{ord:4});}
  const hb=S.mat(boardTex('越後屋',{w:130,h:430,bg:'#1a2550',fg:'#e9b84a'}),{trans:true,cut:.3});for(let i=0;i<9;i++)S.flat(hb,XF-150,650,-1520-i*1520,170,560,{ord:4});
  // the humble side of the street and the city behind it
  const fac=[0,1,2].map(i=>[tex(760,330,1,(g,w,h)=>storey(g,w,h,{bay:150+i*20,seed:40+i*9,lit:.5,shop:true})),tex(760,260,1,(g,w,h)=>storey(g,w,h,{bay:190,seed:80+i*7,lit:.4,rail:true}))].map(t=>S.mat(t,{emi:1,cool:[.82,.78,1.0]})));
  S._m=null;streetSide(S,T,-1,900,3000,-15000,{seed:9,FM:fac,cools:[[.8,.74,.98],[.7,.68,.96]],nor:norSet(S)});buildCity(S,T,scatter(-1000,-24000,{seed:4,xw:z=>2600+Math.abs(z)*.2,free:(x,z,w)=>x+w/2<-1700}).concat(scatter(-15800,-25000,{seed:6,xw:()=>3000})),{Lw:[.5,.35,-.7],cools:[[.86,.8,1.02],[.78,.76,1.02],[.95,.82,.98]],wall:[.85,.78,1]});
  // the crowd
  const r=rng(8),L=[],hole=(x,z)=>Math.hypot(x-(XF-190),(z-40)*.8)<150;for(let i=0;i<860;i++){const u=r(),z=2350-Math.pow(u,1.35)*13500,x=lerp(-840,470,Math.pow(r(),.82)),into=r()<.36;const v=into?(r()-.5)*40:(r()<.70?1:-1)*(70+r()*70);if(hole(x,z)||hole(x+(into?80:0),z-v*1.2)||hole(x,z-v*2.3))continue;L.push({x,z,v:into?.01+Math.abs(v):v,vx:into?70+r()*60:0,ph:r(),col:(r()*8)|0,y:0,rot:0,tint:.84+r()*.22});}
  for(let i=0;i<46;i++)L.push({x:XF+30+r()*210,z:2000-r()*7000,v:.01,open:16,ph:r(),col:(r()*8)|0,y:0,rot:0,tint:.95});L.sort((a,b)=>a.z-b.z);
  shadows(S,L.filter(l=>l.x<XF-10),{ang:.30,h:250,len:1.3});const at=mixAtlas(1.5);crowd(S,bodyGeo(),S.mat(at,{trans:true,cut:.3,defs:{CROWD:1}}),L,5);
  glows(S,lights,40);
  // him
  const GXp=XF-190,GZ=40,B=new Bill(S,{x:GXp,y:0,z:GZ,yaw:-.40,box:[-215,-10,215,372],cw:1180,ch:1500,ord:20,mat:{dt:true},draw:(g,t)=>{const w=Math.sin(t*9.2),w2=Math.sin(t*9.2+1.3),b=Math.abs(Math.sin(t*9.2))*4;
      // the crate he stands on
      g.cel('M-74 -44L70 -44L74 4L-78 4Z','#7a5a78',{w:1.8,sh:[['M-80 -46H-20L-26 6H-80Z','#3a3a70']],lines:[['M-76 -20L72 -20',1.2],['M-20 -44L-21 4',1],['M28 -44L30 4',1]]});g.cel('M-80 -54L76 -54L78 -42L-82 -42Z','#a97a78',{w:1.8});
      g.at(0,-52-b*.4,p=>giantH(p,{t,light:'splitL',expr:'laugh',mouth:.30+.35*Math.max(0,Math.sin(t*19)),look:[-.5,.3],tilt:-.05+.05*w,L:[-455-30*w,-1400-50*w2],R:[330+190*(.5+.5*w),-1420+130*w],rL:-2.5+.35*w,rR:-1.9+1.15*(.5+.5*w),strain:1,rip:t<.5?0:outBack(prog(t,.5,.64),3)}),{sx:GU,sy:GU*(1+.012*w2)});}});
  // heads close to the lens, black with a hot rim
  const hd=tex(900,420,.6,g=>blurred(g,3.5,b=>{for(const[x,y,q,kd]of[[90,120,1.1,0],[330,235,.8,1],[600,250,.85,0],[820,150,1.15,1]]){b.at(x,y,z=>{const P='M-150 420C-152 190 -110 120 -46 104C-66 70 -66 0 -40 -24Q0 -52 40 -24C66 0 66 70 46 104C110 120 152 190 150 420Z';z.path(P,'#0f1128');z.path(kd?'M-34 -22C-60 -60 -30 -86 0 -84C30 -86 60 -60 34 -22Z':'M-12 -30Q-20 -76 2 -80Q22 -74 12 -30Z','#0a0a1c');z.rim(P,{col:'#ff8a55',dx:8,dy:5});},{s:q});}}));
  const HG=new THREE.Group();HG.position.set(258,0,250);HG.rotation.y=-.49;S.g.add(HG);const HM=S.mat(hd,{trans:true,fog:false,dw:false,dt:false});S.flat(HM,0,68,0,128,60,{grp:HG,ord:69});
  S.camFn=t=>{const a=seg(t,.79,1.63),e=prog(t,1.5,dur),u=prog(t,0,.8);return{p:[lerp(175-u*10,-215-e*26,a),lerp(178+u*5,780+e*52,a),lerp(462-u*20,2230+e*70,a)],pitch:lerp(.075,-.105-e*.01,a),yaw:lerp(-.47,-.165+e*.008,a)-Math.sin(a*PI)*.05,roll:Math.sin(a*PI)*.06+lerp(-.012,.006,a),zoom:lerp(1,.86,a),fd:lerp(470,2300,a)};};
  sh.upd=t=>{S.setCam(t);CL.forEach((c,i)=>c.position.x=t*(220+i*70));B.upd(t);HM.uniforms.op.value=1-prog(t,.83,.99);HG.visible=t<.99;HG.position.y=1.5*Math.sin(t*7);};
  return sh;}

// ================================================================== SHOT 7 : he took the city
export function ribGeo(W0,A,B,{pitch=26,rad=8,seg=7,cs=9}={}){ // corrugated tile roof between ridge line A and eave line B (y,z) ; slight concave curve
  const P=[],N=[],U=[],I=[];const n=Math.round(W0/pitch),sl=Math.hypot(A[0]-B[0],A[1]-B[1]),ty=(B[0]-A[0])/sl,tz=(B[1]-A[1])/sl,ny=tz,nz=-ty;let v=0;
  for(let i=0;i<n;i++){const prof=[[0,0,0,1],[1,0,0,1]];const cx=pitch*.31;for(let k=0;k<=cs;k++){const a=Math.PI*(1-k/cs);prof.push([cx+Math.cos(a)*rad*.92,Math.sin(a)*rad,Math.cos(a),Math.sin(a)]);}prof.push([pitch-1,0,0,1],[pitch,0,0,1]);const m=prof.length;
    for(let j=0;j<=seg;j++){const q=j/seg,sag=-Math.sin(q*Math.PI)*sl*.045,y=lerp(A[0],B[0],q)+ny*sag,z=lerp(A[1],B[1],q)+nz*sag;for(const[x,h,nx,nn]of prof){P.push(-W0/2+i*pitch+x,y+ny*h,z+nz*h);N.push(nx,ny*nn,nz*nn);U.push((i*pitch+x)/260,1-q*sl/300);}}
    for(let j=0;j<seg;j++)for(let k=0;k<m-1;k++){const a=v+j*m+k,b=a+m;I.push(a,b,a+1,b,b+1,a+1);}v+=m*(seg+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g;}
// the umbrella that survived the fire: paper, char, and real holes that let the light through. r in px of its own sheet
export const HOLES=[[.44,.41,.15,3],[-.50,.52,.12,8],[.80,.47,.13,17],[-.20,.97,.10,21],[-.86,.27,.09,24],[.10,-.86,.055,12]]; // same places as in shot 2
let SCU;function scorched(){if(SCU)return SCU;const R=430,cv=document.createElement('canvas');cv.width=1000;cv.height=900;const c=cv.getContext('2d'),g=new Pen(c,cv);c.translate(500,450);umbrella(g,{view:'front',r:R,mark:true,light:'split',pole:false});
  const hole=([x,y,r,s],pad)=>{const P=[];for(let i=0;i<20;i++){const a=i/20*TAU,z=(r*(1+.06*Math.sin(2*a+s)+.045*Math.sin(3*a+s*2.3)+.02*Math.sin(5*a+s))+pad)*R;P.push([x*R*.92+Math.cos(a)*z*1.05,y*R*.62+Math.sin(a)*z*.90]);}return P;};
  c.globalCompositeOperation='source-atop';for(const h of HOLES){g.soft(h[0]*R*.92,h[1]*R*.62,h[2]*R*1.9,h[2]*R*1.5,'#3a1a1c',.62,16);g.blob(hole(h,.075),'rgba(122,62,46,.55)');g.blob(hole(h,.046),'#4a2630');g.blob(hole(h,.024),'#120a12');}
  const q=rng(5);for(let i=0;i<70;i++){const h=HOLES[i%6],a=q()*TAU,d=h[2]*R*(1.2+q()*1.6);g.line([[h[0]*R*.92+Math.cos(a)*d,h[1]*R*.62+Math.sin(a)*d*.8],[h[0]*R*.92+Math.cos(a)*(d+8+q()*22),h[1]*R*.62+Math.sin(a)*(d+8+q()*22)*.8]],2+q()*3,rgba('#1a1016',.55));}
  c.globalCompositeOperation='destination-out';for(const h of HOLES)g.blob(hole(h,0),'#000');c.globalCompositeOperation='source-over';
  // two bare ribs cross the biggest holes
  for(const[w,k]of[[7,'#241418'],[3,'#a8603a']])for(const h of HOLES){const X=h[0]*R*.92,Y=h[1]*R*.62,l=Math.hypot(X,Y),e=h[2]*R*1.12/l;g.line([[X*(1-e),Y*(1-e)],[X*(1+e),Y*(1+e)]],w,k);}
  return SCU=cv;}
// dark figures with a hot rim, everything drawn by fn
export function rimmed(g,fn,{dark=.5,col='#ff9a5c',darkCol='#0c1230',off=[[-3,3],[3,3]],a=1}={}){const m=g.c.getTransform(),k=Math.hypot(m.a,m.b),mk=()=>{const o=document.createElement('canvas');o.width=g.cv.width;o.height=g.cv.height;return o;},o=mk(),c=o.getContext('2d');c.setTransform(m);fn(new Pen(c,o));c.setTransform(1,0,0,1,0,0);const base=mk();base.getContext('2d').drawImage(o,0,0);
  c.globalCompositeOperation='source-atop';c.fillStyle=rgba(darkCol,dark);c.fillRect(0,0,o.width,o.height);c.globalCompositeOperation='source-over';for(const[dx,dy]of off){const r=mk(),d=r.getContext('2d');d.drawImage(base,0,0);d.globalCompositeOperation='destination-out';d.drawImage(base,dx*k,dy*k);d.globalCompositeOperation='source-in';d.fillStyle=rgba(col,a);d.fillRect(0,0,r.width,r.height);c.drawImage(r,0,0);}
  g.c.save();g.c.setTransform(1,0,0,1,0,0);g.c.drawImage(o,0,0);g.c.restore();}
export function s7(dur){const sh=new Shot();sh.bg='#1c2c60';sh.look.vig=.32;const S=new Set3(sh,{fog:'#4a63b4',fogW:'#c47f92',fogN:5200,fogD:15000,fogM:.86,glow:[0,0,900,.7]});S.dur=dur;
  const T={roof:roofTex(9),eave:eaveTex(),under:underTex(),side:sideTex(),ridge:ridgeTex(),wall:wallAtlas(1.15)};
  // night sky, moon, Fuji, castle
  S.flat(S.mat(skyTex(1500,1100,1,{cols:['#13204c','#1e3274','#34529e','#5a74c4','#8f86c4','#c78a9a'],stars:150,seed:8}),{fog:false,dw:false,dt:false}),0,-6000,-34000,60000,28000,{ord:-100});
  const mt=tex(600,600,1,g=>{g.glow(300,300,300,'#9dbcf6',.6);g.glow(300,300,170,'#e6eeff',.5);g.el(300,300,84,84,'#e9ead8');g.el(276,284,24,16,rgba('#b9c5de',.7),.3);g.el(322,330,18,12,rgba('#b9c5de',.6));});S.flat(S.mat(mt,{trans:true,fog:false,dw:false}),4300,3700,-33500,8200,8200,{ord:-99});
  const ct=[tex(1500,520,.7,g=>cloud(g,750,440,1350,360,5,{d:'#22387a',m:'#3c58a6',l:'#8aa2e2'})),tex(1500,520,.7,g=>cloud(g,750,430,1300,300,13,{d:'#2e478c',m:'#5570b8',l:'#a9b9ea'}))].map(t=>S.mat(t,{trans:true,fog:false,dw:false,op:.92}));
  const CL=[S.flat(ct[0],-7600,4200,-31500,19000,5200,{ord:-95}),S.flat(ct[1],9000,2600,-31400,17000,4600,{ord:-94}),S.flat(ct[0],2600,8300,-31300,24000,5600,{ord:-93})];
  S.flat(S.mat(fujiTex(),{trans:true,fog:false,dw:false,cool:[.92,.94,1.05]}),-3600,-1700,-32000,20000,7400,{ord:-96});
  // ground: dark blocks, streets like rivers of lantern light
  S.floor(S.mat(WHITE(),{cool:[.13,.18,.38]}),-20000,20000,-30000,7000,-3,{ord:-60});
  const FL=flagTex(1200,1200,1.1,{seed:14,wet:0,base:'#4a60a8'}),ST=(w,l,k=0)=>S.mat(FL,{rep:[w/1200,l/1200],lm:1,split:[0,0,0,k],cool:[.8,.86,1.1]});const road=(x0,x1,z0,z1,k)=>S.floor(ST(x1-x0,z1-z0,k),x0,x1,z0,z1,0,{ord:-30});
  const HW=1900,AV=[[-3020,-2060],[2060,3020]];road(-9000,9000,180,2100,.02);road(-470,470,2100,6400,.10);for(const[a,b]of AV)road(a,b,-15000,180,.16);road(-14000,14000,-5400,-4700,.2);road(-14000,14000,-10400,-9600,.25);
  // light spilling out of the shop: hard blades on the stones
  const sp=S.mat(spillTex(),{trans:true,dw:false,fog:false,op:.9});for(let i=0;i<5;i++){const x=-1520+i*760;S.quad(sp,[x+520,1.6,1500],[x+318,1.6,0],[x-318,1.6,0],[x-420,1.6,1500],{ord:-17});}
  // the shop
  const lan=shopFront(S,T,{x0:-HW,x1:HW,grp:S.g,warmTop:false,cool:[.92,.97,1.12],upCool:[.82,.74,.92]}),lights=lan.map(([x,y,z])=>[x,y,z,130,'#ff8a44',.5]);for(const s of[-1,1])S.quad(S.mat(T.side,{cool:[.9,.95,1.1]}),[s*HW,1330,-640],[s*HW,934,170],[s*HW,0,0],[s*HW,0,-640],{});
  const sg=S.mat(bigSign(),{trans:true,cut:.4});for(const x of[960])S.quad(sg,[x-420,900,226],[x+420,900,226],[x+420,624,212],[x-420,624,212],{ord:4});
  // the city
  const free=(x,z,w,d)=>{const a=x-w/2-30,b=x+w/2+30,n=z+d/2,f=z-d/2;if(n>150&&f<1580)return false;if(n>1500&&b>-500&&a<500)return false;if(f<200&&n>-900&&b>-HW-60&&a<HW+60)return false;if(f<200)for(const[p,q]of AV)if(b>p&&a<q)return false;for(const[p,q]of[[-5450,-4650],[-10450,-9550]])if(n>p&&f<q)return false;return true;};
  buildCity(S,T,scatter(6200,-27000,{seed:12,xw:z=>2600+Math.abs(z-6000)*.26,free,row:[560,820],hs:[320,600],cross:99,gap:60}),{lm:6,Lw:[.86,.42,.30],cools:[[.92,.98,1.12],[.8,.88,1.1],[1.02,1.0,1.1]],wall:[1.02,.98,1.05],edge:[.6,.7,1.05],emi:1,seed:9});
  const pg=S.mat(tex(520,1100,1,g=>pagoda(g)),{trans:true,cut:.4,cool:[.75,.72,1.0]});S.flat(pg,-4300,0,-7600,1300,2800,{ord:1});S.flat(S.mat(keepTex(),{trans:true,cut:.4,emi:.6}),3300,0,-13500,5200,4300,{ord:1});
  // lanterns of the streets
  const r=rng(8);for(let i=0;i<34;i++)for(const s of[-1,1]){lights.push([s*490,250,1650+i*140,120,'#ff8a44',.5]);}for(const[a,b]of AV)for(let i=0;i<46;i++)for(const x of[a,b])lights.push([x,260,60-i*300,190,i%3?'#ff7f42':'#ffb45c',.55]);for(let i=0;i<60;i++){const x=(i-30)*290;lights.push([x,260,1575,150,'#ff8a44',.5]);lights.push([x*1.4,300,-4660,260,'#ff7f42',.5],[x*1.6,300,-9560,320,'#ff8a44',.5]);}
  for(let i=0;i<150;i++){const z=1200-r()*24000,x=(r()-.5)*2*(2600+Math.abs(z)*.3);lights.push([x,200+r()*260,z,150+Math.abs(z)*.012,r()<.4?'#ffc06a':'#ff7f42',.42]);}
  // people everywhere; when the rain comes, the umbrellas open in a wave that starts from the shop
  const L=[],push=(x,z,o={})=>{const d=Math.hypot(x,z-240);L.push({x,z,v:(r()<.5?-1:1)*(30+r()*50),ph:r(),col:(r()*8)|0,y:158+r()*20,rot:(r()-.5)*.9,tint:.86+r()*.18,open:2.95+d/5600+r()*.28,...o});};
  for(let i=0;i<340;i++){const x=(r()-.5)*7800,z=300+r()*1180;if(Math.abs(x-60)<330&&z<1150)continue;push(x,z,{v:(r()-.5)*24,vx:(r()<.5?-1:1)*(40+r()*50)});}
  for(let i=0;i<260;i++)push((r()-.5)*860,1560+r()*3300);for(const[a,b]of AV)for(let i=0;i<300;i++)push(lerp(a+60,b-60,r()),100-Math.pow(r(),1.2)*14500);for(const[a,b]of[[-5350,-4750],[-10350,-9650]])for(let i=0;i<150;i++)push((r()-.5)*11000,lerp(a,b,r()),{v:0,vx:(r()<.5?-1:1)*60});
  L.sort((a,b)=>a.z-b.z);const near=L.filter(l=>l.z>-3000);shadows(S,near,{ang:.1,h:170,len:1});crowd(S,bodyGeo(),S.mat(walkerAtlas(true,1.1),{trans:true,cut:.3,cool:[.86,.88,1.05],defs:{CROWD:1}}),near,8);
  crowd(S,umbGeo(),S.mat(umbTex(),{trans:true,cut:.35,lm:3,Lw:[.92,.12,.34],cool:[.80,.80,1.08],defs:{CROWD:0}}),L,9);
  const GL=glows(S,lights,40),UG=glows(S,[[-20,650,262,330,'#ffb060',.95],[-20,650,262,120,'#ffd9a0',.30]],62);
  const mist=tex(1600,300,.5,g=>blurred(g,26,b=>{const q=rng(4);for(let i=0;i<34;i++)b.el(120+q()*1360,170+q()*70,80+q()*170,16+q()*26,rgba(q()<.5?'#8fa5e6':'#e79a94',.10+.1*q()));}));for(let i=0;i<5;i++)S.flat(S.mat(mist,{trans:true,dw:false,fog:false,op:.75}),(i%2?1800:-1800),-40,-3500-i*3600,9000+i*3000,1300+i*420,{ord:12});
  const R1=rain(S,{n:420,box:[1300,1500,1300],v:[-150,-1500,40],len:62,wd:.45,near:150,op:.7}),R2=rain(S,{n:620,box:[5200,5200,5200],v:[-170,-1900,60],len:150,wd:1.5,near:900,op:.45,seed:9});
  // ---- the two friends at the ladder
  const LB=[142,0],LT=[54,580],lad=q=>[lerp(LB[0],LT[0],q),lerp(LB[1],LT[1],q)],LW=21,NX=.988,NY=.154,FT=534;
  const rail=(p,s,a,b)=>{const A=lad(a),B=lad(b),o=[s*LW*NX,s*LW*NY];p.line([[A[0]+o[0],-A[1]-o[1]*1],[B[0]+o[0],-B[1]-o[1]*1]],7.4,INK,'butt');p.line([[A[0]+o[0],-A[1]-o[1]],[B[0]+o[0],-B[1]-o[1]]],5.4,s>0?'#c8774e':'#6a5a8c','butt');p.line([[A[0]+o[0]+1.4,-A[1]-o[1]],[B[0]+o[0]+1.4,-B[1]-o[1]]],1.2,s>0?'#f2a878':'#8f86c0','butt');};
  const ladder=p=>{for(let i=0;i<10;i++){const c=lad((12+58*i)/580);p.line([[c[0]-LW*NX,-c[1]+LW*NY],[c[0]+LW*NX,-c[1]-LW*NY]],6,INK);p.line([[c[0]-LW*NX,-c[1]+LW*NY],[c[0]+LW*NX,-c[1]-LW*NY]],4,'#9a6a70');}rail(p,-1,0,1);rail(p,1,0,1);};
  const UX=-20,UY=650,UR=66,B=new Bill(S,{z:262,box:[-120,-10,330,940],cw:1200,ch:1960,ord:20,mat:{dt:true},draw:(g,t)=>{const on=t<3.0,tug=Math.exp(-Math.pow((t-.52)/.10,2))+.8*Math.exp(-Math.pow((t-.84)/.09,2)),sw=.035*Math.sin(t*3.2)*(t<1?.5:Math.exp(-(t-1)*.5))+.05*tug-.05*Math.exp(-Math.pow((t-1.25)/.16,2)),bx=UX,by=-(UY+4.5*tug);
      // beam and cords; two ropes carry the beam from the brackets under the eave
      for(const s of[-1,1]){const x=UX-1+s*37;g.line([[x,-756],[x,-932]],3.8,INK);g.line([[x,-756],[x,-932]],2,'#b98a60');for(let i=0;i<22;i++)g.line([[x-1,-762-i*8],[x+1,-765-i*8]],.7,rgba(INK,.7));g.el(x,-756,4.6,6.4,'#d8b27c',0,INK,1.4);g.line([[x-4,-757],[x+4,-755]],1,INK);}
      g.line([[UX-46,-756],[UX+44,-756]],9,INK);g.line([[UX-46,-756],[UX+44,-756]],6.4,'#34508f');g.line([[UX-46,-758],[UX+44,-758]],1.4,'#ff9a68');const top=(s)=>[bx+s*36*Math.cos(sw)+30*Math.sin(sw),by-38+s*36*Math.sin(sw)];for(const s of[-1,1]){const q=top(s);g.line([[UX+s*24,-752],q],3.4,INK);g.line([[UX+s*24,-752],q],1.8,'#d8b27c');}
      if(on){// the giant behind the ladder, arms around it
        const GX=109,h1=lad(.245),br=Math.sin(t*2.1);const P={t,light:'split',expr:['smile','laugh',.6*seg(t,1.2,1.5)],mouth:.18*seg(t,1.2,1.5),look:[-.35,-1],tilt:-.05+.012*br,strain:.4,L:[(h1[0]-LW-GX)/GU-34,-h1[1]/GU+10],R:[(h1[0]+LW-GX)/GU+34,-h1[1]/GU-20],pL:'grip',pR:'grip',rL:-.12,rR:PI+.12};
        g.el(GX,1,74,8,rgba('#0d1436',.7));g.at(GX,0,p=>giantH(p,{...P,part:'body'}),{s:GU});ladder(g);g.at(GX,0,p=>giantH(p,{...P,part:'arms'}),{s:GU});for(const[s,h]of[[-1,h1]]){}
      }
      g.at(bx,by,p=>{p.c.drawImage(scorched(),-500*UR/430,-450*UR/430,1000*UR/430,900*UR/430);add(p,z=>{for(const h of HOLES)z.glow(h[0]*UR*.92,h[1]*UR*.62,h[2]*UR*2.4,'#ff8a40',.30);});},{rot:sw});
      if(on){const X0=61,rel=seg(t,1.05,1.35),hop=0;g.at(X0,-FT,p=>{const q=top(1),cd=[lerp(q[0],UX+24,.20),lerp(q[1],-752,.20)],loc=(wx,wy)=>[(X0-wx)/MU,(wy+FT)/MU],a=loc(cd[0],cd[1]),bq=[bx+47*Math.cos(sw)-31*Math.sin(sw),by+31*Math.cos(sw)+47*Math.sin(sw)],b=loc(bq[0],bq[1]),cv=[(UX+24-q[0]),(-752-q[1])],cl=Math.hypot(...cv),cu=[-cv[0]/cl,cv[1]/cl],PW=27;
          merchant(p,{view:'3q',expr:['calm','smile',seg(t,.7,1.15)],look:lerp(0,1,1)&&[.75,-.1-.1*rel],t,light:'splitL',tilt:-.04-.07*rel,blink:(t>.95&&t<1.04)?1:0,armR:[a[0]-PW,a[1]+6],rotR:-.25,holdR:z=>{const c=[cu[0]*36,cu[1]*36];z.line([[-c[0],-c[1]],c],3.4/MU,INK);z.line([[-c[0],-c[1]],c],1.8/MU,'#d8b27c');},armL:[lerp(b[0]-14,150,rel),lerp(b[1],-520,rel)],handR:'grip',handL:rel<.5?'grip':'open',lag:-10*tug});},{sx:-MU,sy:MU});}
    }});
  {const bm=S.mat(WHITE(),{cool:[.20,.31,.56]}),bs=S.mat(WHITE(),{cool:[.10,.14,.30]});for(const s of[-1,1]){const x=UX-1+s*37;S.floor(bm,x-5,x+5,120,268,940,{ord:2});for(const q of[-5,5])S.quad(bs,[x+q,940,120],[x+q,940,268],[x+q,926,268],[x+q,926,120],{ord:2});S.quad(bm,[x-5,940,268],[x+5,940,268],[x+5,926,268],[x-5,926,268],{ord:2});}}
  // ---- the last picture: a high roof, two friends, one umbrella
  const RZ=5250,RY=2400,FX=-378;const RT=roofTex(5);S.add(ribGeo(3400,[RY,RZ+18],[RY-420,RZ+560],{seg:8}),S.mat(RT,{fog:false,lm:5,Lw:[-.92,.05,-.25],split:[0,0,0,1],cool:[.42,.48,.80]}),70);
  const RGm=S.mat(T.ridge,{fog:false,cool:[.5,.56,.9]});S.quad(RGm,[-1700,RY+34,RZ+20],[1700,RY+34,RZ+20],[1700,RY-34,RZ+24],[-1700,RY-34,RZ+24],{uv:[0,0,8,1],ord:71});S.quad(S.mat(WHITE(),{fog:false,cool:[.102,.153,.322]}),[-1700,RY+35,RZ+19],[1700,RY+35,RZ+19],[1700,RY-34,RZ+19],[-1700,RY-34,RZ+19],{ord:70});S.floor(S.mat(WHITE(),{fog:false,cool:[.133,.196,.361]}),-1700,1700,RZ+2,RZ+20,RY+35,{ord:72});S.floor(S.mat(WHITE(),{fog:false,cool:[.80,.40,.32]}),-1700,1700,RZ+.6,RZ+2,RY+35.2,{ord:72});
  const F=new Bill(S,{x:FX,y:RY+33,z:RZ+14,box:[-230,-14,230,440],cw:1200,ch:1100,ord:75,draw:(g,t)=>{const br=Math.sin(t*1.9),tl=seg(t,4.15,4.65),am=seg(t,4.28,4.74),pat=Math.exp(-Math.pow((t-4.82)/.07,2)),near=seg(t,4.7,5.05),
        // his arm: hangs, swings up behind the friend, comes down on the far shoulder
        LH=kf(t,[[4.20,[-430,-560]],[4.48,[-590,-790]],[4.66,[-640,-890]],[4.82,[-640,-792]]]),P={t,back:true,light:'coral',tilt:-.05+.015*br-.09*near,bendL:lerp(1,-.6,am),L:[LH[0],LH[1]+4*br],R:[430+4*br,-560+5*Math.sin(t*1.4)],pL:'rest',pR:'rest',rL:am>0?lerp(1.75,2.5,am):undefined},gp=[36,0],go={sx:GU,sy:GU*(1+.004*br)};
      rimmed(g,z=>{
        z.at(...gp,p=>giantH(p,am>0?{...P,L:null}:P),go);
        z.at(-74,0,p=>merchant(p,{view:'back',t,light:'coral',tilt:.05+.012*br+.07*near,armR:[232+14*tl,-960-22*tl+4*br],armL:[-122+3*br,-390],handR:'grip',handL:'open',holdR:q=>umbrella(q,{view:'side',r:650,mark:true,light:'coral',t,rot:lerp(-.03,.10,tl)+.03*Math.sin(prog(t,4.65,5.1)*PI)*(1-tl*.4)+.012*Math.sin(t*1.7)}),lag:6*Math.sin(t*1.3)-10*Math.sin(tl*PI)}),{sx:MU,sy:MU*(1-.018*pat)});
        if(am>0)z.at(...gp,p=>giantH(p,{...P,R:null,part:'arms'}),go);
      },{dark:.5,col:'#ffa066',off:[[-1.1,1.5],[1.1,1.5]]});}});
  S.camFn=t=>{const m=seg(t,.92,1.52),az=ease(prog(t,2.46,3.60)),ay=ease(prog(t,2.28,3.34)),ap=ease(prog(t,2.36,3.55)),d0=prog(t,0,.95),d1=prog(t,1.45,2.4),e=clamp((t-3.3)/(dur-3.3));
    const A=[10-d0*4,664+d0*3,262+424-d0*22],Bp=[44-d1*8,384+d1*8,262+1010+d1*36],N=A.map((v,i)=>lerp(v,Bp[i],m));
    return{p:[lerp(N[0],-296-e*20,az),lerp(N[1],2960-e*24,ay),lerp(N[2],5930-e*70,az)],pitch:lerp(lerp(.0,.0,m),-.325+e*.012,ap),yaw:lerp(0,.012,az),roll:Math.sin(m*PI)*.02+Math.sin(az*PI)*.05+lerp(.012*(1-m),0,az),zoom:lerp(1,.78,az),fd:lerp(lerp(392,1000,m),3600,az)};};
  sh.upd=t=>{S.setCam(t);CL.forEach((c,i)=>c.position.x=t*(170+i*60));B.upd(t);F.vis=S.camFn(t).p[2]>RZ+90;F.upd(t);R1.material.uniforms.op.value=.72*seg(t,.5,1.6)*(1-.5*seg(t,2.4,3.4));R2.material.uniforms.op.value=.85*seg(t,1.4,3.2);GL.material.uniforms.op.value=1;UG.material.uniforms.op.value=lerp(.16,1,seg(t,2.3,3.3))*(1+.05*Math.sin(t*9));sh.look.vig=lerp(.32,.42,seg(t,3.4,dur));};
  return sh;}
export function keepTex(){return tex(1000,830,1.2,g=>{const c=500;g.path('M90 830L170 560H830L910 830Z','#33498c',INK,3);g.brush([90,560,910,830],['#22325c','#4864a6','#5b4a86'],{n:120,len:70,w:18,a:.35,clip:'M90 830L170 560H830L910 830Z'});for(let i=0;i<5;i++)g.line([[110+i*14,790-i*48],[890-i*14,790-i*48]],2,rgba('#1a2550',.6));
  for(let i=0;i<4;i++){const w=300-i*56,y=570-i*128;g.rect(c-w,y-96,w*2,100,'#a9b4de');g.brush([c-w,y-96,c+w,y],['#8393cc','#c0c8ea','#7a7fc0'],{n:50,len:60,w:14,ang:1.57,a:.3});g.rect(c-w,y-30,w*2,34,'#2c3f7a');for(let x=c-w+26;x<c+w-30;x+=52){g.rect(x,y-78,24,36,'#ffb45c');g.rect(x+11,y-78,3,36,'#5a2a40');}g.path(`M${c-w-62} ${y-86}Q${c-w*.75} ${y-112} ${c-w*.62} ${y-158}H${c+w*.62}Q${c+w*.75} ${y-112} ${c+w+62} ${y-86}L${c+w+30} ${y-74}H${c-w-30}Z`,'#22346e',INK,3);g.line([[c-w-58,y-85],[c+w+58,y-85]],5,'#8fa6e4');if(i%2)g.path(`M${c-90} ${y-92}L${c} ${y-160}L${c+90} ${y-92}Z`,'#2f4788','#101a3a',4);}});}

