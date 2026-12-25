// يبني مشاهد عالم النجوم ويصوّرها طبقاتٍ جاهزة للعبة. يشغّله tools/env/bake.js
import * as THREE from 'three';
import {mergeVertices} from 'ta/utils/BufferGeometryUtils.js';
const ico=(d)=>{const g=new THREE.IcosahedronGeometry(1,d);g.deleteAttribute('uv');g.deleteAttribute('normal');const m=mergeVertices(g,1e-4);m.computeVertexNormals();return m};
const Q=new URLSearchParams(location.search), CX=0, CY=304, VW=960, VH=540;
let seed=7;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}, rr=(a,b)=>a+(b-a)*R();
const hash=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const sm=t=>t*t*(3-2*t);
const noise=(x,y,z=0)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=sm(x-i),g=sm(y-j),h=sm(z-k),l=(a,b,t)=>a+(b-a)*t;
 return l(l(l(hash(i,j,k),hash(i+1,j,k),f),l(hash(i,j+1,k),hash(i+1,j+1,k),f),g),l(l(hash(i,j,k+1),hash(i+1,j,k+1),f),l(hash(i,j+1,k+1),hash(i+1,j+1,k+1),f),g),h)};
const fbm=(x,y,z=0)=>noise(x,y,z)*.5+noise(x*2.1,y*2.1,z*2.1)*.27+noise(x*4.3,y*4.3,z*4.3)*.15+noise(x*9,y*9,z*9)*.08;
const C=h=>new THREE.Color(h), mix=(a,b,t)=>C(a).lerp(C(b),t);
const data=await (await fetch(Q.get('level')||'l0.json')).json(), rows=data.rows;
const ren=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(1);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.shadowMap.autoUpdate=false;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;
// كل طبقة مشهد مستقل، و S هو المشهد الذي تُضاف إليه العناصر الآن
const WHAT=Q.get('what')||'front',TH={
 day:{sky:['#0c1a5c','#1f4fb4','#3aa6d8','#b8f0f0'],neb:['#ff7ad0','#5ae0ff'],sun:['#fff0d0',2.9],hemi:['#b8dcff','#5a58c0',.85],rim:'#a080ff',fog:'#5fb4dc',mist:['rgba(170,240,250,.55)','rgba(120,200,250,0)'],rock:['#5a62c0','#2c2f7c'],top:['#6a5cd8','#cdbcff'],hill:['#3a48b8','#8c8cf0'],glow:'#4af0ff',cap:[['#ff5fa8','#ffd0ea'],['#22c4d8','#c8fff4'],['#ffb02e','#fff0b8']],pl:['#ffb45c','#f0705a','#ffe0a8'],plat:['#e8e6ff','#7a80e0'],env:['#c8e0ff','#5a60c0']},
 gold:{sky:['#2a0f5c','#8a2f9c','#f0608c','#ffc48a'],neb:['#ffd05a','#ff5ac0'],sun:['#ffd0a0',3],hemi:['#ffc0e0','#8050c0',.85],rim:'#ff70c0',fog:'#e87aa8',mist:['rgba(255,190,190,.32)','rgba(255,150,190,0)'],rock:['#a0559c','#5c2a78'],top:['#d0609c','#ffd8c0'],hill:['#7a2c94','#e07aa8'],glow:'#ffd84a',cap:[['#8a4cf0','#e0c8ff'],['#ff8a3a','#ffe8b8'],['#18b8c0','#c8fff0']],pl:['#58c8e8','#4a70e0','#c8f8ff'],plat:['#fff0ee','#c070c0'],env:['#ffd8e0','#9050a8']},
 eve:{sky:['#050a2c','#0c2058','#14507c','#2ca890'],neb:['#3affb0','#5a7cff'],sun:['#d0e0ff',2],hemi:['#80a8f0','#2c3890',1.05],rim:'#40f0c0',fog:'#1c5c84',mist:['rgba(90,230,200,.35)','rgba(60,140,200,0)'],rock:['#3c5098','#1c2660'],top:['#4a74b8','#c0ecf4'],hill:['#28528c','#5cb8c0'],glow:'#5affc0',cap:[['#18c090','#c8ffe0'],['#7a5cf0','#dcd0ff'],['#f0589c','#ffd0e4']],pl:['#b478f0','#6a48d0','#f0d0ff'],plat:['#c8dcff','#5068c8'],env:['#90b8f0','#283880']},
 storm:{sky:['#14062c','#3c1058','#8c2468','#f07058'],neb:['#ff8a4a','#a040f0'],sun:['#ffc8b0',2.3],hemi:['#d098e0','#4c2470',1],rim:'#ff7050',fog:'#84346c',mist:['rgba(255,140,120,.35)','rgba(200,80,140,0)'],rock:['#5c4a90','#2c1f58'],top:['#8468b0','#f0d0e4'],hill:['#602c74','#c8607c'],glow:'#ff9a4a',cap:[['#f0503c','#ffd8a0'],['#a04cf0','#e8c8ff'],['#3a9cf0','#d0f0ff']],pl:['#5a78d8','#3c48a0','#b8d0ff'],plat:['#f0dcf4','#8c5cb8'],env:['#e0b0d8','#502c78']}}[Q.get('theme')||'day'];
const FOGC=C(TH.fog),scene=()=>{const s=new THREE.Scene();s.fog=new THREE.Fog(FOGC,1500,5600);return s};
const SK=scene(),SC=scene(),SM=scene(),SV=scene(),SF=scene(),SP=scene();let S=SF;
const fov=26,D=VH/2/Math.tan(fov*Math.PI/360),UP=95;const cx=CX+VW/2, cy=-(CY+VH/2);
const LW=data.rows[0].length*32,LH=data.rows.length*32+40;
// كاميرا الخلفية: منظور مع إزاحة العدسة، لأي مستطيل من الشاشة
const persp=(x0,x1,y0,y1)=>{const c=new THREE.PerspectiveCamera();c.position.set(cx,cy+UP,D);const n=50,k=n/D;c.projectionMatrix.makePerspective((x0-VW/2)*k,(x1-VW/2)*k,(VH/2-y0-UP)*k,(VH/2-y1-UP)*k,n,9000);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();return c};
// كاميرا الأرض: إسقاط مائل ثابت، فتبقى الزاوية نفسها على طول المرحلة وتتصل القطع بلا فواصل
const SLOPE=.21;
const obliq=(x0,x1,y0,y1)=>{const c=new THREE.OrthographicCamera(x0,x1,-y0,-y1,1,2600);c.position.set(0,0,900);c.updateProjectionMatrix();const sh=new THREE.Matrix4().set(1,0,0,0, 0,1,-SLOPE,-SLOPE*900, 0,0,1,0, 0,0,0,1);c.projectionMatrix.multiply(sh);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();return c};
// الإضاءة
const lights=(S,shadow)=>{S.add(new THREE.HemisphereLight(...TH.hemi));const mx=shadow?LW/2:cx,my=shadow?-LH/2:cy;
const sun=new THREE.DirectionalLight(...TH.sun);sun.position.set(mx+420,my+760,620);sun.target.position.set(mx,my,-60);S.add(sun,sun.target);if(shadow){sun.castShadow=true;sun.shadow.mapSize.set(8192,4096);const w=LW/2+500;Object.assign(sun.shadow.camera,{left:-w,right:w,top:1000,bottom:-1000,near:-1400,far:3600});sun.shadow.bias=-.0006;sun.shadow.normalBias=1.2;sun.shadow.radius=3}
const fill=new THREE.DirectionalLight(TH.rim,1.1);fill.position.set(mx-700,my+150,500);fill.target=sun.target;S.add(fill)};
for(const s of [SC,SM,SV,SP])lights(s);lights(SF,true);
const std=(o)=>new THREE.MeshStandardMaterial({roughness:.92,...o});
const vcol=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=f(p.getX(i),p.getY(i),p.getZ(i),i);c.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
const M=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
const inst=(g,m,list,cast=true,recv=true)=>{const I=new THREE.InstancedMesh(g,m,list.length);list.forEach((o,i)=>{eu.set(o.rx||0,o.ry||0,o.rz||0);q.setFromEuler(eu);if(o.q)q.copy(o.q);M.compose(v.set(o.x,o.y,o.z),q,sc.set(o.sx||o.s||1,o.sy||o.s||1,o.sz||o.s||1));I.setMatrixAt(i,M);if(o.c)I.setColorAt(i,o.c)});I.castShadow=cast;I.receiveShadow=recv;I.frustumCulled=false;S.add(I);return I};
// السماء
S=SK;
{const c=document.createElement('canvas');c.width=8;c.height=512;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,512);[0,.45,.72,1].forEach((k,i)=>l.addColorStop(k,TH.sky[i]));g.fillStyle=l;g.fillRect(0,0,8,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
const m=new THREE.Mesh(new THREE.PlaneGeometry(9000,4600),new THREE.MeshBasicMaterial({map:t,fog:false,toneMapped:false}));m.position.set(cx,cy-600,-6400);S.add(m)}
const soft=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),l=g.createRadialGradient(64,64,0,64,64,64);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const spr=(t,x,y,z,s,o=1,add=true)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,opacity:o,depthWrite:false,fog:false,toneMapped:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.position.set(x,y,z);m.scale.set(s,s,1);S.add(m);return m};
S=SF;
// الأرض: كتل التربة
const soilB=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const k=fbm(x*.09,y*.09,1)*255;d.data.set([k,k,k,255],(y*256+x)*4)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
const soilT=(()=>{const n=512,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=fbm(x*.05,y*.05,2),b=fbm(x*.22,y*.22,6),e=hash(x,y,1);let k=150+a*70+b*60+(e-.5)*26;if(b<.34)k-=46;if(b>.66)k+=26;d.data.set([k,k*.985,k*.96,255],(y*n+x)*4)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;return t})();
const T=data.T,cols=rows[0].length,DEP=230,FR=26,g01=x=>Math.max(0,Math.min(1,x));
const stG=ico(6);{const p=stG.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(.8+.42*fbm(v.x*1.4+5,v.y*1.4+5,v.z*1.4+5));p.setXYZ(i,v.x,v.y,v.z)}stG.computeVertexNormals()}
const stones=[],blades=[],fr=[],dates=[];
const rockM=std({vertexColors:true,map:soilT,bumpMap:soilT,bumpScale:3.5}),sandM=std({vertexColors:true,side:THREE.DoubleSide,roughness:1});
const stT=(()=>{const n=512,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=fbm(x*.02,y*.03,2),b=fbm(x*.14,y*.2,6);const k=196+a*52+(b-.45)*26+(hash(x,y,1)-.5)*9;d.data.set([k,k*.985,k*.955,255],(y*n+x)*4)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;return t})();
const stoneM=(c,o={})=>std({color:c,map:stT,bumpMap:stT,bumpScale:1.2,...o});
const goldM=new THREE.MeshStandardMaterial({color:'#ffc93a',metalness:.35,roughness:.3,emissive:'#a86400',emissiveIntensity:.45});
const add=(g,m,x=0,y=0,z=0,P=S)=>{const k=new THREE.Mesh(g,m);k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;P.add(k);return k};
const isG=t=>t===T.SOLID||t===T.ICE||t===T.SAND;
// الغرف السرية: الأرض تُبنى كاملة ثم يُرسم التجويف فوقها
const secrets=data.secrets||[],grid=rows.map(r=>r.slice());for(const q of secrets)for(let k=0;k<4;k++){const x=q.x/32+k,y=q.y/32;grid[y][x]=T.ICE;if(grid[y-1][x]===T.BREAK)grid[y-1][x]=T.ICE}
const topOf=x=>{for(let y=0;y<30;y++)if(isG(grid[y][x]))return y;return -1};
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),NIGHT=Q.get('theme')==='eve';
// انعكاس السماء
{const e=new THREE.Scene(),g=new THREE.SphereGeometry(50,48,32);vcol(g,(x,y)=>{const k=y/50;return k>.05?mix(TH.sky[2],TH.sky[0],g01(k*1.3)):mix(TH.env[0],TH.env[1],g01(-k*1.6))});e.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));for(const [x,y,z,s] of[[26,30,22,9],[-30,14,24,6]]){const m=new THREE.Mesh(new THREE.SphereGeometry(s,20,14),new THREE.MeshBasicMaterial({color:C(TH.sun[0]).multiplyScalar(5)}));m.position.set(x,y,z);e.add(m)}const t=new THREE.PMREMGenerator(ren).fromScene(e,.02).texture;for(const s of[SF,SV,SM,SP])s.environment=t,s.environmentIntensity=NIGHT?.4:.5}const cell=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=9,b=9,ci=0,cj=0,dx=0,dy=0;for(let k=-1;k<2;k++)for(let l=-1;l<2;l++){const X=i+k+.15+.7*hash(i+k,j+l,3)-x,Y=j+l+.15+.7*hash(i+k,j+l,8)-y,d=Math.hypot(X,Y);if(d<a){b=a;a=d;ci=i+k;cj=j+l;dx=-X;dy=-Y}else if(d<b)b=d}return{e:b-a,i:ci,j:cj,dx,dy}};
const wdT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),d=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const k=165+fbm(x*.22+Math.sin(y*.05)*1.2,y*.03,3)*120;d.data.set([k,k*.98,k*.95,255],(y*128+x)*4)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;return t})();
const wood=(c)=>std({color:c,map:wdT,bumpMap:wdT,bumpScale:1.2,roughness:.75});
S=SF;const runs=[];for(let x=0;x<cols;){const t=topOf(x);let e=x;while(e<cols&&topOf(e)===t)e++;if(t>=0)runs.push([x,e,t]);x=e}
const eye=(G,x,y,z,s,look=.35,iris='#1c1420',ry=0)=>{const E=new THREE.Group();E.position.set(x,y,z);E.rotation.y=ry;G.add(E);const w=add(new THREE.SphereGeometry(4.3*s,28,20),std({color:'#fff',roughness:.25}),0,0,0,E);w.scale.z=.65;add(new THREE.SphereGeometry(2.9*s,24,18),std({color:iris,roughness:.2}),look*3*s,-.2*s,1.2*s,E).scale.z=.75;add(new THREE.SphereGeometry(1.8*s,22,16),std({color:'#12101c',roughness:.15}),look*3.3*s,-.2*s,2.3*s,E).scale.z=.75;add(new THREE.SphereGeometry(.85*s,10,8),new THREE.MeshBasicMaterial({color:'#fff'}),look*3.2*s+.9*s,1*s,3.4*s,E)};
const sp=(G,x,y,z,a,b,c,m)=>{const k=add(new THREE.SphereGeometry(1,44,30),m,x,y,z,G);k.scale.set(a,b,c);return k};
const shoot=(sc,cam,w,h)=>{ren.setSize(w,h);ren.setClearColor(0,0);ren.clear();ren.render(sc,cam);return ren.domElement};
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const gm=(m)=>{m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 aGlow;varying vec3 vGlo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGlo=aGlow;');s.fragmentShader='varying vec3 vGlo;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vGlo;')};return m};
const STORM=Q.get('theme')==='storm',DARK=Q.get('theme')==='eve';
const rgba=(c,a)=>{const k=C(c).convertLinearToSRGB();const o=C(c);o.getHex();const x=o.getHexString();return `rgba(${parseInt(x.slice(0,2),16)},${parseInt(x.slice(2,4),16)},${parseInt(x.slice(4),16)},${a})`};
const halo=c=>soft(rgba(c,.95),rgba(c,0)),glowY=halo('#ffdc80'),glowB=halo('#7cc8ff'),glowT=halo(TH.glow),CAPH=TH.cap.map(c=>halo(c[0]));
const litM=(c,e,i=1.2)=>new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:i,roughness:.4});
const phy=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.42,clearcoat:.35,...o});
const gem=(c,e=.55)=>phy(c,{roughness:.1,clearcoat:1,emissive:c,emissiveIntensity:e,flatShading:true,clearcoatRoughness:.2});
const GEMS=['#0c8cf0','#8c1cf0','#f0207c'].map(c=>gem(c,.35)),steel=phy('#e6e8fa',{metalness:.25,roughness:.3}),navy=phy('#38408c',{roughness:.35}),lamp=litM('#fff4c8','#ffc84a',.9);
// نجمة خماسية مستديرة الحواف
const starG=(r=1,k=.52,dp=.34)=>{const s=new THREE.Shape(),P=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?r*k:r;P.push([Math.cos(a)*q,Math.sin(a)*q])}for(let i=0;i<10;i++){const a=P[i],b=P[(i+1)%10],c=P[(i+9)%10],f=i%2?.12:.3,p0=[a[0]+(c[0]-a[0])*f,a[1]+(c[1]-a[1])*f],p1=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];i?s.lineTo(...p0):s.moveTo(...p0);s.quadraticCurveTo(a[0],a[1],p1[0],p1[1])}const g=new THREE.ExtrudeGeometry(s,{depth:dp*r,bevelSize:.12*r,bevelThickness:.16*r,bevelSegments:6,curveSegments:10});g.translate(0,0,-dp*r/2);return g};
const ST=starG();
// فوهات: حافة مرتفعة وقاع غامق
const crat=(X,z,s,k,pr=.62)=>{const i=Math.floor(X/s),j=Math.floor(z/s);let h=0,d=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const I=i+a,J=j+b;if(hash(I,J,k)>pr)continue;const r=s*(.16+.24*hash(I,J,k+1)),q=Math.hypot(X-(I+.25+.5*hash(I,J,k+2))*s,z-(J+.25+.5*hash(I,J,k+3))*s)/r;if(q<1.5){const e=Math.exp(-((q-1)**2)*26);h+=r*(.2*e-(q<1?.3*(1-q*q)**.7:0));d+=(q<1?.75*(1-q**4):0)-e*.55}}return[h,d]};
const cliffM=gm(std({vertexColors:true,map:stT,bumpMap:stT,bumpScale:1.6,roughness:.7})),turfM=std({vertexColors:true,side:THREE.DoubleSide,map:stT,bumpMap:stT,bumpScale:1,roughness:.95});
const AT=TH.top,peb=[],spk=[],dust=[],gems=[],rocks=[],sparks=[];
const zero=C('#000');
const island=(x0,x1,top,oL,oR)=>{const jL=oL<=top,jR=oR<=top,w=x1-x0,h=LH+30-top,g=new THREE.BoxGeometry(w,h,DEP,Math.ceil(w/4),Math.ceil(h/4),24),p=g.attributes.position,cc=[],u=g.attributes.uv,gw=[];
 for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),z=p.getZ(i);const d=h/2-Y,wx=X+x0+w/2,wy=top+d,side=g01(d/18),front=z>DEP/2-1,ed=Math.abs(X)>w/2-1,U_=front?wx:z+x0,W=(fbm(U_*.012,wy*.012,4)-.5)*70,q=cell((U_+W)/86,(wy+W)/66),e=g01(1-(q.dx*q.dx+q.dy*q.dy)*1.7),bul=Math.sqrt(e),[ch,cd]=front?crat(U_,wy,92,31,.4):[0,0],o=((hash(q.i,q.j,1)-.5)*18+bul*24-15+ch*.9)*side;
  if(front)z+=o;if(ed)X+=Math.sign(X)*o*.42*g01(((X<0?oL:oR)-wy)/24);p.setXYZ(i,X,Y>h/2-1?Y-7:Y,z);cc.push([q,d,wx,wy,e,cd]);u.setXY(i,U_/210,-wy/210);
  const vn=g01(1-Math.abs(fbm(U_*.007+3,wy*.009,9)-.5)*40)*g01(fbm(U_*.004,wy*.005,2)*4-1.75)*side;const G=C(TH.glow).multiplyScalar(vn*.85);gw.push(G.r,G.g,G.b)}
 g.setAttribute('aGlow',new THREE.Float32BufferAttribute(gw,3));g.computeVertexNormals();
 vcol(g,(X,Y,z,i)=>{const [q,d,wx,wy,e,cd]=cc[i],c=mix(TH.rock[0],TH.rock[1],g01(hash(q.i,q.j,9)*.6+(fbm(wx*.02,wy*.02)-.4)*.7+g01((wy-top-120)/420)*.45));c.lerp(C(AT[1]),g01(-cd)*.35+g01(1-d/26)*.3);return c.multiplyScalar((.55+.55*g01(e*2.4))*(1-.45*g01(cd)))});
 add(g,cliffM,x0+w/2,-top-h/2,FR-DEP/2);
 const nx=Math.ceil(w/3),prof=[];for(let z=-DEP;z<0;z+=7)prof.push([z,z<-190?0:1+4*Math.sin((z+190)/190*3.1)]);const J8=prof.length+1;prof.push([0,1],[8,-1],[13,-5],[14,-11],[11,-17],[2,-20]);const n=prof.length,vs=[],ix=[],uv=[],cd=[];
 for(let i=0;i<=nx;i++){const X=x0-(jL?0:6)+(w+(jL?0:6)+(jR?0:6))*i/nx,dr=Math.pow(noise(X*.03,4),1.2)*26+3*Math.sin(X*.07),e=Math.min(1,Math.min(jL?9:i,jR?9:nx-i)/4);prof.forEach(([z,y],j)=>{const f=j>=J8?(j-J8+1)/4:0,[H,K]=j<J8-1&&j>0?crat(X,z*2.1,76,3,.5):[0,0];vs.push(X,-top+y+H*g01(-z/40)+(j<J8?(fbm(X*.02,z*.03)-.4)*6*g01(-z/50):0)-Math.min(1.25,f)*dr*.8-(1-Math.sqrt(1-(1-e)**2))*6,FR+z*(z>0?.65+.7*noise(X*.04,2):1));uv.push(X/150,z/110-y/110);cd.push(K)})}
 for(let i=0;i<nx;i++)for(let j=0;j<n-1;j++){const a=i*n+j;ix.push(a,a+1,a+n,a+1,a+n+1,a+n)}
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.setIndex(ix);gg.computeVertexNormals();vcol(gg,(X,Y,z,i)=>mix(AT[0],AT[1],g01(.25+fbm(X*.018,z*.03,4)*.8-(Y<-top-9?.35:0)-cd[i]*.7)).multiplyScalar(1-.25*g01(cd[i])));add(gg,turfM);
 for(const sd of[-1,1]){if(sd<0?jL:jR)continue;const XE=sd<0?x0:x1,v2=[],i2=[],u2=[],nz=70;for(let i=0;i<=nz;i++){const z=FR+7-DEP*i/nz,dr=14+fbm(z*.05,XE)*24;[[-9,3],[0,1],[7,-4],[9,-10],[5,-dr]].forEach(([dx,y])=>{v2.push(XE+sd*dx,-top+y,z);u2.push(z/110,y/110)})}for(let i=0;i<nz;i++)for(let j=0;j<4;j++){const a=i*5+j;i2.push(a,a+1,a+5,a+1,a+6,a+5)}const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(v2,3));g2.setAttribute('uv',new THREE.Float32BufferAttribute(u2,2));g2.setIndex(i2);g2.computeVertexNormals();vcol(g2,()=>mix(AT[0],AT[1],.55));add(g2,turfM)}
 for(let i=0;i<w/20;i++)peb.push({x:rr(x0+6,x1-6),y:-top+1,z:FR-rr(0,190),sx:rr(2,6),sy:rr(2,4),sz:rr(2,5),ry:R()*6,c:mix(AT[0],AT[1],rr(-.1,.8))});
 for(let i=0;i<w/30;i++)sparks.push({x:rr(x0+8,x1-8),y:-top+4,z:FR-rr(0,170),s:rr(1.8,3.2),rz:R()*6,rx:-.3,c:C(['#ffe27a','#7af0ff','#ffa0dc'][(R()*3)|0])});
 // جيوب بلورية في الجرف
 for(let i=0;i<w/150;i++){const X=rr(x0+26,x1-26),d=rr(66,230);if(top+d<LH-60){const k=(R()*3)|0,s=rr(.8,1.35);for(const [a,l] of[[0,1],[-.75,.7],[.7,.75],[-.35,.8],[.38,.6]])gems.push({x:X+Math.sin(a)*12*s,y:-top-d+Math.cos(a)*10*s,z:FR+8,sx:5.4*s*l,sy:17*s*l,sz:6*l,rx:.4,rz:-a,k})}}
};
// فطر عملاق مضيء
const capG=(()=>{const P=[[0,1],[.3,.96],[.58,.83],[.8,.62],[.94,.36],[1,.12],[.98,-.03],[.9,-.09],[.7,-.03],[.4,.04],[.12,.06]].map(([x,y])=>new THREE.Vector2(x+.0001,y*.78));const c=new THREE.SplineCurve(P);return new THREE.LatheGeometry(c.getPoints(60),72)})();
const stemM=phy(DARK?'#b8d4f8':'#f4ecff',{roughness:.6});
let shN=0;const shroom=(x,y,z,h,P=S,k=(shN++)%3,far=false)=>{const G=new THREE.Group();G.position.set(x,y,z);P.add(G);const one=(X,H,r,b)=>{const c=new THREE.CatmullRomCurve3([V3(X*.2,-3,0),V3(X*.55-b,H*.45,0),V3(X,H,0)]),n=16,g=new THREE.TubeGeometry(c,n,1,16),p=g.attributes.position;for(let i=0;i<=n;i++){const q=c.getPointAt(i/n),R_=r*(.24-.09*Math.sin(i/n*2.6));for(let j=0;j<=16;j++){const m=i*17+j;p.setXYZ(m,q.x+(p.getX(m)-q.x)*R_,q.y+(p.getY(m)-q.y)*R_,(p.getZ(m)-q.z)*R_)}}g.computeVertexNormals();add(g,stemM,0,0,0,G);
  const K=TH.cap[k],cg=capG.clone(),A=new THREE.Group();A.position.set(X,H-2,0);A.rotation.z=-X/h*.35;A.rotation.x=.12;A.scale.set(r,r,r);G.add(A);vcol(cg,(a,b,c)=>mix(K[0],K[1],g01(1-b*1.6)*.75));add(cg,phy('#fff',{vertexColors:true,emissive:K[0],emissiveIntensity:.22,side:THREE.DoubleSide}),0,0,0,A);
  const um=new THREE.MeshBasicMaterial({color:mix(K[1],'#ffffff',.3),toneMapped:false,fog:far});const u=add(new THREE.TorusGeometry(.9,.035,8,60),um,0,-.05,0,A);u.rotation.x=1.571;u.castShadow=false;
  for(let i=0;i<13;i++){const a=i*2.4,q=.2+.7*((i*.618)%1),y=.78*Math.sqrt(1-q*q),s=.075+.07*((i*.37)%1),d=add(new THREE.SphereGeometry(1,20,14),litM(K[1],K[1],.35),Math.cos(a)*q*.985,y*.985,Math.sin(a)*q*.985,A);d.scale.set(s,s*.45,s);d.quaternion.setFromUnitVectors(V3(0,1,0),V3(Math.cos(a)*q,y*1.3,Math.sin(a)*q).normalize())}
  const l=S;S=G;spr(CAPH[k],X,H+r*.1,-r*.4,r*4,DARK?.55:.32);S=l};
 one(rr(-14,14),h,h*.36,rr(-14,14));one(-h*.34,h*.52,h*.21,8);if(h>120)one(h*.36,h*.36,h*.16,-6)};
// نبتة ملتفّة تحمل نجمة مضيئة
const curl=(x,y,z,h)=>{const G=new THREE.Group();G.position.set(x,y,z);S.add(G);const P=[V3(0,-2,0),V3(-5,h*.4,0),V3(2,h*.8,0),V3(16,h,0),V3(27,h*.88,0),V3(24,h*.72,0)],c=new THREE.CatmullRomCurve3(P),g=new THREE.TubeGeometry(c,50,1,12),p=g.attributes.position;for(let i=0;i<=50;i++){const q=c.getPointAt(i/50),r=4.4-3*i/50;for(let j=0;j<=12;j++){const k=i*13+j;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,q.y+(p.getY(k)-q.y)*r,(p.getZ(k)-q.z)*r)}}g.computeVertexNormals();add(g,phy(mix('#1fa890',TH.rock[0],.25)),0,0,0,G);for(const [t,s] of[[.2,1],[.38,-1],[.55,1]]){const q=c.getPointAt(t),f=sp(G,q.x+s*9,q.y+4,0,10,3.4,2,phy('#3cd4a8'));f.rotation.z=s*.5}const s=add(ST,litM('#ffe88a','#ffb42a',.8),24,h*.72-11,2,G);s.scale.setScalar(11);const l=S;S=G;spr(glowY,24,h*.72-11,8,64,.6);S=l};
const crystals=(x,y,z,s,m)=>{for(const [dx,h,r] of[[0,2.9,.04],[-.85,1.8,.4],[.85,2.1,-.35],[.35,1.2,-.75],[-.45,1.1,.8]]){const c=add(new THREE.CylinderGeometry(s*.4,s*.32,s*h,6),m,x+dx*s,y+s*h*.42,z);c.rotation.z=r;c.rotation.y=dx;const t=add(new THREE.ConeGeometry(s*.4,s*.55,6),m,0,s*h/2+s*.275,0,c)}const l=S;spr(glowT,x,y+s*1.4,z-8,s*7,.3)};
// تلسكوب ذهبي، وصحن لاقط، ومصباح
const scopeO=(x,y,z,s)=>{const G=new THREE.Group();G.position.set(x,y,z);G.scale.setScalar(s);S.add(G);for(const a of[-.45,.45,0]){const l=add(new THREE.CylinderGeometry(1.6,2,44,12),navy,Math.sin(a)*20,20,a?4:-10,G);l.rotation.z=a}add(new THREE.SphereGeometry(5,24,16),goldM,0,42,0,G);const T_=new THREE.Group();T_.position.set(0,50,0);T_.rotation.z=.75;G.add(T_);const c=(r0,r1,h,Y,m)=>add(new THREE.CylinderGeometry(r0,r1,h,36),m,0,Y,0,T_);c(9,7.5,38,10,steel);c(10.6,10.6,5,29,goldM);c(8.4,8.4,4,-8,goldM);c(5.4,5.4,16,-17,navy);c(6.6,6.6,3,-26,goldM);const L=add(new THREE.SphereGeometry(8.6,30,18),litM('#a8f4ff','#3ab8ff',.6),0,29,0,T_);L.scale.y=.45};
const dish=(x,y,z,s)=>{const G=new THREE.Group();G.position.set(x,y,z);G.scale.setScalar(s);S.add(G);add(new THREE.CylinderGeometry(11,15,7,30),navy,0,3,0,G);add(new THREE.CylinderGeometry(3,4,34,20),steel,0,22,0,G);add(new THREE.TorusGeometry(4.5,1.6,10,30),goldM,0,38,0,G).rotation.x=1.571;const D_=new THREE.Group();D_.position.set(0,46,4);D_.rotation.set(.75,0,-.6);G.add(D_);const P=[];for(let i=0;i<=20;i++){const t=i/20;P.push(new THREE.Vector2(t*24+.001,t*t*11))}add(new THREE.LatheGeometry(P,60),phy('#eef0ff',{side:THREE.DoubleSide}),0,0,0,D_);add(new THREE.TorusGeometry(24,1.4,10,70),goldM,0,11,0,D_).rotation.x=1.571;add(new THREE.CylinderGeometry(.8,.8,20,8),navy,0,10,0,D_);add(new THREE.SphereGeometry(3.4,20,14),litM('#ff9ac8','#ff4a90',.9),0,21,0,D_)};
const rocket=(x,y,z,s,P=S,mm)=>{const G=new THREE.Group();G.position.set(x,y,z);G.scale.setScalar(s);P.add(G);const pts=[[.01,100],[6,92],[12,78],[16,58],[17,38],[14,18],[10,8],[.01,8]].map(q=>new THREE.Vector2(...q)),g=new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(60),60);vcol(g,(a,b)=>C(b>74?'#ff4f6e':b>34&&b<38.5||b<14?'#ffb83a':'#f8f6ff'));add(g,phy('#fff',{vertexColors:true}),0,0,0,G);for(let i=0;i<4;i++){const sh=new THREE.Shape();sh.moveTo(0,36);sh.quadraticCurveTo(20,26,20,-4);sh.quadraticCurveTo(10,10,0,12);const f=add(new THREE.ExtrudeGeometry(sh,{depth:2.4,bevelSize:1,bevelThickness:1,bevelSegments:3}),phy('#ff4f6e'),0,0,0,G),a=i*1.571+.35;f.rotation.y=-a;f.position.set(Math.cos(a)*12,0,Math.sin(a)*12)}add(new THREE.CylinderGeometry(6,9,8,30),navy,0,4,0,G);add(new THREE.TorusGeometry(7.4,2,14,40),goldM,0,58,15,G);const k=add(new THREE.SphereGeometry(6.6,30,20),litM('#8cecff','#2aa8f0',.6),0,58,14.4,G);k.scale.z=.5;return G};
// منصة: لوح حجر قمري بشريط ضوء ونجوم
const slab=(X0,Y,w)=>{const g=new THREE.BoxGeometry(w+4,15,66,Math.ceil(w/3),8,22),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const e=Math.min(1,(w/2+2-Math.abs(x))/10),f=Math.min(1,(33-Math.abs(z))/10),r=Math.sqrt(1-(1-e)**2)*Math.sqrt(1-(1-f)**2),t=g01(.5-y/15);p.setXYZ(i,x*(1-t*t*12/w),y>0?y*(.1+.9*r):y-(1-Math.abs(x)/(w/2+2))*t*5,z*(1-t*t*.25))}g.computeVertexNormals();vcol(g,(x,y,z)=>mix(TH.plat[1],TH.plat[0],sm(g01((y+1)/7))));add(g,phy('#fff',{vertexColors:true,roughness:.5}),X0+w/2,Y-7.4,1);
 const b=add(new THREE.CapsuleGeometry(2,w-12,6,10),new THREE.MeshBasicMaterial({color:TH.glow,toneMapped:false}),X0+w/2,Y-10.5,33);b.rotation.z=1.571;b.castShadow=false;for(let x=16;x<w;x+=32){const s=add(ST,goldM,X0+x,Y-9.5,37);s.scale.setScalar(5.6)}
 spr(glowT,X0+w/2,Y-22,10,1,.42).scale.set(w*1.15,44,1);for(const k of[-1,1])add(new THREE.ConeGeometry(5,11,6),GEMS[0],X0+w/2+k*(w/2-16),Y-23,2).rotation.x=Math.PI};
const ladder=(x,y0,y1)=>{for(const k of[-9,9])add(new THREE.CylinderGeometry(1.9,1.9,y1-y0,10),steel,x+k,(y0+y1)/2,30);const m=new THREE.MeshBasicMaterial({color:TH.glow,toneMapped:false});for(let y=y0+8;y<y1;y+=14)add(new THREE.CylinderGeometry(1.8,1.8,22,12),m,x,y,31).rotation.z=1.571};
if(WHAT==='front'){S=SF;
const open=(x,t)=>{const k=x<0||x>=cols?t:topOf(x);return k<0?1e5:k<=t?-1:k*32};
for(const [a,b,t] of runs)island(a*32-(a===0?120:0),b*32+(b>=cols-2?120:0),t*32,open(a-1,t),open(b,t));
for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.PLATFORM&&rows[y][x-1]!==T.PLATFORM){let e=x;while(rows[y][e]===T.PLATFORM)e++;slab(x*32,-y*32,(e-x)*32)}
for(let x=0;x<cols;x++)for(let y=0;y<30;y++)if(grid[y][x]===T.CLIMB&&(y===0||grid[y-1][x]!==T.CLIMB)){let e=y;while(e<30&&grid[e][x]===T.CLIMB)e++;ladder(x*32+16,-e*32,-y*32+4)}
for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.SPIKE)for(let k=0;k<5;k++)spk.push({x:x*32+4+k*6,y:-(y+1)*32+12,z:k%2?8:-16,sx:5.6,sy:rr(24,31),sz:5.6,ry:R()*3,rz:rr(-.12,.12)});
// بحيرات نجمية متوهجة
for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.WATER&&rows[y-1][x]!==T.WATER&&rows[y][x-1]!==T.WATER){let e=x;while(rows[y][e]===T.WATER)e++;const X0=x*32,w=(e-x)*32,Y=-y*32-3,H=LH+20+Y;
 const g=new THREE.PlaneGeometry(w,DEP,Math.ceil(w/5),44);g.rotateX(-Math.PI/2);vcol(g,(a,b,z)=>mix('#1a50c0','#6ae8ff',g01((fbm((a+X0)*.03,z*.05,4)-.3)*1.8)));add(g,std({vertexColors:true,roughness:.2,emissive:'#1450b0',emissiveIntensity:.45}),X0+w/2,Y,FR-DEP/2);
 const f=new THREE.PlaneGeometry(w,H,Math.ceil(w/6),24);vcol(f,(a,b)=>{const d=(H/2-b)/H;return mix('#34b4f0','#2a1c88',g01(d*1.2+(fbm((a+X0)*.03,b*.03,7)-.5)*.5))});add(f,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false}),X0+w/2,Y-H/2,FR).castShadow=false;
 add(new THREE.BoxGeometry(w,1.6,2),new THREE.MeshBasicMaterial({color:'#d8fbff',toneMapped:false}),X0+w/2,Y-.6,FR+1);
 for(let i=0;i<w/14;i++){const s=add(ST,new THREE.MeshBasicMaterial({color:i%3?'#eaffff':'#ffe88a',toneMapped:false}),X0+rr(8,w-8),Y-rr(12,80),FR+2);s.scale.setScalar(rr(1.2,2.8));s.rotation.z=R();s.castShadow=false}
 for(let X=X0+rr(20,34);X<X0+w-16;X+=rr(50,80))crystals(X,Y-4,-rr(90,150),rr(9,13),GEMS[(X/7|0)%3])}
// في الهاوية: كويكبات طافية وغبار نجمي، تحت سطح المشي
const lowAt=X=>{let m=0;for(let k=-3;k<4;k++){const x=Math.floor(X/32)+k;if(x>=0&&x<cols)m=Math.max(m,topOf(x))}return m};
for(let x=0;x<cols;x++)if(topOf(x)<0||topOf(x)>28){const X=x*32+16,l=Math.min(lowAt(X)||20,26);if(R()<.5)rocks.push({x:X+rr(-10,10),y:-Math.min(l*32+rr(90,300),LH-20),z:-rr(60,170),sx:rr(10,26),sy:rr(8,18),sz:rr(10,20),ry:R()*6,rz:R(),c:mix(TH.rock[0],TH.top[0],rr(0,.6))})}
{const t=halo(TH.neb[0]),t2=halo(TH.neb[1]);for(let X=-100;X<LW+100;X+=70)spr(R()<.5?t:t2,X,-LH+rr(0,40),FR+50,1,.3,false).scale.set(rr(240,420),rr(110,190),1)}
const busy=data.goal?[data.goal+24]:[];for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.GATE)busy.push(x*32+16);
const nearP=x=>{for(let y=0;y<30;y++)for(let c=Math.max(0,(x-90)/32|0);c<=Math.min(cols-1,(x+90)/32|0);c++)if(rows[y][c]===T.PLATFORM)return true;return false};let last=-999,lw=-999,n=0;
for(const [a,b,t] of runs){if(t<3)continue;const y=-t*32,x1=b*32-20;let x=a*32+(b-a>4?rr(34,60):(b-a)*16);
 for(;x<x1;x+=rr(76,125)){if(busy.some(q=>Math.abs(q-x)<78))continue;const k=(n++*5+(R()*3|0))%8,wide=Math.min(x-a*32,b*32-x);
  if(k<3&&x-last>200&&wide>40&&!nearP(x)){last=x;shroom(x,y,-rr(118,145),rr(105,185))}
  else if(k===3||k===1){if(wide>24)curl(x,y,-92,rr(62,96))}
  else if(k===4&&x-lw>520&&wide>30){lw=x;[()=>scopeO(x,y,-84,1.15),()=>dish(x,y,-90,1.15),()=>rocket(x,y,-110,1.25)][Math.floor(x/520)%3]()}
  else if(k===6||k===2)crystals(x,y,-84,rr(12,17),GEMS[n%3]);
  else if(wide>40)shroom(x,y,-80,rr(34,48))}}
if(spk.length){const g=new THREE.ConeGeometry(1,1,6,5);vcol(g,(x,y)=>mix('#c01878','#ffd0f0',g01(y+.5)));inst(g,phy('#fff',{vertexColors:true,roughness:.15,clearcoat:.9,emissive:'#f02890',emissiveIntensity:.4}),spk)}
{const g=new THREE.OctahedronGeometry(1,0);for(let k=0;k<3;k++)inst(g,GEMS[k],gems.filter(q=>q.k===k))}
inst(stG,std({map:stT,bumpMap:stT}),peb.concat(rocks));
inst(ST,std({emissive:'#ffffff',emissiveIntensity:.12,roughness:.4}),sparks);
}

// الغرف السرية: مغارة نيزكية بنفسجية بفتحة من السطح
if(WHAT==='front'){for(const q of secrets){const k=4,m0=22,cw=128+m0*2,topY=q.y-32,up=26,ch=up+32+32+m0,c=document.createElement('canvas');c.width=cw*k;c.height=ch*k;const g=c.getContext('2d');g.scale(k,k);const ox=m0,ry=up+32;
 const path=(o)=>{g.beginPath();const J=(v,i)=>v+(hash(i,q.x,3)-.5)*5;g.moveTo(ox+32+6-o,up-7);g.lineTo(ox+96-6+o,up-7);g.lineTo(J(ox+96+o,1),ry-9);g.lineTo(ox+122+o,ry-8-o);g.lineTo(ox+129+o,J(ry+6,2));g.lineTo(ox+128+o,ry+31+o*.4);for(let i=7;i>=0;i--)g.lineTo(ox+i*18.3,ry+31.5+o*.4+(hash(i,q.x,5)-.5)*2);g.lineTo(ox-1-o,J(ry+6,4));g.lineTo(ox+6-o,ry-8-o);g.lineTo(J(ox+32-o,6),ry-9);g.closePath()};
 g.shadowColor='rgba(20,6,50,.8)';g.shadowBlur=22;path(1);g.fillStyle='#1c1048';g.fill();g.shadowBlur=0;path(0);const l=g.createRadialGradient(ox+64,ry+10,4,ox+64,ry+6,80);l.addColorStop(0,'#9a6cf0');l.addColorStop(.5,'#4a2c9c');l.addColorStop(1,'#1c1048');g.fillStyle=l;g.fill();g.save();g.clip();
 for(let i=0;i<46;i++){const x=ox+hash(i,2,q.x)*128,y=up-14+hash(i,3,q.x)*82,s=5+hash(i,4,1)*13;g.fillStyle=hash(i,1,q.x)<.5?'rgba(220,170,255,.13)':'rgba(16,4,50,.28)';g.beginPath();for(let j=0;j<5;j++){const a=j*1.257+i;g.lineTo(x+Math.cos(a)*s*(.6+hash(i,j,2)*.6),y+Math.sin(a)*s*(.6+hash(i,j,2)*.6))}g.fill()}
 g.fillStyle='#33207c';for(const [x0,x1] of[[4,30],[98,124]])for(let x=x0;x<x1;x+=6){const h=3+hash(x,q.x,7)*10;g.beginPath();g.moveTo(ox+x-3,ry-10);g.lineTo(ox+x+3,ry-10);g.lineTo(ox+x,ry-9+h);g.fill()}
 const f=g.createLinearGradient(0,ry+20,0,ry+33);f.addColorStop(0,'rgba(180,240,255,0)');f.addColorStop(1,'rgba(150,235,255,.85)');g.fillStyle=f;g.fillRect(0,ry+18,cw,18);const sh=g.createLinearGradient(0,up-16,0,up+20);sh.addColorStop(0,'rgba(18,8,54,.8)');sh.addColorStop(1,'rgba(18,8,54,0)');g.fillStyle=sh;g.fillRect(0,0,cw,up+20);g.restore();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const z=FR+40,mm=new THREE.Mesh(new THREE.PlaneGeometry(cw,ch),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,fog:false}));mm.position.set(q.x+64,-(topY-up+ch/2)+SLOPE*z,z);mm.renderOrder=5;SF.add(mm)}}
// ===== الخلفية =====
if(WHAT==='shared'||WHAT==='back'){
// كواكب
const planet=(x,y,z,r,cs,o={})=>{const G=new THREE.Group();G.position.set(x,y,z);G.rotation.set(o.tx??.35,0,o.tz??-.35);S.add(G);const g=new THREE.SphereGeometry(r,128,90);vcol(g,(X,Y,Z)=>{const u=X/r,w=Y/r,q=Z/r;if(o.moon){const k=fbm(u*2+o.k,w*2,q*2);const t=[...Array(16)].reduce((m,_,i)=>{const a=hash(i,o.k,1)*6.28,b=hash(i,o.k,2)*2-1,s=Math.sqrt(1-b*b),d=Math.hypot(u-Math.cos(a)*s,w-b,q-Math.sin(a)*s)/(.12+.2*hash(i,o.k,3));return d<1?Math.max(m,1-d**5):m},0);return mix(cs[0],cs[1],g01(k*1.6-.3)).lerp(C(cs[2]),t*.45)}const n=fbm(u*1.4+7,w*3,q*1.4),b=w*7+n*3.2,i=Math.floor(b),f=sm(b-i),P=k=>C(cs[((k%3)+3)%3]);return P(i).lerp(P(i+1),f)});add(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,fog:false,emissive:cs[0],emissiveIntensity:.1}),0,0,0,G).receiveShadow=false;
 if(o.ring){const rg=new THREE.RingGeometry(r*1.35,r*2.2,200,40),p=rg.attributes.position,a=[];for(let i=0;i<p.count;i++){const t=(Math.hypot(p.getX(i),p.getY(i))/r-1.35)/.85,c=mix(cs[2],cs[0],fbm(t*14,1,2)),al=g01(Math.sin(t*3.14)*3)*(.35+.65*g01(fbm(t*22,5,1)*2.4-.5));a.push(c.r,c.g,c.b,al)}rg.setAttribute('color',new THREE.Float32BufferAttribute(a,4));const m=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,fog:false,toneMapped:false,depthWrite:false}));m.rotation.x=-1.571+.02;G.add(m)}
 const l=S;S=SK===l?SK:l;spr(halo(cs[2]),x,y,z-r*1.2,r*3.4,.4);S=l;return G};
// السماء: سديم ونجوم وكواكب
S=SK;lights(SK);
{const W=1400,H=720,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),d=g.createImageData(W,H),st=[0,.45,.72,1],N1=C(TH.neb[0]),N2=C(TH.neb[1]),K=TH.sky.map(C),o=new THREE.Color();
 for(let y=0;y<H;y++){const t=y/H;let i=0;while(i<2&&t>st[i+1])i++;const base=K[i].clone().lerp(K[i+1],g01((t-st[i])/(st[i+1]-st[i])));for(let x=0;x<W;x++){const w=fbm(x*.004,y*.004,3)*2.2,a=fbm(x*.005+w,y*.008+w,1),b=fbm(x*.004-w,y*.007,8),band=Math.exp(-Math.pow(((y-H*.36)+(x-W/2)*.16)/150,2));o.copy(base).lerp(N1,g01((a-.42)*2.6)*band*.8).lerp(N2,g01((b-.42)*2.6)*(.25+.75*band)*.6);const dk=g01((fbm(x*.011+w,y*.011,5)-.52)*3)*band*.45;o.multiplyScalar(1-dk);o.convertLinearToSRGB();d.data.set([o.r*255,o.g*255,o.b*255,255],(y*W+x)*4)}}
 g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(9000,4600),new THREE.MeshBasicMaterial({map:t,fog:false,toneMapped:false}));m.position.set(cx,cy-0,-6390);S.add(m);
 for(const [n,s,op] of[[1500,3.4,.9],[420,6,1]]){const a=[],s_=new THREE.BufferGeometry();for(let i=0;i<n;i++)a.push(cx+rr(-4300,4300),cy+rr(-300,2100),-6300);s_.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const p=new THREE.Points(s_,new THREE.PointsMaterial({map:soft('rgba(255,255,255,1)','rgba(255,255,255,0)'),depthWrite:false,color:'#fffdf0',size:s,sizeAttenuation:false,fog:false,transparent:true,opacity:op}));p.frustumCulled=false;S.add(p)}
 // نجوم متلألئة بأربعة أشعة
 const tw=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(const [a,b] of[[60,5],[5,60]]){const l=g.createRadialGradient(0,0,0,0,0,1);l.addColorStop(0,'rgba(255,255,255,1)');l.addColorStop(1,'rgba(255,255,255,0)');g.setTransform(a,0,0,b,64,64);g.fillStyle=l;g.fillRect(-1,-1,2,2)}g.setTransform(16,0,0,16,64,64);const l=g.createRadialGradient(0,0,0,0,0,1);l.addColorStop(0,'#fff');l.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(-1,-1,2,2);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
 for(let i=0;i<34;i++)spr(tw,cx+rr(-2900,2900),cy+rr(100,1900),-6200,rr(60,190),.95);spr(halo(TH.sun[0]),cx+2250,cy+1500,-6150,1500,.7);spr(tw,cx+2250,cy+1500,-6100,900,1);
 planet(cx-1150,cy+980,-5900,470,TH.pl,{ring:1,tz:-.42,tx:.3});planet(cx+1250,cy+900,-5800,190,['#c8d0f4','#9098d8','#6068b0'],{moon:1,k:3});planet(cx+350,cy+1530,-6000,95,TH.cap[1].concat(TH.cap[1][0]),{tz:.4});
 if(STORM)for(let i=0;i<9;i++){const x=cx+rr(-2600,2400),y=cy+rr(500,1800),L=rr(300,700),c=document.createElement('canvas');c.width=256;c.height=32;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,256,0);l.addColorStop(0,'rgba(255,240,200,1)');l.addColorStop(.2,'rgba(255,150,80,.7)');l.addColorStop(1,'rgba(255,80,80,0)');g.fillStyle=l;g.beginPath();g.moveTo(8,8);g.lineTo(256,15);g.lineTo(256,17);g.lineTo(8,24);g.arc(10,16,8,1.57,4.71);g.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=spr(t,x,y,-6050,1,.95);s.scale.set(L,L*.1,1);s.material.rotation=.65}}
// أشياء تسبح ببطء مكان الغيوم: كويكبات وقمر صناعي وكوكب صغير
S=SC;{const rk=(x,y,z,r,o=1)=>{const L=[];for(let i=0;i<8*o;i++){const a=rr(-1,1);L.push({x:x+a*r*3.6,y:y+rr(-.2,.9)*r,z:z+rr(-60,60),sx:r*rr(.14,.4),sy:r*rr(.12,.3),sz:r*.3,ry:R()*6,rz:R()*3})}L.push({x,y:y+r*.35,z,sx:r*1.1,sy:r*.8,sz:r,ry:1,rz:.4},{x:x+r*1.9,y:y+r*.2,z,sx:r*.7,sy:r*.5,sz:r*.6,ry:3});L.forEach(q=>q.c=mix(TH.rock[0],TH.top[0],rr(.2,.8)));inst(stG,std({map:stT,bumpMap:stT,fog:false,emissive:TH.rock[0],emissiveIntensity:.15}),L,false,false)};
 const X=i=>cx+1600*i,Z=-5600;rk(X(0)-60,cy+60,Z,150);planet(X(1),cy+170,Z,130,TH.cap[0].concat(TH.cap[0][0]),{ring:1,tz:.3});rk(X(2)-80,cy+60,Z,165);
 {const G=new THREE.Group();G.position.set(X(3),cy+160,Z);G.rotation.set(.2,.4,.25);S.add(G);const nf=m=>{m=m.clone();m.fog=false;return m};add(new THREE.CylinderGeometry(52,52,120,40),nf(steel),0,0,0,G);add(new THREE.CylinderGeometry(56,56,22,40),nf(goldM),0,20,0,G);for(const k of[-1,1]){add(new THREE.CylinderGeometry(6,6,80,10),nf(steel),k*85,0,0,G).rotation.z=1.571;for(let i=0;i<3;i++)add(new THREE.BoxGeometry(56,120,8),nf(phy('#3a6cf0')),k*(145+i*62),0,0,G)}const d=add(new THREE.SphereGeometry(44,30,20,0,6.3,0,1.3),nf(phy('#fff',{side:THREE.DoubleSide})),0,-96,0,G);}
 rk(X(4)-50,cy+60,Z,140)}
S=SV;const base=-1010;
const HT=(X,z)=>{const [a]=crat(X,z*1.25,620,41,.75),[b]=crat(X,z*1.25,240,53,.6),[c]=crat(X,z*1.25,100,67,.5);return base-30+fbm(X*.0012,z*.0016,2)*230+a*1.1+b*1.1+c*g01((z+2200)/1200)};
{const g=new THREE.PlaneGeometry(9000,4200,760,380);g.rotateX(-Math.PI/2);const p=g.attributes.position,K=[];for(let i=0;i<p.count;i++){const X=p.getX(i)+cx,z=p.getZ(i)-1960;p.setXYZ(i,X,HT(X,z),z);K.push(crat(X,z*1.25,620,41,.75)[1]*.6+crat(X,z*1.25,240,53,.6)[1])}g.computeVertexNormals();vcol(g,(X,Y,z,i)=>mix(TH.hill[0],TH.hill[1],g01(.35+(fbm(X*.004,z*.006,4)-.45)*1.4-K[i]*.6)).multiplyScalar(1-.3*g01(K[i])).lerp(C(TH.sky[0]).multiplyScalar(.7),.94*sm(g01((z+2350)/1150))));add(g,std({vertexColors:true,map:null,roughness:1})).castShadow=false}
// فطر وبلورات بعيدة
for(let i=0;i<26;i++){const z=-1050-Math.pow(R(),.8)*1900,X=cx+rr(-1,1)*(560-z*.62);if(Math.abs(X-cx+90)<460&&z<-1700)continue;if(i%2)shroom(X,HT(X,z)-6,z,rr(90,150)*(1-z/9000),SV,undefined,true);else{const s=rr(26,46)*(1-z/5000),k=(R()*3)|0;for(const [dx,h,r] of[[0,3.4,.05],[-.8,2.2,.35],[.8,2.6,-.3]]){const m=GEMS[k],c=add(new THREE.CylinderGeometry(s*.42,s*.34,s*h,6),m,X+dx*s,HT(X,z)+s*h*.42,z);c.rotation.z=r;add(new THREE.ConeGeometry(s*.42,s*.6,6),m,0,s*h/2+s*.3,0,c)}spr([glowB,halo('#c878ff'),halo('#ff80c0')][k],X,HT(X,z)+s*1.6,z-30,s*7,.35)}}
// جزر كويكبية طافية
{const L=[];for(const [x,y,z,r] of[[-820,560,-1700,95],[980,470,-1400,80],[1500,760,-2500,150],[-1700,800,-2700,170],[-260,860,-2900,90],[2200,560,-2400,120],[-2400,520,-2300,130]]){L.push({x:cx+x,y:base+y,z,sx:r*1.35,sy:r*.75,sz:r,ry:x,c:mix(TH.rock[0],TH.top[0],.45)});for(let i=0;i<5;i++)L.push({x:cx+x+rr(-2,2)*r,y:base+y-r*rr(.7,1.7),z:z+rr(-.5,.5)*r,sx:r*rr(.1,.28),sy:r*rr(.1,.2),sz:r*.2,ry:i,c:mix(TH.rock[0],TH.top[0],rr(.2,.6))});for(const [dx,h,a] of[[0,1.5,.05],[-.35,1,.35],[.38,1.1,-.35]]){const c=add(new THREE.ConeGeometry(r*.17,r*h,6),GEMS[(Math.abs(x)/20|0)%3],cx+x+dx*r,base+y+r*.55+r*h*.32,z);c.rotation.z=a}}inst(stG,std({map:stT,bumpMap:stT,emissive:TH.rock[0],emissiveIntensity:.12}),L,false,false)}
// مدينة المرصد
{const X=cx-90,z=-2350,G=new THREE.Group();G.position.set(X,HT(X,z)+40,z);G.scale.setScalar(1.15);S.add(G);const m=phy(DARK?'#8898e0':STORM?'#b088c8':'#f4f0ff'),m2=phy(DARK?'#4458b8':'#7078d8'),win=new THREE.MeshBasicMaterial({color:'#ffe48a',toneMapped:false,fog:false}),gls=phy('#7ae8ff',{emissive:'#2ab0f0',emissiveIntensity:.5,roughness:.12});
 {const b=add(stG,std({map:stT,color:mix(TH.hill[0],TH.hill[1],.3)}),0,-70,0,G);b.scale.set(470,110,260)}
 const dome=(x,zz,r,h,mt,slit)=>{add(new THREE.CylinderGeometry(r,r*1.06,h,60),m,x,h/2,zz,G);add(new THREE.TorusGeometry(r*1.03,r*.07,12,70),goldM,x,h,zz,G).rotation.x=1.571;add(new THREE.SphereGeometry(r,60,40,0,6.3,0,1.571),mt,x,h,zz,G);for(let i=0;i<9;i++){const a=-1.35+i*.34,k=add(new THREE.CapsuleGeometry(r*.07,r*.2,6,12),win,x+Math.sin(a)*r*1.02,h*.5,zz+Math.cos(a)*r*1.02,G);k.rotation.y=a}if(slit){const T_=new THREE.Group();T_.position.set(x,h+r*.45,zz+r*.35);T_.rotation.set(.5,0,.6);G.add(T_);add(new THREE.CylinderGeometry(r*.24,r*.2,r*1.5,40),steel,0,r*.6,0,T_);add(new THREE.TorusGeometry(r*.25,r*.05,12,40),goldM,0,r*1.35,0,T_).rotation.x=1.571;add(new THREE.CylinderGeometry(r*.2,r*.2,r*.04,40),litM('#a8f4ff','#3ab8ff',.9),0,r*1.36,0,T_)}else{add(new THREE.CylinderGeometry(1.5,3,r*.7,10),goldM,x,h+r*1.25,zz,G);const s=add(ST,litM('#ffe88a','#ffb42a',.9),x,h+r*1.75,zz,G);s.scale.setScalar(r*.26)}};
 dome(0,0,120,120,m2,true);dome(-210,40,72,80,gls);dome(200,30,80,96,gls);dome(-330,90,46,52,m2);dome(330,96,50,46,m2);
 for(const [x,h,r,mt] of[[-118,260,22,m2],[112,300,24,m2]]){add(new THREE.CylinderGeometry(r*.75,r,h,40),m,x,h/2,-40,G);add(new THREE.SphereGeometry(r*1.5,40,26),gls,x,h+r,-40,G).scale.y=.62;add(new THREE.TorusGeometry(r*1.5,r*.22,12,50),goldM,x,h+r,-40,G).rotation.x=1.571;add(new THREE.CylinderGeometry(1.2,2.6,r*2,8),goldM,x,h+r*2.6,-40,G);for(const f of[.3,.5,.7])add(new THREE.SphereGeometry(r*.26,16,12),win,x,h*f,-40+r*.9,G)}
 rocket(440,-6,110,1.7,G);const l=S;S=G;spr(glowY,0,110,190,900,DARK?.4:.2);S=l}
S=SV;{const t=soft(TH.mist[0],TH.mist[1]);for(let i=0;i<14;i++){const s=spr(t,cx+rr(-1700,1700),base+rr(80,280),-rr(900,3300),1,.5,false);s.scale.set(rr(700,1600),rr(110,240),1)}}
// جبال قمرية مدبّبة تتوهج قممها
S=SM;{const g=new THREE.PlaneGeometry(10500,1500,700,100);g.rotateX(-Math.PI/2);const p=g.attributes.position,cc=[];const pk=(X)=>{let m=0;for(const [x,w,h] of[[-3600,900,820],[-2650,700,560],[-1900,820,900],[-1000,620,460],[1050,620,470],[1800,800,860],[2700,680,600],[3500,900,940],[200,900,220]])m=Math.max(m,h*Math.max(0,1-Math.abs(X-x)/w)**.85);return m};for(let i=0;i<p.count;i++){const X=p.getX(i),z=p.getZ(i),r=1-Math.min(1,Math.abs(z+40)/620),h=pk(X+(fbm(X*.003,z*.004)-.5)*420)*r**1.1+fbm(X*.004,z*.004,3)*170*r+Math.abs(fbm(X*.012,z*.012,6)-.5)*150*r;p.setXYZ(i,X+cx,base-10+h,z-4800);cc.push(h)}g.computeVertexNormals();vcol(g,(X,Y,z,i)=>mix(TH.hill[0],TH.hill[1],g01(cc[i]/900-.12+(fbm(X*.006,z*.01)-.45)*.6)).lerp(FOGC,.22+.45*g01(1-cc[i]/520)));add(g,std({vertexColors:true,fog:false,emissive:TH.hill[0],emissiveIntensity:.22,side:THREE.DoubleSide})).castShadow=false}
}
// ===== أعداء النجوم =====
const brow=(G,x,y,z,r,c='#22306c',w=4.4)=>{const b=add(new THREE.CapsuleGeometry(.95,w,6,10),std({color:c}),x,y,z,G);b.rotation.z=1.571+r};
const tube=(G,P,r0,r1,m,n=40)=>{const c=new THREE.CatmullRomCurve3(P),g=new THREE.TubeGeometry(c,n,1,14),p=g.attributes.position;for(let i=0;i<=n;i++){const q=c.getPointAt(i/n),r=r0+(r1-r0)*i/n;for(let j=0;j<=14;j++){const k=i*15+j;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,q.y+(p.getY(k)-q.y)*r,q.z+(p.getZ(k)-q.z)*r)}}g.computeVertexNormals();return add(g,m,0,0,0,G)};
const wing=(G,x,y,z,sd,a,cs,s=1)=>{const W=new THREE.Group();W.position.set(x,y,z);W.rotation.set(0,sd>0?-.25:.35,a);G.add(W);for(const [n,l0,l1,w,c,dz] of[[7,24,13,3.3,cs[0],0],[6,17,9,3.2,cs[1],1.5],[5,10,6,3,cs[2],2.8]])for(let i=0;i<n;i++){const t=i/(n-1),L=(l0+(l1-l0)*t)*s,an=-.15-t*1.35,f=sp(W,Math.cos(an)*L*.55+(-3*t),Math.sin(an)*L*.55,dz*sd,L*.62,w*s,1.5,phy(c));f.rotation.z=an}sp(W,2,1,1.6*sd,7*s,4*s,2.6,phy(cs[2]));return W};
const starB=starG(1,.6,.3);
const foes={
 // نجمة صغيرة خائفة تهرب
 starWisp:(G,t)=>{const w=Math.sin(t*6.283);G.position.y=3+w;const B=new THREE.Group();B.position.set(0,19,0);B.rotation.z=.08*w;G.add(B);const g=starB.clone();vcol(g,(x,y,z)=>mix('#ff7a00','#ffd21e',g01(1.25-Math.hypot(x,y)*1.05)));const b=add(g,phy('#fff',{vertexColors:true,emissive:'#ff8a00',emissiveIntensity:.12,roughness:.35}),0,0,0,B);b.scale.set(20,20,17);
  for(const k of[-1,1]){eye(B,k*5.4,1.8,6.6,1.2,.1,'#7a3cf0',k*.1);brow(B,k*5.8,8,8,-k*.35,'#c05a08',3.6);const c=sp(B,k*10,-3.6,6.2,2.4,1.5,1,std({color:'#ff7a8a'}))}
  sp(B,0,-4.6,7.2,2.3,2.7,1.2,std({color:'#7a2418'}));sp(B,0,-5.8,7.7,1.5,1.1,.9,std({color:'#ff7a8a'}));
  for(let i=0;i<4;i++){const a=t*6.283+i*1.571,s=add(ST,litM('#ffd23a','#ff9a10',.5),Math.cos(a)*23,20+Math.sin(a)*8+i*2-3,Math.sin(a)*12,G);s.scale.setScalar(2.8+(i%2))}
  const l=S;S=G;spr(glowY,0,20,-16,66,.55);S=l},
 // صقر المذنّب: ذيله لهب نجمي
 cometHawk:(G,t,dive)=>{const w=Math.sin(t*6.283),B='#1fa8e8',D='#1468c0',Lq='#b8f4ff';
  const fl=(o)=>new THREE.MeshPhysicalMaterial({vertexColors:true,transparent:true,opacity:o,roughness:.3,emissive:'#40a0ff',emissiveIntensity:.35,depthWrite:false});
  for(const [y0,L,r,c0,c1,o] of[[17,40,9.5,'#2f6cf4','#b060ff',.62],[20,33,6,'#5ae4ff','#6a9cff',.85],[13,30,5,'#ff7ad8','#a060ff',.8],[17.5,22,4,'#ffffff','#a8f4ff',1]]){const P=[];for(let i=0;i<=6;i++)P.push(V3(-8-L*i/6,y0+Math.sin(i*1.1-t*6.283)*2.4*(i/4)+i*.9,-1));const k=tube(G,P,r,.3,fl(o));vcol(k.geometry,(x)=>mix(c0,c1,g01((-x-8)/L)))}
  for(let i=0;i<5;i++){const s=add(ST,litM('#ffd23a','#ff9a10',.5),-24-i*6,12+((i*7)%15),4+i%2*4,G);s.scale.setScalar(2.2+(i%2))}
  wing(G,-3,24,-7,-1,1.15+w*.5,[D,'#1c84d0',B]).scale.x=-1;
  sp(G,-2,17,0,16,10.6,10,phy(B));sp(G,2,13.4,2.4,12.4,8,9,phy('#f0fcff'));sp(G,13,24,1,10.4,9.8,9.4,phy(B));sp(G,15.4,21,3.4,7.8,6.4,7.4,phy('#f0fcff'));
  {const s=add(ST,litM('#ffb000','#ff8a00',.3),12.6,30.6,8.4,G);s.scale.setScalar(3.6);s.rotation.x=-.5}
  for(const [x,y,r,s] of[[7,33,.75,1],[2,29.5,1.1,.8],[11.5,34.6,.4,.85]]){const c=add(new THREE.ConeGeometry(2.2*s,12*s,16),phy('#8ceeff',{emissive:'#30b0ff',emissiveIntensity:.4}),x,y,0,G);c.rotation.z=r}
  {const b=add(new THREE.ConeGeometry(4.2,12,28),phy('#ffc03a',{emissive:'#c06000',emissiveIntensity:.25}),26,21.6,3,G);b.rotation.z=-1.8;b.scale.z=.85;const c=add(new THREE.ConeGeometry(2.8,6.5,24),phy('#f08a18'),23.4,17.8,3,G);c.rotation.z=-1.9}
  eye(G,16.4,25.4,8.4,1.05,.3,'#ff8a1e',.25);eye(G,20.6,25.6,4.6,.8,.3,'#ff8a1e',.9);brow(G,16.6,30,10.2,-.42,D,5.4);
  wing(G,-1,21,9,1,.55+w*.6+(dive?.5:0),[D,'#1e90d8',Lq]).scale.x=-1;
  const l=S;S=G;spr(glowB,-14,18,-22,80,.4);S=l},
 // قنديل السديم: قبة زجاجية بداخلها مجرّة
 nebulaJelly:(G,t)=>{const w=Math.sin(t*6.283);G.position.y=7+w;const cs=['#ff7ad8','#7a8cff','#4ae8ff'];
  for(let i=0;i<7;i++){const x=-11.4+i*3.8,L=[13,19,15,21,16,18,12][i],P=[];for(let k=0;k<=8;k++)P.push(V3(x+Math.sin(k*.9+t*6.283+i)*2.2*(k/8+.15),14-L*k/8,Math.sin(i*2)*4));const g=tube(G,P,2.1,.8,phy('#fff',{vertexColors:true,emissive:'#a040e0',emissiveIntensity:.3}));vcol(g.geometry,(X,Y)=>mix(cs[i%3],'#8a3cf0',g01((Y+4)/18)));if(i%2){const s=add(ST,litM('#ffd23a','#ff9a10',.5),P[8].x,P[8].y-2,P[8].z,G);s.scale.setScalar(3.4)}}
  const dg=(()=>{const P=[[0,1],[.36,.95],[.68,.76],[.92,.42],[1.02,.08],[1,-.08],[.86,-.14],[.6,-.08],[.3,-.03],[.01,0]].map(([x,y])=>new THREE.Vector2(x+.0001,y));return new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(60),72)})();
  vcol(dg,(x,y,z)=>{const a=Math.atan2(z,x),n=fbm(x*2.4+4,y*3+Math.sin(a*2),z*2.4);return mix('#6a28d8','#ff70d0',g01((n-.36)*3.2)).lerp(C('#58e0ff'),g01((fbm(x*3,y*3,z*3+9)-.52)*4)*.8).lerp(C('#4418a8'),g01(-y*5)*.5)});
  const d=add(dg,phy('#fff',{vertexColors:true,roughness:.12,clearcoat:1,emissive:'#8030d8',emissiveIntensity:.3,side:THREE.DoubleSide}),0,15,0,G);d.scale.set(17.5,18.5,16.5);
  for(let i=0;i<16;i++){const a=i*2.4,q=.25+.6*((i*.618)%1),y=Math.sqrt(1-q*q);if(y>.86||y<.62&&Math.sin(a)>.3)continue;const s=add(ST,new THREE.MeshBasicMaterial({color:i%3?'#ffffff':'#ffe88a',toneMapped:false}),Math.cos(a)*q*17.8,15+y*18.4,Math.sin(a)*q*16.8,G);s.scale.setScalar(.9+(i%3)*.4)}
  for(let i=0;i<14;i++){const a=i/14*6.283;sp(G,Math.cos(a)*17,14.4,Math.sin(a)*16,2.6,2.1,2.6,phy('#ff9ae4',{emissive:'#ff50c0',emissiveIntensity:.3}))}
  for(const k of[-1,1]){eye(G,k*5.4,20.5,14.6,1.2,.12,'#18a8d8',k*.18);brow(G,k*5.8,27,12.6,k*.4,'#3c1490',5);sp(G,k*10.8,16.4,13.4,2.2,1.4,1,std({color:'#ff8ac0'}))}sp(G,0,15.6,16.4,2.4,1.5,1,std({color:'#3c1068'}));
  const l=S;S=G;spr(halo('#d070ff'),0,20,-20,70,.45);S=l},
 // حارس النجوم: ساحر مدرّع يختفي ويظهر ويطلق البرق
 starSentinel:(G,t,hot)=>{const w=Math.sin(t*6.283);G.position.y=2+w;const N='#2c3494',N2='#3f4cc4',Y=goldM;
  {const P=[[4,1],[13,0],[14.5,3],[12,12],[9,22],[7,27],[.01,29]].map(q=>new THREE.Vector2(...q)),g=new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(50),80),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),f=1+.09*g01(1-y/20)*Math.sin(a*9+t*6.283);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}g.computeVertexNormals();vcol(g,(x,y,z)=>y<4?C('#ffc93a'):mix('#4a58dc',N,g01(y/26)));add(g,phy('#fff',{vertexColors:true,side:THREE.DoubleSide}),0,0,0,G)}
  for(let i=0;i<7;i++){const a=.1+i*.5,s=add(ST,Y,Math.cos(a)*11.4,9+(i%3)*4,Math.sin(a)*11.4,G);s.scale.setScalar(1.8);s.rotation.y=1.571-a}
  add(new THREE.TorusGeometry(8.6,1.7,12,50),Y,0,22,0,G).rotation.x=1.571;{const s=add(ST,litM('#3ad0ff','#1a90ff',.4),0,20.4,9.2,G);s.scale.setScalar(4)}
  for(const k of[-1,1]){const s=sp(G,k*10.6,25,0,6,4.4,6,phy('#ffc93a',{metalness:.35,roughness:.28,emissive:'#a86400',emissiveIntensity:.35}));s.rotation.z=-k*.4}
  // خوذة مدبّبة ووجه معتم بعينين مضيئتين
  {const P=[[11.4,-6],[13,-1],[12.6,5],[9.6,12],[5.6,18],[2,24],[.01,28]].map(q=>new THREE.Vector2(...q)),g=new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(50),70),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)-Math.max(0,y-12)**1.4*.22)}g.computeVertexNormals();add(g,phy('#ffcf4a',{metalness:.35,roughness:.26,emissive:'#b06c00',emissiveIntensity:.32,side:THREE.DoubleSide}),0,34,0,G)}
  sp(G,1.4,34.6,6.6,10.6,8.6,9.2,std({color:'#141648',roughness:.6}));{const r=add(new THREE.TorusGeometry(9.6,1.6,14,60),phy('#fff0b8'),1.4,34.6,9.4,G);r.scale.y=.84}
  const em=new THREE.MeshBasicMaterial({color:hot?'#ffffff':'#7af4ff',toneMapped:false});for(const k of[-1,1]){const e=sp(G,2+k*4,35.2,15.2,2.1,2.7,.9,em);e.rotation.z=-k*.2;const l=S;S=G;spr(glowB,2+k*4,35.2,17,11,.7);S=l;brow(G,2+k*4.1,39.4,15.4,k*.45,'#ffcf4a',3.6)}
  {const s=add(ST,litM('#ffb000','#ff8a00',.3),-8.4,62,0,G);s.scale.setScalar(5)}
  // عصا بنجمة
  const X=17.5;tube(G,[V3(8,24,3),V3(12,20,6),V3(X,21+w,7)],3.2,2.4,phy(N2));sp(G,X,21.5+w,7,3,3,3,phy('#fff0b8'));add(new THREE.CylinderGeometry(1.2,1.2,42,12),phy('#8c5cf0'),X,22+w,7,G);{const s=add(ST,litM(hot?'#d8f8ff':'#3ad0ff',hot?'#5ad0ff':'#1a90ff',hot?1.2:.4),X,47+w,7,G);s.scale.setScalar(hot?9:7.4);const r=add(new THREE.TorusGeometry(9.4,1,10,50),Y,X,47+w,7,G)}
  tube(G,[V3(-8,24,3),V3(-13,20,6),V3(-11,15,10)],3.2,2.4,phy(N2));sp(G,-11,15,10.5,3,3,3,phy('#fff0b8'));
  const l=S;S=G;spr(glowB,X,47+w,12,hot?64:34,hot?1:.7);S=l}
};
// ===== التصدير =====
const blobURL=(c,q)=>c.toDataURL('image/webp',q);
const copy=(src)=>{const c=document.createElement('canvas');c.width=src.width;c.height=src.height;c.getContext('2d',{willReadFrequently:true}).drawImage(src,0,0);return c};
// قصّ الفراغ الشفاف حول الصورة (بمضاعفات بكسلات العالم)
const trim=(c,sc,x0,y0)=>{const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data;let a=c.width,b=-1,t=c.height,e=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>3){if(x<a)a=x;if(x>b)b=x;if(y<t)t=y;if(y>e)e=y}
 if(b<0)return null;a=Math.floor(a/sc)*sc;t=Math.floor(t/sc)*sc;const w=Math.min(c.width-a,Math.ceil((b+1-a)/sc)*sc),h=Math.min(c.height-t,Math.ceil((e+1-t)/sc)*sc);const o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(c,-a,-t);return{c:o,x:x0+a/sc,y:y0+t/sc,w:w/sc,h:h/sc}};
const layer=(sc,x0,x1,y0,y1,k,q,name)=>{const t=trim(copy(shoot(sc,persp(x0,x1,y0,y1),Math.round((x1-x0)*k),Math.round((y1-y0)*k))),k,x0,y0);return{name,url:blobURL(t.c,q),x:t.x,y:t.y,w:t.w,h:t.h}};
window.bakeBack=()=>{const o=[];
 o.push({name:'sky',url:blobURL(shoot(SK,persp(0,VW,0,VH),VW,VH),.9),x:0,y:0,w:VW,h:VH});
 o.push(layer(SM,-30,1110,-30,560,1.5,.86,'mountains'));
 o.push(layer(SV,-230,1190,-50,570,2,.82,'valley'));return o};
window.bakeFront=(i)=>{const TW=512,x0=i*TW,x1=Math.min(LW,x0+TW),k=2;if(x0>=LW)return null;if(!i)ren.shadowMap.needsUpdate=true;const t=trim(copy(shoot(SF,obliq(x0,x1,0,LH),(x1-x0)*k,LH*k)),k,x0,0);return t?{name:'g'+i,url:blobURL(t.c,.82),x:t.x,y:t.y,w:t.w,h:t.h}:{empty:true}};
window.bakeSprites=()=>{const cv=document.createElement('canvas');cv.width=2048;cv.height=4096;const g=cv.getContext('2d');let X=0,Y=0,RH=0;const meta={};const K=3;
 const put=(name,w,h,ax,ay,frames,make,cam)=>{const fr=[];for(let f=0;f<frames;f++){while(SP.children.length>4)SP.remove(SP.children[4]);S=SP;make(f/frames,f);const c=cam||(()=>{const o=new THREE.OrthographicCamera(-ax,w-ax,ay,ay-h,1,2000);o.position.set(0,0,800);o.updateProjectionMatrix();const sh=new THREE.Matrix4().set(1,0,0,0,0,1,-SLOPE,-SLOPE*800,0,0,1,0,0,0,0,1);o.projectionMatrix.multiply(sh);o.projectionMatrixInverse.copy(o.projectionMatrix).invert();return o})();
   const W=Math.round(w*K),H=Math.round(h*K);if(X+W>cv.width){X=0;Y+=RH+2;RH=0}g.drawImage(shoot(SP,c,W,H),X,Y);fr.push([X,Y]);X+=W+2;RH=Math.max(RH,H)}meta[name]={w,h,ax,ay,fr}};
 const V=new THREE.MeshBasicMaterial({color:TH.glow,toneMapped:false});
 put('spring',60,44,30,36,1,()=>{add(new THREE.CylinderGeometry(17,20,6,40),navy,0,3,0);add(new THREE.TorusGeometry(18.4,1.4,10,60),goldM,0,5.4,0).rotation.x=1.571;const P=[];for(let i=0;i<=80;i++){const a=i/80*6.283*3;P.push(V3(Math.cos(a)*11,6+i/80*12,Math.sin(a)*11))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),160,2,10),steel);const k=add(new THREE.SphereGeometry(1,72,28),phy('#ff4f9c'),0,22,0);k.scale.set(23,7.5,20);add(new THREE.TorusGeometry(22,1.5,10,60),goldM,0,22,0).rotation.x=1.571;const s=add(ST,litM('#ffb000','#ff8a00',.3),0,24.6,14);s.scale.setScalar(6.4);s.rotation.x=-.75});
 // بوابة نجمية: برجا مرصد وحلقة مضيئة تعلوها نجمة
 put('goal',180,166,90,142,1,()=>{for(const k of[-1,1]){add(new THREE.CylinderGeometry(13,16,9,40),navy,k*46,4.5,0);add(new THREE.TorusGeometry(13.4,1.8,10,50),goldM,k*46,9.4,0).rotation.x=1.571;add(new THREE.CylinderGeometry(8.4,10,50,40),steel,k*46,34,0);for(const y of[24,34,44])add(new THREE.SphereGeometry(2.6,20,14),litM('#a8f4ff','#3ab8ff',.9),k*46,y,8.6);add(new THREE.TorusGeometry(9.4,2,12,40),goldM,k*46,59,0).rotation.x=1.571}
  add(new THREE.TorusGeometry(46,7.6,24,100,Math.PI),steel,0,66,0);add(new THREE.TorusGeometry(46,2,10,100,Math.PI),V,0,66,7.4);add(new THREE.TorusGeometry(53.4,2,12,100,Math.PI),goldM,0,66,2);
  for(const k of[-1,1])add(new THREE.SphereGeometry(10,36,24),phy('#7078d8'),k*46,65,0);for(let i=1;i<6;i++){if(i===3)continue;const q=i/6*Math.PI,s=add(ST,litM('#ffb000','#ff8a00',.3),Math.cos(q)*46,66+Math.sin(q)*46,11);s.scale.setScalar(6)}
  const s=add(ST,litM('#ffb000','#ff8a00',.3),0,118,8);s.scale.setScalar(17);for(const k of[-1,1])crystals(k*61,0,8,7,GEMS[k<0?0:2])});
 // بوابات من أعمدة طاقة بأطواق ذهبية؛ العريضة لها قفل
 for(const [gw,gh] of data.gates)put('gate'+gw+'x'+gh,gw*32+16,gh*32+26,8,gh*32+18,1,()=>{const w=gw*32,h=gh*32,n=gw>1?Math.round(w/11):3,m=phy('#7a4cf0',{emissive:'#5a20f0',emissiveIntensity:.35});for(let i=0;i<n;i++){const X=(i+.5)*w/n;add(new THREE.CylinderGeometry(3.8,3.8,h-4,16),m,X,h/2,0);const s=add(ST,litM('#ffb000','#ff8a00',.3),X,h+2,0);s.scale.setScalar(5.4)}for(const y of[7,h*.5,h-10]){add(new THREE.BoxGeometry(w+4,5,15),goldM,w/2,y,0);for(let i=0;i<n;i++)add(new THREE.SphereGeometry(1.8,14,10),litM('#a8f4ff','#3ab8ff',.9),(i+.5)*w/n,y,8)}if(gw>1){const lk=add(new THREE.CylinderGeometry(10,10,5,30),goldM,w/2,h*.5,10);lk.rotation.x=1.571;add(new THREE.BoxGeometry(3.6,9,2),std({color:'#28206e'}),w/2,h*.49,13.2)}});
 // حجر متشقق: فاتح كي يُعرف أنه ينكسر
 const crackM=(w,h,base)=>{const c=cvs(256,256*h/w),g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,c.height);for(let i=0;i<60;i++){g.fillStyle=R()<.5?'rgba(255,255,255,.14)':'rgba(70,40,170,.14)';g.beginPath();const x=R()*256,y=R()*c.height,s=12+R()*30;for(let j=0;j<5;j++)g.lineTo(x+Math.cos(j*1.257+i)*s,y+Math.sin(j*1.257+i)*s);g.fill()}g.lineJoin='round';for(const [o,col,lw] of[[3,'rgba(255,255,255,.9)',9],[0,'#5a3cae',7]]){g.strokeStyle=col;g.lineWidth=lw;for(const P of [[.3,0,.42,.3,.28,.55,.45,1],[.42,.3,.72,.42,.62,.75,.8,1],[.72,.42,1,.3],[.28,.55,0,.7]]){g.beginPath();for(let i=0;i<P.length;i+=2)g.lineTo(P[i]*256+o,P[i+1]*c.height+o);g.stroke()}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return std({map:t,roughness:.75})};
 put('break',44,64,6,28,1,()=>{add(new THREE.BoxGeometry(31.6,33,58),crackM(1,1,'#cdbcf4'),16,-16.5,-2)});
 put('crumble',40,44,4,20,1,()=>{const g=new THREE.BoxGeometry(31,13,62,8,3,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=(fbm(p.getX(i)*.11+3,p.getY(i)*.2,p.getZ(i)*.09)-.5)*4;p.setXYZ(i,p.getX(i)+(Math.abs(p.getX(i))>15?-Math.abs(k):0),p.getY(i)+(p.getY(i)<-6?k*1.6:0),p.getZ(i)+k)}g.computeVertexNormals();add(g,crackM(2,1,'#ecdcff'),16,-6.8,-5)});
 put('lift96',118,64,11,20,1,()=>slab(0,0,96));
 put('plank',40,44,4,20,1,()=>{for(let i=0;i<4;i++){const m=add(new THREE.BoxGeometry(7.3,5,58),i%2?steel:phy('#8c94e8'),4+i*8,-3.2+(i%2)*.6,-3);m.rotation.y=(i%3-1)*.03}for(const z of[22,-26]){const m=add(new THREE.CylinderGeometry(1.8,1.8,33,8),goldM,16,.4,z);m.rotation.z=1.571}});
 // الأعداء
 const foe=(n,s,x,yaw,...a)=>{seed=11;const G=new THREE.Group();S.add(G);const H=new THREE.Group();G.add(H);foes[n](H,...a);G.position.x=x;G.scale.setScalar(s);G.rotation.y=yaw;return G};
 put('starWisp',70,64,35,54,8,(t)=>foe('starWisp',.92,0,0,t));
 put('cometHawk',94,80,56,58,8,(t)=>foe('cometHawk',.92,2,0,t,0));put('cometHawkDive',94,96,52,74,4,(t)=>{const G=foe('cometHawk',.92,-2,0,t,1);G.rotation.z=-.5;G.position.y=4});
 put('nebulaJelly',74,74,37,58,8,(t)=>foe('nebulaJelly',.92,0,0,t));
 put('starSentinel',78,80,38,72,8,(t)=>foe('starSentinel',.92,0,0,t,0));put('starSentinelHot',94,90,44,82,4,(t)=>foe('starSentinel',.92,0,0,t,1));
 S=SF;const o=cvs(cv.width,Y+RH);o.getContext('2d').drawImage(cv,0,0);
 return{url:blobURL(o,.9),K,meta}};
// الأجرام السابحة: كلٌّ في صورته داخل ورقة واحدة
window.bakeClouds=()=>{const cl=[],cc=document.createElement('canvas');cc.width=560;cc.height=1400;/* مجموع ارتفاعات الغيوم الخمس نحو 1200 */const g=cc.getContext('2d');let yy=0;[.8,.62,.9,.55,.72].forEach((s,i)=>{const sx=VW/2+1600*i*D/(D+5600),sy=VH/2-UP+UP*D/(D+5600);const w=Math.round(230*s+20),h=Math.round(90*s+54);g.drawImage(shoot(SC,persp(sx-w/2,sx+w/2,sy-h+36,sy+36),w*2,h*2),0,yy);cl.push({y:yy,w,h});yy+=h*2+2});const c2=document.createElement('canvas');c2.width=560;c2.height=yy;c2.getContext('2d').drawImage(cc,0,0);return{url:blobURL(c2,.88),list:cl}};
// ===== زعيم النجوم: المذنّب الأعظم =====
window.bakeBoss=()=>{const PI2=6.283,Sn=Math.sin,Cs=Math.cos;
const PALC={
 F:{r1:'#7a64c8',r2:'#3e3088',r3:'#c0b0f4',gl:'#ffb02e',f0:'#ff4a1e',f1:'#ffa02a',f2:'#fff6c0',cr:'#4ae0ff',ce:'#1a90ff',iris:'#ff5a1e',mouth:'#30103c',in:'#ffc83a'}};
const GREYC={r1:'#8c9cb8',r2:'#5c6c8c',r3:'#c4d2e4',gl:'#a0a8c0',f0:'#8088a0',f1:'#a0a8bc',f2:'#c8cede',cr:'#b0b6c8',ce:'#000000',iris:'#6a7288',mouth:'#3a4058',in:'#50566c'};
const boss=(P,q)=>{const p=Object.assign({y:0,yaw:.42,lean:0,roll:0,L:[-52,34,26],R:[56,38,24],fl:0,open:.25,tail:[-1,.42],len:112,charge:0,ang:.35,t:0,st:null,rx:.38,rz:.16,call:0},q),dead=p.st!==null,c=dead?GREYC:PALC[P],a_=p.t*PI2;
 const W=new THREE.Group();S.add(W);W.position.y=p.y;W.scale.setScalar(1.1);const G=new THREE.Group();G.position.y=46;G.rotation.set(p.lean,p.yaw,p.roll,'YXZ');W.add(G);
 const go=dead?std({color:'#c2c6d2',metalness:.3,roughness:.45}):goldM;
 const hl=(col,x,y,z,s,o,g=W)=>{if(dead)return;const l=S;S=g;spr(halo(col),x,y,z,s,o);S=l};
 const cr=new THREE.MeshPhysicalMaterial({color:c.cr,emissive:c.ce,emissiveIntensity:dead?0:.35,flatShading:true,roughness:.14,clearcoat:1});
 // ذيل المذنّب: ألسنة لهب متراكبة تنساب خلفه
 const [tx,ty]=p.tail,fm=(o)=>new THREE.MeshPhysicalMaterial({vertexColors:true,transparent:true,opacity:o,roughness:.35,emissive:c.f0,emissiveIntensity:dead?0:.5,depthWrite:false});
 const tn=(ox,oy,z,r,L,c0,c1,o,ph)=>{const Q=[];for(let i=0;i<=8;i++){const u=i/8,s=Sn(u*4.4-a_+ph)*9*u;Q.push(V3(ox+tx*L*u-ty*s,46+oy+ty*L*u+tx*s*-1,z-u*6))}const k=tube(W,Q,r,.4,fm(o),36);vcol(k.geometry,(x,y)=>mix(c0,c1,g01(Math.hypot(x-ox,y-46-oy)/L*1.15)));k.castShadow=false};
 const nx=-ty,ny=tx,sc_=dead?.35:1;
 for(const [d,r,l,z] of[[0,31,1.12,-26],[20,17,.92,-22],[-20,17,.9,-22]])tn(nx*d,ny*d,z,r,p.len*l*sc_,c.f0,c.f0,.62,d);
 for(const [d,r,l,z] of[[2,22,.98,-18],[26,11,.72,-16],[-25,11,.7,-16],[13,12,.86,-14],[-13,12,.84,-14]])tn(nx*d,ny*d,z,r,p.len*l*sc_,c.f1,c.f0,.88,d+1);
 for(const [d,r,l] of[[0,13,.74],[17,7,.52],[-16,7,.5]])tn(nx*d,ny*d,-9,r,p.len*l*sc_,c.f2,c.f1,.95,d+2);
 if(!dead)for(let i=0;i<9;i++){const u=((i*.37+p.t)%1)*.72,d=Sn(i*4.1)*34,s=add(ST,litM('#ffc21e','#ff9000',.45),nx*d*(1-u*.4)+tx*(40+u*p.len*.75),46+ny*d*(1-u*.4)+ty*(40+u*p.len*.75),-4+i%3*4,W);s.scale.setScalar(1.6+(1-u)*3.2);s.rotation.z=i+p.t*PI2/5;s.castShadow=false}
 // الجسد: صخرة نجمية بفوهات وشقوق مضيئة
 {const g=new THREE.SphereGeometry(1,200,140),o=g.attributes.position,gw=[],cc=[];const CR=[];for(let i=0;i<30&&CR.length<11;i++){const a=hash(i,3,7)*PI2,b=hash(i,5,7)*1.7-.85,s=Math.sqrt(1-b*b),v_=[Cs(a)*s,b,Sn(a)*s];if(v_[2]>.52&&Math.abs(v_[1])<.62)continue;if(CR.some(k=>Math.hypot(k[0][0]-v_[0],k[0][1]-v_[1],k[0][2]-v_[2])<.5))continue;CR.push([v_,.15+.13*hash(i,9,7)])}
  for(let i=0;i<o.count;i++){const x=o.getX(i),y=o.getY(i),z=o.getZ(i),face=sm(g01((z-.45)*3))*g01(1.5-Math.abs(y)*1.4);let h=1+(fbm(x*1.9+z*1.3+5,y*2.1-z*1.1,3)-.5)*.2*(1-face*.7),d=0;for(const [v_,r] of CR){const q_=Math.hypot(x-v_[0],y-v_[1],z-v_[2])/r;if(q_<1.5){const e=Math.exp(-((q_-1)**2)*26);h+=r*(.2*e-(q_<1?.34*(1-q_*q_)**.7:0));d+=(q_<1?.8*(1-q_**4):0)-e*.5}}
   const ve=g01(1-Math.abs(noise(x*2.3+z*1.7+9,y*2.6-z*1.3+4)-.5)*13)*(1-face)*(1-g01(d));gw.push(ve);cc.push([d,ve,face]);o.setXYZ(i,x*h*37,y*h*36,z*h*35)}
  g.computeVertexNormals();const k=C(c.gl),A=[];gw.forEach(v_=>{const m=dead?0:v_*(1.1+p.charge*1.2);A.push(k.r*m,k.g*m,k.b*m)});g.setAttribute('aGlow',new THREE.Float32BufferAttribute(A,3));
  vcol(g,(x,y,z,i)=>{const [d,ve,f]=cc[i],o_=mix(c.r2,c.r1,g01(.42+y/70+(fbm(x*.05+z*.03,y*.06-z*.03,6)-.45)*1.1));return o_.lerp(C(c.r3),g01(-d)*.7+f*.16).multiplyScalar(1-.5*g01(d)).lerp(C(dead?'#40465c':c.gl),ve*.75)});
  add(g,gm(phy('#fff',{vertexColors:true,roughness:.55,clearcoat:.25})),0,0,0,G)}
 // تاج بلوري ونجمة على الجبين
 for(const [an,l,r,z] of[[0,27,6.4,2],[-.42,21,5.4,0],[.42,21,5.4,0],[-.82,15,4.4,-2],[.82,15,4.4,-2]]){const g=new THREE.Group();g.position.set(Sn(an)*32,Cs(an)*32,z);g.rotation.z=-an;G.add(g);add(new THREE.CylinderGeometry(r,r*.75,l*.62,6),cr,0,l*.2,0,g);add(new THREE.ConeGeometry(r,l*.5,6),cr,0,l*.2+l*.56,0,g)}
 {const m=add(new THREE.TorusGeometry(24,3,14,80),go,0,28,1,G);m.rotation.x=1.571;m.scale.y=.96;const s=add(ST,dead?go:litM('#ffb000','#ff8a00',.35),0,26.5,25.5,G);s.scale.setScalar(8.4);s.rotation.x=-.45}
 // الوجه
 if(!dead)for(const k of[-1,1])eye(G,k*12.6,5,31.2,2.05,.12,c.iris,k*.36);
 else for(const k of[-1,1]){const e=sp(G,k*12.6,5,30.6,9,9,5,std({color:'#fff',roughness:.3}));e.rotation.y=k*.36;const s_=[];for(let i=0;i<=44;i++){const a=i/44*PI2*2.1,r=.5+i/44*6;s_.push(V3(Cs(a*k)*r,Sn(a*k)*r,0))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s_),70,1,7),std({color:'#3c4458'}),k*14.4,5,35.8,G).rotation.y=k*.36}
 for(const k of[-1,1]){const b=sp(G,k*13.4,15.6,33.4,11,3.6,5,phy(c.r2,{roughness:.5}));b.rotation.set(.1,k*.38,dead?-k*.28:k*.36)}
 sp(G,0,-2,37,4.2,3.4,3.6,phy(c.r1,{roughness:.5}));
 {const o=p.open,mw=12.5,mh=2.6+o*8.5;const m=sp(G,0,-13.5-o*2.4,31.2,mw,mh,5.4,std({color:c.mouth,roughness:.7}));m.rotation.x=.3;if(o>.3)sp(G,0,-15.6-o*4.4,33,mw*.68,mh*.5,4.2,new THREE.MeshBasicMaterial({color:c.in,toneMapped:false})).rotation.x=.3;for(const k of[-1,1]){const t=add(new THREE.ConeGeometry(2.6,6,18),phy('#fffdf0'),k*7,-13.4+o*3.4,35.4,G);t.rotation.set(Math.PI+.2,0,0)}}
 // حلقة ذهبية تدور حولها شظايا نجمية
 {const R=new THREE.Group();R.position.y=-7;R.rotation.set(p.rx,0,p.rz);G.add(R);const m=add(new THREE.TorusGeometry(52,2.7,14,120),go,0,0,0,R);m.rotation.x=1.571;m.scale.z=.7;const m2=add(new THREE.TorusGeometry(57.5,1.3,10,120),dead?go:new THREE.MeshBasicMaterial({color:c.gl,toneMapped:false}),0,0,0,R);m2.rotation.x=1.571;m2.castShadow=false;for(let i=0;i<8;i++){const a=i*PI2/8+a_/8,s=add(i%2?ST:stG,i%2?(dead?go:litM('#ffb000','#ff8a00',.35)):phy(c.r1),Cs(a)*54,0,Sn(a)*54,R);s.scale.setScalar(i%2?7:5);s.rotation.set(-p.rx*.6,0,0)}}
 // قبضتان صخريتان طافيتان
 for(const [k,h] of[[-1,p.L],[1,p.R]]){const g=new THREE.Group();g.position.set(h[0],h[1]-46+0,h[2]);g.rotation.set(h[3]||0,0,h[4]||0);G.add(g);const m=phy(c.r1,{roughness:.5}),d=phy(c.r2,{roughness:.5});sp(g,0,0,0,13.5,12.5,12.5,m);for(let i=0;i<4;i++)sp(g,-7.8+i*5.2,3.4-Math.abs(i-1.5)*.9,10.6,3.7,5.6,5.6,i%2?m:d);const th=sp(g,-k*10.6,-3.4,8,4.4,6.6,4.8,m);th.rotation.z=k*.7;
  add(new THREE.TorusGeometry(11.6,3,14,60),go,0,-10,-2,g).rotation.x=1.571;for(let i=0;i<3;i++){const x=add(new THREE.ConeGeometry(3,9,6),cr,(i-1)*7,12.6-Math.abs(i-1)*1.6,2,g);x.rotation.z=-(i-1)*.35}
  if(!dead){const l=S;S=g;for(let i=0;i<3;i++){const y=-16-i*5.4,s=add(new THREE.SphereGeometry(1,20,14),new THREE.MeshBasicMaterial({color:i?c.f1:c.f2,transparent:true,opacity:.9-i*.25,toneMapped:false}),Sn(a_+i+k)*1.6,y,-2,g);s.scale.setScalar(5.6-i*1.6);s.castShadow=false}S=l;hl(c.gl,0,0,-14,56+44*p.call,.35+.4*p.call,g)}}
 hl(c.f1,0,46,-40,190+16*p.charge,.45+.3*p.charge);
 // شحنة قبل حلقة الشظايا، ونيازك صغيرة بين يديه حين يستدعي الوابل
 if(p.charge&&!dead)for(let i=0;i<8;i++){const a=i*PI2/8+a_/8,s=add(ST,litM('#ffb800','#ff9a00',.5),Cs(a)*76,46+Sn(a)*70,26,W);s.scale.setScalar(8);s.rotation.z=a-1.571;hl('#ffdc60',Cs(a)*76,46+Sn(a)*70,20,34,.6)}
 if(p.call&&!dead)for(let i=0;i<3;i++){const a=-.55+i*.55,x=Sn(a)*66+8,y=104+Cs(a)*22+Sn(a_+i*2)*3,s=add(stG,phy(c.r2),x,y,20,W);s.scale.setScalar(6.5);s.rotation.z=i+a_/3;hl('#ffb040',x,y,12,38,.75)}
 if(dead)for(let i=0;i<5;i++){const a=p.st+i*PI2/5,m=add(ST,goldM,Cs(a)*36,98+Sn(a)*5,16+Sn(a)*20,W);m.scale.setScalar(6);m.rotation.y=a*.2}
 return W};
const BP={
 orbit:t=>{const s=Sn(t*PI2),c=Cs(t*PI2);return{t,y:4+c*2.5,roll:s*.04,L:[-56,30+s*4,26],R:[58,34-s*4,24],open:.22}},
 meteors:t=>({t,y:4+Sn(t*PI2)*1.2,lean:-.14,L:[-50,92,18,0,.25],R:[54,96,16,0,-.25],open:.9,call:.85+.15*Sn(t*PI2),tail:[-.96,.12]}),
 burst:t=>({t,y:5,L:[-38,24,44,.5,.5],R:[40,26,44,.5,-.5],open:.55,charge:.8+.2*Sn(t*PI2),roll:.04*Sn(t*PI2),len:98}),
 crash:t=>({t,y:8,yaw:.8,lean:.5,L:[-44,58,20,.3,0],R:[34,26,48,.9,0],open:.75,tail:[-.66,.8],len:128,rx:.1}),
 stun:t=>({t,st:t*PI2/5,y:-7+Sn(t*PI2)*.7,roll:-.1,lean:.12,L:[-58,16,26,0,.5],R:[60,17,26,0,-.5],open:.4,tail:[-.7,.75],len:90,rx:.2,rz:-.2})};
const BCAM=(W,H,AX,AY)=>{const o=new THREE.OrthographicCamera(-AX,W-AX,AY,AY-H,1,2000);o.position.set(0,0,800);o.updateProjectionMatrix();const sh=new THREE.Matrix4().set(1,0,0,0,0,1,-SLOPE,-SLOPE*800,0,0,1,0,0,0,0,1);o.projectionMatrix.multiply(sh);o.projectionMatrixInverse.copy(o.projectionMatrix).invert();return o};
const BN={orbit:8,meteors:4,burst:4,crash:4,stun:8},K=2,W=294,H=272,AX=158,AY=212,cam=BCAM(W,H,AX,AY),cols_=6,tot=Object.values(BN).reduce((a,b)=>a+b),w=W*K,h=H*K,cv=cvs(cols_*w,Math.ceil(tot/cols_)*h),g=cv.getContext('2d'),meta={};g.imageSmoothingQuality='high';let n=0;
for(const nm in BN){meta[nm]=[];for(let i=0;i<BN[nm];i++,n++){while(SP.children.length>4)SP.remove(SP.children[4]);S=SP;seed=5;boss('F',BP[nm](i/BN[nm]));const at=[(n%cols_)*w,(n/cols_|0)*h];g.drawImage(shoot(SP,cam,W*3,H*3),...at,w,h);meta[nm].push(at)}}
return{url:blobURL(cv,.9),meta:{w:W,h:H,ax:AX,ay:AY,K,shadow:58,fr:meta}}};
window.done=true;
