// يبني مشاهد عالم البراكين ويصوّرها طبقاتٍ جاهزة للعبة. يشغّله tools/env/bake.js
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
 day:{leaf:['#b02c80','#d8468c','#ffa8bc'],disc:'rgba(255,255,246,1)',sky:['#2a78c4','#6fb8dc','#f6dcc0','#ffc890'],sun:['#ffe0b0',2.8],hemi:['#cfdcff','#b06a58',.85],fog:'#d9a8a0',glow:['rgba(255,240,205,.95)','rgba(255,214,160,0)'],cl:['#fff0e4','#e8b8a8'],mist:['rgba(255,214,180,.55)','rgba(255,200,160,0)'],rock:['#8a6a8c','#57406c'],haze:.42},
 gold:{leaf:['#a02478','#d03c80','#ff9cac'],disc:'rgba(255,240,190,1)',sky:['#4b3a94','#b45a9e','#ff8f6c','#ffd28e'],sun:['#ffb880',3],hemi:['#ffc4c8','#8c4a70',.9],fog:'#d87f80',glow:['rgba(255,226,170,1)','rgba(255,150,110,0)'],cl:['#ffc6b0','#c46a90'],mist:['rgba(255,176,130,.55)','rgba(255,150,110,0)'],rock:['#7a4a78','#4c2f60'],haze:.4},
 eve:{leaf:['#7c1f88','#b8328e','#ff86b4'],disc:'rgba(240,238,255,1)',sky:['#0d0b34','#2a1a5c','#6c2c74','#d8583c'],sun:['#b4a8ff',1.5],hemi:['#8f86f0','#8a3040',.95],fog:'#5c2c64',glow:['rgba(220,210,255,.4)','rgba(170,150,255,0)'],cl:['#5c4294','#3a2468'],mist:['rgba(255,110,60,.42)','rgba(255,90,50,0)'],rock:['#4c3a78','#2c2050'],haze:.3},
 storm:{leaf:['#6c2068','#a03074','#e8708c'],disc:'rgba(255,170,100,.9)',sky:['#33203f','#6c3550','#b8553f','#f09a50'],sun:['#ffc09a',1.9],hemi:['#e0a0a8','#8a3a3a',.95],fog:'#94504c',glow:['rgba(255,170,110,.5)','rgba(255,130,80,0)'],cl:['#6e4a60','#3c2438'],mist:['rgba(230,130,90,.6)','rgba(200,100,80,0)'],rock:['#5e3f5e','#38243e'],haze:.42}}[Q.get('theme')||'day'];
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
const fill=new THREE.DirectionalLight('#c9a4ff',.75);fill.position.set(mx-700,my+150,500);fill.target=sun.target;S.add(fill)};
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
const gl=soft('rgba(255,240,200,1)','rgba(255,240,200,0)');spr(soft(...TH.glow),cx+1700,cy+960,-5900,2300,.75,false);spr(soft(TH.disc,'rgba(255,250,225,0)'),cx+1700,cy+960,-5850,760,1,false);spr(soft(TH.disc,'rgba(255,252,235,0)'),cx+1700,cy+960,-5840,420,1,false);
// غيوم من كرات ناعمة: خمس غيوم متباعدة، تُقصّ كلٌّ منها وحدها
S=SC;
{const g=ico(5),m=new THREE.MeshLambertMaterial({color:TH.cl[0],emissive:TH.cl[1],emissiveIntensity:.42,fog:false}),L=[];
for(const [x,y,s] of [[0,0,.8],[1600,0,.62],[3200,0,.9],[4800,0,.55],[6400,0,.72]])for(let i=0;i<26;i++){const a=rr(-1,1),r=(1-a*a*.75)*150*s*rr(.6,1.1);L.push({x:cx+x+a*520*s,y:cy+y+rr(0,1)*r*.75,z:-5600+rr(-120,120),sx:r*1.15,sy:r*.85,sz:r})}inst(g,m,L,false,false)}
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
// انعكاس السماء ووهج الحمم
{const e=new THREE.Scene(),g=new THREE.SphereGeometry(50,48,32);vcol(g,(x,y)=>{const k=y/50;return k>.05?mix(TH.sky[2],TH.sky[0],g01(k*1.3)):mix('#ffb070','#7a2c30',g01(-k*1.6))});e.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));for(const [x,y,z,s] of[[26,30,22,9],[-30,14,24,6]]){const m=new THREE.Mesh(new THREE.SphereGeometry(s,20,14),new THREE.MeshBasicMaterial({color:C(TH.sun[0]).multiplyScalar(5)}));m.position.set(x,y,z);e.add(m)}const t=new THREE.PMREMGenerator(ren).fromScene(e,.02).texture;for(const s of[SF,SV,SM,SP])s.environment=t,s.environmentIntensity=NIGHT?.4:.5}const cell=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=9,b=9,ci=0,cj=0,dx=0,dy=0;for(let k=-1;k<2;k++)for(let l=-1;l<2;l++){const X=i+k+.15+.7*hash(i+k,j+l,3)-x,Y=j+l+.15+.7*hash(i+k,j+l,8)-y,d=Math.hypot(X,Y);if(d<a){b=a;a=d;ci=i+k;cj=j+l;dx=-X;dy=-Y}else if(d<b)b=d}return{e:b-a,i:ci,j:cj,dx,dy}};
const wdT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),d=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const k=165+fbm(x*.22+Math.sin(y*.05)*1.2,y*.03,3)*120;d.data.set([k,k*.98,k*.95,255],(y*128+x)*4)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;return t})();
const wood=(c)=>std({color:c,map:wdT,bumpMap:wdT,bumpScale:1.2,roughness:.75});
S=SF;const runs=[];for(let x=0;x<cols;){const t=topOf(x);let e=x;while(e<cols&&topOf(e)===t)e++;if(t>=0)runs.push([x,e,t]);x=e}
const eye=(G,x,y,z,s,look=.35,iris='#1c1420',ry=0)=>{const E=new THREE.Group();E.position.set(x,y,z);E.rotation.y=ry;G.add(E);const w=add(new THREE.SphereGeometry(4.3*s,28,20),std({color:'#fff',roughness:.25}),0,0,0,E);w.scale.z=.65;add(new THREE.SphereGeometry(2.9*s,24,18),std({color:iris,roughness:.2}),look*3*s,-.2*s,1.2*s,E).scale.z=.75;add(new THREE.SphereGeometry(1.8*s,22,16),std({color:'#12101c',roughness:.15}),look*3.3*s,-.2*s,2.3*s,E).scale.z=.75;add(new THREE.SphereGeometry(.85*s,10,8),new THREE.MeshBasicMaterial({color:'#fff'}),look*3.2*s+.9*s,1*s,3.4*s,E)};
const sp=(G,x,y,z,a,b,c,m)=>{const k=add(new THREE.SphereGeometry(1,44,30),m,x,y,z,G);k.scale.set(a,b,c);return k};
const shoot=(sc,cam,w,h)=>{ren.setSize(w,h);ren.setClearColor(0,0);ren.clear();ren.render(sc,cam);return ren.domElement};
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// مادة تتوهج بحسب سمة لكل رأس
const gm=(m)=>{m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 aGlow;varying vec3 vGlo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGlo=aGlow;');s.fragmentShader='varying vec3 vGlo;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(m.emissiveMap?'totalEmissiveRadiance*=vGlo;':'totalEmissiveRadiance+=vGlo;'))};return m};
const gcol=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=f(p.getX(i),p.getY(i),p.getZ(i),i);if(typeof k==='number')c.set([k,k,k],i*3);else c.set([k.r,k.g,k.b],i*3)}g.setAttribute('aGlow',new THREE.BufferAttribute(c,3));return g};
const LC=(t)=>t<.5?mix('#c02408','#ff7414',t*2):mix('#ff7414','#ffe070',t*2-1);
const BLK=C('#000');
// أعمدة بازلت دورية: الشكل والنقش من الدالة نفسها فيتطابقان
const PX=8,PY=4,CW=46,CH=120,mod=(a,b)=>((a%b)+b)%b;
const bas=(wx,wy)=>{const x=wx/CW+Math.sin(wy/(CH*PY)*6.283*3)*.13,y=wy/CH+Math.sin(wx/(CW*PX)*6.283*2)*.22;const i=Math.floor(x),j=Math.floor(y);let a=9,b=9,ci=0,cj=0,dx=0,dy=0;for(let k=-1;k<2;k++)for(let l=-1;l<2;l++){const I=i+k,J=j+l,mi=mod(I,PX),mj=mod(J,PY),X=I+.22+.56*hash(mi,mj,3)-x,Y=J+.15+.7*hash(mi,mj,8)-y,d=Math.hypot(X,Y*.8);if(d<a){b=a;a=d;ci=mi;cj=mj;dx=-X;dy=-Y}else if(d<b)b=d}return{e:b-a,i:ci,j:cj,dx,dy}};
const [basT,basE]=(()=>{const n=1024,mk=()=>{const c=document.createElement('canvas');c.width=c.height=n;return c},c1=mk(),c2=mk(),g1=c1.getContext('2d'),g2=c2.getContext('2d'),d1=g1.createImageData(n,n),d2=g2.createImageData(n,n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const wx=x/n*CW*PX,wy=y/n*CH*PY,q=bas(wx,wy),h=hash(q.i,q.j,2),s=fbm(x*.05,y*.018,2),f=fbm(x*.16,y*.16,5);let k=150+h*44+(s-.45)*90+(f-.45)*46;const ed=g01(q.e/.09);k*=.42+.58*ed;if(q.e>.09&&q.e<.17)k+=26;const o=(y*n+x)*4;d1.data.set([k,k*.97,k,255],o);const w=.03+.035*hash(q.i+q.j,1,1),m=g01(1-q.e/w),on=.35+.65*g01((noise(q.i*1.7,q.j*2.3,4)+hash(q.i,q.j,7)*.5-.35)*2);const t=m*on;d2.data.set([255*g01(t*1.6),255*t*t*.72,255*t*t*t*.3,255],o)}
 g1.putImageData(d1,0,0);g2.putImageData(d2,0,0);return[c1,c2].map(c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t})})();
const cliffM=gm(std({vertexColors:true,map:basT,bumpMap:basT,bumpScale:2.4,roughness:.72,emissive:'#ffffff',emissiveMap:basE,emissiveIntensity:NIGHT?1.5:1.25}));
const ashT=(()=>{const n=512,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=190+(fbm(x*.03,y*.05,2)-.45)*90+(fbm(x*.2,y*.2,6)-.45)*50+(hash(x,y,1)-.5)*24;d.data.set([k,k,k,255],(y*n+x)*4)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;return t})();
const ashM=std({vertexColors:true,side:THREE.DoubleSide,map:ashT,bumpMap:ashT,bumpScale:1.6,roughness:1});
const AT=NIGHT?['#7d5c90','#d8a4b8']:['#a0607c','#ffc9a4'];
const rockS=(c='#6a5072')=>std({color:c,map:ashT,bumpMap:ashT,bumpScale:2,roughness:.85});
const obs=(c,e=.3,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.14,clearcoat:.9,clearcoatRoughness:.1,emissive:c,emissiveIntensity:e,flatShading:true,...o});
const gemM=obs('#9a4cf0',.35),hotM=new THREE.MeshStandardMaterial({color:'#ff9a2a',emissive:'#ff6a10',emissiveIntensity:1.5,roughness:.5}),hotY=new THREE.MeshBasicMaterial({color:'#ffe27a',toneMapped:false}),glowT=soft('rgba(255,170,70,.95)','rgba(255,90,20,0)');
const tufts=[],spk=[];
const island=(x0,x1,top,oL,oR)=>{const jL=oL<=top,jR=oR<=top,w=x1-x0,h=LH+30-top,g=new THREE.BoxGeometry(w,h,DEP,Math.ceil(w/4),Math.ceil(h/5),24),p=g.attributes.position,cc=[],u=g.attributes.uv;
 for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),z=p.getZ(i);const d=h/2-Y,wx=X+x0+w/2,wy=top+d,side=g01(d/16),front=z>DEP/2-1,ed=Math.abs(X)>w/2-1,U_=front?wx:z+x0,q=bas(U_,wy),r=hash(q.i,q.j,1),bul=Math.sqrt(g01(q.e*1.6)),o=((r-.55)*24+bul*9-4)*side;
  if(front)z+=o;if(ed)X+=Math.sign(X)*o*.45*g01(((X<0?oL:oR)-wy)/24);p.setXYZ(i,X,Y>h/2-1?Y-7:Y,z);cc.push([q,d,wx,wy]);u.setXY(i,U_/(CW*PX),1-wy/(CH*PY))}
 g.computeVertexNormals();
 vcol(g,(X,Y,z,i)=>{const [q,d,wx,wy]=cc[i],c=mix(['#7d5f92','#6a4f86','#8c6890','#5d4a80','#94707c'][(hash(q.i,q.j,9)*5)|0],'#8a5f74',.3*fbm(wx*.012,wy*.012));c.lerp(C('#c98f94'),Math.pow(g01(1-d/60),2)*.55);c.lerp(C('#a83a2c'),g01((wy-LH+230)/260)*.6);return c.multiplyScalar(1.18-Math.min(.5,d/480))});
 // التوهج يشتد نحو الأسفل، فلا يختلط سطح المشي بالحمم
 gcol(g,(X,Y,z,i)=>{const [q,d,wx,wy]=cc[i];return g01((d-46)/170)*(.35+.9*sm(g01((noise(wx*.008,wy*.008,3)-.3)/.4)))});
 add(g,cliffM,x0+w/2,-top-h/2,FR-DEP/2);
 // سطح رماد دافئ بحافة مستديرة
 const nx=Math.ceil(w/3),prof=[[-DEP,0],[-170,6],[-120,8],[-80,5],[-40,2],[-12,1],[0,1],[8,-1],[13,-5],[14,-10],[10,-14],[2,-15]],n=prof.length,vs=[],ix=[],uv=[];
 for(let i=0;i<=nx;i++){const X=x0-(jL?0:6)+(w+(jL?0:6)+(jR?0:6))*i/nx,dr=Math.pow(noise(X*.05,4),1.4)*13+fbm(X*.09,1)*8,e=Math.min(1,Math.min(jL?9:i,jR?9:nx-i)/4);prof.forEach(([z,y],j)=>{const f=j>=8?(j-7)/4:0,bump=j>0&&j<5?(fbm(X*.02,z*.03)-.35)*13:j<8?(fbm(X*.05,z*.05)-.5)*1.6:0;vs.push(X,-top+y+bump-f*dr*.8-(1-Math.sqrt(1-(1-e)**2))*6,FR+z*(z>0?.65+.7*noise(X*.04,2):1));uv.push(X/150,z/110-y/110)})}
 for(let i=0;i<nx;i++)for(let j=0;j<n-1;j++){const a=i*n+j;ix.push(a,a+1,a+n,a+1,a+n+1,a+n)}
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.setIndex(ix);gg.computeVertexNormals();vcol(gg,(X,Y,z)=>mix(AT[0],AT[1],g01(.12+fbm(X*.018,z*.03,4)*.95+(z<20?(z+DEP)/DEP*.22:.1)-(Y<-top-9?.45:0))));add(gg,ashM);
 for(const sd of[-1,1]){if(sd<0?jL:jR)continue;const XE=sd<0?x0:x1,v2=[],i2=[],u2=[],nz=70;for(let i=0;i<=nz;i++){const z=FR+7-DEP*i/nz,dr=12+fbm(z*.05,XE)*20;[[-9,3],[0,1],[7,-4],[9,-10],[5,-dr]].forEach(([dx,y])=>{v2.push(XE+sd*dx,-top+y,z);u2.push(z/110,y/110)})}for(let i=0;i<nz;i++)for(let j=0;j<4;j++){const a=i*5+j;i2.push(a,a+1,a+5,a+1,a+6,a+5)}const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(v2,3));g2.setAttribute('uv',new THREE.Float32BufferAttribute(u2,2));g2.setIndex(i2);g2.computeVertexNormals();vcol(g2,()=>mix(AT[0],AT[1],.6));add(g2,ashM)}
 for(let i=0;i<w/26;i++){const s=rr(2.5,8);stones.push({x:rr(x0+10,x1-10),y:-top+2,z:R()<.3?FR-rr(4,14):FR-rr(70,190),sx:s*1.4,sy:s*.85,sz:s,ry:rr(0,6),c:mix('#5a4468','#a8788a',R())})}
 // عشب جمري
 for(let i=0;i<w/30;i++){const X=rr(x0+8,x1-8),z=R()<.45?FR-rr(2,10):FR-rr(60,150);for(let k=0;k<9;k++){const a=rr(-.75,.75);tufts.push({x:X+a*7,y:-top+1,z:z+rr(-3,3),sx:1,sy:rr(9,18),sz:1,rz:-a,rx:rr(-.2,.3),c:mix('#b8286c','#ff9a4a',R())})}}
};
// شجرة جمرية: جذع داكن ملتف وأوراق متوهجة
const LF=TH.leaf;
const leafG=(()=>{const g=new THREE.SphereGeometry(1,8,6);g.scale(1,.34,.62);return g})(),leaves=[],barkM=std({color:'#4c3450',map:wdT,bumpMap:wdT,bumpScale:2,roughness:.9});
const tree=(x,y,z,h,P=S,L=leaves,n=1)=>{const br=(a,b,r0,r1,bend)=>{const m=a.clone().lerp(b,.5).add(V3(bend,0,rr(-4,4))),c=new THREE.CatmullRomCurve3([a,m,b]),seg=14,g=new THREE.TubeGeometry(c,seg,1,9),p=g.attributes.position;for(let i=0;i<=seg;i++){const q=c.getPointAt(i/seg),r=r0+(r1-r0)*i/seg;for(let j=0;j<=9;j++){const k=i*10+j;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,q.y+(p.getY(k)-q.y)*r,q.z+(p.getZ(k)-q.z)*r)}}g.computeVertexNormals();add(g,barkM,0,0,0,P);return b};
 const s=h/200,B=V3(x,y-3,z),T_=V3(x+rr(-14,14)*s,y+h*.52,z);br(B,T_,13*s,6.5*s,rr(-16,16)*s);for(const k of[-1,1])br(B.clone().add(V3(0,8*s,2)),V3(x+k*26*s,y-3,z+12*s),7*s,2*s,k*4*s);
 const tips=[];for(const [a,l] of[[-1.15,.3],[-.6,.42],[-.05,.46],[.55,.42],[1.1,.32]]){const e=V3(T_.x+Math.sin(a)*h*l,T_.y+Math.cos(a)*h*l*.8,z+rr(-14,14)*s);br(T_,e,5.5*s,1.6*s,Math.sin(a)*10*s);tips.push(e,T_.clone().lerp(e,.62))}
 for(const t of tips)for(let i=0;i<150*n;i++){const u=rr(-1,1),a=R()*6.283,q=Math.sqrt(1-u*u),r=Math.pow(R(),.4)*36*s;const Y=u*r*.72;L.push({x:t.x+Math.cos(a)*q*r,y:t.y+Y+4*s,z:t.z+Math.sin(a)*q*r*.8,s:rr(4.2,6.6)*s*(n<1?1.7:1),rx:rr(-1,1),ry:rr(0,6),rz:rr(-.8,.8),c:mix(LF[0],LF[1],R()).lerp(C(LF[2]),g01(.45+u*.5*r/(36*s)+rr(-.25,.25)))})}};
// شعلة ثلاثية الأبعاد
const flameG=(()=>{const P=[];for(let i=0;i<=26;i++){const t=i/26;P.push(new THREE.Vector2(Math.max(.001,Math.sin(Math.pow(t,.62)*Math.PI)*(1-t*.35)*.5),t*1.55))}return new THREE.LatheGeometry(P,36)})();
const flame=(x,y,z,s,P=S,ph=0)=>{for(const [k,c,dz,h] of[[1,'#ff4a14',0,1],[.72,'#ff9a1e',.24,.82],[.42,'#ffe88a',.42,.6]]){const g=flameG.clone(),p=g.attributes.position;for(let i=0;i<p.count;i++){const Y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i));const f=1+.13*Math.cos(a*3+Y*4+ph);p.setXYZ(i,p.getX(i)*f+Math.sin(Y*2.6+ph)*.11*Y,Y,p.getZ(i)*f)}g.computeVertexNormals();const m=add(g,new THREE.MeshBasicMaterial({color:c,toneMapped:false,fog:false}),x,y+(1-k)*s*.12,z+dz*s,P);m.scale.set(s*k,s*h,s*k*.8);m.castShadow=false}};
// مجمرة حجرية بلهب
const brazier=(x,y,z,s)=>{const G=new THREE.Group();G.position.set(x,y,z);G.scale.setScalar(s/90);S.add(G);const r=rockS('#6c527c'),d=rockS('#4c3a60');add(new THREE.BoxGeometry(30,7,26),d,0,3,0,G);add(new THREE.CylinderGeometry(6.5,9,40,6),r,0,26,0,G);add(new THREE.CylinderGeometry(9.5,9.5,4,6),goldM,0,44,0,G);add(new THREE.CylinderGeometry(19,9,15,8),d,0,53,0,G);add(new THREE.TorusGeometry(18.6,2.3,10,40),goldM,0,60.5,0,G).rotation.x=1.571;add(new THREE.CylinderGeometry(16.5,16.5,3,24),hotM,0,60,0,G);const l=S;S=G;spr(glowT,0,78,24,NIGHT?150:104,NIGHT?.7:.5);S=l;flame(0,59,2,27,G,x)};
// بيوض تنين في عش
const eggs=(x,y,z,s)=>{const G=new THREE.Group();G.position.set(x,y,z);G.scale.setScalar(s);S.add(G);for(let i=0;i<22;i++){const a=i/22*6.283,c=add(new THREE.CapsuleGeometry(1.9,16,5,8),i%2?barkM:rockS('#80586a'),Math.cos(a)*18,3.5+(i%3)*1.8,Math.sin(a)*11,G);c.rotation.set(rr(-.4,.4),-a,1.571+rr(-.35,.35))}for(const [X,Z,k,c1,c2,r] of[[-8,-1,1,'#7d3fe0','#ffc24a',.2],[8,-2,.95,'#ff5a4a','#ffe39a',-.2],[0,6,.82,'#22b8b0','#e4fff0',.05]]){const g=new THREE.SphereGeometry(1,48,34);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const Y=p.getY(i),f=1-.17*Y;p.setXYZ(i,p.getX(i)*f,Y,p.getZ(i)*f)}g.computeVertexNormals()}vcol(g,(X_,Y,Z_)=>{const q=cell(Math.atan2(Z_,X_)*2.2+9,Y*2.6+5);return hash(q.i,q.j,3)>.42&&Math.hypot(q.dx,q.dy)<.32?C(c2):C(c1)});const e=add(g,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:.6}),X,14*k+2,Z,G);e.scale.set(9.4*k,13*k,9.4*k);e.rotation.z=r}};
// صخرة منصة بحافة ذهبية وسلاسل
const slab=(X0,Y,w)=>{const m=[rockS('#7a5c88'),rockS('#66507c')],n=Math.round(w/32);for(let i=0;i<n;i++){const g=new THREE.BoxGeometry(31.4,15,62,8,5,8),p=g.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),e=(1-Math.max(0,Math.abs(x)-12.7)/3*.16)*(1-Math.max(0,Math.abs(z)-28)/3*.05);p.setXYZ(k,x,y*e+(y<0?-(fbm((x+X0+i*32)*.12,z*.06)*7):0),z)}g.computeVertexNormals();add(g,m[i%2],X0+16+i*32,Y-11,0)}
 add(new THREE.BoxGeometry(w+2,3.4,2.4),goldM,X0+w/2,Y-8.4,31.4);for(let i=0;i<n;i++)add(new THREE.OctahedronGeometry(3.3,0),hotM,X0+16+i*32,Y-14.4,31.4);
 const g=new THREE.BoxGeometry(w+5,5,68,Math.ceil(w/3),4,22),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const e=Math.min(1,(w/2+2.6-Math.abs(x))/6),f=Math.min(1,(34.1-Math.abs(z))/6),r=Math.sqrt(1-(1-e)**2)*Math.sqrt(1-(1-f)**2);y=y>0?y*(.25+.75*r)+(fbm((x+X0)*.05,z*.05)-.5)*1.2:y-(1-f+1-e)*fbm((x+X0)*.09,3)*3;p.setXYZ(i,x,y,z)}g.computeVertexNormals();vcol(g,(x,y,z)=>mix(AT[0],AT[1],g01(.62+y*.12+(fbm((x+X0)*.04,z*.04)-.45)*.6)));add(g,ashM,X0+w/2,Y-2.2,1)};
const ladder=(x,y0,y1)=>{const im=std({color:'#6a5a78',metalness:.5,roughness:.45});for(const k of[-9,9])add(new THREE.CylinderGeometry(1.9,1.9,y1-y0,10),im,x+k,(y0+y1)/2,30);for(let y=y0+8;y<y1;y+=14){add(new THREE.CylinderGeometry(2,2,24,12),goldM,x,y,31).rotation.z=1.571}};
// حمم
const lavT=(()=>{const n=512,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=cell(x/64+fbm(x*.02,y*.02)*1.5,y/64+fbm(x*.02,y*.02,5)*1.5),k=g01(1-q.e/.36),t=.3+k*.55+(fbm(x*.03,y*.03,8)-.45)*.6,o=LC(g01(t)).convertLinearToSRGB();d.data.set([o.r*255,o.g*255,o.b*255,255],(y*n+x)*4)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;return t})();
const lavaM=(o={})=>new THREE.MeshBasicMaterial({map:lavT,toneMapped:false,fog:false,...o});
if(WHAT==='front'){S=SF;
const open=(x,t)=>{const k=x<0||x>=cols?t:topOf(x);return k<0?1e5:k<=t?-1:k*32};
for(const [a,b,t] of runs)island(a*32-(a===0?120:0),b*32+(b>=cols-2?120:0),t*32,open(a-1,t),open(b,t));
for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.PLATFORM&&rows[y][x-1]!==T.PLATFORM){let e=x;while(rows[y][e]===T.PLATFORM)e++;slab(x*32,-y*32,(e-x)*32)}
for(let x=0;x<cols;x++)for(let y=0;y<30;y++)if(grid[y][x]===T.CLIMB&&(y===0||grid[y-1][x]!==T.CLIMB)){let e=y;while(e<30&&grid[e][x]===T.CLIMB)e++;ladder(x*32+16,-e*32,-y*32+4)}
for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.SPIKE)for(let k=0;k<5;k++)spk.push({x:x*32+4+k*6,y:-(y+1)*32+12,z:k%2?8:-16,sx:5.6,sy:rr(24,31),sz:5.6,ry:R()*3,rz:rr(-.12,.12)});
for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.LAVA&&rows[y-1][x]!==T.LAVA&&rows[y][x-1]!==T.LAVA){let e=x;while(rows[y][e]===T.LAVA)e++;const X0=x*32,w=(e-x)*32,Y=-y*32-3,H=LH+20+Y;
 const g=new THREE.PlaneGeometry(w,DEP);g.rotateX(-Math.PI/2);{const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,(p.getX(i)+X0)/210,p.getZ(i)/300)}add(g,lavaM(),X0+w/2,Y,FR-DEP/2);
 const f=new THREE.PlaneGeometry(w,H,Math.ceil(w/5),40);vcol(f,(a,b)=>{const d=(H/2-b),wx=a+X0,k=noise(wx*.018,d*.012,3)*.5+noise(wx*.05,d*.03,7)*.3;return LC(g01(.8-d/90*.45-(k-.4)*1.1*g01(d/16))).multiplyScalar(1-g01((d-60)/320)*.45)});add(f,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false}),X0+w/2,Y-H/2,FR).castShadow=false;
 add(new THREE.CapsuleGeometry(1.6,w,4,8),hotY,X0+w/2,Y-.4,FR+1).rotation.z=1.571;
 for(let X=X0+rr(16,34);X<X0+w-16;X+=rr(38,70)){const s=rr(11,19),k=add(new THREE.CylinderGeometry(s,s*.8,5,7),std({color:'#4a3148',map:ashT,flatShading:true}),X,Y+1,-rr(20,150));k.rotation.y=X;k.scale.z=1.4}
 for(let X=X0+rr(20,60);X<X0+w-20;X+=rr(60,130)){const s=rr(4,9);const k=add(new THREE.SphereGeometry(s,24,14,0,6.283,0,1.571),new THREE.MeshBasicMaterial({color:'#ffb43a',toneMapped:false}),X,Y,FR-rr(8,40))}
 const st=soft('rgba(255,130,40,.55)','rgba(255,90,20,0)');for(let X=X0+20;X<X0+w;X+=70){const q=spr(st,X,Y+16,FR+4,1,NIGHT?.75:.5);q.scale.set(190,110,1)}}
const busy=data.goal?[data.goal+24]:[],fires=data.torches||[];for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.GATE)busy.push(x*32+16);
let last=-999,n=0;
for(const [a,b,t] of runs){if(t<3)continue;const y=-t*32,x1=b*32-20;let x=a*32+(b-a>4?rr(34,60):(b-a)*16);
 for(;x<x1;x+=rr(70,120)){if(busy.some(q=>Math.abs(q-x)<78))continue;const k=(n++*5+(R()*3|0))%8,wide=Math.min(x-a*32,b*32-x);
  if(k<2&&x-last>190){last=x;tree(x,y,-rr(118,145),rr(170,230))}
  else if((k===3||k===2)&&!fires.some(q=>Math.abs(q-x)<420))brazier(x,y,-84,rr(72,84));
  else if(k===4){if(wide>40)eggs(x,y,-76,rr(1,1.2))}
  else if(k===5){if(wide>40)for(const [dx,s] of[[-15,13],[8,20],[27,10]])stones.push({x:x+dx,y:y+s*.3,z:-92+dx*.3,sx:s*1.25,sy:s*1.1,sz:s,ry:x+dx,c:mix('#6a4a74','#a87890',R())})}
  else if(k===6||k===1){const s=rr(14,20);for(const [dx,h,r] of[[0,2.6,.05],[-.8,1.6,.4],[.8,1.9,-.35],[.3,1.1,-.7]]){const c=add(new THREE.CylinderGeometry(s*.05,s*.42,s*h,6),gemM,x+dx*s,y+s*h*.45,-84);c.rotation.z=r;c.rotation.y=dx}}
  else{const q=rr(15,26);stones.push({x,y:y+q*.25,z:-95,sx:q*1.6,sy:q,sz:q*1.1,ry:x,c:C('#7a5a80')})}}}
if(spk.length){const g=new THREE.ConeGeometry(1,1,6,5);vcol(g,(x,y)=>mix('#3c1260','#ff4fb4',g01(y+.5)));inst(g,obs('#ffffff',0,{vertexColors:true,flatShading:false,emissive:'#90106c',emissiveIntensity:.3}),spk)}
inst(stG,std({map:ashT,bumpMap:ashT,bumpScale:2}),stones);
{const g=new THREE.ConeGeometry(1.5,1,5);g.translate(0,.5,0);inst(g,std({roughness:.8,emissive:'#d83018',emissiveIntensity:.3}),tufts)}
inst(leafG,std({roughness:.6,emissive:'#c81868',emissiveIntensity:NIGHT?.42:.16}),leaves);
}
// الغرف السرية: كهف دافئ مظلم بفتحة من السطح
if(WHAT==='front'){for(const q of secrets){const k=4,m0=22,cw=128+m0*2,topY=q.y-32,up=26,ch=up+32+32+m0,c=document.createElement('canvas');c.width=cw*k;c.height=ch*k;const g=c.getContext('2d');g.scale(k,k);const ox=m0,ry=up+32;
 const path=(o)=>{g.beginPath();const J=(v,i)=>v+(hash(i,q.x,3)-.5)*5;g.moveTo(ox+32+6-o,up-7);g.lineTo(ox+96-6+o,up-7);g.lineTo(J(ox+96+o,1),ry-9);g.lineTo(ox+122+o,ry-8-o);g.lineTo(ox+129+o,J(ry+6,2));g.lineTo(ox+128+o,ry+31+o*.4);for(let i=7;i>=0;i--)g.lineTo(ox+i*18.3,ry+31.5+o*.4+(hash(i,q.x,5)-.5)*2);g.lineTo(ox-1-o,J(ry+6,4));g.lineTo(ox+6-o,ry-8-o);g.lineTo(J(ox+32-o,6),ry-9);g.closePath()};
 g.shadowColor='rgba(30,6,30,.75)';g.shadowBlur=22;path(1);g.fillStyle='#24102e';g.fill();g.shadowBlur=0;path(0);const l=g.createRadialGradient(ox+64,ry+10,4,ox+64,ry+6,80);l.addColorStop(0,'#a0523e');l.addColorStop(.5,'#5a2a48');l.addColorStop(1,'#24102e');g.fillStyle=l;g.fill();g.save();g.clip();
 for(let i=0;i<46;i++){const x=ox+hash(i,2,q.x)*128,y=up-14+hash(i,3,q.x)*82,s=5+hash(i,4,1)*13;g.fillStyle=hash(i,1,q.x)<.5?'rgba(255,170,110,.12)':'rgba(24,4,30,.25)';g.beginPath();for(let j=0;j<5;j++){const a=j*1.257+i;g.lineTo(x+Math.cos(a)*s*(.6+hash(i,j,2)*.6),y+Math.sin(a)*s*(.6+hash(i,j,2)*.6))}g.fill()}
 g.fillStyle='#3a1c42';for(const [x0,x1] of[[4,30],[98,124]])for(let x=x0;x<x1;x+=6){const h=3+hash(x,q.x,7)*10;g.beginPath();g.moveTo(ox+x-3,ry-10);g.lineTo(ox+x+3,ry-10);g.lineTo(ox+x,ry-9+h);g.fill()}
 const f=g.createLinearGradient(0,ry+20,0,ry+33);f.addColorStop(0,'rgba(255,190,150,0)');f.addColorStop(1,'rgba(240,180,150,.9)');g.fillStyle=f;g.fillRect(0,ry+18,cw,18);const sh=g.createLinearGradient(0,up-16,0,up+20);sh.addColorStop(0,'rgba(24,6,30,.8)');sh.addColorStop(1,'rgba(24,6,30,0)');g.fillStyle=sh;g.fillRect(0,0,cw,up+20);g.restore();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const z=FR+40,mm=new THREE.Mesh(new THREE.PlaneGeometry(cw,ch),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,fog:false}));mm.position.set(q.x+64,-(topY-up+ch/2)+SLOPE*z,z);mm.renderOrder=5;SF.add(mm)}}
// ===== الخلفية =====
if(WHAT==='shared'||WHAT==='back'){S=SV;const base=-1010,rivC=z=>cx+60+Math.sin(z*.0021+.4)*330,riv=(X,z)=>Math.abs(X-rivC(z));
const HT=(X,z)=>{const b=sm(g01((riv(X,z)-120-70*noise(z*.004,2)-50*noise(X*.01,z*.01,3))/420));return base-26+b*(44+fbm(X*.0018,z*.0018,2)*330+fbm(X*.007,z*.007,5)*50)+g01((-z-1200)/2600)*170*b};
const RK=TH.rock;
{const g=new THREE.PlaneGeometry(9000,4200,560,280);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i)+cx,z=p.getZ(i)-2400;p.setXYZ(i,X,HT(X,z),z)}g.computeVertexNormals();const n=g.attributes.normal;vcol(g,(X,Y,z,i)=>mix(RK[1],RK[0],g01(.1+n.getX(i)*1.1+(n.getY(i)-.7)*1.4+fbm(X*.004,z*.004,8)*.6)).lerp(C('#c4605a'),g01(1-(Y-base)/70)*.55));
 gcol(g,(X,Y,z)=>{const q=cell(X/210+fbm(X*.004,z*.004)*1.4,z/250+fbm(X*.004,z*.004,5)*1.4),k=g01(1-q.e/.055)*g01((noise(X*.002,z*.002,9)-.42)*5);return LC(.45).multiplyScalar(k*1.1+g01(1-(Y-base)/34)*.6)});add(g,gm(std({vertexColors:true})))}
{const g=new THREE.PlaneGeometry(9000,4200),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*20,u.getY(i)*8);add(g,lavaM({color:'#d8907c',fog:true}),cx,base-6,-2400).rotation.x=-Math.PI/2}
{const L=[];for(let i=0;i<16;i++){const z=-420-Math.pow(i/15,1.1)*1900,sd=i%2?1:-1,X=rivC(z)+sd*(330+rr(0,420+(-z)*.28));tree(X,HT(X,z)-4,z,rr(170,240),SV,L,.35)}inst(leafG,std({roughness:.7,emissive:'#c81868',emissiveIntensity:NIGHT?.4:.14}),L,false,false);
 const K=[];for(let i=0;i<230;i++){const z=-260-Math.pow(R(),.8)*2700,X=cx+rr(-1,1)*(700+(-z)*.75);if(riv(X,z)<240)continue;const s=rr(10,34);K.push({x:X,y:HT(X,z)-s*.45,z,sx:s*1.3,sy:s*rr(.7,1.5),sz:s,ry:rr(0,6),c:mix(RK[1],RK[0],R())})}inst(stG,std({map:ashT}),K,false,false)}
// حصن الحدادين
{const G=new THREE.Group(),X=cx-330,z=-2050;G.position.set(X,HT(X,z)-10,z);G.scale.setScalar(.78);S.add(G);const m=std({color:NIGHT?'#6a4c88':'#8c6488',map:basT,bumpMap:basT,bumpScale:1.5}),d=std({color:'#4a3260',map:ashT}),rf=std({color:'#b8323c',map:ashT,emissive:'#7a1420',emissiveIntensity:.35}),warm=new THREE.MeshBasicMaterial({color:'#ffb43c',toneMapped:false,fog:false});
 for(const [x,h,r,zz] of[[0,430,74,0],[-150,300,50,30],[155,330,50,24],[-262,200,40,60],[268,215,40,60]]){add(new THREE.CylinderGeometry(r*.86,r*1.06,h,8),m,x,h/2,zz,G);add(new THREE.CylinderGeometry(r*1.12,r*.88,r*.55,8),d,x,h+r*.2,zz,G);for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;add(new THREE.BoxGeometry(r*.34,r*.4,r*.24),d,x+Math.sin(a)*r,h+r*.62,zz+Math.cos(a)*r,G).rotation.y=a}add(new THREE.ConeGeometry(r*.86,r*1.5,8),rf,x,h+r*1.2,zz,G);add(new THREE.OctahedronGeometry(r*.16),warm,x,h+r*2.05,zz,G);for(let i=0;i<2;i++)add(new THREE.CapsuleGeometry(r*.13,r*.34,6,12),warm,x,h*(.5+.22*i),zz+r*.95,G)}
 add(new THREE.BoxGeometry(560,130,44),m,0,65,70,G);for(let i=0;i<14;i++)add(new THREE.BoxGeometry(24,24,48),d,-260+i*40,140,70,G);{const q=add(new THREE.CylinderGeometry(42,42,50,32),warm,0,56,72,G);q.rotation.x=1.571;add(new THREE.BoxGeometry(84,60,50),warm,0,28,72,G)}const l=S;S=G;spr(glowT,0,70,120,430,.55);S=l}
// براكين بأنهار حمم
S=SM;const VOL=[];
const mount=(z0,dep,pk,rockC,far)=>{const g=new THREE.PlaneGeometry(9600,dep,900,230);g.rotateX(-Math.PI/2);const p=g.attributes.position,gl_=[];for(let i=0;i<p.count;i++){const X=p.getX(i)+cx,z=p.getZ(i);let h=0,gw=0;const wx=X+(fbm(X*.003,z*.003,1)-.5)*150,wz=z+(fbm(X*.003,z*.003,4)-.5)*110;for(const [x,H,r,v] of pk){const dx=wx-cx-x,dz=wz*1.15,d=Math.hypot(dx,dz)/r;if(d>=1)continue;let k=H*(Math.pow(1-d,1.75)*.9+.1*(1-d)),g2=0;const an=Math.atan2(dx,dz),rid=1-Math.abs(2*noise(an*5+x,d*1.5,3)-1);k*=1-.2*rid*g01(d*4)*(1-d);
   if(v){const R0=.115;if(d<R0){const rim=H*(Math.pow(1-R0,1.75)*.9+.1*(1-R0));k=rim*(1-.12*(1-d/R0))+rim*.02*Math.sin(an*7);g2=1.2*g01((R0-d)/R0*2.4)}
    for(const [a0,l,w_] of v){const c=a0+.16*Math.sin(d*11+a0*7)*(.3+d),q=Math.abs(an-c)*d*r;if(d<l&&d>.06)g2=Math.max(g2,g01(1.35-q/(w_*(.75+d*.9)))*(1.25-d*.5)*g01((l-d)*8))}if(g2>.2)k-=8}
   if(k>h){h=k;gw=g2}}h+=(fbm(X*.006,z*.006,2)-.45)*70*g01(h/200);p.setXYZ(i,X,base+60+h,z+z0);gl_.push(gw)}
 g.computeVertexNormals();const n=g.attributes.normal,hz=(Y)=>Math.min(.92,far+TH.haze*g01(1-(Y-base-60)/520));vcol(g,(X,Y,z,i)=>mix(rockC[1],rockC[0],g01(.35+n.getX(i)*.85+(fbm(X*.006,Y*.01)-.45)*.9)).lerp(FOGC,hz(Y)));gcol(g,(X,Y,z,i)=>gl_[i]>.02?LC(g01(.12+gl_[i]*.42)).multiplyScalar(gl_[i]*1.05*(1-hz(Y)*.45)):BLK);add(g,gm(std({vertexColors:true,fog:false})))};
mount(-5400,2700,[[330,1230,1480,[[-.18,.95,30],[.5,.72,22],[-.95,.62,20],[1.15,.5,16]]],[-2300,1020,1300,[[.2,.7,20],[-.6,.5,15]]],[-1150,700,900],[2350,1080,1300,[[-.35,.75,20],[.5,.5,14]]],[-3900,1200,1300],[4100,1100,1300]],TH.rock,.2);
mount(-4100,1300,[[-1750,640,900],[-700,300,560],[1650,520,760],[2350,760,900,[[-.2,.8,14]]],[-2800,800,950,[[.3,.8,14]]]],[TH.rock[1],'#3a2450'],.06);
// عمود الدخان والوهج
for(const [x,H,s] of[[330,1115,.8],[-2300,930,.45],[2350,985,.45]]){const z=-5350,y=base+60+H*.88;spr(soft('rgba(255,190,90,.95)','rgba(255,90,30,0)'),cx+x,y+60*s,z+60,1250*s,.85);const g=ico(4),L=[];for(let i=0;i<70;i++){const t=Math.pow(i/70,.8),r=(70+t*230)*s;L.push({x:cx+x+(t*t*760+rr(-1,1)*(50+t*150))*s,y:y+(30+t*820+rr(-30,30))*s,z:z-100+rr(-60,60),sx:r*rr(.6,1),sy:r*rr(.5,.8),sz:r*.6,c:mix('#ff9a50',TH.cl[1],g01(t*3.2)).lerp(C(TH.cl[0]),g01(t*1.3-.4)*.6)})}
 inst(g,new THREE.MeshLambertMaterial({emissive:TH.cl[1],emissiveIntensity:.3,fog:false}),L,false,false);for(let i=0;i<26*s;i++){const a=rr(-.7,.7),l=rr(80,420)*s;spr(glowT,cx+x+Math.sin(a)*l,y+Math.cos(a)*l,z+100,rr(26,60),1)}}
S=SV;{const t=soft(TH.mist[0],TH.mist[1]);for(let i=0;i<12;i++){const s=spr(t,cx+rr(-1700,1700),base+rr(60,230),-rr(1700,3300),1,.5,false);s.scale.set(rr(900,1700),rr(160,300),1)}}
if(NIGHT){S=SK;const st=new THREE.BufferGeometry(),a=[];for(let i=0;i<900;i++)a.push(cx+rr(-4300,4300),cy+rr(100,1800),-6300);st.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const p=new THREE.Points(st,new THREE.PointsMaterial({color:'#ffeede',size:2.4,sizeAttenuation:false,fog:false,transparent:true,opacity:.85}));p.frustumCulled=false;S.add(p)}
}
// ===== أعداء البراكين =====
const lump=(G,x,y,z,a,b,c,m,f=.3,s=1)=>{const g=new THREE.SphereGeometry(1,56,40),p=g.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(1-f*.5+f*fbm(v.x*1.8+s,v.y*1.8,v.z*1.8+s));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();const k=add(g,m,x,y,z,G);k.scale.set(a,b,c);return k};
const crust=(G,x,y,z,a,b,c,c1,c2,s=1,den=3.4,glo=1.3)=>{const g=new THREE.IcosahedronGeometry(1,64),p=g.attributes.position,q_=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let A=9,B=9,id=0;for(let k=0;k<34;k++){const u=1-2*(k+.5)/34,t=k*2.4+s+(hash(k,s,4)-.5)*.5,r=Math.sqrt(1-u*u),d=Math.hypot(v.x-r*Math.cos(t),v.y-u,v.z-r*Math.sin(t));if(d<A){B=A;A=d;id=k}else if(d<B)B=d}const e=B-A;q_.push([e,id]);v.multiplyScalar(.93+.09*sm(g01(e/.2))+.04*hash(id,s,1));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();vcol(g,(X,Y,Z,i)=>mix(c1,c2,g01(.35+Y*.4+(hash(q_[i][1],s,2)-.5)*.6)));gcol(g,(X,Y,Z,i)=>{const k=g01(1-q_[i][0]/.075);return LC(.35+.4*k).multiplyScalar(k*glo)});const k=add(g,gm(std({vertexColors:true,roughness:.6})),x,y,z,G);k.scale.set(a,b,c);return k};
const brow=(G,x,y,z,r,c='#3a1630',w=4.4)=>{const b=add(new THREE.CapsuleGeometry(.85,w,6,10),std({color:c}),x,y,z,G);b.rotation.z=1.571+r};
const foes={
 lavaSlug:(G,t)=>{const w=Math.sin(t*6.283),bd=new THREE.MeshPhysicalMaterial({color:'#ff5a1c',emissive:'#f02c00',emissiveIntensity:.28,roughness:.28,clearcoat:.7}),bl=new THREE.MeshPhysicalMaterial({color:'#ffb040',emissive:'#ff7a10',emissiveIntensity:.3,roughness:.3});
  {const P=[[-24,2.5,0],[-14,4.6,0],[0,5.5,0],[11,6.5,0],[17,12+w,0]],c=new THREE.CatmullRomCurve3(P.map(a=>V3(...a))),n=40,g=new THREE.TubeGeometry(c,n,1,24),p=g.attributes.position;for(let i=0;i<=n;i++){const q=c.getPointAt(i/n),r=(1.8+7.6*Math.sin(Math.pow(i/n,.7)*2.5))*(1+.06*Math.sin(i*.7+t*6.283));for(let j=0;j<=24;j++){const k=i*25+j;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,Math.max(.4,q.y+(p.getY(k)-q.y)*r*.9),(p.getZ(k)-q.z)*r*1.25)}}g.computeVertexNormals();add(g,bd,0,0,0,G)}
  sp(G,18.5,15.5+w,0,9.2,8.6,8.8,bd);sp(G,20,12.4+w,3.4,6.4,4.6,6,bl);crust(G,-4,16,0,15.5,13.6,13,'#5a3a68','#8c6084',2,3,1.5);
  for(const k of[-1,1]){const s=add(new THREE.CapsuleGeometry(1.5,8,8,14),bd,18.5+k*3.6,26+w,k*-1.5+2,G);s.rotation.z=-k*.25;sp(G,18.5+k*4.9,31+w,k*-1.5+2,2.4,2.4,2.4,hotY);eye(G,18.8+k*3.9,17.6+w,7.4,.95,.25,'#b02a10',k*.2);brow(G,18.8+k*4,22+w,8.6,k*.35,'#7a1c14')}
  sp(G,19.6,11.4+w,8.8,2.8,1.4,1,std({color:'#5a1018'}))},
 fireImp:(G,t,hot)=>{const w=Math.sin(t*6.283),ph=t*6.283;G.position.y=w*1.6;const mk=(P,c,e,s,dz)=>{const g=flameG.clone(),p=g.attributes.position;for(let i=0;i<p.count;i++){const Y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),lob=Y>.75?1+.35*Math.cos(a*3+ph)*(Y-.75):1;p.setXYZ(i,p.getX(i)*lob*1.12-Math.sin(Y*2.4+ph)*.13*Y*Y,Y,p.getZ(i)*lob*1.05)}g.computeVertexNormals();vcol(g,(x,y)=>LC(g01(.62-y*.44)));const m=add(g,new THREE.MeshPhysicalMaterial({vertexColors:true,emissive:e,emissiveIntensity:.3,roughness:.35,clearcoat:.4}),0,0,dz,P);m.scale.setScalar(s);return m};
  mk(G,.98,'#ff4a08',29,0);sp(G,0,10,8,8.4,7,6.5,new THREE.MeshStandardMaterial({color:'#ffc94a',emissive:'#ff9a10',emissiveIntensity:.35,roughness:.4}));
  for(const k of[-1,1]){const h=add(new THREE.ConeGeometry(2.7,11,14),std({color:'#5c2a70',roughness:.4}),k*9.6,30,2,G);h.rotation.z=-k*.42;add(new THREE.TorusGeometry(2.3,.8,8,20),goldM,k*8.7,27.5,2,G).rotation.set(1.571,-k*.42,0);const a=sp(G,k*15.5,13+k*w*2,4,3.4,4.6,3.2,new THREE.MeshStandardMaterial({color:'#ff8a24',emissive:'#ff4a08',emissiveIntensity:.5}));a.rotation.z=k*.6;eye(G,k*4.7,18.6,12,1.12,k*-.1+.15,'#8a1fd0',k*.18);brow(G,k*5,24.6,12.6,k*.42,'#6a1418',5)}
  {const m=sp(G,.4,10.8,14,hot?3.6:4.4,hot?3.6:2.4,1.4,std({color:'#6a1018'}));if(!hot)for(const k of[-1,1])add(new THREE.ConeGeometry(.9,2.4,8),std({color:'#fff'}),k*2+.4,12,15.2,G).rotation.x=Math.PI}
  for(const [x,y,s] of[[-14,33,1.7],[13,38,1.3],[-6,44,1.1]])sp(G,x+w*2,y+w*2,0,s,s,s,hotY);const l=S;S=G;spr(glowT,0,20,-14,78,.4);S=l},
 rockCrawler:(G,t)=>{const w=t*6.283;for(const z of[-1,1])for(let i=0;i<3;i++){const a=w+i*2.1+(z>0?0:3.14),x=-12+i*11,l=Math.max(0,Math.sin(a))*3;const L=add(new THREE.CapsuleGeometry(3,6,6,12),std({color:z>0?'#6a4878':'#4a3258'}),x+Math.cos(a)*2.4,4.6+l,z*9.5,G);L.rotation.z=Math.cos(a)*.35;sp(G,x+Math.cos(a)*2.4+1.4,2+l,z*10.5,4,2.4,3.4,std({color:'#38263f'}))}
  crust(G,-3,16.5,0,19,13.4,13.6,'#6c4c74','#b07f8c',5,3,1.15);for(const [x,y,z,h,r] of[[-17,24,2,10,.8],[-9,29.5,1,13,.35],[1,30.5,1,14,-.08],[10,27,2,10,-.5],[-12,22,9,9,.5],[-1,25,10,10,.05]]){const c=add(new THREE.ConeGeometry(3.6,h,6),obs('#a052f4',.35),x,y,z,G);c.rotation.z=r;c.rotation.x=z>5?.5:0}
  const sk=std({color:'#c98a8c',map:ashT,roughness:.8});sp(G,18,12.6,1.5,9.4,8.8,9,sk);sp(G,22,9.6,3,6.8,5,6.4,std({color:'#e8b4a4'}));for(const k of[-1,1]){eye(G,18.6+k*3.8,15.2,8.6,1,.2,'#1c9a8c',k*.2);brow(G,18.8+k*4,20,9.8,k*.42,'#4a2440',5);const h=add(new THREE.ConeGeometry(1.9,6,10),std({color:'#ffe6b8'}),21.5+k*3.4,8.6,8,G);h.rotation.z=-k*.2}
  sp(G,21.8,8,9.2,3,1.1,.8,std({color:'#5a1c34'}))},
 magmaTurret:(G,t,fire)=>{const b=fire?1.06:1+.02*Math.sin(t*6.283);{const g=new THREE.CylinderGeometry(9,21,27,72,30),p=g.attributes.position;for(let i=0;i<p.count;i++){const Y=(p.getY(i)+13.5)/27,a=Math.atan2(p.getZ(i),p.getX(i)),f=(1+.14*(fbm(a*2.2+4,Y*3,2)-.45)+.035*Math.cos(a*7))*(1-.13*Math.sin(Y*3.14));p.setXYZ(i,p.getX(i)*f,p.getY(i),p.getZ(i)*f)}g.computeVertexNormals();vcol(g,(x,y,z)=>mix('#8f6488','#4c3260',g01((y+13.5)/27+(fbm(x*.15,y*.15,z*.15)-.45)*.8)));gcol(g,(x,y,z)=>{const a=Math.atan2(x,z),Y=(y+13.5)/27;let k=0;for(const [c,l] of[[-1.05,.35],[1.15,.28],[2.4,.4],[-2.3,.3]])k=Math.max(k,g01(1.5-Math.abs(a-c-.16*Math.sin(Y*9+c))*8.5)*g01((Y-l)*7));return LC(.55+.3*k).multiplyScalar(k*1.5+g01((Y-.95)*20)*.8)});const m=add(g,gm(std({vertexColors:true,map:ashT,bumpMap:ashT,bumpScale:1.4,roughness:.8})),0,13.5*b,0,G);m.scale.set(1,b,1)}
  const top=27*b;add(new THREE.TorusGeometry(8.6,2.7,14,40),rockS('#6a4a70'),0,top,0,G).rotation.x=1.571;add(new THREE.SphereGeometry(8,32,16,0,6.283,0,1.571),hotM,0,top-.6,0,G).scale.y=fire?.85:.4;add(new THREE.SphereGeometry(5,24,12,0,6.283,0,1.571),hotY,0,top+(fire?2.8:.6),1,G).scale.y=fire?1:.5;
  for(const [x,l] of[[-7.4,2.5],[7.6,4.5]]){const c=add(new THREE.CapsuleGeometry(2,l,8,14),hotM,x*1.12,top-l*.55,8.6,G);c.rotation.x=-.25}
  if(fire){flame(0,top+1,2,15,G,t*6);for(const [x,y,s] of[[-9,20,2.4],[10,17,2],[2,27,1.8]])sp(G,x,top+y,2,s,s,s,hotM)}const l=S;S=G;spr(glowT,0,top+7,14,fire?64:44,.7);S=l;
  for(const k of[-1,1]){eye(G,k*5,14.4,14.6,1.16,.12,'#d0341c',k*.2);brow(G,k*5.2,20.4,14.6,k*.42,'#2c1838',5.4);sp(G,k*18,3.4,6,6,3.8,5.4,rockS('#6a4a70'))}
  if(fire)sp(G,0,7,17.4,3.6,3.2,1.6,std({color:'#5a1018'}));else{add(new THREE.BoxGeometry(9,2.8,2),std({color:'#3a1428'}),0,7.6,17,G);for(let i=0;i<4;i++)add(new THREE.BoxGeometry(1.7,1.5,1.4),std({color:'#fff'}),-3.3+i*2.2,8.2,17.8,G)}}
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
 const candy=(r1,r2)=>{const g=new THREE.SphereGeometry(1,72,28);return vcol(g,(x,y,z)=>C(Math.floor((Math.atan2(z,x)+6.283)/6.283*16)%2?r1:r2))};
 put('spring',60,44,30,36,1,()=>{add(new THREE.CylinderGeometry(17,19,6,8),rockS('#7a5c88'),0,3,0);const P=[];for(let i=0;i<=80;i++){const a=i/80*6.283*3;P.push(V3(Math.cos(a)*11,6+i/80*12,Math.sin(a)*11))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),160,2,10),goldM);const k=add(candy('#8d3fe0','#ffe6c4'),std({vertexColors:true,roughness:.5}),0,22,0);k.scale.set(23,7.5,20);add(new THREE.TorusGeometry(22,1.5,10,60),goldM,0,22,0).rotation.x=1.571});
 // قوس الهدف: كتل بازلت وذهب وبلورة بنفسجية ومشعلان
 put('goal',120,140,60,130,1,()=>{const a=rockS('#8a6898'),b=rockS('#6a4f80');for(const k of[-1,1]){for(let i=0;i<5;i++)add(new THREE.BoxGeometry(17-i*.4,12.4,22),i%2?a:b,k*42,6.5+i*13,0);add(new THREE.BoxGeometry(20,4,25),goldM,k*42,67,0);const c=add(new THREE.CylinderGeometry(.6,4,20,6),gemM,k*53,10,8);c.rotation.z=-k*.35}
  for(let i=0;i<9;i++){const q=(i+.5)/9*Math.PI,m=add(new THREE.BoxGeometry(16.2,16.2,22),i%2?a:b,Math.cos(q)*42,66+Math.sin(q)*40,0);m.rotation.z=q-1.571;if(i%2)add(new THREE.OctahedronGeometry(3,0),hotM,Math.cos(q)*42,66+Math.sin(q)*40,12)}
  const g=add(new THREE.OctahedronGeometry(9,0),new THREE.MeshPhysicalMaterial({color:'#8d5cff',emissive:'#6a34f0',emissiveIntensity:.6,roughness:.12,flatShading:true}),0,113,12);g.scale.set(.85,1.2,.6);add(new THREE.TorusGeometry(10.5,1.7,10,40),goldM,0,113,9)});
 // بوابات حديدية بأطواق ذهبية؛ العريضة لها قفل
 for(const [gw,gh] of data.gates)put('gate'+gw+'x'+gh,gw*32+16,gh*32+26,8,gh*32+18,1,()=>{const w=gw*32,h=gh*32,n=gw>1?Math.round(w/11):3,m=std({color:'#7a6494',metalness:.45,roughness:.4,map:ashT});for(let i=0;i<n;i++){const X=(i+.5)*w/n;add(new THREE.CylinderGeometry(3.8,3.8,h-4,14),m,X,h/2,0);add(new THREE.ConeGeometry(4.6,11,4),gemM,X,h+2,0)}for(const y of[7,h*.5,h-10]){add(new THREE.BoxGeometry(w+4,5,15),goldM,w/2,y,0);for(let i=0;i<n;i++)add(new THREE.OctahedronGeometry(2,0),hotM,(i+.5)*w/n,y,8)}if(gw>1){const lk=add(new THREE.CylinderGeometry(10,10,5,30),goldM,w/2,h*.5,10);lk.rotation.x=1.571;add(new THREE.BoxGeometry(3.6,9,2),std({color:'#3a1c42'}),w/2,h*.49,13.2)}});
 // صخر متشقق: فاتح كي يُعرف أنه ينكسر
 const crackM=(w,h,base)=>{const c=cvs(256,256*h/w),g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,c.height);for(let i=0;i<60;i++){g.fillStyle=R()<.5?'rgba(255,240,220,.14)':'rgba(80,20,70,.13)';g.beginPath();const x=R()*256,y=R()*c.height,s=12+R()*30;for(let j=0;j<5;j++)g.lineTo(x+Math.cos(j*1.257+i)*s,y+Math.sin(j*1.257+i)*s);g.fill()}g.lineJoin='round';for(const [o,col,lw] of[[3,'rgba(255,240,220,.9)',9],[0,'#3a1438',10]]){g.strokeStyle=col;g.lineWidth=lw;for(const P of [[.3,0,.42,.3,.28,.55,.45,1],[.42,.3,.72,.42,.62,.75,.8,1],[.72,.42,1,.3],[.28,.55,0,.7]]){g.beginPath();for(let i=0;i<P.length;i+=2)g.lineTo(P[i]*256+o,P[i+1]*c.height+o);g.stroke()}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return std({map:t,roughness:.75})};
 put('break',44,64,6,28,1,()=>{add(new THREE.BoxGeometry(31.6,33,58),crackM(1,1,'#c8909c'),16,-16.5,-2)});
 put('crumble',40,44,4,20,1,()=>{const g=new THREE.BoxGeometry(31,13,62,8,3,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=(fbm(p.getX(i)*.11+3,p.getY(i)*.2,p.getZ(i)*.09)-.5)*4;p.setXYZ(i,p.getX(i)+(Math.abs(p.getX(i))>15?-Math.abs(k):0),p.getY(i)+(p.getY(i)<-6?k*1.6:0),p.getZ(i)+k)}g.computeVertexNormals();add(g,crackM(2,1,'#dca49c'),16,-6.8,-5)});
 // موقد معدني يُشعل: شكله مختلف عن مشاعل الزينة الحجرية
 const bowl=()=>{const m=std({color:'#4a3a72',roughness:.4,metalness:.3});add(new THREE.CylinderGeometry(6.5,9,5,24),m,0,2.5,0);add(new THREE.CylinderGeometry(2.6,3.2,16,16),m,0,12,0);add(new THREE.CylinderGeometry(10.5,5,8,28),m,0,23,0);add(new THREE.TorusGeometry(10.4,1.5,10,40),goldM,0,27,0).rotation.x=1.571};
 put('torch',52,68,26,60,1,()=>{bowl();for(let i=0;i<5;i++){const l=add(new THREE.CylinderGeometry(1.6,1.6,15,8),wood('#d08a58'),0,28.5,0);l.rotation.set(1.571,0,i*1.25)}});
 put('torchOn',52,68,26,60,6,(t)=>{const s=Math.sin(t*6.283);spr(soft('rgba(255,180,70,.85)','rgba(255,140,40,0)'),0,34,-30,52,.8,false);bowl();flame(0,26,2,17+s,S,t*6.283)});
 put('lift96',110,56,7,20,1,()=>slab(0,0,96));
 put('plank',40,44,4,20,1,()=>{for(let i=0;i<4;i++){const m=add(new THREE.BoxGeometry(7.3,5,58),wood(i%2?'#d89a70':'#b8744e'),4+i*8,-3.2+(i%2)*.6,-3);m.rotation.y=(i%3-1)*.03}for(const z of[22,-26]){const m=add(new THREE.CylinderGeometry(1.8,1.8,33,8),goldM,16,.4,z);m.rotation.z=1.571}});
 // الأعداء
 const foe=(n,s,x,yaw,...a)=>{seed=11;const G=new THREE.Group();S.add(G);foes[n](G,...a);G.position.x=x;G.scale.setScalar(s);G.rotation.y=yaw;return G};
 put('lavaSlug',64,48,32,42,8,(t)=>foe('lavaSlug',.95,-1,0,t));
 put('fireImp',70,72,35,58,8,(t)=>foe('fireImp',.86,0,.2,t,0));put('fireImpHot',70,72,35,58,1,()=>foe('fireImp',.9,0,.2,.1,1));
 put('rockCrawler',68,56,34,48,8,(t)=>foe('rockCrawler',.94,-1,0,t));
 put('magmaTurret',72,60,36,51,4,(t)=>foe('magmaTurret',.94,0,.12,t,0));put('magmaTurretFire',72,82,36,73,4,(t)=>foe('magmaTurret',.94,0,.12,t,1));
 S=SF;const o=cvs(cv.width,Y+RH);o.getContext('2d').drawImage(cv,0,0);
 return{url:blobURL(o,.9),K,meta}};
// الغيوم: كل غيمة في صورتها داخل ورقة واحدة
window.bakeClouds=()=>{const cl=[],cc=document.createElement('canvas');cc.width=560;cc.height=1400;/* مجموع ارتفاعات الغيوم الخمس نحو 1200 */const g=cc.getContext('2d');let yy=0;[.8,.62,.9,.55,.72].forEach((s,i)=>{const sx=VW/2+1600*i*D/(D+5600),sy=VH/2-UP+UP*D/(D+5600);const w=Math.round(230*s+20),h=Math.round(90*s+54);g.drawImage(shoot(SC,persp(sx-w/2,sx+w/2,sy-h+36,sy+36),w*2,h*2),0,yy);cl.push({y:yy,w,h});yy+=h*2+2});const c2=document.createElement('canvas');c2.width=560;c2.height=yy;c2.getContext('2d').drawImage(cc,0,0);return{url:blobURL(c2,.88),list:cl}};
// ===== زعيم البراكين: وحش الحمم =====
window.bakeBoss=()=>{const PI2=6.283,Sn=Math.sin,Cs=Math.cos;
const PALB={P:{a:'#4b2f78',b:'#8a5cc0',h:'#5a3a8c',h2:'#9a70cc',cr:'#c060ff',brow:'#2a1450'},C:{a:'#70788c',b:'#b4bccb',h:'#7c8498',h2:'#c0c8d4',cr:'#93a0b8',brow:'#474e60'}};
// قشرة صخرية بشقوق حمم، بمواضع خلايا ثابتة لكل قطعة
const plateG={};
const plate=(s,n,det,c1,c2,glo)=>{const key=[s,n,det,c1,c2,glo.toFixed(2)].join();if(plateG[key])return plateG[key];const g=mergeVertices((()=>{const k=new THREE.IcosahedronGeometry(1,det);k.deleteAttribute('uv');k.deleteAttribute('normal');return k})(),1e-4),p=g.attributes.position,Q_=[],N=[];for(let k=0;k<n;k++){const u=1-2*(k+.5)/n,t=k*2.4+s+(hash(k,s,4)-.5)*.6,r=Math.sqrt(1-u*u);N.push([r*Cs(t),u,r*Sn(t)])}
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const wx=v.x+(noise(v.x*3+s,v.y*3,v.z*3)-.5)*.22,wy=v.y+(noise(v.x*3,v.y*3+s,v.z*3)-.5)*.22;let A=9,B=9,id=0;for(let k=0;k<n;k++){const d=Math.hypot(wx-N[k][0],wy-N[k][1],v.z-N[k][2]);if(d<A){B=A;A=d;id=k}else if(d<B)B=d}const e=B-A;Q_.push([e,id]);v.multiplyScalar(.9+.1*sm(g01(e/.2))+.07*(hash(id,s,1)-.3)+.03*fbm(v.x*4,v.y*4,v.z*4+s));p.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();vcol(g,(X,Y,Z,i)=>mix(c1,c2,g01(.38+Y*.38+(hash(Q_[i][1],s,2)-.5)*.65+(fbm(X*5,Y*5,Z*5)-.45)*.5)).multiplyScalar(.45+.55*g01(Q_[i][0]/.11)));gcol(g,(X,Y,Z,i)=>{const k=g01(1-Q_[i][0]/.085);return LC(.25+.5*k).multiplyScalar(k*glo)});return plateG[key]=g};
const plM=gm(std({vertexColors:true,roughness:.62}));
const beast=q=>{const p=Object.assign({y:0,lean:0,yaw:.42,tw:0,mouth:.35,glow:1,fire:1,legL:0,legR:0,L:[-52,34,16],R:[52,34,16],hy:0,hr:0,ball:0,cool:0,stars:null,mood:'a',sm:0},q),c=PALB[p.cool?'C':'P'],g=p.cool?.0:p.glow;
 const W=new THREE.Group();S.add(W);W.rotation.y=p.yaw;const G=new THREE.Group();G.position.y=p.y;G.rotation.set(p.lean,p.tw,0);W.add(G);
 const pl=(T,x,y,z,a,b,d,s,n,det=26,c1=c.a,c2=c.b,gl=g*1.25)=>{const m=add(plate(s,n,det,c1,c2,gl),plM,x,y,z,T);m.scale.set(a,b,d);return m};
 const limb=(A,B,r,s)=>{const m=pl(G,...A.clone().add(B).multiplyScalar(.5).toArray(),r,A.distanceTo(B)*.62,r,s,12,18);m.quaternion.setFromUnitVectors(V3(0,1,0),B.clone().sub(A).normalize());return m};
 const hot=p.cool?std({color:'#8e97a8',roughness:.9}):hotM,hy_=p.cool?std({color:'#a7b0bf'}):hotY,dk=std({color:p.cool?'#5a6274':'#3a1c30',roughness:.8});
 // ساقان لا تتبعان انحناء الجسد
 for(const [k,l] of[[-1,p.legL],[1,p.legR]]){pl(W,k*23,15+Math.max(0,l)*7,l*7,16,16,17,3+k,14,20);pl(W,k*25,6.5+Math.max(0,l)*8,8+l*8,18,8,20,8+k,12,18);for(const j of[-1,0,1]){const t=add(new THREE.ConeGeometry(4,9,7),dk,k*25+j*9,4.5+Math.max(0,l)*8,26+l*8,W);t.rotation.x=1.2}}
 // الجذع وفرن متوهج في بطنه
 pl(G,0,58,-3,46,38,35,1,30,48);pl(G,0,80,-8,40,24,30,5,20,30);
 {const f=add(new THREE.TorusGeometry(17.5,5,10,9),std({color:c.a,flatShading:true,roughness:.7}),0,50,29,G);f.rotation.x=-.12;const o=add(new THREE.SphereGeometry(16,36,24),hot,0,50,26,G);o.scale.z=.45;for(let i=0;i<3;i++){const b=add(new THREE.CapsuleGeometry(2.3,27,6,10),dk,-9+i*9,50,33.6,G);b.scale.y=i===1?1:.86}if(g>.05){const l=S;S=G;spr(glowT,0,50,44,74,.34*g);S=l}}
 // فوهة على الظهر
 {const cg=new THREE.CylinderGeometry(13,24,24,40,10,true),pp=cg.attributes.position;for(let i=0;i<pp.count;i++){const a=Math.atan2(pp.getZ(i),pp.getX(i)),Y=pp.getY(i)/24+.5,f=1+.16*(fbm(a*2+4,Y*3,2)-.45)+(Y>.95?.07*Sn(a*6):0);pp.setXYZ(i,pp.getX(i)*f,pp.getY(i)+(Y>.95?2.2*Sn(a*5):0),pp.getZ(i)*f)}cg.computeVertexNormals();vcol(cg,(x,y)=>mix(c.b,c.a,g01(y/24+.5)));gcol(cg,(x,y,z)=>{const a=Math.atan2(x,z),k=g01(1-Math.abs(Sn(a*2.5+.5*Sn(y*.22)))*3.2);return LC(.5).multiplyScalar(k*1.5*g)});add(cg,gm(std({vertexColors:true,side:THREE.DoubleSide,map:ashT,roughness:.75})),0,106,-14,G).rotation.x=-.14;add(new THREE.CylinderGeometry(12,12,2,28),hot,0,114.5,-15.4,G).rotation.x=-.14;
  if(!p.cool&&p.fire>0)flame(0,111,-15,24*p.fire,G,p.ph||0);if(p.cool){const st=soft('rgba(235,240,250,.75)','rgba(220,228,240,0)'),l=S;S=G;for(let i=0;i<5;i++)spr(st,Sn(i*1.7+(p.stars||0))*5+i*2.4,121+i*9,-10,19+i*7,.85-i*.13,false);S=l}else{const l=S;S=G;spr(glowT,0,124,-4,95*p.fire,.55);S=l}}
 // رأس
 const H=new THREE.Group();H.position.set(0,84+p.hy,27);H.rotation.set(p.hr,0,p.cool?.14:0);G.add(H);const hp=(...a)=>pl(H,...a);
 hp(0,6,0,27,20,21,7,20,34,c.h,c.h2,g*.9);
 {const o=p.mouth*13;hp(0,-9-o,3,22,9.5,18,9,14,24,c.h,c.h2,g*.9);const mo=add(new THREE.SphereGeometry(1,32,22),p.cool?std({color:'#4c5468'}):new THREE.MeshBasicMaterial({color:'#ff7a18',toneMapped:false}),0,-4-o*.5,9.5,H);mo.scale.set(17.5,4.4+o*.62,11.6);if(!p.cool){const m2=add(new THREE.SphereGeometry(1,24,16),hotY,0,-7-o*.75,11,H);m2.scale.set(12.5,2+o*.3,10.6)}
  const iv=std({color:p.cool?'#d8dce4':'#ffeccb',roughness:.4});for(const k of[-1,1]){const t=add(new THREE.ConeGeometry(3.6,14,14),iv,k*14.5,-1-o,16,H);t.rotation.set(.12,0,-k*.12);for(const j of[4,9]){const u=add(new THREE.ConeGeometry(2.1,6,10),iv,k*j,-1.6,20.6-j*.24,H);u.rotation.x=Math.PI}}}
 for(const k of[-1,1]){// قرون ملتفة بحلقات ذهبية
  const cv=new THREE.CatmullRomCurve3([[19,16,-2],[32,21,-3],[40,34,1],[36,49,7]].map(a=>V3(a[0]*k,a[1],a[2]))),n=30,hg=new THREE.TubeGeometry(cv,n,1,14),pp=hg.attributes.position;for(let i=0;i<=n;i++){const q0=cv.getPointAt(i/n),r=7.6*Math.pow(1-i/n,.75)+.3;for(let j=0;j<=14;j++){const z=i*15+j;pp.setXYZ(z,q0.x+(pp.getX(z)-q0.x)*r,q0.y+(pp.getY(z)-q0.y)*r,q0.z+(pp.getZ(z)-q0.z)*r)}}hg.computeVertexNormals();vcol(hg,(x,y,z,i)=>mix(p.cool?'#6a7284':'#33203c',p.cool?'#c8ced8':'#ffb060',g01(((i/15|0)/n-.45)*1.9)));add(hg,std({vertexColors:true,roughness:.42}),0,0,0,H);const r=add(new THREE.TorusGeometry(7.2,1.7,10,28),p.cool?hot:goldM,k*25.5,18.2,-2.6,H);r.rotation.set(0,1.25*k,0);
  if(p.cool){const x=k*9.6,e=add(new THREE.SphereGeometry(6.2,26,18),std({color:'#eef1f6',roughness:.4}),x,8,16,H);e.scale.z=.6;const sp_=[];for(let i=0;i<=40;i++){const a=i/40*PI2*2.2,r0=.4+i/40*4.3;sp_.push(V3(Cs(a*k)*r0,Sn(a*k)*r0,0))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp_),60,.72,7),std({color:'#3c4458'}),x,8,20,H)}
  else eye(H,k*9.6,8,16.4,1.55,.1,'#ff9a12',k*.18);
  const b=pl(H,k*10.4,17.4-(p.cool?-2:0),17,11.5,4.6,6.6,13+k,8,14,c.brow,c.a,0);b.rotation.z=k*(p.cool?-.3:.36)}
 {const n=pl(H,0,1.6,20.5,5.6,4,4.4,17,7,14,c.h,c.h2,g*.4)}
 // أكتاف وأذرع وقبضات
 for(const [k,h] of[[-1,p.L],[1,p.R]]){const A=V3(k*43,80,0),B=V3(...h),E=A.clone().add(B).multiplyScalar(.5).add(V3(k*13,B.y>A.y?-6:2,-7));limb(A,E,12.5,21+k);limb(E,B,14.5,25+k);pl(G,k*42,83,-1,22,19,21,29+k,16,28);
  for(const [x,y,z,l,r] of[[-7,15,2,17,.42],[4,18,-2,23,-.06],[12,12,3,15,-.62]]){const t=add(new THREE.ConeGeometry(5,l,6),obs(c.cr,p.cool?.05:.4),k*(42+x*1),83+y+l*.12,z,G);t.rotation.z=k*r}
  const F=new THREE.Group();F.position.copy(B);G.add(F);pl(F,0,0,0,18,17,18,33+k,14,28);const up=B.y>95;for(let j=0;j<4;j++){const a=(j-1.5)*.42;pl(F,Sn(a)*15,(up?6:-6),Cs(a)*15,5.6,7,5.6,41+j,7,12)}pl(F,-k*13,2,9,5.6,8,5.6,47,7,12);
  if(p.ball&&k===p.bk){const o=add(new THREE.IcosahedronGeometry(1,24),new THREE.MeshBasicMaterial({map:lavT,toneMapped:false}),B.x,B.y+27*p.ball,B.z+4,G);o.scale.setScalar(16*p.ball);const l=S;S=G;spr(glowT,B.x,B.y+27*p.ball,B.z+12,74*p.ball,.6);S=l}}
 if(p.stars!==null)for(let i=0;i<5;i++){const a=p.stars+i*PI2/5,s=new THREE.Shape();for(let j=0;j<10;j++){const r=j%2?2.6:6,t=j*.6283+1.571;s[j?'lineTo':'moveTo'](Cs(t)*r,Sn(t)*r)}const m=add(new THREE.ExtrudeGeometry(s,{depth:1.6,bevelSize:.6,bevelThickness:.6,bevelSegments:2}),goldM,Cs(a)*48,134+Sn(a)*6,34+Sn(a)*20,W);m.rotation.y=-p.yaw+a*.2}
 return W};
const BP={
 move:t=>{const s=Sn(t*PI2),c=Cs(t*PI2);return{y:Math.abs(c)*2.4-1,legL:s,legR:-s,tw:s*.09,L:[-55,33+Math.abs(s)*3,16-s*15],R:[55,33+Math.abs(s)*3,16+s*15],mouth:.22+.1*c,hy:c*1,ph:t*PI2,fire:.92+.1*s}},
 lob:t=>({y:Sn(t*PI2)*1.2,tw:-.22,lean:-.1,R:[58,116+Sn(t*PI2)*2,-8],L:[-52,42,26],bk:1,ball:.95+.1*Sn(t*PI2),mouth:.75,hr:-.08,fire:1.25,ph:t*PI2}),
 erupt:t=>({y:-9+Sn(t*PI2)*1,lean:.26,L:[-44,25,40],R:[44,25,40],mouth:.95,hr:-.2,hy:-2,glow:1.7+.3*Sn(t*PI2),fire:1.5+.15*Sn(t*PI2),ph:t*PI2}),
 rocks:t=>({y:Sn(t*PI2)*1.4,lean:-.14,L:[-56,130+Sn(t*PI2)*3,4],R:[56,130-Sn(t*PI2)*3,4],mouth:1.05,hr:-.14,hy:2,glow:1.35,fire:1.35,ph:t*PI2}),
 stun:t=>({cool:1,y:-8+Sn(t*PI2)*.8,lean:.16,L:[-56,26,16],R:[56,26,16],mouth:.45,hr:.14,hy:-5,tw:Sn(t*PI2)*.05,stars:t*PI2/5})};
const BCAM=(W,H,AX,AY)=>{const o=new THREE.OrthographicCamera(-AX,W-AX,AY,AY-H,1,2000);o.position.set(0,0,800);o.updateProjectionMatrix();const sh=new THREE.Matrix4().set(1,0,0,0,0,1,-SLOPE,-SLOPE*800,0,0,1,0,0,0,0,1);o.projectionMatrix.multiply(sh);o.projectionMatrixInverse.copy(o.projectionMatrix).invert();return o};
const BN={move:8,lob:4,rocks:4,erupt:4,stun:8},K=2,W=230,H=230,AX=115,AY=190,cam=BCAM(W,H,AX,AY),cols_=5,tot=Object.values(BN).reduce((a,b)=>a+b),w=W*K,h=H*K,cv=cvs(cols_*w,Math.ceil(tot/cols_)*h),g=cv.getContext('2d'),meta={};g.imageSmoothingQuality='high';let n=0;
for(const nm in BN){meta[nm]=[];for(let i=0;i<BN[nm];i++,n++){while(SP.children.length>4)SP.remove(SP.children[4]);S=SP;seed=5;beast(BP[nm](i/BN[nm]));const at=[(n%cols_)*w,(n/cols_|0)*h];g.drawImage(shoot(SP,cam,W*3,H*3),...at,w,h);meta[nm].push(at)}}
return{url:blobURL(cv,.9),meta:{w:W,h:H,ax:AX,ay:AY,K,shadow:66,fr:meta}}};
window.done=true;
