/* ============================================================
   Rayan & Naya — الشخصيتان ثلاثيتا الأبعاد (Three.js)
   مجسمان جاهزان (art/3d) بهيكل عظمي، يُعرضان على لوحة WebGL مخفية
   شفافة ثم تُنسخ إلى لوحة اللعبة مكان الرسم ثنائي الأبعاد وبوحداته
   نفسها (القدمان عند y=0). اللعب والفيزياء لا يتغيران.

   يستبدل RN.Chars.drawRayan / drawNaya. بعد ظهور المجسم لا نعود للرسم
   القديم أثناء اللعب: الجهاز البطيء تُخفض دقته فقط، وعند فقدان WebGL
   تُعرض آخر صورة للمجسم حتى يعود. الرسم القديم يبقى لجهاز بلا WebGL
   وللأزياء الأخرى (المجسم موجود بالزي الأساسي فقط). للمقارنة: ?rayan=2d أو ?rayan=3d
   ============================================================ */
import * as THREE from '../vendor/three/three.custom.min.js';

const RN = window.RN;
const V3 = THREE.Vector3;
const { sin, cos, abs, max, min, PI, exp } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;

// إطار العرض بوحدات الشخصية: العرض × الارتفاع، ومنتصفه الرأسي
const VIEW_W = 110, VIEW_H = 110, VIEW_CY = 38;
const MODE = new URLSearchParams(location.search).get('rayan');

/* ============================================================
   الوضعيات — نفس أسماء الحالات والإيقاع في characters.js
   الزاوية الموجبة للخلف، السالبة للأمام. A = الجهة الأقرب للكاميرا
   ============================================================ */
function pose3D(state, t, combo) {
  const p = {
    hipA: 0, hipB: 0, kneeA: 0.06, kneeB: 0.06, shA: 0, shB: 0, elA: -0.25, elB: -0.25,
    outA: 0.14, outB: 0.14, lean: 0, twist: 0, nod: 0, tilt: 0, lift: 0, yaw: 0.62, breath: 0,
    shut: 0, plant: true,
  };
  const s = sin;
  const gait = (w, hip, knee, arm, elbow, lean, yaw) => {
    const f = t * w;
    p.hipA = s(f) * hip - lean * 0.6; p.hipB = -s(f) * hip - lean * 0.6;
    p.kneeA = 0.14 + knee * max(0, -cos(f)); p.kneeB = 0.14 + knee * max(0, cos(f));
    p.shA = -s(f) * arm; p.shB = s(f) * arm; p.elA = p.elB = -elbow;
    p.twist = s(f) * 0.14; p.lean = lean; p.yaw = yaw; p.nod = -lean * 0.6;
    p.lift = abs(cos(f)) * hip * 1.6;
  };
  switch (state) {
    case 'idle': {
      const b = s(t * 2.1);
      p.breath = b * 0.5 + 0.5; p.shA = -b * 0.05; p.shB = b * 0.05;
      p.tilt = s(t * 0.8) * 0.05; p.nod = b * 0.02;
      p.outA = p.outB = 0.16 + p.breath * 0.03;
      p.hipA = -0.08; p.hipB = 0.08; p.kneeA = 0.12;
      if ((t % 3.4) > 3.25) p.shut = 1;
      break;
    }
    case 'walk': gait(8, 0.5, 0.75, 0.5, 0.35, 0.05, 0.95); break;
    case 'run': gait(13, 0.85, 1.35, 0.85, 1.35, 0.2, 1.1); break;
    case 'sprint': gait(16, 1.0, 1.6, 1.05, 1.5, 0.3, 1.18); break;
    case 'jump':
      Object.assign(p, { hipA: -1.0, kneeA: 1.3, hipB: 0.3, kneeB: 0.45, shA: -2.6, outA: 0.65, elA: -0.3, shB: 0.6, elB: -0.7, lean: 0.06, yaw: 0.95, plant: false, nod: -0.15 }); break;
    case 'fall':
      Object.assign(p, { hipA: -0.45, kneeA: 0.75, hipB: 0.15, kneeB: 0.6, shA: -2.2, shB: -2.0, outA: 0.6, outB: 0.6, elA: -0.4, elB: -0.4, yaw: 0.85, plant: false, nod: 0.18 }); break;
    case 'doubleJump':
      Object.assign(p, { hipA: -1.5, kneeA: 1.9, hipB: -1.2, kneeB: 1.8, shA: -2.7, shB: -2.7, outA: 0.5, outB: 0.5, lean: 0.25, yaw: 0.9, plant: false }); break;
    case 'wallSlide':
      Object.assign(p, { hipA: -0.7, kneeA: 1.2, hipB: -0.2, kneeB: 0.7, shA: -1.5, outA: 0.45, elA: -0.3, shB: -1.2, elB: -0.6, lean: -0.12, yaw: 1.15, plant: false }); break;
    case 'climb': {
      const k = s(t * 7);
      Object.assign(p, { hipA: -0.7 - k * 0.45, kneeA: 1.1 + k * 0.5, hipB: -0.7 + k * 0.45, kneeB: 1.1 - k * 0.5, shA: -2.5 + k * 0.4, shB: -2.5 - k * 0.4, elA: -0.5, elB: -0.5, yaw: 2.55, nod: -0.25, plant: false }); break;
    }
    case 'dash':
      Object.assign(p, { hipA: -1.0, kneeA: 1.2, hipB: 0.9, kneeB: 0.5, shA: 1.3, elA: -0.5, shB: -1.6, elB: -0.5, lean: 0.55, nod: -0.4, yaw: 1.2, plant: false }); break;
    case 'slide':
      Object.assign(p, { hipA: -1.5, kneeA: 0.3, hipB: -1.2, kneeB: 1.5, shA: 0.8, shB: 0.4, lean: -0.5, nod: 0.4, yaw: 1.1 }); break;
    case 'attack': {
      const k = clamp(t / 0.22, 0, 1), e = 1 - (1 - k) ** 2;
      if (combo === 2) { // من الأسفل إلى الأعلى مع دفعة من الجسم
        Object.assign(p, { shA: -0.75 - e * 2.1, elA: -0.25 * (1 - e), outA: 0.1 + e * 0.15, shB: 0.9 - e * 0.5, elB: -1.2, twist: -0.55 + e * 1.1, lean: 0.32 - 0.36 * e, hipA: -0.75, kneeA: 0.95 - e * 0.6, hipB: 0.55, kneeB: 0.35, yaw: 0.95, nod: -0.15 * e });
      } else if (combo === 3) { // دورة كاملة والسيف ممدود
        const w = clamp((k - 0.16) / 0.62, 0, 1), turn = w * w * (3 - 2 * w) * PI * 2;
        Object.assign(p, { spin: turn, shA: -1.5 + 0.4 * cos(1 - turn), elA: -0.05, outA: 0, shB: 0.9, outB: 0.5, elB: -0.8, twist: k < 0.16 ? 0.5 : 0, lean: 0.14, hipA: -0.6, kneeA: 0.85, hipB: 0.5, kneeB: 0.65, yaw: 1 });
      } else {
        Object.assign(p, { shA: -2.8 + e * 1.75, elA: -0.35 + e * 0.3, outA: 0.05 + (1 - e) * 0.4, shB: 0.6, elB: -1.1, twist: 0.5 - e * 0.9, lean: 0.05 + 0.2 * e, hipA: -0.5, kneeA: 0.5, hipB: 0.45, kneeB: 0.25, yaw: 0.95 });
      }
      break;
    }
    case 'shoot':
      Object.assign(p, { shA: -1.45, elA: -0.05, outA: 0, shB: 0.4, elB: -1.2, hipA: -0.35, kneeA: 0.35, hipB: 0.35, kneeB: 0.2, lean: 0.06, yaw: 1.05 }); break;
    case 'slam':
      Object.assign(p, { hipA: -1.3, kneeA: 1.8, hipB: -1.1, kneeB: 1.8, shA: -2.8, shB: -2.8, elA: -0.5, elB: -0.5, lean: 0.25, yaw: 0.8, plant: false }); break;
    case 'glide':
      Object.assign(p, { hipA: -0.3 + s(t * 3) * 0.12, kneeA: 0.5, hipB: 0.1 + s(t * 3) * 0.12, kneeB: 0.6, shA: -2.95, shB: -2.95, outA: 0.35, outB: 0.35, elA: -0.1, elB: -0.1, yaw: 0.75, plant: false }); break;
    case 'hurt':
      Object.assign(p, { hipA: -0.6, kneeA: 0.5, hipB: 0.4, kneeB: 0.7, shA: -1.5, shB: -1.1, outA: 0.7, outB: 0.7, lean: -0.35, nod: 0.2, yaw: 0.8, shut: 1, plant: false }); break;
    case 'death':
      Object.assign(p, { hipA: -0.55, kneeA: 2.05, hipB: -0.35, kneeB: 1.9, shA: -0.25, shB: -0.15, elA: -0.15, elB: -0.15, lean: 0.5, nod: 0.55, yaw: 0.8, shut: 1 }); break;
    case 'victory': {
      const k = s(t * 6);
      Object.assign(p, { shA: -2.9 + k * 0.15, shB: -2.9 - k * 0.15, outA: 0.4, outB: 0.4, elA: -0.25, elB: -0.25, hipA: -abs(k) * 0.35, kneeA: 0.1 + abs(k) * 0.8, lift: abs(k) * 5, yaw: 0.3 }); break;
    }
    case 'celebrate':
      Object.assign(p, { shA: -2.8, elA: -0.3, shB: 0.1, elB: -1.7, outB: 0.5, lift: abs(s(t * 5)) * 3, yaw: 0.4 }); break;
  }
  return p;
}

function nayaPose(pose, t) {
  const s = sin;
  const p = { shA: s(t * 2.3) * 0.04, shB: -s(t * 2.3) * 0.04, outA: 0.2, outB: 0.2, elA: -0.22, elB: -0.22, wave: 0, hipA: 0.05, hipB: -0.05, kneeA: 0.06, kneeB: 0.06, yaw: 0.45, nod: s(t * 2.3) * 0.02, tilt: s(t * 0.9) * 0.05, lift: 0, shut: (t % 3.1) > 2.95, sway: s(t * 2.2) * 0.02 };
  switch (pose) {
    case 'walk': { const k = s(t * 8); Object.assign(p, { shA: -k * 0.5, shB: k * 0.5, hipA: k * 0.4, hipB: -k * 0.4, kneeA: 0.1 + 0.6 * max(0, -cos(t * 8)), kneeB: 0.1 + 0.6 * max(0, cos(t * 8)), yaw: 0.95, sway: k * 0.05 }); break; }
    case 'wave': Object.assign(p, { shA: 0, outA: 1.75, elA: 0, wave: 0.35 + s(t * 7) * 0.4, yaw: 0.35, tilt: 0.08 + s(t * 3) * 0.03 }); break;
    case 'cheer': { const h = abs(s(t * 6)); Object.assign(p, { shA: -2.85, shB: -2.85, outA: 0.3, outB: 0.3, lift: h * 4, kneeA: 0.1 + (1 - h) * 0.2, kneeB: 0.1 + (1 - h) * 0.2, yaw: 0.35 }); break; }
    case 'worried': Object.assign(p, { shA: -0.75, shB: -0.75, outA: -0.1, outB: -0.1, elA: -2.05, elB: -2.05, nod: 0.06 + s(t * 3) * 0.02, yaw: 0.6 }); break;
    case 'captive': Object.assign(p, { shA: -1.35, shB: -1.35, outA: 0.05, outB: 0.05, elA: -0.55, elB: -0.55, yaw: 0.6 }); break;
    case 'think': Object.assign(p, { shA: -0.85, outA: -0.2, elA: -2.2, shB: -0.3, elB: -1.35, outB: -0.15, tilt: 0.12, nod: -0.05, shut: (t % 2.7) > 2.55 }); break;
  }
  return p;
}

/* ============================================================
   تحميل المجسم وبناء الهيكل
   الملف: طول الرأس (u32) + JSON + مواقع i16×4 + uv u16×2 + لون u8×4
          + عظام u8×4 + أوزان u8×4 + مثلثات u16
   ============================================================ */
const PARENT = { torso: 'root', head: 'torso', armL: 'torso', armR: 'torso', foreL: 'armL', foreR: 'armR', legL: 'root', legR: 'root', shinL: 'legL', shinR: 'legR', footL: 'shinL', footR: 'shinR', soft: 'root' };
const DOWN = new V3(0, -1, 0);
const euler = new THREE.Euler(), quat = new THREE.Quaternion(), tmpV = new V3(), tmpV2 = new V3();

async function loadModel(name, height) {
  const url = (f) => new URL(`../../art/3d/${f}`, import.meta.url);
  const image = async (f) => { const im = new Image(); im.src = url(f); await im.decode(); return im; };
  const res = await fetch(url(`${name}.bin`));
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  const [buf, map, lid] = await Promise.all([res.arrayBuffer(), image(`${name}.webp`), image(`${name}-lid.webp`)]);

  const hl = new Uint32Array(buf, 0, 1)[0];
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
  let o = 4 + hl;
  const take = (T, n) => { const a = new T(buf, o, n); o += a.byteLength; return a; };
  const S = height / (h.maxY - h.minY), n = h.verts;
  const raw = take(Int16Array, n * 4), pos = new Float32Array(n * 3);
  const place = (x, y, z) => [x * S, (y - h.minY) * S, z * S];
  for (let i = 0; i < n; i++) pos.set(place(raw[i * 4] / 30000, raw[i * 4 + 1] / 30000, raw[i * 4 + 2] / 30000), i * 3);
  const geo = new THREE.BufferGeometry();
  const attr = (k, a, size, norm) => geo.setAttribute(k, new THREE.BufferAttribute(a, size, norm));
  attr('position', pos, 3);
  attr('uv', take(Uint16Array, n * 2), 2, true);
  attr('color', take(Uint8Array, n * 4), 4, true);
  attr('skinIndex', take(Uint8Array, n * 4), 4);
  attr('skinWeight', take(Uint8Array, n * 4), 4, true);
  geo.setIndex(new THREE.BufferAttribute(take(Uint16Array, h.index), 1));

  // نسختان من الصورة: عينان مفتوحتان ومغمضتان
  const texture = (shut) => {
    const c = document.createElement('canvas');
    c.width = map.width; c.height = map.height;
    const g = c.getContext('2d');
    g.drawImage(map, 0, 0);
    if (shut) g.drawImage(lid, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4;
    return t;
  };
  // الظلال مرسومة في الصورة نفسها، فلا حاجة لإضاءة
  const mats = [false, true].map((shut) => new THREE.MeshBasicMaterial({ map: texture(shut), vertexColors: true, side: THREE.DoubleSide }));

  const joint = (b) => {
    if (b === 'root') return new V3();
    const side = /[LR]$/.test(b) ? b.slice(-1) : '', j = h.joints[side ? b.slice(0, -1) : b];
    return new V3(...place(side === 'R' ? -j[0] : j[0], j[1], j[2]));
  };
  const rest = {}, B = {};
  for (const b of h.bones) { rest[b] = joint(b); B[b] = new THREE.Bone(); }
  for (const b of h.bones) if (PARENT[b]) { B[PARENT[b]].add(B[b]); B[b].position.copy(rest[b]).sub(rest[PARENT[b]]); }

  const root = new THREE.Group(), mesh = new THREE.SkinnedMesh(geo, mats[0]);
  mesh.frustumCulled = false;
  root.add(mesh, B.root);
  root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(h.bones.map((b) => B[b])));

  // الذراعان في التصميم مائلتان للخارج: نعادل الميل كي تُقاس الزوايا من وضع التدلي
  const arms = {}, legs = {};
  for (const s of ['L', 'R']) {
    const w = joint('wrist' + s), a = rest['arm' + s], e = rest['fore' + s];
    const up = new THREE.Quaternion().setFromUnitVectors(tmpV.copy(e).sub(a).normalize(), DOWN);
    const fore = new THREE.Quaternion().setFromUnitVectors(tmpV.copy(w).sub(e).normalize(), DOWN);
    const hand = new THREE.Object3D();
    hand.position.copy(w).sub(e); hand.quaternion.copy(fore).invert();
    B['fore' + s].add(hand);
    arms[s] = { side: s === 'R' ? -1 : 1, sh: B['arm' + s], el: B['fore' + s], up, upInv: up.clone().invert(), fore, hand };
    legs[s] = { hip: B['leg' + s], knee: B['shin' + s], foot: B['foot' + s], sole: rest['foot' + s].y };
  }
  return { root, B, arms, legs, S, shut(v) { mesh.material = mats[v ? 1 : 0]; } };
}

function setArm(A, sh, out, el, wave) {
  A.sh.quaternion.setFromEuler(euler.set(sh, 0, A.side * out)).multiply(A.up);
  A.el.quaternion.copy(A.upInv).multiply(quat.setFromEuler(euler.set(el, 0, A.side * wave))).multiply(A.fore);
}

// تثبيت أخفض نقطة (نعل أو ركبة) على الأرض حتى لا تطفو القدمان أو تغوصا
function plant(m, lift) {
  m.root.position.y = 0;
  m.root.updateMatrixWorld(true);
  let low = Infinity;
  for (const s of ['L', 'R']) {
    const L = m.legs[s];
    for (const z of [-0.055, 0.115]) low = min(low, tmpV.set(0, -L.sole, z * m.S).applyMatrix4(L.foot.matrixWorld).y);
    low = min(low, tmpV.setFromMatrixPosition(L.knee.matrixWorld).y - 0.045 * m.S);
  }
  m.root.position.y = lift - low;
}

/* ============================================================
   العارض
   ============================================================ */
let R = null, scene, cam, rig, naya, dead = false;
const FOV = 16, DIST = VIEW_H / 2 / Math.tan(FOV / 2 * PI / 180);

function makeRenderer() {
  const canvas = document.createElement('canvas');
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.setClearColor(0, 0);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (r === R) { dead = true; setTimeout(revive, 1500); }
  });
  canvas.addEventListener('webglcontextrestored', () => { if (r === R) dead = false; });
  return r;
}

// المتصفح لا يعيد السياق المفقود دائمًا (خصوصًا بعد الخروج من اللعبة والعودة): ننشئ بديلًا
function revive() {
  if (!dead) return;
  if (!document.hidden) {
    try { R = makeRenderer(); dead = false; return; } catch (err) { console.info('[RN] 3D retry:', err.message); }
  }
  setTimeout(revive, 3000);
}

async function init() {
  R = R || makeRenderer();
  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(FOV, VIEW_W / VIEW_H, DIST - 90, DIST + 90);
  cam.position.set(0, VIEW_CY, DIST);
  [rig, naya] = await Promise.all([loadModel('rayan', 62), loadModel('naya', 69)]);
  scene.add(rig.root, naya.root);
  // تجهيز مسبق (رفع الصور والـ shaders) حتى لا يتقطع أول إطار
  R.setSize(128, 128, false);
  for (const v of [true, false]) { rig.shut(v); naya.shut(v); R.render(scene, cam); }
}

// حالة التنعيم بين الإطارات (وضعية + اتجاه)
const cur = { p: null, yaw: 0, time: 0 };
const SMOOTH = ['hipA', 'hipB', 'kneeA', 'kneeB', 'shA', 'shB', 'elA', 'elB', 'outA', 'outB', 'lean', 'twist', 'nod', 'tilt', 'lift', 'breath'];
// نبعد الذراع عن الجسم وهي متدلية، وعن الوجه وهي مرفوعة
const clear = (sh, k) => { const c = cos(sh); return c > 0 ? k * c : -c * 0.45; };

function applyPose(state, t, facing, dt, combo) {
  const p = pose3D(state, t, combo);
  const snap = !cur.p || dt > 0.3;
  const rate = state === 'attack' ? 60 : state === 'hurt' || state === 'dash' ? 38 : 20;
  const k = snap ? 1 : 1 - exp(-dt * rate);
  if (snap) cur.p = { ...p };
  // عند تغيير الاتجاه تتبدل الجهة القريبة، فنبدّل القيم المنعّمة معها
  else if (cur.facing !== facing) for (const n of ['hip', 'knee', 'sh', 'el', 'out']) {
    const a = cur.p[n + 'A']; cur.p[n + 'A'] = cur.p[n + 'B']; cur.p[n + 'B'] = a;
  }
  cur.facing = facing;
  const c = cur.p;
  for (const n of SMOOTH) c[n] = lerp(c[n], p[n], k);
  cur.yaw = snap ? p.yaw * facing : lerp(cur.yaw, p.yaw * facing, 1 - exp(-dt * 14));

  const near = facing > 0 ? 'R' : 'L', far = facing > 0 ? 'L' : 'R', B = rig.B;
  rig.root.rotation.y = cur.yaw - (p.spin || 0) * facing;
  B.torso.rotation.set(c.lean, c.twist * facing, 0);
  B.torso.scale.set(1 + c.breath * 0.01, 1 + c.breath * 0.008, 1 + c.breath * 0.025);
  setArm(rig.arms[near], c.shA, c.outA + clear(c.shA, 0.2), c.elA, 0);
  setArm(rig.arms[far], c.shB, c.outB + clear(c.shB, 0.2), c.elB, 0);
  for (const [s, h, kn] of [[near, c.hipA, c.kneeA], [far, c.hipB, c.kneeB]]) {
    const L = rig.legs[s];
    L.hip.rotation.x = h; L.knee.rotation.x = kn;
    L.foot.rotation.x = p.plant ? clamp(-(h + kn) * 0.75, -0.9, 0.9) : 0.35;
  }
  // في الأوضاع الجانبية يلتفت الوجه قليلًا نحو الكاميرا كي تبقى ملامحه ظاهرة
  const turn = state === 'climb' ? 0 : -clamp(cur.yaw - facing * 0.55, -0.5, 0.5);
  B.head.rotation.set(c.nod, turn, c.tilt);
  rig.shut(p.shut);
  if (p.plant) plant(rig, c.lift); else rig.root.position.y = 0;
}

function applyNaya(pose, t, facing) {
  const p = nayaPose(pose, t), B = naya.B;
  const near = facing > 0 ? 'R' : 'L', far = facing > 0 ? 'L' : 'R';
  naya.root.rotation.y = p.yaw * facing;
  setArm(naya.arms[near], p.shA, p.outA + clear(p.shA, 0.3), p.elA, p.wave);
  setArm(naya.arms[far], p.shB, p.outB + clear(p.shB, 0.3), p.elB, 0);
  for (const [s, h, kn] of [[near, p.hipA, p.kneeA], [far, p.hipB, p.kneeB]]) {
    const L = naya.legs[s];
    L.hip.rotation.x = h; L.knee.rotation.x = kn; L.foot.rotation.x = clamp(-(h + kn) * 0.75, -0.8, 0.8);
  }
  const breath = 1 + (sin(t * 2.3) * 0.5 + 0.5) * 0.02;
  B.torso.scale.set(1, 1, breath);
  B.soft.rotation.set(p.sway, 0, p.sway * 0.6);
  B.head.rotation.set(p.nod, -clamp(naya.root.rotation.y - facing * 0.5, -0.4, 0.4), p.tilt * facing);
  naya.shut(p.shut);
  plant(naya, p.lift);
}

/* ---- خفض تلقائي للدقة على الأجهزة البطيئة، دون العودة للرسم القديم ----
   إن لم يتحسن الزمن بعد الخفض فالبطء ليس من المجسم (مثل توفير الطاقة الذي
   يثبت الهاتف على 30 إطارًا)، فنستعيد الدقة الكاملة ونتوقف عن المحاولة */
const perf = { sum: 0, n: 0, q: 1, before: 0, done: false };
function watchPerf(dt) {
  if (perf.done || MODE === '3d' || dt > 0.25) return;
  perf.sum += dt;
  if (++perf.n < 120) return;
  const avg = perf.sum / perf.n;
  perf.sum = perf.n = 0;
  if (perf.before && avg > perf.before * 0.92) { perf.q = 1; perf.done = true; return; }
  perf.before = 0;
  if (avg > 1 / 34) {
    if (perf.q > 0.5) { perf.before = avg; perf.q *= 0.7; } else perf.done = true;
  }
}

// آخر صورة لكل شخصية، تُعرض إن فُقد WebGL لحظيًا
function drawSnap(ctx, x, y, sc, facing, who) {
  const sn = who.snap;
  if (!sn) return false;
  ctx.save();
  ctx.translate(x, y);
  if (sn.facing !== facing) ctx.scale(-1, 1);
  ctx.drawImage(sn.c, -VIEW_W / 2 * sc, -(VIEW_CY + VIEW_H / 2) * sc, VIEW_W * sc, VIEW_H * sc);
  ctx.restore();
  return true;
}
function keepSnap(who, facing) {
  const now = performance.now();
  if (who.snap && now - who.snap.t < 700) return;
  const sn = who.snap = who.snap || { c: document.createElement('canvas') };
  if (!sn.g) { sn.c.width = sn.c.height = 320; sn.g = sn.c.getContext('2d'); }
  sn.g.clearRect(0, 0, 320, 320);
  sn.g.drawImage(R.domElement, 0, 0, 320, 320);
  sn.t = now; sn.facing = facing;
}

// يرسم شخصية واحدة ثم ينسخها. لا نعيد التحجيم للفروق الصغيرة:
// الشخصيتان تتشاركان اللوحة في الإطار نفسه
function blit(ctx, x, y, sc, who, facing) {
  if (dead || R.getContext().isContextLost()) { drawSnap(ctx, x, y, sc, facing, who); return; }
  const px = clamp(Math.round(VIEW_H * sc * RN.Engine.scale * perf.q / 32) * 32, 96, 1024);
  const h = R.domElement.height;
  if (h < px || h > px * 1.4) R.setSize(px, px, false);
  rig.root.visible = who === rig; naya.root.visible = who === naya;
  R.render(scene, cam);
  ctx.drawImage(R.domElement, x - VIEW_W / 2 * sc, y - (VIEW_CY + VIEW_H / 2) * sc, VIEW_W * sc, VIEW_H * sc);
  keepSnap(who, facing);
}

const api = {
  perf,

  // نفس توقيع drawNaya في characters.js
  drawNaya(ctx, x, y, pose, t, facing, outfitId, scale) {
    const sc = scale || RN.Chars.NAYA_SCALE;
    applyNaya(pose, t, facing || 1);
    ctx.fillStyle = 'rgba(20,10,30,0.2)';
    ctx.beginPath(); ctx.ellipse(x, y + 1.5 * sc, 12 * sc, 3 * sc, 0, 0, 7); ctx.fill();
    blit(ctx, x, y, sc, naya, facing > 0 ? 1 : -1);
  },

  // نفس توقيع drawRayan في characters.js
  drawRayan(ctx, x, y, state, t, facing, outfit, fx = {}) {
    const now = performance.now(), dt = (now - cur.time) / 1000;
    cur.time = now;
    watchPerf(dt);
    const sc = fx.scale || RN.Chars.RAYAN_SCALE;
    applyPose(state, t, facing, dt, fx.combo);
    ctx.save();
    if (fx.shield) {
      const g = ctx.createRadialGradient(x, y - 31 * sc, 10 * sc, x, y - 31 * sc, 40 * sc);
      g.addColorStop(0, 'rgba(122,255,200,0.05)');
      g.addColorStop(0.8, `rgba(122,255,200,${0.28 + sin(t * 8) * 0.08})`);
      g.addColorStop(1, 'rgba(122,255,200,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y - 31 * sc, 40 * sc, 0, 7); ctx.fill();
    }
    if (fx.invincible) ctx.globalAlpha *= 0.92 + sin(t * 20) * 0.08;
    const held = state === 'attack';
    if (held) trackSword(rig.arms[facing > 0 ? 'R' : 'L'].hand, now, fx.combo);
    const sword = (behind) => { ctx.save(); ctx.translate(x, y); drawSword(ctx, sc, now, held, fx.combo, fx.power2x, behind); ctx.restore(); };
    sword(true);
    blit(ctx, x, y, sc, rig, facing > 0 ? 1 : -1);
    sword(false);
    ctx.restore();
  },
};

/* ---- سيف الطاقة ----
   يُرسم على لوحة اللعبة كي يعمل التوهج فوق الخلفية، وخلفه أثر الضربة.
   ما كان خلف جسم ريان (في الدورة الكاملة) يُرسم قبله */
const BLADE = 46, TRAIL = 0.13;
const TINT = { 1: ['90,216,255', '#2f9fe0'], 2: ['120,160,255', '#4a68e8'], 3: ['255,190,70', '#f08a20'], p: ['255,90,138', '#e03a78'] };
const trail = [];
function project(v) { const k = DIST / (DIST - v.z); return [v.x * k, -(VIEW_CY + (v.y - VIEW_CY) * k), v.z]; }
let lastCombo = 0;
function trackSword(hand, now, combo) {
  rig.root.updateMatrixWorld(true);
  if (combo !== lastCombo || (trail.length && now - trail[trail.length - 1].t > 90)) trail.length = 0;
  lastCombo = combo;
  trail.push({ t: now, a: project(tmpV.set(0, -4, 0).applyMatrix4(hand.matrixWorld)), b: project(tmpV.set(0, -BLADE, 0).applyMatrix4(hand.matrixWorld)) });
}
function drawSword(ctx, sc, now, held, combo, power, behind) {
  while (trail.length && now - trail[0].t > TRAIL * 1000) trail.shift();
  if (!trail.length) return;
  const [rgb, edge] = TINT[power ? 'p' : combo] || TINT[1];
  const back = (s) => (s.a[2] + s.b[2]) / 2 < -4;
  ctx.save();
  ctx.scale(sc, sc);
  for (let i = 1; i < trail.length; i++) {
    const p = trail[i - 1], q = trail[i];
    if (back(q) !== behind) continue;
    const at = (s, k) => [lerp(s.a[0], s.b[0], k), lerp(s.a[1], s.b[1], k)];
    const f = 1 - (now - q.t) / (TRAIL * 1000);
    for (const [k, al] of [[0.3, 0.22], [0.62, 0.34], [0.88, 0.6]]) {
      ctx.fillStyle = `rgba(${rgb},${al * f})`;
      ctx.beginPath(); ctx.moveTo(...at(p, k)); ctx.lineTo(...at(p, 1)); ctx.lineTo(...at(q, 1)); ctx.lineTo(...at(q, k)); ctx.fill();
    }
  }
  const s = trail[trail.length - 1];
  if (held && back(s) === behind) {
    const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], len = max(1, Math.hypot(dx, dy));
    ctx.translate(s.a[0], s.a[1]); ctx.rotate(Math.atan2(dy, dx));
    const shape = (w, over) => { ctx.beginPath(); ctx.moveTo(1, -w); ctx.lineTo(len * 0.84, -w * 0.8); ctx.lineTo(len + over, 0); ctx.lineTo(len * 0.84, w * 0.8); ctx.lineTo(1, w); ctx.closePath(); };
    ctx.fillStyle = `rgba(${rgb},0.28)`; shape(6.2, 5); ctx.fill();
    ctx.fillStyle = `rgba(${rgb},0.5)`; shape(4, 2.5); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, -2.4, 0, 2.4);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.48, `rgb(${rgb})`); g.addColorStop(0.52, '#eef8ff'); g.addColorStop(1, edge);
    ctx.fillStyle = g; ctx.strokeStyle = edge; ctx.lineWidth = 0.5; shape(2.3, 0); ctx.fill(); ctx.stroke();
    // المقبض والواقية
    ctx.fillStyle = '#5a3420'; ctx.fillRect(-6, -1.3, 6, 2.6);
    ctx.fillStyle = '#f2b632'; ctx.strokeStyle = '#9a6412';
    ctx.beginPath(); ctx.roundRect(-0.6, -5, 2.4, 10, 1.1); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-6.6, 0, 1.7, 0, 7); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// يحل محل الرسم المتجهي، ويبقى الرسم المتجهي لما لا يدعمه المجسم
let errors = 0;
function replace(name, supported) {
  const flat = RN.Chars[name];
  RN.Chars[name] = (...a) => {
    if (errors < 5 && supported(a[6])) {
      a[0].save();
      try { api[name](...a); return; } catch (err) {
        console.error('[RN] 3D error:', err);
        errors++;
      } finally { a[0].restore(); }
    }
    flat(...a);
  };
}

// انقطاع الشبكة أثناء التحميل لا يعني البقاء على الرسم القديم: نعيد المحاولة
function start(tries) {
  init().then(() => {
    replace('drawRayan', (o) => !o || o === RN.C.OUTFITS.explorer);
    replace('drawNaya', (id) => !id || id === 'princess');
    RN.Rayan3D = api;
  }).catch((err) => {
    console.info('[RN] 3D unavailable, using 2D:', err.message);
    if (R && tries < 6) setTimeout(start, 2000 * (tries + 1), tries + 1);
  });
}
if (MODE !== '2d') start(0);
