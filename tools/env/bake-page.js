// يبني مشهد البيئة ثلاثي الأبعاد لمرحلة واحدة ويصوّره طبقاتٍ جاهزة للعبة. يشغّله tools/env/bake.js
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
const data=await (await fetch(Q.get('level')||'level.json')).json(), rows=data.rows;
const ren=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(1);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.shadowMap.autoUpdate=false;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;
// كل طبقة مشهد مستقل، و S هو المشهد الذي تُضاف إليه العناصر الآن
const FOGC=C('#a9d8e6'),scene=()=>{const s=new THREE.Scene();s.fog=new THREE.Fog(FOGC,1500,5600);return s};
const SK=scene(),SC=scene(),SM=scene(),SV=scene(),SF=scene(),SP=scene();let S=SF;
const fov=26,D=VH/2/Math.tan(fov*Math.PI/360),UP=95;const cx=CX+VW/2, cy=-(CY+VH/2);
const LW=data.rows[0].length*32,LH=data.rows.length*32+40;
// كاميرا الخلفية: منظور مع إزاحة العدسة، لأي مستطيل من الشاشة
const persp=(x0,x1,y0,y1)=>{const c=new THREE.PerspectiveCamera();c.position.set(cx,cy+UP,D);const n=50,k=n/D;c.projectionMatrix.makePerspective((x0-VW/2)*k,(x1-VW/2)*k,(VH/2-y0-UP)*k,(VH/2-y1-UP)*k,n,9000);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();return c};
// كاميرا الأرض: إسقاط مائل ثابت، فتبقى الزاوية نفسها على طول المرحلة وتتصل القطع بلا فواصل
const SLOPE=.21;
const obliq=(x0,x1,y0,y1)=>{const c=new THREE.OrthographicCamera(x0,x1,-y0,-y1,1,2600);c.position.set(0,0,900);c.updateProjectionMatrix();const sh=new THREE.Matrix4().set(1,0,0,0, 0,1,-SLOPE,-SLOPE*900, 0,0,1,0, 0,0,0,1);c.projectionMatrix.multiply(sh);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();return c};
// الإضاءة
const lights=(S,shadow)=>{S.add(new THREE.HemisphereLight('#d4ecff','#8a9a58',1.75));const mx=shadow?LW/2:cx,my=shadow?-LH/2:cy;
const sun=new THREE.DirectionalLight('#ffe9bf',3.4);sun.position.set(mx+420,my+760,620);sun.target.position.set(mx,my,-60);S.add(sun,sun.target);if(shadow){sun.castShadow=true;sun.shadow.mapSize.set(8192,4096);const w=LW/2+500;Object.assign(sun.shadow.camera,{left:-w,right:w,top:1000,bottom:-1000,near:-1400,far:3600});sun.shadow.bias=-.0006;sun.shadow.normalBias=1.2;sun.shadow.radius=3}
const fill=new THREE.DirectionalLight('#a9d4ff',.7);fill.position.set(mx-700,my+150,500);fill.target=sun.target;S.add(fill)};
for(const s of [SC,SM,SV,SP])lights(s);lights(SF,true);
const std=(o)=>new THREE.MeshStandardMaterial({roughness:.92,...o});
const vcol=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=f(p.getX(i),p.getY(i),p.getZ(i),i);c.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
const M=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
const inst=(g,m,list,cast=true,recv=true)=>{const I=new THREE.InstancedMesh(g,m,list.length);list.forEach((o,i)=>{eu.set(o.rx||0,o.ry||0,o.rz||0);q.setFromEuler(eu);if(o.q)q.copy(o.q);M.compose(v.set(o.x,o.y,o.z),q,sc.set(o.sx||o.s||1,o.sy||o.s||1,o.sz||o.s||1));I.setMatrixAt(i,M);if(o.c)I.setColorAt(i,o.c)});I.castShadow=cast;I.receiveShadow=recv;I.frustumCulled=false;S.add(I);return I};
// السماء
S=SK;
{const c=document.createElement('canvas');c.width=8;c.height=512;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,512);l.addColorStop(0,'#3f9fe0');l.addColorStop(.45,'#8fd3f2');l.addColorStop(.72,'#d8f1f0');l.addColorStop(1,'#f4f3d8');g.fillStyle=l;g.fillRect(0,0,8,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
const m=new THREE.Mesh(new THREE.PlaneGeometry(9000,4600),new THREE.MeshBasicMaterial({map:t,fog:false,toneMapped:false}));m.position.set(cx,cy-600,-6400);S.add(m)}
const soft=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),l=g.createRadialGradient(64,64,0,64,64,64);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const spr=(t,x,y,z,s,o=1,add=true)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,opacity:o,depthWrite:false,fog:false,toneMapped:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.position.set(x,y,z);m.scale.set(s,s,1);S.add(m);return m};
const gl=soft('rgba(255,240,200,1)','rgba(255,240,200,0)');spr(soft('rgba(255,246,214,.95)','rgba(255,240,200,0)'),cx+1700,cy+960,-5900,2300,.75,false);spr(soft('rgba(255,255,246,1)','rgba(255,250,225,0)'),cx+1700,cy+960,-5850,760,1,false);spr(soft('rgba(255,255,250,1)','rgba(255,252,235,0)'),cx+1700,cy+960,-5840,420,1,false);
// غيوم من كرات ناعمة: خمس غيوم متباعدة، تُقصّ كلٌّ منها وحدها
S=SC;
{const g=ico(5),m=new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#b9d8ea',emissiveIntensity:.42,fog:false}),L=[];
for(const [x,y,s] of [[0,0,.8],[1600,0,.62],[3200,0,.9],[4800,0,.55],[6400,0,.72]])for(let i=0;i<26;i++){const a=rr(-1,1),r=(1-a*a*.75)*150*s*rr(.6,1.1);L.push({x:cx+x+a*520*s,y:cy+y+rr(0,1)*r*.75,z:-5600+rr(-120,120),sx:r*1.15,sy:r*.85,sz:r})}inst(g,m,L,false,false)}
S=SF;
// أوراق: معيناتٌ صغيرة بنواظم كروية فتبدو التاج كتلةً ناعمة الإضاءة
const leafG=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0, .55,0,.16, 0,1.1,0, -.55,0,.16],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setIndex([0,1,2,0,2,3]);return g})();
const leaves=[];const Z=new THREE.Vector3(0,0,1),q2=new THREE.Quaternion();
const crown=(x,y,z,r,cols,n,ls)=>{const lobes=[[0,0,0,1]];for(let i=0;i<9;i++){const a=i/9*6.28+rr(0,.5),e=rr(-.35,.75);lobes.push([Math.cos(a)*.72*Math.cos(e),Math.sin(e)*.75,Math.sin(a)*.72*Math.cos(e),rr(.42,.62)])}
 for(let i=0;i<n;i++){const l=R()<.3?[0,0,0,.98]:lobes[(R()*lobes.length)|0];const u=rr(-1,1),t=rr(0,6.283),s=Math.sqrt(1-u*u);const n_=new THREE.Vector3(s*Math.cos(t),u,s*Math.sin(t));const k=rr(.86,1.03)*l[3];const p=new THREE.Vector3(l[0]+n_.x*k,l[1]+n_.y*k*.85,l[2]+n_.z*k);
 if(p.z<-.45)continue;const o=n_.clone().multiplyScalar(.6).add(p.clone().multiplyScalar(.6)).normalize();const qq=new THREE.Quaternion().setFromUnitVectors(Z,o.clone().add(new THREE.Vector3(rr(-.5,.5),rr(-.5,.5),rr(-.5,.5))).normalize()).multiply(q2.setFromAxisAngle(Z,rr(0,6.28)));
 const sh=Math.max(0,Math.min(1,.5+p.y*.42+(k/l[3]-.92)*1.4+rr(-.18,.18)));leaves.push({x:x+p.x*r,y:y+p.y*r,z:z+p.z*r,q:qq,s:ls*rr(.75,1.3),c:mix(cols[0],cols[1],sh)})}};
const cores=[];
const barkT=(()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');const d=g.createImageData(128,256);for(let y=0;y<256;y++)for(let x=0;x<128;x++){const t=fbm(x*.16+Math.sin(y*.03)*1.5,y*.022,3),k=Math.pow(t,1.3)*1.7;d.data.set([150*k+30,104*k+20,68*k+14,255],(y*128+x)*4)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
const barkM=std({map:barkT,bumpMap:barkT,bumpScale:3});
const trunk=(x,y,z,h,r,bend)=>{const cu=new THREE.CatmullRomCurve3([[0,-14,0],[bend*.2,h*.3,0],[bend*.75,h*.65,0],[bend,h,0]].map(a=>new THREE.Vector3(...a)));const g=new THREE.TubeGeometry(cu,28,r,14);const p=g.attributes.position,ce=new THREE.Vector3();for(let i=0;i<p.count;i++){const ring=Math.floor(i/15),t=ring/28;cu.getPointAt(t,ce);const f=(1-.5*t)+Math.pow(1-t,9)*1.5;const a=(i%15)/14*6.283;const k=f*(1+.14*Math.sin(a*5+t*3)*(1-t));v.fromBufferAttribute(p,i).sub(ce).multiplyScalar(k).add(ce);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*2,u.getX(i)*h/120);const m=new THREE.Mesh(g,barkM);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;S.add(m)};
const G1=['#1f5a26','#8fcf3f'],G2=['#1c5a3a','#69bd57'],G3=['#3b6a1f','#b9d948'];
const tree=(x,y,z,h,r,cols,dens=1,ls=4.1)=>{const b=rr(-24,24);trunk(x,y,z,h,r*.105,b);crown(x+b,y+h+r*.35,z,r,cols,15000*dens,ls);cores.push({x:x+b,y:y+h+r*.35,z,sx:r*.84,sy:r*.68,sz:r*.8,c:mix(cols[0],cols[1],.22)})};
// الأرض: كتل التربة
const soilB=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const k=fbm(x*.09,y*.09,1)*255;d.data.set([k,k,k,255],(y*256+x)*4)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
const soilT=(()=>{const n=512,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=fbm(x*.05,y*.05,2),b=fbm(x*.22,y*.22,6),e=hash(x,y,1);let k=150+a*70+b*60+(e-.5)*26;if(b<.34)k-=46;if(b>.66)k+=26;d.data.set([k,k*.985,k*.96,255],(y*n+x)*4)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;return t})();
const soilM=std({vertexColors:true,map:soilT,bumpMap:soilT,bumpScale:4.5}),grassM=std({vertexColors:true,side:THREE.DoubleSide});
const hang=[],stones=[],blades=[],flowers=[],pebbles=[];const DEP=230,FR=26;
const blade=(x,y,z,s,rz=0,t=.5)=>blades.push({x,y,z,sx:s*.8,sy:s,sz:s,ry:rr(-.8,.8),rz,rx:rr(-.2,.25),c:mix('#3f8f2a','#b5e04c',Math.min(1,t*rr(.6,1.3)))});
const grassC=(x,z)=>mix('#4a9a30','#9fd548',Math.min(1,fbm(x*.02,z*.03,5)*1.25));
const island=(x0,x1,top)=>{const w=x1-x0,h=LH+30-top;const g=new THREE.BoxGeometry(w,h,DEP,Math.ceil(w/7),Math.ceil(h/7),12);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),z=p.getZ(i);const d=h/2-Y,wx=X+x0+w/2;const side=Math.min(1,d/30);const n=fbm(wx*.022,Y*.03,z*.02)-.5,s2=fbm(wx*.07,Y*.09,z*.05+9)-.5;
  if(z>DEP/2-1)z+=(n*30+s2*12-Math.max(0,1-d/20)*3)*side; if(Math.abs(X)>w/2-1){X+=Math.sign(X)*((fbm(z*.03,Y*.03,x0)-.62)*16)*side}
  p.setXYZ(i,X,Y,z)}
 g.computeVertexNormals();{const u=g.attributes.uv;for(let i=0;i<p.count;i++){const sd=Math.abs(g.attributes.normal.getX(i))>.75;u.setXY(i,(sd?p.getZ(i):p.getX(i)+x0)/230,p.getY(i)/230)}}vcol(g,(X,Y,z)=>{const d=h/2-Y,wx=X+x0;const band=noise(wx*.012,d*.05+fbm(wx*.01,d*.01)*3,2);const k=fbm(wx*.05,d*.05,z*.03);return mix(mix('#9a6238','#cf955c',k),mix('#74452a','#b57c4c',band),.55).multiplyScalar(1.05-Math.min(.5,d/900))});
 const m=new THREE.Mesh(g,soilM);m.position.set(x0+w/2,-top-h/2,FR-DEP/2);m.castShadow=m.receiveShadow=true;S.add(m);
 // غطاء العشب المتدلي
 const nx=Math.ceil(w/4),prof=[[-DEP,0],[-140,2],[-70,3],[-30,2],[-8,1.5],[3,-1],[8,-7],[8,-15]],vs=[],ix=[];
 for(let i=0;i<=nx;i++){const X=x0-5+(w+10)*i/nx;prof.forEach(([z,y],j)=>{const drip=j>=6?-(fbm(X*.05,1)*22+Math.pow(noise(X*.13,4),2)*16)*(j-5)/2:0;const bump=j<5&&j>0?(fbm(X*.02,z*.03)-.4)*5:0;const e=Math.min(1,Math.min(i,nx-i)/2);vs.push(X,-top+ (y+bump+drip*.9)*(j<5?1:1)-(1-e)*5,FR+z+(j>4?fbm(X*.04,8)*5:0))})}
 for(let i=0;i<nx;i++)for(let j=0;j<7;j++){const a=i*8+j;ix.push(a,a+1,a+8,a+1,a+9,a+8)}
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));gg.setIndex(ix);gg.computeVertexNormals();vcol(gg,(X,Y,z)=>grassC(X,z).multiplyScalar(Y<-top-10?.78:1));const gm=new THREE.Mesh(gg,grassM);gm.castShadow=gm.receiveShadow=true;S.add(gm);
 for(const sd of [-1,1]){const XE=sd<0?x0:x1,vs2=[],ix2=[],nz=58;for(let i=0;i<=nz;i++){const z=FR+6-(DEP)*i/nz,dr=16+fbm(z*.05,XE)*26;[[-9,1],[0,1.5],[7,-3],[11,-11],[10,-dr]].forEach(([dx,y])=>vs2.push(XE+sd*dx,-top+y,z))}for(let i=0;i<nz;i++)for(let j=0;j<4;j++){const a=i*5+j;ix2.push(a,a+1,a+5,a+1,a+6,a+5)}const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(vs2,3));g2.setIndex(ix2);g2.computeVertexNormals();vcol(g2,(X,Y,z)=>grassC(X,z).multiplyScalar(Y<-top-9?.8:1));const m2=new THREE.Mesh(g2,grassM);m2.castShadow=m2.receiveShadow=true;S.add(m2);
  for(let i=0;i<420;i++)hang.push({x:XE+sd*11,y:-top-rr(0,12),z:FR+6-R()*DEP,sx:9,sy:rr(12,26),sz:9,ry:sd*1.57,rz:rr(-.2,.2),c:mix('#3f9128','#a6db4a',R())})}
 for(let i=0;i<w*2.6;i++){const z=FR+5-Math.pow(R(),1.7)*170;blade(rr(x0,x1),-top,z,rr(5,11)*(z>FR-26?.75:1.1),rr(-.3,.3),.75)}
 for(let i=0;i<w*2.2;i++){const X=rr(x0-4,x1+4);hang.push({x:X,y:-top-rr(1,13),z:FR+7+rr(0,5),sx:rr(6,10),sy:rr(10,24),sz:9,rz:rr(-.25,.25),c:mix('#3f9128','#a6db4a',R())})}
 for(let i=0;i<w*h/3000;i++){const s=Math.pow(R(),2)*15+4;stones.push({x:rr(x0+14,x1-14),y:-top-rr(48,h-20),z:FR+rr(-4,3),sx:s*rr(1,1.5),sy:s*rr(.7,1),sz:s*.7,rz:rr(-.6,.6),ry:rr(0,6),c:mix('#8d8378','#cabfae',R())})}
 for(let i=0;i<w/24;i++){const z=FR-rr(8,120);flowers.push([rr(x0+8,x1-8),-top,z,R()])}
 for(let i=0;i<w/40;i++){const s=rr(2.5,7);pebbles.push({x:rr(x0+8,x1-8),y:-top+1,z:FR-rr(2,130),sx:s*1.3,sy:s*.7,sz:s,ry:rr(0,6),c:mix('#9a9287','#d6cdbd',R())})}
};
const T=data.T,cols=rows[0].length,topOf=x=>{for(let y=0;y<30;y++)if(rows[y][x]===T.SOLID)return y;return -1};
const runs=[];for(let x=0;x<cols;){const t=topOf(x);let e=x;while(e<cols&&topOf(e)===t)e++;if(t>=0)runs.push([x,e,t]);x=e}
const near=()=>true;
for(const [a,b,t] of runs)if(near(a*32,b*32))island(a*32-(a===0?120:0),b*32+(b>=cols-2?120:0),t*32);
// منصات خشبية بأطراف جذوع وطحالب
{const rope=std({color:'#c9a46a'});for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.PLATFORM&&rows[y][x-1]!==T.PLATFORM&&near(x*32,x*32+200)){let e=x;while(rows[y][e]===T.PLATFORM)e++;const w=(e-x)*32,X0=x*32,Y=-y*32;
 if(e-x===1){const g=new THREE.CylinderGeometry(17,14,19,30,3),m=new THREE.Mesh(g,[barkM,std({color:'#e9c48c'}),barkM]);m.position.set(X0+16,Y-9.5,0);m.castShadow=m.receiveShadow=true;S.add(m);for(const q of [5,9.5,14]){const o=new THREE.Mesh(new THREE.TorusGeometry(q,.55,6,36),std({color:'#b07d48'}));o.rotation.x=Math.PI/2;o.position.set(X0+16,Y+.2,0);S.add(o)}for(let i=0;i<26;i++){const a=rr(0,6.28);hang.push({x:X0+16+Math.cos(a)*16,y:Y-1,z:Math.abs(Math.sin(a))*17,sx:6,sy:rr(5,13),sz:5,rz:rr(-.2,.2),c:mix('#3c8a28','#8ecb3e',R())})}continue}
 for(let k=0;k<4;k++){const g=new THREE.CylinderGeometry(9,9,w+rr(-3,8),14,24);const p=g.attributes.position;for(let i=0;i<p.count;i++){const f=1+(fbm(p.getY(i)*.05,p.getX(i)*.2,k*7)-.5)*.35;p.setX(i,p.getX(i)*f*(p.getX(i)>0?.9:1));p.setZ(i,p.getZ(i)*f)}g.rotateZ(Math.PI/2);g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2,u.getY(i)*w/90);
  const m=new THREE.Mesh(g,[barkM,std({color:'#e2b67c'}),std({color:'#e2b67c'})]);m.position.set(X0+w/2+rr(-2,2),Y-9,20-k*17);m.castShadow=m.receiveShadow=true;S.add(m)}
 for(const s of [.16,.84]){const g=new THREE.TorusGeometry(11.5,2,8,20);for(let k=0;k<4;k++){const m=new THREE.Mesh(g,rope);m.position.set(X0+w*s,Y-9,20-k*17);m.rotation.y=Math.PI/2;m.castShadow=true;S.add(m)}}
 for(let i=0;i<w*.9;i++)blade(X0+rr(0,w),Y-1,rr(-34,24),rr(3,6.5),rr(-.4,.4),.6);
 for(let i=0;i<w*.5;i++){const h=rr(6,17);hang.push({x:X0+rr(2,w-2),y:Y-9,z:29,sx:6,sy:h,sz:5,rz:rr(-.2,.2),c:mix('#3c8a28','#8ecb3e',R())})}}}
// أشجار قريبة خلف مستوى اللعب
for(const [a,b,t] of runs){if(!near(a*32,b*32))continue;for(let X=a*32+rr(50,90)-(a===0?90:0);X<b*32-20;X+=rr(210,330))tree(X,-t*32,-rr(100,150),rr(130,190),rr(78,112),[G1,G3,G2][(R()*3)|0]);
 for(let X=a*32;X<b*32;X+=rr(60,140)){const r=rr(20,36),z=-rr(70,150);crown(X,-t*32+r*.4,z,r,R()<.5?G2:G1,2600,3.1);cores.push({x:X,y:-t*32+r*.35,z,sx:r*.85,sy:r*.7,sz:r*.8,c:C('#2f7030')})}}
S=SV;
// الوادي: ماء وتلال وغابة بعيدة
const base=-704-300;
{const g=new THREE.PlaneGeometry(9000,5200,300,170);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i)+cx,z=p.getZ(i)-2900;const d=Math.max(0,(-z-420)/2600),riv=Math.abs(X-cx-60-Math.sin(z*.0021)*260);const bank=Math.min(1,Math.max(0,(riv-130-90*noise(z*.004,2))/330));p.setXYZ(i,X,base-40+bank*(70+330*fbm(X*.0016,z*.0016,3)*(.5+d))+Math.min(1,d)*300*bank*fbm(X*.0009+4,z*.0008),z)}
 g.computeVertexNormals();vcol(g,(X,Y,z)=>mix('#4f9a3c','#a9d65a',fbm(X*.004,z*.004,8)*1.2));const m=new THREE.Mesh(g,std({vertexColors:true}));S.add(m);
 const ray=(X,z)=>{const ii=Math.round((X-cx+4500)/9000*300),jj=Math.round((z+2900+2600)/5200*170);return p.getY(Math.min(170,Math.max(0,jj))*301+Math.min(300,Math.max(0,ii)))};
 const wt=new THREE.Mesh(new THREE.PlaneGeometry(9000,5200),new THREE.MeshStandardMaterial({color:'#2fa6c4',roughness:.22,metalness:.05,emissive:'#0f7f9c',emissiveIntensity:.3,bumpMap:soilB,bumpScale:2}));wt.rotation.x=-Math.PI/2;wt.position.set(cx,base-14,-2700);S.add(wt);
 const far=[],ft=[];const cg=ico(9);{const pp=cg.attributes.position;for(let i=0;i<pp.count;i++){v.fromBufferAttribute(pp,i);v.multiplyScalar(.78+.5*fbm(v.x*2.4+9,v.y*2.4+9,v.z*2.4+9));pp.setXYZ(i,v.x,v.y,v.z)}cg.computeVertexNormals()}
 for(let i=0;i<4200;i++){const z=-380-Math.pow(R(),1.4)*3300,X=cx+rr(-1,1)*(700-z*.62),y=ray(X,z);if(y<base+22)continue;const s=rr(24,44);const col=mix(R()<.5?'#2f7d34':'#4d9a3a',R()<.12?'#e0c24a':'#9ccf4c',R()*.75);for(let k=0;k<3;k++)far.push({x:X+rr(-.5,.5)*s,y:y+s*(1.05+k*.34),z:z+rr(-.4,.4)*s,sx:s*(1-.22*k),sy:s*(.9-.12*k),sz:s*(1-.22*k),ry:rr(0,6),c:col.clone().multiplyScalar(.86+k*.12)});ft.push({x:X,y:y+s*.4,z,sx:s*.1,sy:s*.7,sz:s*.1})}
 inst(cg,std({}),far,false,false);inst(new THREE.CylinderGeometry(1,1.5,2,7),std({color:'#7a5233'}),ft,false,false);
 // جبال بعيدة
 for(const [z,h,c1,c2] of [[-5000,900,'#5fae9c','#5a94b8'],[-5450,1250,'#7fb9d6','#7aa6d8']]){const gg=new THREE.PlaneGeometry(9500,h*1.6,220,40);const p2=gg.attributes.position;for(let i=0;i<p2.count;i++){const t=(p2.getY(i)/(h*1.6)+.5)*1.9-.9,X=p2.getX(i);const H=h*(.18+1.15*Math.pow(fbm(X*.0012+z,2),1.35));p2.setXYZ(i,X,t<0?t*1500:t*H,(fbm(X*.004,t*4,3)-.5)*420*(1-Math.abs(t)))}gg.computeVertexNormals();vcol(gg,(X,Y)=>mix(c1,c2,Math.max(0,Math.min(1,Y/h*1.5))).lerp(C('#f4fbff'),.8*Math.max(0,Math.min(1,(Y/h-.56-.22*(noise(X*.012,3)-.5))*9))).lerp(C('#a5cfe0'),.95*Math.max(0,Math.min(1,1-(Y/h-.02)/.42))));const m2=new THREE.Mesh(gg,new THREE.MeshLambertMaterial({vertexColors:true,fog:false,toneMapped:false,side:THREE.DoubleSide,color:'#a9b2bb',emissive:'#6f9fc4',emissiveIntensity:.42}));m2.position.set(cx,cy-260,z);SM.add(m2)}
}
// ضباب خفيف بين الطبقات
{const t=soft('rgba(235,250,250,.55)','rgba(235,250,250,0)');for(let i=0;i<14;i++){const s=spr(t,cx+rr(-1500,1500),base+rr(80,320),-rr(700,2400),1,.55,false);s.scale.set(rr(900,1700),rr(200,380),1)}}
S=SF;
// زهور وفطر
{const pet=new THREE.SphereGeometry(1,10,8);const P=[],Ce=[],St=[],Cap=[],Dot=[];const pc=['#ffffff','#ff8fb3','#ffd84a','#b99cff'];for(const [x,y,z,k] of flowers){if(k<.16){const s=rr(5,9);St.push({x,y:y+s*.6,z,sx:s*.32,sy:s*.7,sz:s*.32,c:C('#fff3df')});Cap.push({x,y:y+s*1.2,z,sx:s,sy:s*.68,sz:s,c:C('#e2432f')});for(let i=0;i<6;i++){const a=i*1.05,u=i%2?.35:.7;const e=Math.sqrt(1-u*u);Dot.push({x:x+Math.cos(a)*e*s,y:y+s*1.2+u*s*.68,z:z+Math.sin(a)*e*s,s:s*.15,c:C('#fff')})}continue}
 const h=rr(9,16),c=C(pc[(R()*4)|0]),s=rr(2,2.9);St.push({x,y:y+h/2,z,sx:.7,sy:h/2,sz:.7,c:C('#4f9a30')});for(let i=0;i<5;i++){const a=i*1.257;P.push({x:x+Math.cos(a)*s*.95,y:y+h+Math.sin(a)*s*.95,z:z+1,sx:s*.75,sy:s*.75,sz:s*.4,c})}Ce.push({x,y:y+h,z:z+1.7,s:s*.55,c:C('#ffb52e')})}
 const cap=new THREE.SphereGeometry(1,20,12,0,6.3,0,1.75);inst(pet,std({roughness:.6}),P);inst(pet,std({}),Ce);inst(new THREE.CylinderGeometry(1,1.15,2,8),std({}),St);if(Cap.length){inst(cap,std({roughness:.35,side:THREE.DoubleSide}),Cap);inst(pet,std({}),Dot)}}
const stG=ico(6);{const p=stG.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(.8+.42*fbm(v.x*1.4+5,v.y*1.4+5,v.z*1.4+5));p.setXYZ(i,v.x,v.y,v.z)}stG.computeVertexNormals()}
inst(stG,std({roughness:.8}),stones);inst(stG,std({roughness:.8}),pebbles);
const coreM=new THREE.MeshLambertMaterial({color:'#fff'});inst(stG,coreM,cores);
const lm=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,color:'#fff',emissive:'#3a6a18',emissiveIntensity:.32});lm.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
inst(leafG,lm,leaves);
const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([-.14,0,0,.14,0,0,-.1,.55,.05,.1,.55,.05,0,1.15,.24],3));bg.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,.35,0,1,.35,0,1,.35,0,1,.35,0,1,.35],3));bg.setIndex([0,1,2,1,3,2,2,3,4]);const bm=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,color:'#fff'});bm.onBeforeCompile=lm.onBeforeCompile;inst(bg,bm,blades,false,true);const hg=bg.clone();{const p=hg.attributes.position,n=hg.attributes.normal;for(let i=0;i<p.count;i++){p.setY(i,-p.getY(i));n.setXYZ(i,0,.45,.9)}}inst(hg,bm,hang,false,true);
// ===== التصدير =====
const blobURL=(c,q)=>c.toDataURL('image/webp',q);
const shoot=(sc,cam,w,h)=>{ren.setSize(w,h);ren.setClearColor(0,0);ren.clear();ren.render(sc,cam);return ren.domElement};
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
window.bakeSprites=()=>{const cv=document.createElement('canvas');cv.width=2048;cv.height=2600;const g=cv.getContext('2d');let X=0,Y=0,RH=0;const meta={};const K=3;
 const put=(name,w,h,ax,ay,frames,make,cam)=>{const fr=[];for(let f=0;f<frames;f++){while(SP.children.length>4)SP.remove(SP.children[4]);S=SP;make(f/frames,f);const c=cam||(()=>{const o=new THREE.OrthographicCamera(-ax,w-ax,ay,ay-h,1,2000);o.position.set(0,0,800);o.updateProjectionMatrix();const sh=new THREE.Matrix4().set(1,0,0,0,0,1,-SLOPE,-SLOPE*800,0,0,1,0,0,0,0,1);o.projectionMatrix.multiply(sh);o.projectionMatrixInverse.copy(o.projectionMatrix).invert();return o})();
   const W=Math.round(w*K),H=Math.round(h*K);if(X+W>cv.width){X=0;Y+=RH+2;RH=0}g.drawImage(shoot(SP,c,W,H),X,Y);fr.push([X,Y]);X+=W+2;RH=Math.max(RH,H)}meta[name]={w,h,ax,ay,fr}};
 const add=(geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);SP.add(m);return m};
 // جوهرة بأوجه مضيئة تدور
 const oc=new THREE.OctahedronGeometry(1,0),gt=soft('rgba(90,240,240,.75)','rgba(90,240,240,0)'),wt=soft('rgba(255,255,255,1)','rgba(255,255,255,0)');
 const cA=C('#0869a8'),cB=C('#35dfe6'),cW=C('#e8fffe');
 put('crystal',52,52,26,26,12,(t)=>{const a=t*Math.PI/2+.2,col=[];const e=new THREE.Euler(.12,a,.1),n=new THREE.Vector3(),L=new THREE.Vector3(.45,.6,.66);const nr=oc.attributes.normal;for(let i=0;i<24;i++){n.fromBufferAttribute(nr,i).applyEuler(e);const d=Math.max(0,n.dot(L)*.5+.5);const k=cA.clone().lerp(cB,Math.min(1,d*1.05)).lerp(cW,Math.max(0,d-.86)*3.4);col.push(k.r,k.g,k.b)}const g2=oc.clone();g2.setAttribute('color',new THREE.Float32BufferAttribute(col,3));spr(gt,0,0,-30,50,.6,false);const m=add(g2,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false}));m.scale.set(8,12.5,8);m.rotation.copy(e);spr(wt,-3,5,30,8,.85,false)});
 // مفتاح ذهبي
 const gm=new THREE.MeshStandardMaterial({color:'#ffc93a',metalness:.35,roughness:.3,emissive:'#a86400',emissiveIntensity:.45}),kt=soft('rgba(255,226,130,.7)','rgba(255,226,130,0)');
 put('key',76,76,38,38,12,(t)=>{spr(kt,0,0,-40,74,.7,false);const G=new THREE.Group();G.add(new THREE.Mesh(new THREE.TorusGeometry(7.4,2.7,14,30),gm));const s=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,22,14),gm);s.position.y=-17.5;G.add(s);for(const y of[-22,-27.5]){const b=new THREE.Mesh(new THREE.BoxGeometry(8,3.4,3.6),gm);b.position.set(4.6,y,0);G.add(b)}G.position.y=10;G.rotation.set(0,Math.sin(t*6.283)*.75,-.3);S.add(G)});
 // أعلام نقاط الحفظ
 for(const [nm,c] of [['flagOff','#ff6a4d'],['flagOn','#3fcf6d']])put(nm,54,84,9,76,10,(t)=>{add(new THREE.CylinderGeometry(2.1,2.8,70,12),barkM,0,34,0);add(new THREE.SphereGeometry(3.6,16,12),gm,0,71,0);const f=new THREE.PlaneGeometry(36,22,20,6),p=f.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+18;p.setXYZ(i,x,p.getY(i)+Math.sin(x*.16-t*6.283)*1.6*x/36,Math.sin(x*.2-t*6.283)*6*x/36)}f.computeVertexNormals();add(f,std({color:c,side:THREE.DoubleSide,roughness:.7}),1.5,55,0)});
 // فطر النطّ
 put('spring',60,44,30,36,1,()=>{add(new THREE.CylinderGeometry(8,11,18,20),std({color:'#fff0d8'}),0,9,0);const b=add(new THREE.SphereGeometry(1,36,20,0,6.3,0,1.7),std({color:'#e2432f',roughness:.35,side:THREE.DoubleSide}),0,15,0);b.scale.set(23,16,20);for(const [u,a,s] of [[.95,0,5],[.62,.9,4],[.62,-.75,3.6],[.3,1.35,3],[.3,-1.3,3.2],[.42,.1,3.6]]){const e=Math.sqrt(1-u*u),d=add(new THREE.SphereGeometry(1,14,10),std({color:'#fffaf0'}),Math.sin(a)*e*23,15+u*16,Math.cos(a)*e*20);d.scale.set(s,s*.8,1.6)}});
 // صندوق خشبي
 put('box',40,44,5,36,1,()=>{const w1=std({map:barkT,color:'#ffe2b0',emissive:'#7a5228',emissiveIntensity:.35}),w2=std({map:barkT,color:'#ffd08a',emissive:'#a8703a',emissiveIntensity:.4});add(new THREE.BoxGeometry(28,28,26),w1,15,15,-2);for(const y of[2.6,27.4])add(new THREE.BoxGeometry(31,5,30),w2,15,y,-2);for(const x of[2,28])add(new THREE.BoxGeometry(5,30,30.5),w2,x,15,-2);const d=add(new THREE.BoxGeometry(34,4.4,2),w2,15,15,12.4);d.rotation.z=.78});
 // قوس الهدف من الحجارة والزهور: ساقان ونصف دائرة
 put('goal',120,128,60,118,1,()=>{const pts=[];for(let i=0;i<5;i++)pts.push([-39,5+i*13.5,0],[39,5+i*13.5,0]);for(let i=0;i<=10;i++){const a=i/10*Math.PI;pts.push([Math.cos(a)*39,66+Math.sin(a)*36,a])}
  pts.forEach(([x,y,a],i)=>{const k=1+.13*Math.sin(i*5);const m=add(stG,std({color:mix('#8f8778','#d3cab6',(i*7%5)/5),roughness:.85}),x,y,0);m.scale.set(10.5*k,9.2*k,11);m.rotation.set(i,0,a+Math.sin(i*3)*.3)});
  leaves.length=0;for(let i=0;i<11;i++){const a=.1+i/10*2.94;crown(Math.cos(a)*42,66+Math.sin(a)*39,3,8+3*Math.sin(i*3),G1,170,2.6)}crown(-43,6,6,14,G2,520,2.8);crown(44,5,6,13,G1,520,2.8);inst(leafG,lm,leaves,false,false);
  for(let i=0;i<9;i++){const a=.25+i/8*2.65,x=Math.cos(a)*43,y=66+Math.sin(a)*39,c=['#ffffff','#ff8fb3','#ffd84a'][i%3];for(let j=0;j<5;j++){const b=j*1.257;const m=add(new THREE.SphereGeometry(1,10,8),std({color:c}),x+Math.cos(b)*3,y+Math.sin(b)*3,14);m.scale.set(2.3,2.3,1.2)}add(new THREE.SphereGeometry(1.7,10,8),std({color:'#ffb52e'}),x,y,15.4)}});
 // بلاطة ضغط حجرية
 for(const [nm,up,c] of [['plateOff',9,'#ffc93a'],['plateOn',4,'#4ae08a']])put(nm,44,26,6,18,1,()=>{const b=add(new THREE.BoxGeometry(32,4,24),std({color:'#8d8677'}),16,2,-2);b.receiveShadow=true;add(new THREE.BoxGeometry(26,up,18),std({color:'#cfc6b3'}),16,up/2+1,-2);add(new THREE.BoxGeometry(18,.8,10),std({color:c,emissive:c,emissiveIntensity:.35}),16,up+1.4,-2)});
 // بوابات خشبية بكل مقاس موجود في المرحلة؛ العريضة لها قفل
 for(const [gw,gh] of data.gates)put('gate'+gw+'x'+gh,gw*32+16,gh*32+26,8,gh*32+18,1,()=>{const w=gw*32,h=gh*32,n=gw*2;for(let i=0;i<n;i++){const hh=h+((i*5)%3)*3;add(new THREE.CylinderGeometry(w/n/2,w/n/2*1.05,hh,16,6),barkM,w*(i+.5)/n,hh/2,0);add(new THREE.ConeGeometry(w/n/2*1.02,12,16),std({color:'#d9a76a'}),w*(i+.5)/n,hh+6,0)}for(const f of[.25,.75])add(new THREE.BoxGeometry(w+5,8,5),std({color:'#aab3bc',metalness:.3,roughness:.4}),w/2,h*f,w/n/2);if(gw>1){const lk=add(new THREE.CylinderGeometry(9,9,5,24),gm,w/2,h*.42,w/n/2+4);lk.rotation.x=Math.PI/2;add(new THREE.BoxGeometry(3.4,8,2),std({color:'#3a2a18'}),w/2,h*.41,w/n/2+7.4)}});
 S=SF;const o=document.createElement('canvas');o.width=cv.width;o.height=Y+RH;o.getContext('2d').drawImage(cv,0,0);
 // الغيوم: كل غيمة في صورتها داخل ورقة واحدة
 const cl=[];const kk=1169/6769;const cc=document.createElement('canvas');cc.width=560;cc.height=700;const cgx=cc.getContext('2d');let yy=0;[.8,.62,.9,.55,.72].forEach((s,i)=>{const sx=VW/2+1600*i*D/(D+5600),sy=VH/2-UP+UP*D/(D+5600);const w=Math.round(230*s+20),h=Math.round(80*s+34);const im=shoot(SC,persp(sx-w/2,sx+w/2,sy-h+22,sy+22),w*2,h*2);cgx.drawImage(im,0,yy);cl.push({y:yy,w,h});yy+=h*2+2});const c2=document.createElement('canvas');c2.width=560;c2.height=yy;c2.getContext('2d').drawImage(cc,0,0);
 return{url:blobURL(o,.9),K,meta,clouds:{url:blobURL(c2,.88),list:cl}}};
window.done=true;
