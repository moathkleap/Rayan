// يبني مشاهد عالم السماء ويصوّرها طبقاتٍ جاهزة للعبة. يشغّله tools/env/bake.js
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
 day:{plat:['#c4ccff','#7f8cf4'],leaf:['#7c86ea','#b9b4ff','#ffe6fb'],leaf2:['#2fb4d0','#8fe4ea','#f2fff4'],disc:'rgba(255,255,246,1)',sky:['#2f7fe0','#79bdf6','#cfeaff','#fff1dc'],sun:['#ffecc0',2.7],hemi:['#cfe4ff','#8c9ce8',.72],fog:'#c4defa',glow:['rgba(255,250,225,.95)','rgba(255,240,200,0)'],cl:['#fbf8ff','#86a8ea'],mist:['rgba(255,255,255,.6)','rgba(225,240,255,0)'],rock:['#8a98f0','#5560c8'],top:['#0f9c78','#7fe07c'],haze:.42,env:['#e8f4ff','#8fa8e0']},
 gold:{plat:['#ffc4e0','#e070c0'],leaf:['#f0689c','#ffa8b8','#fff0d0'],leaf2:['#a86ce0','#d8a8ff','#ffe6f0'],disc:'rgba(255,244,200,1)',sky:['#5a62d0','#c987d8','#ffab9c','#ffe0a4'],sun:['#ffc080',2.9],hemi:['#ffc8dc','#a070cc',.75],fog:'#f2b4c2',glow:['rgba(255,236,180,1)','rgba(255,180,130,0)'],cl:['#ffdcc8','#c878c0'],mist:['rgba(255,220,200,.6)','rgba(255,190,180,0)'],rock:['#a884dc','#7050b4'],top:['#1f9c84','#c4ea6c'],haze:.42,env:['#ffd8c0','#9a70c0']},
 eve:{plat:['#d0d4ff','#7c88f4'],leaf:['#4450d0','#8484f4','#d6c4ff'],leaf2:['#1f80b0','#50c4d8','#c4ffec'],disc:'rgba(246,244,255,1)',sky:['#0a1040','#1f2c7c','#4c4cb0','#9a7cd4'],sun:['#c0ccff',1.7],hemi:['#8c9cf8','#4a3c98',1],fog:'#5058b0',glow:['rgba(220,225,255,.5)','rgba(170,170,255,0)'],cl:['#98a0f0','#3a4098'],mist:['rgba(150,150,240,.45)','rgba(120,120,220,0)'],rock:['#8488e4','#5054b0'],top:['#2a7c90','#7cd8c4'],haze:.32,env:['#8088e0','#282c70']},
 storm:{plat:['#dcd0ff','#8c78e0'],leaf:['#5c4cb8','#9c84e4','#e8d8ff'],leaf2:['#34749c','#74b4cc','#d8f4f0'],disc:'rgba(230,220,255,.75)',sky:['#262550','#4a4488','#8272b8','#d8a8c8'],sun:['#e4d8ff',2],hemi:['#b0a8f0','#5c4c94',1],fog:'#786cac',glow:['rgba(230,215,255,.5)','rgba(200,180,255,0)'],cl:['#8c84b8','#3e3a70'],mist:['rgba(170,160,220,.6)','rgba(140,130,200,0)'],rock:['#8078b8','#4c4684'],top:['#3a8890','#a4d8b4'],haze:.42,env:['#a8a0d8','#403c78']}}[Q.get('theme')||'day'];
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
const fill=new THREE.DirectionalLight('#c0b8ff',.8);fill.position.set(mx-700,my+150,500);fill.target=sun.target;S.add(fill)};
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
const STORM=Q.get('theme')==='storm',DARK=NIGHT||STORM;
const glowY=soft('rgba(255,226,140,.95)','rgba(255,190,80,0)'),glowB=soft('rgba(150,215,255,.95)','rgba(90,150,255,0)');
const litM=(c,e,i=1.2)=>new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:i,roughness:.4});
const marb=(c='#f4f0fb')=>std({color:c,map:stT,bumpMap:stT,bumpScale:.5,roughness:.45});
const gemM=new THREE.MeshPhysicalMaterial({color:'#3aa8ff',roughness:.12,clearcoat:.9,emissive:'#4a9cff',emissiveIntensity:DARK?.7:.3,flatShading:true}),gemP=new THREE.MeshPhysicalMaterial({color:'#b04cf4',roughness:.12,clearcoat:.9,emissive:'#a050f0',emissiveIntensity:DARK?.7:.3,flatShading:true});
// سحب من كرات متداخلة بظل ناعم
const pufG=(()=>{const g=ico(4),p=g.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(.93+.16*fbm(v.x*2.2+3,v.y*2.2+3,v.z*2.2+3));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g})();
const pufM=(e=.34,o={})=>new THREE.MeshLambertMaterial({emissive:TH.cl[1],emissiveIntensity:e,...o});
const cloud=(L,x,y,z,w,h,dz=w*.35)=>{const n=Math.max(7,Math.round(w/h*7));for(let i=0;i<n;i++){const a=(i+.5)/n*2-1+rr(-.08,.08),r=h*(1-a*a*.62)*rr(.55,1);L.push({x:x+a*w*.5,y:y+rr(0,.55)*r,z:z+rr(-1,1)*dz,sx:r*1.12,sy:r*.86,sz:r,ry:rr(0,6),c:mix(TH.cl[0],TH.cl[1],rr(0,.16))})}};
// طبقات صخرية مائلة إلى البنفسجي بحواف مستديرة
const lay=(wx,wy)=>{const y=wy/44+fbm(wx*.006,wy*.004,2)*2.6,j=Math.floor(y),wd=74+hash(j,3,1)*70,x=wx/wd+hash(j,7,2)*9+fbm(wx*.02,wy*.03,5)*.5,i=Math.floor(x),fy=y-j,fx=x-i;return{i,j,e:Math.min(fy,1-fy,(Math.min(fx,1-fx))*wd/44)}};
const cliffM=std({vertexColors:true,map:stT,bumpMap:stT,bumpScale:1.6,roughness:.8}),turfM=std({vertexColors:true,side:THREE.DoubleSide,map:stT,bumpMap:stT,bumpScale:1.2,roughness:1});
const AT=TH.top,tufts=[],spk=[],petals=[],seaC=[],gems=[],falls=[];
const fallT=(()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=fbm(x*.13,y*.012,3),e=g01(Math.min(x,n-x)/26);const o=mix(DARK?'#5a86e0':'#6fb8ff','#ffffff',g01((k-.32)*3)).convertLinearToSRGB();d.data.set([o.r*255,o.g*255,o.b*255,255*e*(.8+.2*k)],(y*n+x)*4)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;return t})();
const waterfall=(x,y0,y1,z,w,P=S,fog=false)=>{const h=y0-y1,g=new THREE.PlaneGeometry(w,h,8,40),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const Y=p.getY(i),d=(h/2-Y);p.setX(i,p.getX(i)*(.8+.35*d/h));p.setZ(i,8*Math.min(1,d/(w*.4)));u.setY(i,d/260)}const k=add(g,new THREE.MeshBasicMaterial({map:fallT,transparent:true,fog,toneMapped:false}),x,(y0+y1)/2,z,P);k.castShadow=k.receiveShadow=false;return k};
const island=(x0,x1,top,oL,oR)=>{const jL=oL<=top,jR=oR<=top,w=x1-x0,h=LH+30-top,g=new THREE.BoxGeometry(w,h,DEP,Math.ceil(w/4),Math.ceil(h/4),24),p=g.attributes.position,cc=[],u=g.attributes.uv;
 for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),z=p.getZ(i);const d=h/2-Y,wx=X+x0+w/2,wy=top+d,side=g01(d/18),front=z>DEP/2-1,ed=Math.abs(X)>w/2-1,U_=front?wx:z+x0,q=lay(U_,wy),r=hash(q.i,q.j,1),bul=Math.sqrt(g01(q.e*3.4)),o=((r-.5)*20+bul*10-6)*side;
  if(front)z+=o;if(ed)X+=Math.sign(X)*o*.42*g01(((X<0?oL:oR)-wy)/24);p.setXYZ(i,X,Y>h/2-1?Y-7:Y,z);cc.push([q,d,wx,wy]);u.setXY(i,U_/210,-wy/210)}
 g.computeVertexNormals();
 vcol(g,(X,Y,z,i)=>{const [q,d,wx,wy]=cc[i],c=mix(TH.rock[0],TH.rock[1],g01(hash(q.i,q.j,9)*.75+(fbm(wx*.02,wy*.02)-.45)*.6));c.lerp(C(DARK?'#8c84dc':'#f0d8f0'),g01(q.e*1.6-.35)*.4);c.lerp(C(AT[0]),g01(1-d/30)*.4);c.lerp(C(TH.cl[0]),g01((wy-LH+190)/200)*.45);return c.multiplyScalar(.7+.38*g01(q.e*7))});
 add(g,cliffM,x0+w/2,-top-h/2,FR-DEP/2);
 const nx=Math.ceil(w/3),prof=[[-DEP,0],[-170,6],[-120,8],[-80,5],[-40,2],[-12,1],[0,1],[8,-1],[13,-5],[14,-11],[11,-17],[2,-20]],n=prof.length,vs=[],ix=[],uv=[];
 for(let i=0;i<=nx;i++){const X=x0-(jL?0:6)+(w+(jL?0:6)+(jR?0:6))*i/nx,dr=Math.pow(noise(X*.045,4),1.3)*20+fbm(X*.09,1)*8,e=Math.min(1,Math.min(jL?9:i,jR?9:nx-i)/4);prof.forEach(([z,y],j)=>{const f=j>=8?(j-7)/4:0,bump=j>0&&j<5?(fbm(X*.02,z*.03)-.35)*13:j<8?(fbm(X*.05,z*.05)-.5)*1.6:0;vs.push(X,-top+y+bump-f*dr*.8-(1-Math.sqrt(1-(1-e)**2))*6,FR+z*(z>0?.65+.7*noise(X*.04,2):1));uv.push(X/150,z/110-y/110)})}
 for(let i=0;i<nx;i++)for(let j=0;j<n-1;j++){const a=i*n+j;ix.push(a,a+1,a+n,a+1,a+n+1,a+n)}
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.setIndex(ix);gg.computeVertexNormals();vcol(gg,(X,Y,z)=>mix(AT[0],AT[1],g01(.1+fbm(X*.018,z*.03,4)*.95+(z<20?(z+DEP)/DEP*.22:.1)-(Y<-top-9?.4:0))));add(gg,turfM);
 for(const sd of[-1,1]){if(sd<0?jL:jR)continue;const XE=sd<0?x0:x1,v2=[],i2=[],u2=[],nz=70;for(let i=0;i<=nz;i++){const z=FR+7-DEP*i/nz,dr=14+fbm(z*.05,XE)*24;[[-9,3],[0,1],[7,-4],[9,-10],[5,-dr]].forEach(([dx,y])=>{v2.push(XE+sd*dx,-top+y,z);u2.push(z/110,y/110)})}for(let i=0;i<nz;i++)for(let j=0;j<4;j++){const a=i*5+j;i2.push(a,a+1,a+5,a+1,a+6,a+5)}const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(v2,3));g2.setAttribute('uv',new THREE.Float32BufferAttribute(u2,2));g2.setIndex(i2);g2.computeVertexNormals();vcol(g2,()=>mix(AT[0],AT[1],.45));add(g2,turfM)}
 let fx=-1e6;if(w>330)for(let k=0;k<14;k++){const X=x0+w*rr(.2,.8),c=Math.floor(X/32),y=top/32;if((data.goal&&Math.abs(X-data.goal-24)<110)||secrets.some(q=>X>q.x-50&&X<q.x+178)||[-1,0,1].some(d=>rows[y-1]&&rows[y-1][c+d]!==T.EMPTY&&rows[y-1][c+d]!==undefined))continue;fx=X;falls.push([X,top]);break}
 for(let X=x0+4;X<x1-4;X+=rr(5,9))if(Math.abs(X-fx)>21)for(let k=0;k<4;k++)tufts.push({x:X+rr(-4,4),y:-top+rr(-2,1),z:FR+rr(-6,11),sx:1,sy:rr(6,13),sz:1,rz:rr(-.5,.5),rx:rr(.1,.8),c:mix(AT[0],AT[1],rr(.35,1.1))});
 for(let i=0;i<w/16;i++){const X=rr(x0+8,x1-8),z=FR-rr(20,190);for(let k=0;k<6;k++){const a=rr(-.6,.6);tufts.push({x:X+a*8,y:-top+2,z:z+rr(-3,3),sx:1.1,sy:rr(8,17),sz:1,rz:-a,c:mix(AT[0],AT[1],rr(.2,1))})}}
 for(let i=0;i<w/34;i++){const X=rr(x0+10,x1-10),z=R()<.4?FR-rr(0,8):FR-rr(60,170),H=rr(8,14),col=['#ffffff','#ffb8e0','#fff0a0','#c8b4ff'][(R()*4)|0];tufts.push({x:X,y:-top,z,sx:.6,sy:H,sz:.6,c:C(AT[0])});for(let k=0;k<5;k++){const a=k*1.257+X;petals.push({x:X+Math.cos(a)*2.3,y:-top+H+1+Math.sin(a)*2.3,z:z+1.5,sx:1.9,sy:1.9,sz:.9,c:C(col)})}petals.push({x:X,y:-top+H+1,z:z+2.4,sx:1.3,sy:1.3,sz:1,c:C('#ffb52e')})}
 // بلورات مغروسة في الجرف، وشلال ينزل من الحافة
 for(let i=0;i<w/170;i++){const X=rr(x0+24,x1-24),d=rr(70,190);if(top+d<LH-150)for(const [a,l] of[[0,1],[-.7,.65],[.65,.7]])gems.push({x:X,y:-top-d,z:FR+7,sx:rr(6,9)*l,sy:rr(18,27)*l,sz:8*l,rx:.45,rz:a,k:i%2})}
};
// شجرة السحاب: جذع أبيض بلفائف ذهبية وتاج من القطن
let treeN=0;const leaves=[],barkM=std({color:DARK?'#a8a4e0':'#f4ecff',map:wdT,bumpMap:wdT,bumpScale:1.6,roughness:.7});
const tree=(x,y,z,h,P=S,L=leaves)=>{const br=(a,b,r0,r1,bend)=>{const m=a.clone().lerp(b,.5).add(V3(bend,0,0)),c=new THREE.CatmullRomCurve3([a,m,b]),n=16,g=new THREE.TubeGeometry(c,n,1,12),p=g.attributes.position;for(let i=0;i<=n;i++){const q=c.getPointAt(i/n),r=r0+(r1-r0)*Math.pow(i/n,.7);for(let j=0;j<=12;j++){const k=i*13+j;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,q.y+(p.getY(k)-q.y)*r,q.z+(p.getZ(k)-q.z)*r)}}g.computeVertexNormals();add(g,barkM,0,0,0,P)};
 const LF=(treeN++)%2?TH.leaf:TH.leaf2,s=h/200,B=V3(x,y-3,z),T_=V3(x+rr(-10,10)*s,y+h*.55,z);br(B,T_,15*s,6*s,rr(-14,14)*s);
 const tips=[[-.95,.36,34],[.95,.36,34],[-.42,.47,42],[.45,.48,42],[0,.3,46]].map(([a,l,r])=>[V3(T_.x+Math.sin(a)*h*l,T_.y+Math.cos(a)*h*l*.78,z+rr(-10,10)*s),r*s]);
 for(const [e,r] of tips){br(T_,e,5*s,2*s,(e.x-T_.x)*.15);for(let i=0;i<11;i++){const a=R()*6.283,u=rr(-.5,.9),q=r*rr(.5,.72);const Y=u*r*.7;L.push({x:e.x+Math.cos(a)*r*.7,y:e.y+Y+6*s,z:e.z+Math.sin(a)*r*.5,sx:q*1.05,sy:q*.9,sz:q,ry:a,c:mix(LF[0],LF[1],g01(.4+u*.7+rr(-.18,.2))).lerp(C(LF[2]),g01(u-.1)*.8)})}}};
const column=(x,y,z,h,broken)=>{const G=new THREE.Group();G.position.set(x,y,z);S.add(G);const m=marb(DARK?'#b8b4ec':'#fbf6ff');add(new THREE.BoxGeometry(34,7,34),m,0,3.5,0,G);add(new THREE.BoxGeometry(28,5,28),goldM,0,9,0,G);const g=new THREE.CylinderGeometry(9,10.5,h,60,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),r=1-.09*Math.abs(Math.sin(a*8));let Y=p.getY(i);if(broken&&Y>h/2-1)Y-=6+6*Math.sin(a*2+x);p.setXYZ(i,p.getX(i)*r,Y,p.getZ(i)*r)}g.computeVertexNormals();add(g,m,0,11+h/2,0,G);
 if(broken){const f=add(new THREE.CylinderGeometry(9,9.6,26,40),m,30,8,16,G);f.rotation.set(1.571,0,.7);return}
 add(new THREE.TorusGeometry(10,2.4,12,40),goldM,0,11+h,0,G).rotation.x=1.571;add(new THREE.BoxGeometry(30,7,30),m,0,17+h,0,G);const o=add(new THREE.SphereGeometry(8.5,36,26),litM('#fff0b0','#ffb83a',DARK?1.3:.7),0,29+h,0,G);const l=S;S=G;spr(glowY,0,29+h,14,DARK?110:62,DARK?.8:.55);S=l};
// مروحة رياح
const wheel=(x,y,z,s)=>{const G=new THREE.Group();G.position.set(x,y,z);G.scale.setScalar(s);S.add(G);add(new THREE.CylinderGeometry(2,2.8,66,16),marb(),0,33,0,G);const cs=['#ff7eb6','#ffd257','#6fd0ff','#b48cff','#7fe0a8'];for(let i=0;i<5;i++){const sh=new THREE.Shape();sh.moveTo(0,0);sh.bezierCurveTo(4,12,2,24,-3,28);sh.bezierCurveTo(-15,25,-15,10,0,0);const g=new THREE.ExtrudeGeometry(sh,{depth:1.6,bevelSize:.8,bevelThickness:.8,bevelSegments:4,curveSegments:20}),k=add(g,new THREE.MeshPhysicalMaterial({color:cs[i],roughness:.35,clearcoat:.6}),0,68,4,G);k.rotation.set(.1,.25,i*1.257+x);}add(new THREE.SphereGeometry(4,24,18),goldM,0,68,7,G)};
// منصة سحابية بسطح مستوٍ وحزام ذهبي
const plats=[],slab=(X0,Y,w)=>{const g=new THREE.BoxGeometry(w+4,9,66,Math.ceil(w/3),6,22),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const e=Math.min(1,(w/2+2-Math.abs(x))/9),f=Math.min(1,(33-Math.abs(z))/9),r=Math.sqrt(1-(1-e)**2)*Math.sqrt(1-(1-f)**2);p.setXYZ(i,x*(y<0?1-8/w:1),y>0?y*(.1+.9*r)+(fbm((x+X0)*.06,z*.06)-.5)*1.6:y,z)}g.computeVertexNormals();add(g,new THREE.MeshLambertMaterial({color:TH.cl[0],emissive:TH.cl[1],emissiveIntensity:.42}),X0+w/2,Y-4.4,1);
 for(let x=1;x<w+2;x+=8)for(let k=0;k<2;k++){const a=x/w*2-1,r=rr(9,13)*(1-a*a*.18);plats.push({x:X0+x+rr(-3,3),y:Y-10-r*.35-k*4,z:k?rr(-6,10):rr(16,28),sx:r,sy:r*.78,sz:r,c:mix(TH.plat[0],TH.plat[1],k*.55+rr(0,.25))})}
 add(new THREE.CapsuleGeometry(2.4,w-14,6,10),goldM,X0+w/2,Y-7.5,37).rotation.z=1.571;for(let x=16;x<w;x+=32)add(new THREE.OctahedronGeometry(4.4,0),gemM,X0+x,Y-7.5,39)};
const ladder=(x,y0,y1)=>{for(const k of[-9,9])add(new THREE.CylinderGeometry(1.9,1.9,y1-y0,10),marb(),x+k,(y0+y1)/2,30);for(let y=y0+8;y<y1;y+=14)add(new THREE.CylinderGeometry(2,2,24,12),goldM,x,y,31).rotation.z=1.571};
if(WHAT==='front'){S=SF;
const open=(x,t)=>{const k=x<0||x>=cols?t:topOf(x);return k<0?1e5:k<=t?-1:k*32};
for(const [a,b,t] of runs)island(a*32-(a===0?120:0),b*32+(b>=cols-2?120:0),t*32,open(a-1,t),open(b,t));
for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.PLATFORM&&rows[y][x-1]!==T.PLATFORM){let e=x;while(rows[y][e]===T.PLATFORM)e++;slab(x*32,-y*32,(e-x)*32)}
for(let x=0;x<cols;x++)for(let y=0;y<30;y++)if(grid[y][x]===T.CLIMB&&(y===0||grid[y-1][x]!==T.CLIMB)){let e=y;while(e<30&&grid[e][x]===T.CLIMB)e++;ladder(x*32+16,-e*32,-y*32+4)}
for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.SPIKE)for(let k=0;k<5;k++)spk.push({x:x*32+4+k*6,y:-(y+1)*32+12,z:k%2?8:-16,sx:5.6,sy:rr(24,31),sz:5.6,ry:R()*3,rz:rr(-.12,.12)});
for(const [x,t] of falls){waterfall(x,-t+3,-Math.max(910,t+120),FR+22,42);const g=new THREE.PlaneGeometry(36,78,6,20),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)*.27);g.rotateX(-Math.PI/2);const k=add(g,new THREE.MeshBasicMaterial({map:fallT,transparent:true,toneMapped:false,fog:false}),x,-t+5,FR-16);k.rotation.x=.05;k.castShadow=false;for(const s of[-1,1])for(let z=-52;z<16;z+=11)stones.push({x:x+s*rr(20,24),y:-t+3,z:FR+z,sx:rr(5,8),sy:rr(4,6),sz:6,ry:z,c:mix('#c8c4f4','#8c88d0',R())})}
// بحر السحاب أسفل الجزر، ويبقى تحت سطح المشي حتى عند الأرض المنخفضة
const lowAt=X=>{let m=0;for(let k=-3;k<4;k++){const x=Math.floor(X/32)+k;if(x>=0&&x<cols)m=Math.max(m,topOf(x))}return m};
for(let X=-140;X<LW+140;X+=rr(20,34)){const k=noise(X*.006,3);for(const [z,dy] of[[FR+34,0],[FR+60,-34],[-90,8]]){const r=rr(26,46),lim=-lowAt(X)*32-66-r*.8;seaC.push({x:X+rr(-12,12),y:Math.min(-LH+62+k*44+dy+rr(-10,10),lim),z:z+rr(-10,10),sx:r*1.2,sy:r*.86,sz:r*.8,ry:X,c:mix(TH.cl[0],TH.cl[1],rr(0,.2))})}}
const busy=data.goal?[data.goal+24]:[];for(let y=0;y<30;y++)for(let x=0;x<cols;x++)if(rows[y][x]===T.GATE)busy.push(x*32+16);
let last=-999,lw=-999,n=0;
for(const [a,b,t] of runs){if(t<3)continue;const y=-t*32,x1=b*32-20;let x=a*32+(b-a>4?rr(34,60):(b-a)*16);
 for(;x<x1;x+=rr(76,125)){if(busy.some(q=>Math.abs(q-x)<78))continue;const k=(n++*5+(R()*3|0))%8,wide=Math.min(x-a*32,b*32-x);
  if(k<3&&x-last>190){last=x;tree(x,y,-rr(118,145),rr(165,225))}
  else if(k===3||k===1){if(wide>24)column(x,y,-96,k===1?48:rr(62,92),k===1)}
  else if(k===4&&x-lw>600){lw=x;wheel(x,y,-80,rr(.95,1.2))}
  else if(k===6||k===2){const s=rr(12,17),m=n%2?gemM:gemP;for(const [dx,h,r] of[[0,2.8,.05],[-.8,1.7,.4],[.8,2,-.35],[.3,1.2,-.7]]){const c=add(new THREE.CylinderGeometry(s*.05,s*.42,s*h,6),m,x+dx*s,y+s*h*.45,-84);c.rotation.z=r;c.rotation.y=dx}}
  else if(wide>40){const L=leaves,LF=n%2?TH.leaf:TH.leaf2,r=rr(15,20);for(const [dx,k2] of[[-1,.8],[0,1],[1.1,.7],[.4,.6]])L.push({x:x+dx*r,y:y+r*k2*.6,z:-86+dx*6,sx:r*k2,sy:r*k2*.85,sz:r*k2,c:mix(LF[0],LF[1],.6+dx*.3)})}}}
if(spk.length){const g=new THREE.ConeGeometry(1,1,6,5);vcol(g,(x,y)=>mix('#5a3cc0','#9ff0ff',g01(y+.5)));inst(g,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.15,clearcoat:.9,emissive:'#4a60e0',emissiveIntensity:.35}),spk)}
{const g=new THREE.OctahedronGeometry(1,0);inst(g,gemM,gems.filter(q=>q.k));inst(g,gemP,gems.filter(q=>!q.k))}
{const g=new THREE.ConeGeometry(1.5,1,5);g.translate(0,.5,0);inst(g,std({roughness:.9}),tufts)}
inst(stG,std({map:stT,bumpMap:stT}),stones);
inst(new THREE.SphereGeometry(1,12,8),std({roughness:.6,emissive:'#ffffff',emissiveIntensity:.08}),petals);
inst(pufG,pufM(DARK?.16:.12),leaves);inst(pufG,pufM(.36),plats);inst(pufG,pufM(.34),seaC,false);
}

// الغرف السرية: مغارة بلورية زرقاء بفتحة من السطح
if(WHAT==='front'){for(const q of secrets){const k=4,m0=22,cw=128+m0*2,topY=q.y-32,up=26,ch=up+32+32+m0,c=document.createElement('canvas');c.width=cw*k;c.height=ch*k;const g=c.getContext('2d');g.scale(k,k);const ox=m0,ry=up+32;
 const path=(o)=>{g.beginPath();const J=(v,i)=>v+(hash(i,q.x,3)-.5)*5;g.moveTo(ox+32+6-o,up-7);g.lineTo(ox+96-6+o,up-7);g.lineTo(J(ox+96+o,1),ry-9);g.lineTo(ox+122+o,ry-8-o);g.lineTo(ox+129+o,J(ry+6,2));g.lineTo(ox+128+o,ry+31+o*.4);for(let i=7;i>=0;i--)g.lineTo(ox+i*18.3,ry+31.5+o*.4+(hash(i,q.x,5)-.5)*2);g.lineTo(ox-1-o,J(ry+6,4));g.lineTo(ox+6-o,ry-8-o);g.lineTo(J(ox+32-o,6),ry-9);g.closePath()};
 g.shadowColor='rgba(14,14,60,.75)';g.shadowBlur=22;path(1);g.fillStyle='#161a52';g.fill();g.shadowBlur=0;path(0);const l=g.createRadialGradient(ox+64,ry+10,4,ox+64,ry+6,80);l.addColorStop(0,'#6f86e8');l.addColorStop(.5,'#343c98');l.addColorStop(1,'#161a52');g.fillStyle=l;g.fill();g.save();g.clip();
 for(let i=0;i<46;i++){const x=ox+hash(i,2,q.x)*128,y=up-14+hash(i,3,q.x)*82,s=5+hash(i,4,1)*13;g.fillStyle=hash(i,1,q.x)<.5?'rgba(170,200,255,.12)':'rgba(10,12,60,.25)';g.beginPath();for(let j=0;j<5;j++){const a=j*1.257+i;g.lineTo(x+Math.cos(a)*s*(.6+hash(i,j,2)*.6),y+Math.sin(a)*s*(.6+hash(i,j,2)*.6))}g.fill()}
 g.fillStyle='#232a78';for(const [x0,x1] of[[4,30],[98,124]])for(let x=x0;x<x1;x+=6){const h=3+hash(x,q.x,7)*10;g.beginPath();g.moveTo(ox+x-3,ry-10);g.lineTo(ox+x+3,ry-10);g.lineTo(ox+x,ry-9+h);g.fill()}
 const f=g.createLinearGradient(0,ry+20,0,ry+33);f.addColorStop(0,'rgba(200,215,255,0)');f.addColorStop(1,'rgba(190,235,190,.9)');g.fillStyle=f;g.fillRect(0,ry+18,cw,18);const sh=g.createLinearGradient(0,up-16,0,up+20);sh.addColorStop(0,'rgba(14,16,66,.8)');sh.addColorStop(1,'rgba(14,16,66,0)');g.fillStyle=sh;g.fillRect(0,0,cw,up+20);g.restore();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const z=FR+40,mm=new THREE.Mesh(new THREE.PlaneGeometry(cw,ch),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,fog:false}));mm.position.set(q.x+64,-(topY-up+ch/2)+SLOPE*z,z);mm.renderOrder=5;SF.add(mm)}}
// ===== الخلفية =====
if(WHAT==='shared'||WHAT==='back'){S=SV;const base=-1010;
const dome=(x,z,s,k)=>{const q=cell(x/s+k,z/s+k);return Math.sqrt(g01(1-(q.dx*q.dx+q.dy*q.dy)*1.25))*(.55+.6*hash(q.i,q.j,k))};
const HT=(X,z)=>{const w=(fbm(X*.002,z*.002,1)-.5)*200;return base-60+fbm(X*.0011,z*.0014,2)*210+dome(X+w,z,340,1)*120+dome(X,z+w,130,5)*42};
{const g=new THREE.PlaneGeometry(9000,4200,640,320);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i)+cx,z=p.getZ(i)-1960;p.setXYZ(i,X,HT(X,z),z)}g.computeVertexNormals();vcol(g,(X,Y)=>mix(TH.cl[1],TH.cl[0],g01((Y-base+20)/260)*.85));add(g,new THREE.MeshLambertMaterial({vertexColors:true,emissive:TH.cl[1],emissiveIntensity:.32})).castShadow=false;
 const L=[];for(let i=0;i<420;i++){const z=-240-Math.pow(R(),.8)*3000,X=cx+rr(-1,1)*(700+(-z)*.75),r=rr(24,62);L.push({x:X,y:HT(X,z)-r*.1,z,sx:r*1.25,sy:r*.85,sz:r,c:mix(TH.cl[0],TH.cl[1],rr(.2,.45))})}inst(pufG,pufM(.32),L,false,false)}
// جزر طائرة بشلالات
const rockM2=std({vertexColors:true,map:stT}),LV=[];
const isle=(x,y,z,r,o={})=>{const N=72,K=26,vs=[],ix=[],cl_=[];for(let j=0;j<=K;j++){const t=j/K;for(let i=0;i<=N;i++){const a=i/N*6.283,ca=Math.cos(a),sa=Math.sin(a),n=fbm(ca*1.6+x*.01,sa*1.6+t*2.4,t*3);const rad=t<.12?r*(t/.12)*(1+.12*(n-.45)):r*Math.pow(1-(t-.12)/.88,.72)*(1.02+.55*(n-.45)*(1+t));const yy=t<.12?r*.05*(1-(t/.12)**2):-r*1.25*Math.pow((t-.12)/.88,1.25)-r*.12*n;vs.push(ca*rad,yy,sa*rad);const c=t<.17?mix(TH.top[0],TH.top[1],g01(n*1.3)):mix(TH.rock[0],TH.rock[1],g01(n*1.7-.3+Math.floor(t*9+n*3)%2*.25));c.lerp(FOGC,g01(-z/9000)*.35);cl_.push(c.r,c.g,c.b)}}
 for(let j=0;j<K;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;ix.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(vs.filter((_,i)=>i%3!==2).map(k=>k/160),2));g.setIndex(ix);g.computeVertexNormals();const m=add(g,rockM2,x,y,z);m.material.side=THREE.DoubleSide;
 for(let i=0;i<(o.trees??3);i++){const a=rr(-1,1);if(o.keep&&Math.abs(a)<.55)continue;tree(x+a*r*.72,y+r*.02,z+rr(-.2,.35)*r,r*rr(.42,.62),SV,LV)}
 if(o.fall)waterfall(x+o.fall*r,y,y-(o.len||r*1.9),z+r*Math.sqrt(1-o.fall*o.fall)*.98,r*.17,SV,true);
 const L=[];cloud(L,x+rr(-.3,.3)*r,y-r*1.05,z+r*.35,r*1.5,r*.2);inst(pufG,pufM(.34,{transparent:true,opacity:.95}),L,false,false)};
isle(cx-620,base+430,-1500,150,{fall:.35,trees:3});isle(cx+640,base+330,-1150,105,{fall:-.3,trees:2});isle(cx+1130,base+560,-2100,190,{fall:-.45});isle(cx-1350,base+640,-2500,210,{fall:.5});isle(cx-120,base+720,-2900,120,{trees:2});isle(cx+1900,base+420,-2500,170,{fall:.2});isle(cx-2100,base+400,-2300,150,{});
// قصر السماء على جزيرته
{const X=cx+230,z=-2350,r=330,y=base+330;isle(X,y,z,r,{fall:-.42,trees:7,keep:1,len:520});waterfall(X+r*.5,y,y-520,z+r*.84,42,SV,true);
 const G=new THREE.Group();G.position.set(X,y+10,z);G.scale.setScalar(.92);S.add(G);const m=marb(DARK?'#8c8cdc':'#fdf8ff'),m2=marb(DARK?'#6c6cc0':'#d8d4f6'),dm=new THREE.MeshPhysicalMaterial({color:'#ffcf4e',metalness:.45,roughness:.28,emissive:'#c07a10',emissiveIntensity:.4}),bl=new THREE.MeshPhysicalMaterial({color:DARK?'#4a64d8':'#4f9cf0',roughness:.3,clearcoat:.5}),win=DARK?new THREE.MeshBasicMaterial({color:'#ffe08a',toneMapped:false,fog:false}):litM('#7fc0ff','#3f8ce8',.4);
 const dg=(()=>{const P=[];for(let i=0;i<=30;i++){const t=i/30;P.push(new THREE.Vector2(Math.max(.001,(t<.35?1+.16*Math.sin(t/.35*Math.PI*.9):1.05*Math.pow(1-(t-.35)/.65,.62))),t*1.5))}return new THREE.LatheGeometry(P,48)})();
 for(const [x,h,rr_,zz,mt] of[[0,250,62,0,dm],[-118,176,38,30,bl],[118,176,38,30,bl],[-206,116,30,54,dm],[206,116,30,54,dm],[-60,214,24,-30,bl],[60,214,24,-30,bl]]){add(new THREE.CylinderGeometry(rr_*.9,rr_,h,40),m,x,h/2,zz,G);add(new THREE.CylinderGeometry(rr_*1.12,rr_*.95,rr_*.24,40),m2,x,h,zz,G);add(new THREE.TorusGeometry(rr_*1.1,rr_*.06,10,48),dm,x,h+rr_*.12,zz,G).rotation.x=1.571;const d=add(dg,mt,x,h+rr_*.12,zz,G);d.scale.setScalar(rr_*.92);add(new THREE.CylinderGeometry(.8,1.8,rr_*.7,8),dm,x,h+rr_*1.75,zz,G);add(new THREE.SphereGeometry(rr_*.1,16,12),dm,x,h+rr_*2.1,zz,G);for(const f of h>150?[.45,.72]:[.6])for(const a of[-.55,0,.55]){const k=add(new THREE.CapsuleGeometry(rr_*.1,rr_*.3,6,12),win,x+Math.sin(a)*rr_*.95,h*f,zz+Math.cos(a)*rr_*.95,G);k.rotation.y=a}}
 add(new THREE.BoxGeometry(410,66,70),m,0,33,40,G);add(new THREE.BoxGeometry(420,8,78),dm,0,68,40,G);for(let i=0;i<13;i++){if(i>4&&i<8)continue;add(new THREE.CapsuleGeometry(8,26,6,14),win,-186+i*31,30,76,G)}{const k=add(new THREE.CapsuleGeometry(24,34,10,30),win,0,28,72,G);k.scale.z=.5;add(new THREE.TorusGeometry(27,4,12,40,Math.PI),dm,0,45,80,G)}const l=S;S=G;if(DARK)spr(glowY,0,90,140,620,.5);S=l}
// منطادان
if(!STORM)for(const [x,y,z,s,a,b] of[[cx-330,base+620,-1250,46,'#ff6fa8','#fff2d8'],[cx+850,base+770,-1900,52,'#ffb636','#7a5cf0']]){const G=new THREE.Group();G.position.set(x,y,z);G.scale.setScalar(s);S.add(G);const g=new THREE.SphereGeometry(1,64,40),p=g.attributes.position;for(let i=0;i<p.count;i++){const Y=p.getY(i),t=Math.atan2(p.getZ(i),p.getX(i)),f=(Y<0?1-.42*Y*Y:1)*(1-.03*Math.abs(Math.sin(t*6)));p.setXYZ(i,p.getX(i)*f,Y<0?Y*1.25:Y,p.getZ(i)*f)}g.computeVertexNormals();vcol(g,(X,Y,Z)=>C(Math.floor((Math.atan2(Z,X)+3.2)/6.283*12)%2?a:b));add(g,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.4,clearcoat:.3}),0,0,0,G);add(new THREE.CylinderGeometry(.24,.18,.28,20),wood('#b0743c'),0,-1.75,0,G);for(const k of[-1,1])add(new THREE.CylinderGeometry(.012,.012,.55,6),wood('#7a4c28'),k*.2,-1.4,.1,G)}
{const o=mix('#ffffff',TH.leaf[1],.5);inst(pufG,pufM(.2),LV,false,false)}
S=SV;{const t=soft(TH.mist[0],TH.mist[1]);for(let i=0;i<14;i++){const s=spr(t,cx+rr(-1700,1700),base+rr(60,260),-rr(900,3300),1,.5,false);s.scale.set(rr(700,1600),rr(110,240),1)}}
// قوس قزح
if(!DARK){const g=new THREE.RingGeometry(1500,1760,160,24,0,Math.PI),c=document.createElement('canvas');const p=g.attributes.position,a=[];const RB=['#a070ff','#5a90ff','#48d0e8','#6fe08a','#ffe35a','#ffa24a','#ff6a7c'];for(let i=0;i<p.count;i++){const r=(Math.hypot(p.getX(i),p.getY(i))-1500)/260,k=r*6,j=Math.min(5,Math.floor(k)),o=mix(RB[j],RB[j+1],k-j),e=Math.sin(r*Math.PI);a.push(o.r,o.g,o.b,Math.pow(e,.7)*.62*g01(p.getY(i)/700))}g.setAttribute('color',new THREE.Float32BufferAttribute(a,4));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,toneMapped:false}));m.position.set(cx-520,base-250,-3900);S.add(m)}
// جبال من السحاب الركامي
S=SM;{const L=[];for(const [x,z,w,h] of[[-2500,-4700,1500,900],[-900,-5000,1300,620],[700,-5200,1400,760],[2300,-4800,1500,1000],[3900,-4900,1500,800],[-4000,-4900,1500,760],[-1700,-4200,1100,380],[1500,-4200,1200,400],[0,-4100,1000,260],[3000,-4100,1100,330],[-3100,-4100,1100,360]]){const n=Math.round(w*h/5200);for(let i=0;i<n;i++){const a=rr(-1,1),H=h*Math.pow(1-a*a,.8)*(.72+.42*noise(a*4+x,2)),t=Math.pow(R(),.75),r=rr(70,150)*(1.1-t*.42);L.push({x:cx+x+a*w*.5*(1-t*.3),y:base+20+t*H,z:z+rr(-130,130)+(1-t)*140,sx:r*1.15,sy:r*.92,sz:r,ry:a*3,c:mix(TH.cl[0],TH.cl[1],g01(.5-t*.55+rr(-.1,.1))).lerp(FOGC,.18+.3*g01(1-t*1.4))})}}inst(pufG,pufM(.36,{fog:false}),L,false,false)}
S=SK;if(NIGHT){const st=new THREE.BufferGeometry(),a=[];for(let i=0;i<1100;i++)a.push(cx+rr(-4300,4300),cy+rr(-200,1800),-6300);st.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const p=new THREE.Points(st,new THREE.PointsMaterial({color:'#fffbe8',size:2.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.9}));p.frustumCulled=false;S.add(p);const h=soft('rgba(255,255,255,1)','rgba(180,200,255,0)');for(let i=0;i<26;i++)spr(h,cx+rr(-2400,2400),cy+rr(100,1500),-6200,rr(30,60),.9)}
}

// ===== أعداء السماء =====
const phy=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.42,clearcoat:.35,...o});
const brow=(G,x,y,z,r,c='#22306c',w=4.4)=>{const b=add(new THREE.CapsuleGeometry(.95,w,6,10),std({color:c}),x,y,z,G);b.rotation.z=1.571+r};
const boltG=(()=>{const s=new THREE.Shape();[[2,10],[-4,0],[-.6,0],[-2.4,-10],[4.4,2.4],[.8,2.4]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));const g=new THREE.ExtrudeGeometry(s,{depth:1.6,bevelSize:.6,bevelThickness:.6,bevelSegments:3});return g})();
const volt=litM('#ffe14a','#ffb400',.75);
// جناح بريش متدرج: كل ريشة شكل بيضوي طويل
const wing=(G,x,y,z,sd,a,cs,s=1)=>{const W=new THREE.Group();W.position.set(x,y,z);W.rotation.set(0,sd>0?-.25:.35,a);G.add(W);for(const [n,l0,l1,w,c,dz] of[[7,24,13,3.3,cs[0],0],[6,17,9,3.2,cs[1],1.5],[5,10,6,3,cs[2],2.8]])for(let i=0;i<n;i++){const t=i/(n-1),L=(l0+(l1-l0)*t)*s,an=-.15-t*1.35,f=sp(W,Math.cos(an)*L*.55+(-3*t),Math.sin(an)*L*.55,dz*sd,L*.62,w*s,1.5,phy(c));f.rotation.z=an}sp(W,2,1,1.6*sd,7*s,4*s,2.6,phy(cs[2]));return W};
const foes={
 stormBird:(G,t,dive)=>{const w=Math.sin(t*6.283),B='#3f62e6',D='#2440b4',Lq='#9fc4ff';
  wing(G,-3,24,-7,-1,1.15+w*.5,[D,'#3454cc',B]).scale.x=-1;
  for(let i=0;i<5;i++){const a=-.28+i*.14,f=sp(G,-22,15+i*1.6,-2+i,11,2.6,1.6,phy(i%2?D:'#3454cc'));f.rotation.z=-a+.1}
  sp(G,-2,17,0,17,11.4,11,phy(B));sp(G,2,13.4,2.4,13,8.6,9.6,phy('#eaf4ff'));sp(G,13,24,1,10.4,10,9.6,phy(B));sp(G,15.4,21,3.4,7.8,6.4,7.4,phy('#eaf4ff'));
  for(const [x,y,r,s] of[[9,35,.35,.95],[4,31.5,.75,.72],[14,35.5,-.05,.72]]){const b=add(boltG,volt,x,y,0,G);b.scale.setScalar(s*.82);b.rotation.z=r}
  {const g=new THREE.ConeGeometry(4.2,11,28),b=add(g,phy('#ffb02a',{emissive:'#c06000',emissiveIntensity:.25}),26,21.6,3,G);b.rotation.z=-1.75;b.scale.z=.85;const c=add(new THREE.ConeGeometry(2.8,6.5,24),phy('#f08a18'),23.4,17.8,3,G);c.rotation.z=-1.9}
  eye(G,16.4,25.4,8.6,1.05,.3,'#ffb400',.25);eye(G,20.6,25.6,4.6,.8,.3,'#ffb400',.9);brow(G,16.6,30.2,10.4,-.42,D,5.4);
  wing(G,-1,21,9,1,.55+w*.6+(dive?.5:0),[D,'#3a5cda',Lq]).scale.x=-1;
  for(const k of[-1,1]){const l=add(new THREE.CapsuleGeometry(1.2,5,6,10),phy('#ffb02a'),-1+k*4,5,3+k*3,G);l.rotation.z=-.5;for(const a of[-.5,0,.5])add(new THREE.CapsuleGeometry(.9,3,5,8),phy('#ffb02a'),1+k*4+Math.cos(a)*1.6,2,3+k*3+a*4,G).rotation.z=1.4}
  const l=S;S=G;spr(glowB,-2,18,-22,62,.35);S=l},
 cloudJelly:(G,t)=>{const w=Math.sin(t*6.283);G.position.y=6+w;const m=(c,e=.3)=>new THREE.MeshPhysicalMaterial({color:c,emissive:'#8a8cf0',emissiveIntensity:e,roughness:.55,sheen:1,sheenColor:C('#ffffff')});
  for(let i=0;i<6;i++){const x=-11+i*4.4,L=[14,18,15,19,16,12][i],P=[];for(let k=0;k<=8;k++)P.push(V3(x+Math.sin(k*.9+t*6.283+i)*1.9*(k/8+.2),10-L*k/8,Math.sin(i*2)*4));const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),40,1.7,12),p=g.attributes.position;vcol(g,(X,Y)=>mix('#fff29a',i%2?'#ff9be0':'#8fc4ff',g01((Y+8)/18)));add(g,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.3,emissive:'#7a70e0',emissiveIntensity:.25}),0,0,0,G);const e=P[8];sp(G,e.x,e.y,e.z,2.3,2.3,2.3,volt)}
  const A=[[0,19,0,14.5],[-10.5,15.5,1,9],[10.5,15.5,1,9],[-6.5,25,-1,9.6],[7,25.5,-1,9.2],[0,28.5,-2,9],[-4.5,13.6,6,7.6],[5,13.6,6,7.6],[0,17,6,10.5]];const g=pufG;for(const [x,y,z,r] of A){const k=add(ico(5),m(y>22?'#d9dcff':y<18?'#a9b0ff':'#c2c8ff',.12),x,y,z,G);k.scale.set(r,r*.9,r)}
  for(const k of[-1,1]){eye(G,k*5.2,19,15,1.12,.12,'#6a3ce0',k*.16);brow(G,k*5.6,25,14.8,k*.4,'#5a5cb8',5);sp(G,k*10.6,14,13.4,2.3,1.5,1,std({color:'#ffa8d8'}))}sp(G,0,12.4,15.6,2.6,1.9,1.1,std({color:'#4a2a78'}));
  const l=S;S=G;spr(glowB,0,17,-20,62,.4);S=l},
 windWisp:(G,t)=>{const w=Math.sin(t*6.283);G.position.y=2+w;const a0=t*6.283;const P=[];for(let i=0;i<=120;i++){const u=i/120,a=u*20+a0,r=1.4+12*Math.pow(u,1.25);P.push(V3(Math.cos(a)*r+Math.sin(u*5+a0)*2.2*(1-u),u*21,Math.sin(a)*r*.8))}
  {const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),420,1,14),p=g.attributes.position,c=new THREE.CatmullRomCurve3(P);for(let i=0;i<=420;i++){const q=c.getPointAt(i/420),r=.7+2.3*(i/420);for(let j=0;j<=14;j++){const k=i*15+j;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,q.y+(p.getY(k)-q.y)*r*1.15,q.z+(p.getZ(k)-q.z)*r)}}g.computeVertexNormals();vcol(g,(x,y)=>mix('#0894a8','#7ff0dc',g01(y/24+(fbm(x*.3,y*.3)-.45)*.5)));add(g,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:.6,emissive:'#18a0a8',emissiveIntensity:.2}),0,0,0,G)}
  sp(G,0,22,0,13.4,12,11.6,phy('#3fd8cc',{emissive:'#10a0a8',emissiveIntensity:.12}));for(const [x,y,r,s] of[[-9,33,.7,1],[-3,37,.25,1.2],[5,35,-.3,.95]]){const g=new THREE.TorusGeometry(4*s,1.7*s,12,30,4.2),k=add(g,phy('#7ff0e0'),x,y,0,G);k.rotation.z=r+.6}
  for(const k of[-1,1]){eye(G,1+k*4.7,23.4,10,1.1,.28,'#0f8c98',k*.2);brow(G,1+k*4.9,28.8,10.6,k*.22,'#127884',4.6);sp(G,1+k*8.8,18.6,8.6,2,1.3,1,std({color:'#ff9cc0'}));const h=sp(G,k*15,17+k*w*2,5,3.6,3,3,phy('#66e4d4'));h.rotation.z=k*.5}
  sp(G,1.2,17,11.4,3.2,2,1,std({color:'#0c4c58'}));const l=S;S=G;spr(soft('rgba(170,255,240,.9)','rgba(90,220,220,0)'),0,18,-18,52,.4);S=l},
 skyDrake:(G,t,open_)=>{const w=Math.sin(t*6.283),T1='#22b8a4',T2='#128074',CR='#fff0c4',b=phy(T1),d=phy(T2),c=phy(CR);
  const mem=(x,y,z,a,sd)=>{const W=new THREE.Group();W.position.set(x,y,z);W.rotation.set(0,sd>0?.3:-.3,a);G.add(W);const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(-6,14,-14,24);s.quadraticCurveTo(-17,17,-24,15);s.quadraticCurveTo(-21,9,-25,2);s.quadraticCurveTo(-17,3,-15,-4);s.quadraticCurveTo(-8,1,0,0);const g=new THREE.ExtrudeGeometry(s,{depth:.8,bevelSize:.5,bevelThickness:.5,bevelSegments:3,curveSegments:24});add(g,phy(sd>0?'#ffb45c':'#e08a3c',{side:THREE.DoubleSide}),0,0,0,W);for(const [X,Y] of[[-14,24],[-24,15],[-25,2],[-15,-4]]){const l=Math.hypot(X,Y),k=add(new THREE.CylinderGeometry(.6,1.5,l,10),d,X/2,Y/2,.6,W);k.rotation.z=Math.atan2(Y,X)-1.571}};
  mem(-2,24,-7,-.2+w*.4,-1);
  {const P=[V3(-31,18+w*2,0),V3(-25,9,0),V3(-14,11,0),V3(0,15,0),V3(10,20,0)],cv=new THREE.CatmullRomCurve3(P),n=50,g=new THREE.TubeGeometry(cv,n,1,24),p=g.attributes.position;for(let i=0;i<=n;i++){const u=i/n,q=cv.getPointAt(u),r=1+10*Math.pow(Math.sin(Math.pow(u,1.25)*2.55),1.15);for(let j=0;j<=24;j++){const k=i*25+j;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,q.y+(p.getY(k)-q.y)*r,(p.getZ(k)-q.z)*r)}}g.computeVertexNormals();const nn=g.attributes.normal;vcol(g,(X,Y,Z,i)=>mix(T1,CR,sm(g01((-nn.getY(i)+nn.getZ(i)*.25-.35)*3))));add(g,phy('#fff',{vertexColors:true}),0,0,0,G);for(let i=0;i<9;i++){const u=.1+i*.088,q=cv.getPointAt(u),r=1+10*Math.pow(Math.sin(Math.pow(u,1.25)*2.55),1.15);const k=add(new THREE.ConeGeometry(1.9,5.5,10),phy('#ffb02a'),q.x,q.y+r+1.2,0,G);k.scale.z=.5;k.rotation.z=.35}const f=add(new THREE.OctahedronGeometry(4,0),phy('#ffb02a'),-33,20+w*2,0,G);f.scale.set(.8,1.3,.5);f.rotation.z=.6}
  for(const [x,z,D] of[[-6,-5,d],[6,-5,d],[-6,6,b],[7,6,b]]){const k=sp(G,x,6.5,z,4.4,6,4,D);k.rotation.z=.3;sp(G,x+2.4,2.4,z+.6,4.2,2.4,3.4,D);for(const a of[-1,0,1])add(new THREE.ConeGeometry(.8,2.4,8),std({color:'#fff6dc'}),x+6.2,2,z+.6+a*2,G).rotation.z=-1.57}
  sp(G,14,27,1,11.6,11,10.6,b);sp(G,22,22.6,2,8.2,6,7.2,b);sp(G,21.6,open_?17.4:19.6,2.2,7,3,6.2,c);if(open_){sp(G,24,20,3,5.4,2.8,5.4,std({color:'#6a1838'}));const l=S;S=G;spr(glowB,30,20,14,24,1);S=l;const z=add(boltG,volt,32,20,8,G);z.scale.setScalar(.7);z.rotation.z=1.2}
  for(const k of[-1,1]){sp(G,27.6,25.2,2+k*3,1.1,.8,.8,std({color:'#0c4c48'}));const h=add(new THREE.ConeGeometry(2.4,13,16),phy('#ffd257'),6+k*1.5,38,k*5,G);h.rotation.z=.55;const e=sp(G,3.4,30,k*8.4,6,2.8,1.4,d);e.rotation.z=-.45}
  eye(G,15.4,28.8,9.4,1.2,.3,'#8a3cf0',.2);eye(G,20.6,29,6.4,.85,.3,'#8a3cf0',.8);brow(G,15.8,34.2,10.8,-.36,T2,5.6);for(const x of[24.6,20])add(new THREE.ConeGeometry(.9,2.6,8),std({color:'#fff'}),x,19.4,8.2,G).rotation.x=Math.PI;
  mem(-1,23,8,.15+w*.5,1)}
};
// مواضع الشلالات: تُرسم فوقها خطوط ماء متحركة
window.extras=()=>({falls:falls.map(([x,t])=>[Math.round(x),t])});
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
 put('spring',60,44,30,36,1,()=>{add(new THREE.CylinderGeometry(17,19,6,40),marb(),0,3,0);const P=[];for(let i=0;i<=80;i++){const a=i/80*6.283*3;P.push(V3(Math.cos(a)*11,6+i/80*12,Math.sin(a)*11))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),160,2,10),goldM);const k=add(candy('#ff6fb4','#fff6fb'),std({vertexColors:true,roughness:.5}),0,22,0);k.scale.set(23,7.5,20);add(new THREE.TorusGeometry(22,1.5,10,60),goldM,0,22,0).rotation.x=1.571});
 // قوس الهدف: أعمدة رخام وقوس مذهّب وشمس بلورية وسحابتان عند القاعدة
 put('goal',136,152,68,142,1,()=>{const a=marb('#fbf6ff'),b=marb('#d5d6fb'),cl=[];for(const k of[-1,1]){add(new THREE.BoxGeometry(24,8,26),b,k*43,4,0);add(new THREE.BoxGeometry(21,3,24),goldM,k*43,9.4,0);const g=new THREE.CylinderGeometry(7.4,8.4,52,60,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=Math.atan2(p.getZ(i),p.getX(i)),r=1-.09*Math.abs(Math.sin(q*8));p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r)}g.computeVertexNormals();add(g,a,k*43,37,0);add(new THREE.TorusGeometry(8,2,12,36),goldM,k*43,62,0).rotation.x=1.571;add(new THREE.BoxGeometry(20,5,22),a,k*43,66,0);cloud(cl,k*50,4,12,26,8,4)}
  for(let i=0;i<9;i++){const q=(i+.5)/9*Math.PI,m=add(new THREE.BoxGeometry(15.8,14.4,20),i%2?a:b,Math.cos(q)*43,68+Math.sin(q)*42,0);m.rotation.z=q-1.571;if(i%2)add(new THREE.OctahedronGeometry(3,0),gemM,Math.cos(q)*43,68+Math.sin(q)*42,11)}
  {const t=add(new THREE.TorusGeometry(51,2,12,80,Math.PI),goldM,0,68,6)}
  for(let i=0;i<9;i++){const q=i/8*Math.PI,c=add(new THREE.ConeGeometry(2,8,12),goldM,Math.cos(q)*13,120+Math.sin(q)*13,8);c.rotation.z=q-1.571}const g=add(new THREE.SphereGeometry(10,40,28),litM('#ffe27a','#ffa61e',.6),0,120,8);g.scale.z=.6;inst(pufG,pufM(.36),cl)});
 // بوابات من قضبان زرقاء بأطواق ذهبية؛ العريضة لها قفل
 for(const [gw,gh] of data.gates)put('gate'+gw+'x'+gh,gw*32+16,gh*32+26,8,gh*32+18,1,()=>{const w=gw*32,h=gh*32,n=gw>1?Math.round(w/11):3,m=std({color:'#4f6fe0',metalness:.4,roughness:.35});for(let i=0;i<n;i++){const X=(i+.5)*w/n;add(new THREE.CylinderGeometry(3.8,3.8,h-4,16),m,X,h/2,0);add(new THREE.ConeGeometry(4.6,11,4),goldM,X,h+2,0)}for(const y of[7,h*.5,h-10]){add(new THREE.BoxGeometry(w+4,5,15),goldM,w/2,y,0);for(let i=0;i<n;i++)add(new THREE.OctahedronGeometry(2,0),gemP,(i+.5)*w/n,y,8)}if(gw>1){const lk=add(new THREE.CylinderGeometry(10,10,5,30),goldM,w/2,h*.5,10);lk.rotation.x=1.571;add(new THREE.BoxGeometry(3.6,9,2),std({color:'#28306e'}),w/2,h*.49,13.2)}});
 // حجر متشقق: فاتح كي يُعرف أنه ينكسر
 const crackM=(w,h,base)=>{const c=cvs(256,256*h/w),g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,c.height);for(let i=0;i<60;i++){g.fillStyle=R()<.5?'rgba(255,255,255,.14)':'rgba(60,70,190,.13)';g.beginPath();const x=R()*256,y=R()*c.height,s=12+R()*30;for(let j=0;j<5;j++)g.lineTo(x+Math.cos(j*1.257+i)*s,y+Math.sin(j*1.257+i)*s);g.fill()}g.lineJoin='round';for(const [o,col,lw] of[[3,'rgba(255,255,255,.9)',9],[0,'#5557b8',7]]){g.strokeStyle=col;g.lineWidth=lw;for(const P of [[.3,0,.42,.3,.28,.55,.45,1],[.42,.3,.72,.42,.62,.75,.8,1],[.72,.42,1,.3],[.28,.55,0,.7]]){g.beginPath();for(let i=0;i<P.length;i+=2)g.lineTo(P[i]*256+o,P[i+1]*c.height+o);g.stroke()}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return std({map:t,roughness:.75})};
 put('break',44,64,6,28,1,()=>{add(new THREE.BoxGeometry(31.6,33,58),crackM(1,1,'#c4c6f6'),16,-16.5,-2)});
 put('crumble',40,44,4,20,1,()=>{const g=new THREE.BoxGeometry(31,13,62,8,3,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=(fbm(p.getX(i)*.11+3,p.getY(i)*.2,p.getZ(i)*.09)-.5)*4;p.setXYZ(i,p.getX(i)+(Math.abs(p.getX(i))>15?-Math.abs(k):0),p.getY(i)+(p.getY(i)<-6?k*1.6:0),p.getZ(i)+k)}g.computeVertexNormals();add(g,crackM(2,1,'#e2dcff'),16,-6.8,-5)});
 put('lift96',118,64,11,20,1,()=>{plats.length=0;slab(0,0,96);inst(pufG,pufM(.36),plats.splice(0))});
 put('plank',40,44,4,20,1,()=>{for(let i=0;i<4;i++){const m=add(new THREE.BoxGeometry(7.3,5,58),wood(i%2?'#f0c890':'#d49a5c'),4+i*8,-3.2+(i%2)*.6,-3);m.rotation.y=(i%3-1)*.03}for(const z of[22,-26]){const m=add(new THREE.CylinderGeometry(1.8,1.8,33,8),goldM,16,.4,z);m.rotation.z=1.571}});
 // الأعداء
 const foe=(n,s,x,yaw,...a)=>{seed=11;const G=new THREE.Group();S.add(G);const H=new THREE.Group();G.add(H);foes[n](H,...a);G.position.x=x;G.scale.setScalar(s);G.rotation.y=yaw;return G};
 put('stormBird',84,84,46,64,8,(t)=>foe('stormBird',.92,1,0,t,0));put('stormBirdDive',84,84,46,64,4,(t)=>{const G=foe('stormBird',.92,-6,0,t,1);G.rotation.z=-.5;G.position.y=6});
 put('cloudJelly',66,72,33,56,8,(t)=>foe('cloudJelly',.92,0,0,t));
 put('windWisp',58,60,29,50,8,(t)=>foe('windWisp',.88,0,.12,t));
 put('skyDrake',92,72,46,62,8,(t)=>foe('skyDrake',.98,2,0,t,0));put('skyDrakeHot',100,72,46,62,4,(t)=>foe('skyDrake',.98,2,0,t,1));
 S=SF;const o=cvs(cv.width,Y+RH);o.getContext('2d').drawImage(cv,0,0);
 return{url:blobURL(o,.9),K,meta}};
// الغيوم: كل غيمة في صورتها داخل ورقة واحدة
window.bakeClouds=()=>{const cl=[],cc=document.createElement('canvas');cc.width=560;cc.height=1400;/* مجموع ارتفاعات الغيوم الخمس نحو 1200 */const g=cc.getContext('2d');let yy=0;[.8,.62,.9,.55,.72].forEach((s,i)=>{const sx=VW/2+1600*i*D/(D+5600),sy=VH/2-UP+UP*D/(D+5600);const w=Math.round(230*s+20),h=Math.round(90*s+54);g.drawImage(shoot(SC,persp(sx-w/2,sx+w/2,sy-h+36,sy+36),w*2,h*2),0,yy);cl.push({y:yy,w,h});yy+=h*2+2});const c2=document.createElement('canvas');c2.width=560;c2.height=yy;c2.getContext('2d').drawImage(cc,0,0);return{url:blobURL(c2,.88),list:cl}};
// ===== زعيم السماء: حارس السماء =====
window.bakeBoss=()=>{const PI2=6.283,Sn=Math.sin,Cs=Math.cos;
const PALW={
 G:{f1:'#fffdf4',f2:'#ffe08a',f3:'#f7b52e',arm:'#3f6fe8',arm2:'#2546ac',body:'#fff6e8',cape:'#4a74ee',cl:'#ffffff',cl2:'#b9c8ff',gem:'#39c2ff',iris:'#1f78ff',volt:'#ffe14a',ve:'#ffb400'}};
const GREY={f1:'#e6e8f0',f2:'#b4b9ca',f3:'#858ca4',arm:'#8088a4',arm2:'#5c647e',body:'#eceef4',cape:'#8c94ae',cl:'#e8ebf4',cl2:'#aab0c6',gem:'#8e96ac',iris:'#6a7288',volt:'#d5d9e4',ve:'#777e92'};
const fG_={};const fGeo=(a,b)=>fG_[a+b]||(fG_[a+b]=(()=>{const g=new THREE.SphereGeometry(1,30,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),u=(x+1)/2,w=.45+.75*Math.pow(Sn(Math.PI*Math.min(1,u*.62+.2)),1.2);p.setXYZ(i,x+1,p.getY(i)*w-.22*u*u*.3,p.getZ(i)*w*(1+.35*Math.exp(-Math.pow(p.getY(i)*5,2))))}g.computeVertexNormals();return vcol(g,x=>mix(a,b,sm(g01((x/2-.42)*2.1))))})());
const boss=(P,q)=>{const p=Object.assign({y:0,yaw:.5,lean:0,roll:0,wa:.6,ws:1,wf:0,L:[-34,50,20],R:[36,56,20],sp:.12,spx:0,hx:0,hr:0,hy:0,open:0,glow:.35,st:null,sh:0,t:0,blow:0,charge:0},q),c=p.st!==null?GREY:PALW[P],dead=p.st!==null;
 const W=new THREE.Group();S.add(W);W.rotation.y=p.yaw;const G=new THREE.Group();G.position.y=p.y;G.rotation.set(p.lean,0,p.roll);W.add(G);
 const go=dead?std({color:'#c2c6d2',metalness:.3,roughness:.45}):goldM,ar=phy(c.arm,{metalness:.25,roughness:.34,clearcoat:.8}),ar2=phy(c.arm2,{metalness:.25,roughness:.4}),bd=phy(c.body,{roughness:.6}),vm=dead?std({color:c.volt}):litM(c.volt,c.ve,.8),fm=phy('#fff',{vertexColors:true,roughness:.5});
 const halo=(t,x,y,z,s,o,g=G)=>{if(dead)return;const l=S;S=g;spr(t,x,y,z,s,o);S=l};
 // جناحان كبيران بثلاث طبقات ريش وحافة مدرعة
 for(const k of[-1,1]){const w=new THREE.Group();w.position.set(k*13,80,-13);w.rotation.set(0,k*(.18+p.wf),0);w.scale.x=k;G.add(w);const a=p.wa,B=V3(Cs(a)*27,Sn(a)*27,0);
  for(const [n,l0,l1,wd,ca,cb,z,b0] of[[9,66,34,7,c.f2,c.f3,-3,1],[8,44,24,6.6,c.f1,c.f2,0,.86],[6,25,16,6,c.f1,c.f1,3,.7]])for(let i=0;i<n;i++){const u=i/(n-1),L=(l0+(l1-l0)*u)*p.ws,an=a+.42-u*(1.75+a*.35),f=add(fGeo(ca,cb),fm,B.x*(1-u*.9)*b0,B.y*(1-u*.9)*b0-u*4,z+i*.35,w);f.scale.set(L/2,wd*(1-u*.12),2);f.rotation.z=an}
  const bn=add(new THREE.CapsuleGeometry(4.6,24,8,18),bd,B.x*.5,B.y*.5,5,w);bn.rotation.z=a-1.571;const j=sp(w,B.x,B.y,5,5,5,4.6,go)}
 // سحابة تحمله بدل الساقين
 {const l=S;S=G;const cl=[];for(let i=0;i<30;i++){const a=i*2.4,r=9+16*Math.sqrt((i%10)/10),y=5+(i/30)*17;cl.push({x:Cs(a+p.t*.25*0)*r*(1.12-i/60),y:y+Sn(p.t*PI2+i)*.7,z:Sn(a)*r*.82*(1.1-i/60),s:8.6-3*(i/30)+(i%3),ry:i,c:mix(C(c.cl),C(c.cl2),g01(.75-y/26+(i%4)*.06))})}inst(pufG,new THREE.MeshLambertMaterial({emissive:c.cl2,emissiveIntensity:dead?.12:.3}),cl);S=l;
  if(!dead)for(let i=0;i<3;i++){const a=p.t*PI2+i*2.1,b=add(boltG,vm,Cs(a)*25,9,Sn(a)*22,G);b.scale.setScalar(.75);b.rotation.set(0,-a,.4)}}
 // عباءة خلفية
 {const g=new THREE.CylinderGeometry(15,31,58,60,20,true,Math.PI*.62,Math.PI*.76),x=g.attributes.position;for(let i=0;i<x.count;i++){const X=x.getX(i),Y=x.getY(i),Z=x.getZ(i),d=g01(.5-Y/58),a=Math.atan2(X,Z);x.setXYZ(i,X*(1+.09*d*Sn(a*11)),Y,Z*(.8+.14*d*Sn(a*11))-d*d*9*(1+.2*Sn(p.t*PI2)))}g.computeVertexNormals();add(g,phy(c.cape,{side:THREE.DoubleSide,roughness:.6}),0,50,-3,G)}
 // تنورة دروع ذهبية الحواف
 for(let i=0;i<9;i++){const a=-1.75+i*.4375,g=new THREE.Group();g.position.set(Sn(a)*17,37,Cs(a)*14);g.rotation.set(0,a,0);G.add(g);const m=sp(g,0,-8,1.5,6.4,13,2.4,i%2?ar:ar2);m.rotation.x=-.24;const t=sp(g,0,-9,.6,7.5,14.2,1.9,go);t.rotation.x=-.24}
 // الجذع: صدر ريش ودرع وجوهرة
 sp(G,0,54,0,20,23,16,ar2);sp(G,0,65,2,23,19,17.5,ar);{const m=add(new THREE.TorusGeometry(17.4,2.6,14,60),go,0,39,0,G);m.rotation.x=1.571;m.scale.y=.84}
 for(const k of[-1,1]){const m=add(new THREE.TorusGeometry(12.5,1.7,12,40,2.5),go,k*9.4,66,15,G);m.rotation.set(-.05,k*.42,k>0?-2.2:2.85)}
 {const m=add(new THREE.OctahedronGeometry(7,0),new THREE.MeshPhysicalMaterial({color:c.gem,emissive:c.gem,emissiveIntensity:dead?0:.55,flatShading:true,roughness:.15,clearcoat:.9}),0,61,19.5,G);m.scale.set(.9,1.2,.6);const r=add(new THREE.TorusGeometry(7.6,1.7,12,36),go,0,61,18.4,G);halo(glowB,0,61,24,34,.35)}
 for(let i=0;i<13;i++){const a=-2+i*.333,m=sp(G,Sn(a)*15,82-Cs(a)*1.5,Cs(a)*12.5,5.4,7.4,4,bd);m.rotation.set(.5*Cs(a),0,-Sn(a)*.5)}
 // الرأس: نسر بخوذة ذهبية
 const H=new THREE.Group();H.position.set(p.hx,99+p.hy,4);H.rotation.set(p.hr,0,dead?.2:0);G.add(H);
 sp(H,0,0,0,18.4,18,17.4,bd);for(const k of[-1,1])for(let i=0;i<4;i++){const f=sp(H,k*(14.5-i*.6),-5-i*3.4,6-i*3.4,5.2,3.1,4,bd);f.rotation.z=k*(-.9-i*.12)}
 {const g=new THREE.SphereGeometry(19.8,60,34,0,PI2,0,1.32);add(g,ar,0,1.4,-.8,H).rotation.x=-.16;const r=add(new THREE.TorusGeometry(19.4,2.2,14,70),go,0,5.4,-.4,H);r.rotation.x=1.571-.16;const pk=add(new THREE.ConeGeometry(5,15,4),go,0,10,19,H);pk.rotation.x=.12;pk.scale.z=.5;const g2=add(new THREE.OctahedronGeometry(3,0),dead?go:gemM,0,9,21.6,H)}
 for(let i=0;i<5;i++){const u=i/4,b=add(boltG,vm,0,23-u*3.4,8-u*22,H);b.scale.setScalar(1.18-.36*Math.abs(u-.25));b.rotation.set(-u*.95+.1,1.571,0);b.rotation.order='YXZ';b.rotation.set(0,-1.2,-.1+u*.8)}
 for(const k of[-1,1])for(let i=0;i<4;i++){const f=add(fGeo(c.f1,c.f2),fm,k*18.6,7-i*2.6,-3-i,H);f.scale.set((15-i*2.5)*.55,3.2,1.7);f.rotation.set(0,k>0?.5:Math.PI-.5,1.08-i*.3)}
 {const up=add(new THREE.SphereGeometry(1,40,28),phy('#ffb52e',{emissive:dead?'#000':'#b05a00',emissiveIntensity:.2}),0,-4,16,H),q_=up.geometry.attributes.position;for(let i=0;i<q_.count;i++){const z=q_.getZ(i),k=g01(z);q_.setXYZ(i,q_.getX(i)*(1-.72*k)*7.6,(q_.getY(i)*(1-.6*k))*6-k*k*8.5,z*13)}up.geometry.computeVertexNormals();const lo=sp(H,0,-9.4-p.open*4,16,5.4,2.4,6.6,phy('#e88a1a'));lo.rotation.x=.25+p.open*.35;if(p.open)sp(H,0,-8.6-p.open*1.6,16.4,4.8,1+p.open*3,5.6,std({color:'#6a1838'}))}
 if(!dead){for(const k of[-1,1]){eye(H,k*7.9,1,14.8,1.32,.1,c.iris,k*.32);const b=sp(H,k*8.6,6.8,17.6,7.2,2.2,2.6,ar2);b.rotation.set(0,k*.35,k*.42)}}
 else for(const k of[-1,1]){const e=sp(H,k*7.9,1,14.8,5.8,5.8,3.6,std({color:'#fff',roughness:.3}));e.rotation.y=k*.32;const s_=[];for(let i=0;i<=40;i++){const a=i/40*PI2*2.1,r=.4+i/40*4;s_.push(V3(Cs(a*k)*r,Sn(a*k)*r,0))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s_),60,.7,7),std({color:'#3c4458'}),k*9.2,1,18.4,H).rotation.y=k*.32}
 // ذراعان وكتفان
 const hand=[];for(const [k,h] of[[-1,p.L],[1,p.R]]){const A=V3(k*22,74,3),B=V3(...h),E=A.clone().add(B).multiplyScalar(.5).add(V3(k*7,-4,-2));const lb=(a,b,r,m)=>{const g=add(new THREE.CapsuleGeometry(r,a.distanceTo(b),8,18),m,...a.clone().add(b).multiplyScalar(.5).toArray(),G);g.quaternion.setFromUnitVectors(V3(0,1,0),b.clone().sub(a).normalize())};lb(A,E,5.4,bd);lb(E,B,5.8,ar);sp(G,...E.toArray(),6.3,6.3,6.3,go);sp(G,B.x,B.y,B.z,7,7,7,bd);
  const s0=sp(G,k*24,78,2,12,10,12,ar);s0.rotation.z=-k*.4;const r=add(new THREE.TorusGeometry(10.6,2,12,40),go,k*25.5,74.6,2,G);r.rotation.set(1.571,-k*.5,0);const sk=add(new THREE.ConeGeometry(3.4,12,18),go,k*30,87,2,G);sk.rotation.z=-k*.55}
 // رمح البرق
 {const g=new THREE.Group();g.position.set(...p.R);g.rotation.set(p.spx,0,p.sp);G.add(g);add(new THREE.CylinderGeometry(1.9,1.9,92,18),dead?ar2:go,0,4,4,g);for(const y of[-30,-10,20,44])add(new THREE.TorusGeometry(2.5,1.1,10,22),ar,0,y,4,g).rotation.x=1.571;const b=add(boltG,vm,0,64,3.4,g);b.scale.set(1.9,1.9,1.7);add(new THREE.ConeGeometry(3,8,14),go,0,-45,4,g).rotation.x=Math.PI;for(const k of[-1,1]){const w=add(fGeo(c.f1,c.f2),fm,0,48,4,g);w.scale.set(8,3,1.6);w.rotation.z=k>0?.55:Math.PI-.55}
  halo(glowY,0,64,2,44+70*p.charge,.45+.4*p.charge,g);if(p.charge&&!dead)for(let i=0;i<5;i++){const a=i*1.257+p.t*PI2/5,z=add(boltG,vm,Cs(a)*19,64+Sn(a)*19,6,g);z.scale.setScalar(.62);z.rotation.z=a-1.571}}
 // ترس شمس
 {const g=new THREE.Group();g.position.set(p.L[0]-3,p.L[1],p.L[2]+8);g.rotation.set(-.05,-.35+p.sh,0);G.add(g);const d=sp(g,0,0,0,16.5,16.5,4.6,ar);add(new THREE.TorusGeometry(16.4,2.4,14,60),go,0,0,.6,g);sp(g,0,0,3.4,6.2,6.2,3.4,go);for(let i=0;i<8;i++){const a=i*.7854,m=add(new THREE.ConeGeometry(2.1,6.6,4),go,Cs(a)*10.2,Sn(a)*10.2,4,g);m.rotation.z=a-1.571;m.scale.z=.5}}
 // ريح ينفخها بجناحيه: حلقات هواء
 if(p.blow)for(let i=0;i<5;i++){const u=(p.t+i*.4)%1,y=22+i*20,x0=34+u*16,P2=[];for(let j=0;j<=50;j++){const v_=j/50;if(v_<.55)P2.push(V3(x0-30+v_*88,y+Sn(v_*7+i)*2.5,30));else{const a=(v_-.55)/.45*5.4,R=9*(1-(v_-.55)/.45*.6);P2.push(V3(x0+18.4+Sn(a)*R,y+Sn(3.85+i)*2.5+9-Cs(a)*R,30))}}const m=add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P2),90,1.5,8),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.35+.6*Sn(u*3.1416)}),0,0,0,W);m.castShadow=false;m.rotation.y=-p.yaw}
 if(dead)for(let i=0;i<5;i++){const a=p.st+i*PI2/5,s=new THREE.Shape();for(let j=0;j<10;j++){const r=j%2?2.6:6,t=j*.6283+1.571;s[j?'lineTo':'moveTo'](Cs(t)*r,Sn(t)*r)}const m=add(new THREE.ExtrudeGeometry(s,{depth:1.6,bevelSize:.6,bevelThickness:.6,bevelSegments:2}),goldM,Cs(a)*34,116+Sn(a)*5,16+Sn(a)*20,W);m.rotation.y=-p.yaw+a*.2}
 return W};
const BP={
 hover:t=>{const s=Sn(t*PI2),c=Cs(t*PI2);return{t,y:4+c*3,wa:.62+s*.42,wf:-s*.12,L:[-36,50+c*1.5,22],R:[37,54+c*1.5,20],sp:-.1,hy:c*.8}},
 bolt:t=>({t,y:6+Sn(t*PI2)*1.2,wa:1.02+.08*Sn(t*PI2),ws:1.02,L:[-38,48,22],R:[36,92,16],sp:-.3,open:.8,charge:.85+.15*Sn(t*PI2),hr:-.1}),
 gust:t=>({t,y:5,lean:.12,wa:.55+.35*Sn(t*PI2),wf:-.3-.3*Cs(t*PI2),L:[-37,52,24],R:[38,58,18],sp:-.16,open:1,blow:1,hr:-.04}),
 dive:t=>({t,y:14,yaw:1.0,lean:.62,wa:1.3+.06*Sn(t*PI2),wf:.55,ws:1,L:[-32,54,24],R:[27,62,22],spx:1.4,sp:0,open:.6,charge:.35,hr:-.45}),
 stun:t=>({t,st:t*PI2/5,y:-8+Sn(t*PI2)*.8,lean:.16,wa:-.42+.05*Sn(t*PI2),ws:.92,L:[-33,34,22],R:[37,40,22],sp:-.42,open:.5,hr:.2,hy:-3})};
const BCAM=(W,H,AX,AY)=>{const o=new THREE.OrthographicCamera(-AX,W-AX,AY,AY-H,1,2000);o.position.set(0,0,800);o.updateProjectionMatrix();const sh=new THREE.Matrix4().set(1,0,0,0,0,1,-SLOPE,-SLOPE*800,0,0,1,0,0,0,0,1);o.projectionMatrix.multiply(sh);o.projectionMatrixInverse.copy(o.projectionMatrix).invert();return o};
const BN={hover:8,bolt:4,gust:8,dive:4,stun:8},K=2,W=270,H=240,AX=130,AY=200,cam=BCAM(W,H,AX,AY),cols_=6,tot=Object.values(BN).reduce((a,b)=>a+b),w=W*K,h=H*K,cv=cvs(cols_*w,Math.ceil(tot/cols_)*h),g=cv.getContext('2d'),meta={};g.imageSmoothingQuality='high';let n=0;
for(const nm in BN){meta[nm]=[];for(let i=0;i<BN[nm];i++,n++){while(SP.children.length>4)SP.remove(SP.children[4]);S=SP;seed=5;boss('G',BP[nm](i/BN[nm]));const at=[(n%cols_)*w,(n/cols_|0)*h];g.drawImage(shoot(SP,cam,W*3,H*3),...at,w,h);meta[nm].push(at)}}
return{url:blobURL(cv,.9),meta:{w:W,h:H,ax:AX,ay:AY,K,shadow:52,fr:meta}}};
window.done=true;
