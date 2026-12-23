/* ============================================================
   Rayan & Naya — ريان ثلاثي الأبعاد (Three.js)
   مجسم مبني بالكود: يُعرض على لوحة WebGL مخفية شفافة ثم يُنسخ
   إلى لوحة اللعبة مكان الرسم ثنائي الأبعاد، بنفس الوحدات
   (الارتفاع ~62 وحدة، القدمان عند y=0). اللعب والفيزياء لا يتغيران.

   يعمل حاليًا في الشاشة الرئيسية والمرحلة الأولى فقط. للمقارنة عبر الرابط:
     ?rayan=2d  الرسم القديم دائمًا
     ?rayan=3d  المجسم في كل المراحل ودون خفض تلقائي
   عند تعذر WebGL أو اختيار جودة "منخفضة" يُستخدم الرسم القديم.
   ============================================================ */
import * as THREE from '../vendor/three/three.custom.min.js';
import { buildNaya } from './naya3d.js';

const RN = window.RN;
const V3 = THREE.Vector3;
const { sin, cos, abs, max, min, PI, sqrt, exp, hypot } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

// إطار العرض بوحدات الشخصية: العرض × الارتفاع، ومنتصفه الرأسي
const VIEW_W = 100, VIEW_H = 100, VIEW_CY = 36;
const MODE = new URLSearchParams(location.search).get('rayan');

/* ---------- أدوات النحت: حقول مسافة تُحوّل إلى مجسمات ناعمة ---------- */
function ell(x, y, z, cx, cy, cz, rx, ry, rz) {
  x -= cx; y -= cy; z -= cz;
  const k0 = hypot(x / rx, y / ry, z / rz);
  const k1 = hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return k1 < 1e-6 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
}
function smin(a, b, k) { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }
function smax(a, b, k) { return -smin(-a, -b, k); }

// النِسَب مأخوذة من صور ريان الحقيقية (أمامية وجانبية): y=0 فوق العينين بقليل
function headSDF(x, y, z) {
  const ax = abs(x);
  let d = ell(x, y, z, 0, 2.6, -1.2, 8, 8.6, 9);                       // الجمجمة
  d = smin(d, ell(x, y, z, 0, -2.6, 1.3, 7.2, 7.3, 7.3), 3);           // الوجه
  d = smin(d, ell(x, y, z, 0, 3, 3, 6.6, 5, 5.9), 2.5);                // الجبهة
  d = smin(d, ell(ax, y, z, 3.6, -4.4, 4.4, 3, 2.8, 2.9), 4);          // خدان
  d = smin(d, ell(x, y, z, 0, -8.2, 5.7, 2.7, 1.9, 2.3), 3.6);           // ذقن
  d = smin(d, ell(ax, y, z, 3.2, 1.3, 6.4, 2.7, 0.9, 1.4), 3);       // قوسا الحاجبين
  d = smax(d, -ell(ax, y, z, 3.35, -0.45, 10.5, 2.6, 1.6, 2.5), 2);   // محجران
  d = smin(d, ell(x, y, z, 0, -1.7, 7.9, 0.8, 2.3, 1), 2.2);        // جسر الأنف
  d = smin(d, ell(x, y, z, 0, -3.5, 9.05, 0.95, 0.85, 1.05), 1.5);         // أرنبة
  d = smin(d, ell(ax, y, z, 1, -3.75, 8.4, 0.6, 0.55, 0.8), 0.9);   // جناحا الأنف
  d = smin(d, ell(x, y, z, 0, -6.15, 7.5, 2.2, 0.7, 1), 2);            // شفة عليا
  d = smin(d, ell(x, y, z, 0, -6.95, 7.5, 1.7, 0.7, 1), 1.7);     // شفة سفلى
  let ear = ell(ax - 0.12 * (y + 2.9), y, z, 8, -2.9, -1.1, 1.05, 2.9, 1.95);
  ear = smax(ear, -ell(ax, y, z, 8.9, -2.6, -0.5, 0.95, 1.9, 1.15), 0.4);
  return smin(d, ear, 0.8);
}
function shoeSDF(x, y, z) {
  let d = ell(x, y, z, 0, 0.7, -2.2, 2.6, 3.3, 2.9);
  d = smin(d, ell(x, y, z, 0, -0.5, 3, 2.95, 2.3, 4.1), 2.6);
  return smax(d, -(y + 1.25), 0.3);
}
function traceIn(sdf, dx, dy, dz, r) {
  for (let i = 0; i < 28; i++) {
    const d = sdf(dx * r, dy * r, dz * r);
    if (d < 0.01) break;
    r -= d * 0.85;
  }
  return r;
}
function sdfNormal(sdf, x, y, z, out) {
  const e = 0.08;
  return out.set(
    sdf(x + e, y, z) - sdf(x - e, y, z),
    sdf(x, y + e, z) - sdf(x, y - e, z),
    sdf(x, y, z + e) - sdf(x, y, z - e)).normalize();
}
// كرة تُسقط على سطح الحقل؛ color(x,y,z,c) يلوّن كل رأس
function sculpt(sdf, nu, nv, r, color) {
  const g = new THREE.SphereGeometry(1, nu, nv);
  const p = g.attributes.position, n = g.attributes.normal, v = new V3();
  const col = color && new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const dx = p.getX(i), dy = p.getY(i), dz = p.getZ(i);
    const R = traceIn(sdf, dx, dy, dz, r);
    p.setXYZ(i, dx * R, dy * R, dz * R);
    sdfNormal(sdf, dx * R, dy * R, dz * R, v);
    n.setXYZ(i, v.x, v.y, v.z);
    if (color) { color(dx * R, dy * R, dz * R, c); c.toArray(col, i * 3); }
  }
  if (color) g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
// سطح بارامتري مغلق حول المحور (u) بلا خط لحام ظاهر
function surf(fn, nu, nv) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    pos.push(...fn((i % nu) / nu * PI * 2, j / nv));
    uv.push(i / nu, j / nv);
  }
  const w = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * w + i;
    idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal, v = new V3();
  for (let j = 0; j <= nv; j++) {
    const a = j * w, b = a + nu;
    v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}
// استيفاء ناعم لمقاطع [y, rx, rz, cz] من الأسفل إلى الأعلى
function profile(keys, t) {
  const f = t * (keys.length - 1), i = min(keys.length - 2, Math.floor(f)), k = f - i;
  const a = keys[max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[min(keys.length - 1, i + 2)];
  return b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * k
    + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k
    + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k * k * k));
}
function loft(keys, nu, nv, wrinkle, pow = 2) {
  const e = 2 / pow;
  return surf((u, t) => {
    const [y, rx, rz, cz] = profile(keys, t);
    // u معكوس كي تتجه الأوجه إلى الخارج مع صعود y
    const s = sin(u), c = cos(u), w = wrinkle ? wrinkle(u, t) : 0;
    return [Math.sign(s) * abs(s) ** e * (rx + w), y, (cz || 0) + Math.sign(c) * abs(c) ** e * (rz + w)];
  }, nu, nv);
}

/* ---------- خامات إجرائية ---------- */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function weaveTex(rep) {
  const t = canvasTex(64, 64, (g) => {
    for (let y = 0; y < 64; y += 4) for (let x = 0; x < 64; x += 4) {
      const v = 120 + ((x + y) / 4 % 2 ? 60 : 0) + ((x * 7 + y * 13) % 5) * 8;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(x, y, 4, 4);
    }
  }, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep, rep);
  return t;
}

const SKIN = new THREE.Color('#ebb18c'), SKIN_RED = new THREE.Color('#dd7f6a');
const LIP = new THREE.Color('#c0605a'), HAIR = new THREE.Color('#20150f'), SHADE = new THREE.Color('#b98470');

// ارتفاع خط الشعر على الرأس: غرّة ← سالف ← فوق الأذن ← قفا
function hairLine(x, z) {
  const ax = abs(x);
  const front = 4.5 + 0.9 * exp(-((x - 2.6) ** 2) / 4) - 2 * smooth(4, 6.6, ax);
  const burn = lerp(-2.4, front, smooth(2.2, 5, z));
  if (z > 1) return burn;
  if (z > -3.2) return lerp(0.3, burn, smooth(0.2, 1, z));
  return lerp(-7.4, 0.3, smooth(-4.6, -3.2, z));
}
const hairSkull = (x, y, z) => ell(x, y, z, 0, 3.1, -1.3, 8.8, 9.7, 9.8);

// الزي الافتراضي ثلاثي الأبعاد: هودي وجينز كما في صورة ريان (بتصميم أصلي)
const CASUAL = { shirt: '#5c1a2a', shirtDeco: '#e8862a', pants: '#ffffff', shoes: '#1f2a45', hat: null, hoodie: true };

/* ============================================================
   بناء المجسم
   ============================================================ */
const shared = {}; // خامات يعيد مجسم نايا استخدامها
function buildRayan() {
  const M = {
    skin: new THREE.MeshPhysicalMaterial({ color: SKIN, roughness: 0.56, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ff9a70') }),
    face: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.54, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ff9a70') }),
    hair: new THREE.MeshStandardMaterial({ color: '#150d08', roughness: 0.75 }),
    tuft: new THREE.MeshStandardMaterial({
      roughness: 0.6, envMapIntensity: 0.55, side: THREE.DoubleSide,
      // خطوط شعيرات طولية على كل خصلة
      map: canvasTex(64, 64, (g) => {
        g.fillStyle = '#291b12'; g.fillRect(0, 0, 64, 64);
        for (let i = 0; i < 64; i++) { g.fillStyle = `rgba(${(i * 37) % 5 < 2 ? '74,50,35' : '18,11,7'},${0.1 + ((i * 53) % 7) * 0.045})`; g.fillRect(i, 0, 1, 64); }
      }),
    }),
    denim: new THREE.MeshStandardMaterial({
      roughness: 0.85, side: THREE.DoubleSide, shadowSide: THREE.BackSide,
      map: canvasTex(128, 128, (g) => {
        g.fillStyle = '#3c66a4'; g.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 1800; i++) { g.fillStyle = i % 2 ? 'rgba(180,205,240,0.09)' : 'rgba(15,30,70,0.09)'; g.fillRect((i * 37.7) % 128, (i * 61.3) % 128, 1, 2); }
      }),
    }),
    lime: new THREE.MeshStandardMaterial({ color: '#a6e04a', roughness: 0.5 }),
    shirt: new THREE.MeshStandardMaterial({ roughness: 0.88, bumpMap: weaveTex(14), bumpScale: 0.6, side: THREE.DoubleSide, shadowSide: THREE.BackSide }),
    trim: new THREE.MeshStandardMaterial({ roughness: 0.9 }),
    legs: new THREE.MeshStandardMaterial({ roughness: 0.84, side: THREE.DoubleSide, shadowSide: THREE.BackSide }),
    shoe: new THREE.MeshStandardMaterial({ roughness: 0.42 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#f6f6f2', roughness: 0.5 }),
    sock: new THREE.MeshStandardMaterial({ color: '#f2f2ee', roughness: 0.95 }),
    white: new THREE.MeshPhysicalMaterial({ color: '#f4f1ec', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }),
    lid: new THREE.MeshStandardMaterial({ color: '#cf9674', roughness: 0.7 }),
    brow: new THREE.MeshStandardMaterial({ color: '#4a3324', roughness: 0.9, side: THREE.DoubleSide }),
    dark: new THREE.MeshStandardMaterial({ color: '#1b100a', roughness: 0.7 }),
    mouthIn: new THREE.MeshStandardMaterial({ color: '#4a1613', roughness: 0.6 }),
    lip: new THREE.MeshStandardMaterial({ color: '#a5524c', roughness: 0.45 }),
    teeth: new THREE.MeshStandardMaterial({ color: '#fbf8f0', roughness: 0.25 }),
    tongue: new THREE.MeshStandardMaterial({ color: '#d0625c', roughness: 0.45 }),
    metal: new THREE.MeshStandardMaterial({ color: '#b4bfd0', roughness: 0.28, metalness: 0.85 }),
    gold: new THREE.MeshStandardMaterial({ color: '#e8c23a', roughness: 0.3, metalness: 0.8 }),
    red: new THREE.MeshStandardMaterial({ color: '#c23434', roughness: 0.8, side: THREE.DoubleSide }),
    felt: new THREE.MeshStandardMaterial({ color: '#76542c', roughness: 0.92, side: THREE.DoubleSide }),
    glow: new THREE.MeshStandardMaterial({ color: '#3ad8e8', emissive: '#3ad8e8', emissiveIntensity: 1.6 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#7a5cff', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
  };
  M.iris = new THREE.MeshPhysicalMaterial({
    roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.1,
    // v=1 (أعلى الصورة) مركز الحدقة، والأسفل حافة القزحية
    map: canvasTex(128, 64, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#070302'); gr.addColorStop(0.42, '#070302');
      gr.addColorStop(0.47, '#4a2a16'); gr.addColorStop(0.75, '#3a2010');
      gr.addColorStop(0.92, '#1c0e06'); gr.addColorStop(1, '#170b04');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 3) {
        g.fillStyle = `rgba(${i % 2 ? '150,95,55' : '40,20,8'},0.28)`;
        g.fillRect(i, h * 0.47, 1.5, h * 0.4);
      }
    }),
  });

  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  const head3 = {};
  const root = new THREE.Group();
  const LEG = 1.13, HIP = 21.6 * LEG;
  const body = group(root, 0, HIP, 0);      // الحوض
  const torso = group(body, 0, 0, 0);

  /* ---- القميص ---- */
  const shirtKeys = [
    [-2.2, 7.6, 5.6, 0], [-2, 7.9, 5.95, 0], [1, 7.35, 5.3, 0], [6, 7.2, 5.2, 0.1], [11, 7.6, 5.3, 0.2],
    [14.6, 7.5, 4.8, 0], [17, 5.6, 4, -0.3], [18.2, 3.5, 3.4, -0.2], [18.4, 3, 3, -0.2],
  ];
  const wr = (u, t) => {
    const low = 1 - smooth(0.1, 0.55, t);
    return low * 0.22 * sin(u * 7 + t * 9) + 0.14 * sin(u * 4 - t * 22) * smooth(0.02, 0.2, t) * (1 - smooth(0.6, 0.8, t));
  };
  const tee = [], casual = []; // قطع تظهر مع التيشيرت أو مع الهودي فقط
  tee.push(mesh(loft(shirtKeys, 56, 44, wr, 2.35), M.shirt, torso));
  casual.push(mesh(loft([
    [-2.6, 6.9, 5, 0], [-2.4, 7.3, 5.4, 0], [-1, 7.4, 5.5, 0], [-0.3, 8.3, 6.3, 0.1], [3, 8.3, 6.2, 0.1], [8, 7.9, 5.9, 0.2],
    [12, 8, 5.7, 0.1], [15, 7.6, 5, -0.1], [17.2, 5.4, 4.4, -0.3], [18.2, 3.6, 3.6, -0.2], [18.3, 3.1, 3.1, -0.2],
  ], 60, 50, (u, t) => (t < 0.22 ? 0.07 * sin(u * 44) : 0.2 * sin(u * 5 + t * 14) * (1 - smooth(0.6, 0.85, t))), 2.3), M.shirt, torso));
  // القلنسوة مطوية حول الرقبة + الحبلان
  casual.push(mesh(surf((u, v) => {
    const a = PI + v * PI * 2, back = 0.5 - 0.5 * cos(u), r = 1 + back * 1.5; // u=0 أمام
    const R = 3.9 + back * 1.3 + cos(a) * r;
    return [sin(u) * R * 1.12, 17.5 + back * 0.9 - (1 - back) * 1.1 + sin(a) * r * 0.95, cos(u) * R - 0.4 - back * 0.8];
  }, 44, 18), M.shirt, torso));
  for (const s of [1, -1]) {
    const c = new THREE.CatmullRomCurve3([[1.6, 16.4, 4.5], [1.9, 14.6, 5.5], [2.1, 11.6, 6.05], [2, 8.6, 6.35]].map(([x, y, z]) => new V3(s * x, y, z)));
    casual.push(mesh(new THREE.TubeGeometry(c, 16, 0.24, 8), M.rubber, torso));
  }
  const collar = tee[1] = mesh(new THREE.TorusGeometry(3.25, 0.42, 10, 36), M.trim, torso, 0, 18.25, -0.2);
  collar.rotation.x = PI / 2; collar.scale.y = 1.05;
  // شعار لوح التزلج: رقعة تلتصق بانحناء الصدر
  const decalCanvas = document.createElement('canvas');
  decalCanvas.width = 256; decalCanvas.height = 160;
  const decalTex = new THREE.CanvasTexture(decalCanvas);
  decalTex.colorSpace = THREE.SRGBColorSpace;
  M.decal = new THREE.MeshStandardMaterial({ map: decalTex, transparent: true, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2 });
  {
    const g = new THREE.PlaneGeometry(12.6, 7.9, 24, 12), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i) + 9;
      const t = (y + 2.2) / 20, rz = 5.3, rx = 7.4;
      p.setZ(i, 0.5 + rz * (1 - (abs(x) / rx) ** 2.35) ** (1 / 2.35) + t * 0.05);
      p.setY(i, y);
    }
    g.computeVertexNormals();
    const d = mesh(g, M.decal, torso); d.castShadow = false;
    head3.decal = d;
  }

  /* ---- الشورت (الحوض) ---- */
  mesh(loft([[-4.6, 5, 4.4, 0], [-3.4, 7.2, 5, 0], [-1, 7.3, 5, 0], [1, 6.9, 4.8, 0]], 36, 10, null, 2.3), M.legs, body);

  /* ---- الذراعان ---- */
  function makeArm(side) {
    const sh = group(torso, side * 7.1, 14.9, 0);
    tee.push(mesh(loft([[-7.2, 2.7, 2.7], [-7.4, 3.15, 3.15], [-4, 2.95, 3], [-1, 2.9, 3], [1, 2.2, 2.5], [1.7, 0.05, 0.05]], 28, 18,
      (u, t) => 0.13 * sin(u * 3 + t * 12) * (1 - t)), M.shirt, sh));
    casual.push(mesh(loft([[-8.4, 2.55, 2.6], [-6, 2.8, 2.9], [-3, 3, 3.1], [-1, 3, 3.1], [1, 2.3, 2.6], [1.8, 0.05, 0.05]], 28, 24,
      (u, t) => 0.1 * sin(t * 26 + sin(u) * 1.5) * (1 - smooth(0.4, 0.8, t))), M.shirt, sh));
    mesh(loft([[-8.1, 1.75, 1.75], [-6, 1.95, 1.95], [-2, 2.1, 2.1]], 20, 8), M.skin, sh);
    const el = group(sh, 0, -7.8, 0);
    casual.push(mesh(new THREE.SphereGeometry(2.56, 20, 16), M.shirt, el));
    casual.push(mesh(loft([[-6.3, 1.4, 1.4], [-6.5, 1.75, 1.75], [-5.3, 1.8, 1.8], [-4.8, 2.5, 2.5], [-3, 2.65, 2.65], [0, 2.52, 2.55]], 28, 26,
      (u, t) => (t < 0.35 ? 0.05 * sin(u * 20) : 0.09 * sin(t * 24 + sin(u) * 2))), M.shirt, el));
    mesh(new THREE.SphereGeometry(1.76, 18, 14), M.skin, el);
    mesh(loft([[-7.9, 0.3, 0.3], [-7.2, 1.05, 1.15], [-6.2, 1.15, 1.15], [-4.6, 1.45, 1.35], [-2, 1.85, 1.8], [0, 1.74, 1.74]], 20, 12), M.skin, el);
    const hand = group(el, 0, -7, 0);
    mesh(new THREE.SphereGeometry(1, 20, 16), M.skin, hand, 0, -0.9, 0).scale.set(1.15, 1.75, 1.75);
    for (let i = 0; i < 4; i++) {
      const z = 1.25 - i * 0.82;
      const f = group(hand, -side * 0.1, -2.1, z);
      f.rotation.z = -side * 0.35;
      mesh(new THREE.CapsuleGeometry(0.43, 0.9, 4, 10), M.skin, f, 0, -0.5, 0);
      const tip = group(f, 0, -1.05, 0);
      tip.rotation.z = -side * 0.75;
      mesh(new THREE.CapsuleGeometry(0.39, 0.7, 4, 10), M.skin, tip, 0, -0.4, 0);
    }
    const th = mesh(new THREE.CapsuleGeometry(0.47, 1.2, 4, 10), M.skin, hand, -side * 0.55, -1.25, 1.65);
    th.rotation.set(-0.6, 0, -side * 0.3);
    return { sh, el, hand };
  }

  /* ---- الساقان والحذاء ---- */
  const shoeGeo = sculpt(shoeSDF, 40, 28, 9);
  const soleShape = new THREE.Shape();
  soleShape.moveTo(0, -5);
  soleShape.bezierCurveTo(3.4, -5, 2.7, -1, 2.6, 0);
  soleShape.bezierCurveTo(2.7, 1.5, 3.3, 2.5, 3.1, 4.2);
  soleShape.bezierCurveTo(2.8, 7.9, -2.8, 7.9, -3.1, 4.2);
  soleShape.bezierCurveTo(-3.3, 2.5, -2.7, 1.5, -2.6, 0);
  soleShape.bezierCurveTo(-2.7, -1, -3.4, -5, 0, -5);
  const soleGeo = new THREE.ExtrudeGeometry(soleShape, { depth: 0.9, bevelThickness: 0.35, bevelSize: 0.25, bevelSegments: 3, curveSegments: 14 });
  soleGeo.rotateX(PI / 2); // العمق إلى الأسفل، والمقدمة نحو +z
  function makeLeg(side) {
    const hip = group(body, side * 3.6, -1, 0);
    hip.scale.setScalar(LEG);
    const shorts = (m) => { tee.push(m); return m; };
    const slim = (m) => { m.scale.set(0.9, 1, 0.92); casual.push(m); };
    slim(mesh(loft([[-9.8, 2.85, 2.95], [-7, 3.1, 3.35], [-4, 3.45, 4], [-1.6, 3.6, 4.2], [0.8, 2.6, 3]], 30, 18,
      (u, t) => 0.12 * sin(t * 24 + u * 2) * (1 - smooth(0.2, 0.5, t))), M.denim, hip));
    shorts(mesh(loft([[-8.6, 3.5, 3.9], [-8.8, 4.05, 4.45], [-5, 3.85, 4.4], [-1.6, 3.7, 4.3], [0.8, 2.6, 3]], 30, 16,
      (u, t) => 0.16 * sin(u * 4 + t * 8) * (1 - t)), M.legs, hip));
    mesh(loft([[-9.8, 2.25, 2.3], [-7, 2.5, 2.6], [-3, 2.8, 2.9]], 22, 8), M.skin, hip);
    const knee = group(hip, 0, -9.6, 0);
    slim(mesh(new THREE.SphereGeometry(2.92, 22, 18), M.denim, knee));
    slim(mesh(loft([[-7.2, 2, 2.1, 0], [-7.5, 2.35, 2.5, 0], [-6, 2.3, 2.45, 0], [-3, 2.65, 2.85, -0.1], [0, 2.85, 2.9, 0]], 28, 24,
      (u, t) => 0.1 * sin(t * 22 + sin(u) * 1.6) * (1 - smooth(0.5, 0.9, t))), M.denim, knee));
    mesh(new THREE.SphereGeometry(2.3, 20, 16), M.skin, knee, 0, 0, 0.05);
    mesh(loft([[-7.4, 1.45, 1.5, 0], [-5, 1.8, 1.95, -0.15], [-2.4, 2.2, 2.35, -0.25], [0, 2.22, 2.25, 0]], 22, 12), M.skin, knee);
    mesh(loft([[-8.6, 1.75, 1.8], [-6.8, 1.72, 1.78], [-5.4, 1.9, 1.98], [-5.1, 1.95, 2.02], [-5, 1.6, 1.7]], 22, 12,
      (u) => 0.05 * sin(u * 16)), M.sock, knee);
    const foot = group(knee, 0, -8, 0);
    foot.scale.setScalar(0.92);
    mesh(shoeGeo, M.shoe, foot, 0, 0, 0.6);
    mesh(soleGeo, M.rubber, foot, 0, -0.95, 0.6).scale.set(1.07, 1, 1.03);
    // غطاء المقدمة والأربطة
    const strap = mesh(new THREE.TorusGeometry(2.62, 0.5, 8, 28, PI), M.shoe, foot, 0, 1.2, -0.1);
    strap.scale.set(1, 1, 1.5); casual.push(strap);
    const tag = mesh(new THREE.TorusGeometry(2.72, 0.5, 6, 20, PI * 0.5), M.lime, foot, 0, 1.2, -0.1);
    tag.rotation.z = PI * 0.25; tag.scale.set(1, 1, 0.7); casual.push(tag);
    const cap = mesh(new THREE.SphereGeometry(1, 24, 12, 0, PI * 2, 0, PI / 2), M.rubber, foot, 0, -1.3, 5.05);
    cap.scale.set(2.72, 2.1, 2.65); tee.push(cap);
    for (let i = 0; i < 3; i++) {
      const lz = 0.7 + i * 0.95;
      let ly = 5; while (shoeSDF(0, ly, lz) > 0) ly -= 0.05;
      const lace = mesh(new THREE.CapsuleGeometry(0.22, 1.7 - i * 0.15, 4, 8), M.rubber, foot, 0, ly + 0.02, lz + 0.6);
      lace.rotation.z = PI / 2; if (!i) tee.push(lace);
    }
    return { hip, knee, foot };
  }

  /* ---- الرأس ---- */
  const neck = group(torso, 0, 17.4, -0.2);
  mesh(loft([[-2, 3, 2.9], [0.5, 2.5, 2.6], [4, 2.7, 2.9]], 24, 8), M.skin, neck);
  const head = group(neck, 0, 9.8, 0.5);
  head.scale.setScalar(0.79);
  const tmp = new THREE.Color();
  mesh(sculpt(headSDF, 160, 120, 14, (x, y, z, c) => {
    const ax = abs(x);
    c.copy(SKIN);
    c.lerp(SKIN_RED, 0.36 * exp(-((ax - 4.7) ** 2 + (y + 4.2) ** 2) / 7) * smooth(2, 6, z));
    c.lerp(SKIN_RED, 0.22 * exp(-(x * x + (y + 3.6) ** 2) / 2) * smooth(7, 9, z));
    c.lerp(SKIN_RED, 0.3 * smooth(8, 9, ax));
    c.lerp(SHADE, 0.1 * exp(-(((ax - 3.1) / 1.9) ** 2 + ((y + 2.4) / 0.75) ** 2)) * smooth(4, 6, z)); // ظل خفيف تحت العين
    c.lerp(LIP, 0.75 * (1 - smooth(0.7, 1.1, hypot(x / 2.7, (y + 6.55 - 0.05 * x * x) / 0.95))) * smooth(5, 7, z));
    if (ax < 8 || y > 0.2) c.lerp(tmp.copy(HAIR), 0.85 * smooth(-0.6, 0.6, y - hairLine(x, z)));
  }), M.face, head);
  const faceZ = (x, y) => { let z = 14; for (let i = 0; i < 40; i++) { const d = headSDF(x, y, z); if (d < 0.01) break; z -= d * 0.8; } return z; };

  // الشعر: قشرة داكنة للكثافة + خصل منحنية تنساب من دوّامة القمة
  {
    const over = (x, y, z) => smooth(-0.2, 0.9, y - hairLine(x, z));
    const g = new THREE.SphereGeometry(1, 96, 64), p = g.attributes.position, v = new V3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const R = traceIn(hairSkull, v.x, v.y, v.z, 14);
      const k = over(v.x * R, v.y * R, v.z * R);
      v.multiplyScalar(R - 0.15 - 2.6 * (1 - k));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    mesh(g, M.hair, head);

    // خصلة: شريط مدبب محدّب ينحني مع الجمجمة (y = الطول، z = للخارج)
    const lock = new THREE.PlaneGeometry(1, 1, 2, 6), q = lock.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const u = q.getX(i) * 2, t = q.getY(i) + 0.5;
      const w = 0.46 * sqrt(max(0, 1 - t ** 2.2)) * smooth(-0.25, 0.25, t);
      q.setXYZ(i, u * w + 0.22 * sin(t * 3.4), t * 5.4, 0.12 * (1 - u * u) + 0.6 * sin(t * PI * 0.7) - 1.75 * t * t);
    }
    // إضاءة موحّدة: عمودي الخصلة يتبع انحناء الجمجمة لا حوافها، فيبدو الشعر ناعمًا
    for (let i = 0, n = lock.attributes.normal; i < n.count; i++) {
      const t = q.getY(i) / 5.4;
      v.set(q.getX(i) * 0.25, 0.6 * t, 1).normalize(); n.setXYZ(i, v.x, v.y, v.z);
    }
    const N = 3000, crown = new V3(0.8, 11.5, -5), items = [];
    const P = new V3(), nrm = new V3(), flow = new V3(), side = new V3(), m4 = new THREE.Matrix4(), dir = new V3();
    for (let i = 0; i < N; i++) {
      const rnd = (n) => { const k = sin(i * 12.9898 + n * 78.233) * 43758.5453; return k - Math.floor(k); };
      const dy = 1 - (i + 0.5) / N * 1.72, rr = sqrt(max(0, 1 - dy * dy)), a = i * 2.39996;
      dir.set(cos(a) * rr, dy, sin(a) * rr);
      P.copy(dir).multiplyScalar(traceIn(hairSkull, dir.x, dir.y, dir.z, 14));
      const room = P.y - hairLine(P.x, P.z);
      if (room < 0.7) continue;
      nrm.set(P.x / 77.4, (P.y - 3.1) / 94, (P.z + 1.3) / 96).normalize();
      flow.copy(P).sub(crown);
      const swirl = 0.55 * exp(-flow.length() / 6);
      flow.normalize().addScaledVector(side.crossVectors(nrm, flow), swirl);
      if (P.z > 1 && P.y > 4) flow.x += lerp(-0.7, 0.5, smooth(0.6, 5, P.x)) * smooth(1, 6, P.z); // فرق الغرّة
      flow.x += 0.42 * sin(P.y * 0.55 + P.z * 0.5 + P.x * 0.25) + (rnd(1) - 0.5) * 0.24; // تموّج خفيف مشترك بين الخصل المتجاورة
      flow.y += (rnd(2) - 0.5) * 0.14; flow.z += (rnd(3) - 0.5) * 0.18;
      flow.addScaledVector(nrm, -flow.dot(nrm)).normalize();
      const tilt = 0.02 + rnd(4) * (0.06 + 0.05 * smooth(4, 9, P.y));
      flow.addScaledVector(nrm, tilt).normalize();
      side.crossVectors(flow, nrm).normalize();
      nrm.crossVectors(side, flow);
      const len = min(0.7 + rnd(5) * 0.45, 0.22 + room * 0.15), w = 0.8 + rnd(6) * 0.4;
      m4.makeBasis(side.multiplyScalar(w), flow.multiplyScalar(len), nrm.multiplyScalar(max(0.45, len)));
      m4.setPosition(P.x, P.y, P.z);
      items.push([m4.clone(), 0.8 + rnd(7) * 0.42]);
    }
    const inst = new THREE.InstancedMesh(lock, M.tuft, items.length);
    items.forEach(([m, k], i) => { inst.setMatrixAt(i, m); inst.setColorAt(i, tmp.setScalar(k)); });
    inst.receiveShadow = true; // الظل تلقيه القشرة وحدها (أخف)
    head.add(inst);
    head.userData.tufts = inst;
    shared.lockGeo = lock; shared.hairTex = M.tuft.map; shared.irisTex = M.iris.map;
  }

  // العينان: كرة + قزحية + لمعة ثابتة + جفنان
  const eyes = [], lids = [], glints = [];
  for (const s of [1, -1]) {
    const e = group(head, s * 3.35, -0.75, 6.3);
    e.rotation.set(0, s * 0.16, s * 0.05);
    e.scale.setScalar(0.96);
    mesh(new THREE.SphereGeometry(2.55, 28, 20), M.white, e).castShadow = false;
    const look = group(e);
    const iris = mesh(new THREE.SphereGeometry(2.6, 32, 10, 0, PI * 2, 0, 0.6), M.iris, look);
    iris.rotation.x = PI / 2; iris.castShadow = false;
    const glint = mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), e, 0.65, 0.95, 2.4);
    glint.castShadow = false; glints.push(glint);
    const upper = group(e);
    mesh(new THREE.SphereGeometry(2.78, 28, 14, 0, PI * 2, 0, PI / 2), M.lid, upper).castShadow = false;
    const lash = mesh(new THREE.TorusGeometry(2.8, 0.12, 8, 28, PI), M.dark, upper);
    lash.rotation.x = PI / 2; lash.castShadow = false;
    const lower = group(e);
    lower.rotation.x = 0.38;
    mesh(new THREE.SphereGeometry(2.7, 28, 14, 0, PI * 2, PI / 2, PI / 2), M.skin, lower).scale.set(0.98, 0.8, 0.98);
    lower.children[0].castShadow = false;
    eyes.push(look); lids.push(upper);
  }
  // الأفواه: كل تعبير مجموعة تلتصق بسطح الوجه
  const patch = (mat, off, edge, parent) => {
    const g = new THREE.PlaneGeometry(1, 1, 18, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, y] = edge(p.getX(i) * 2, p.getY(i) + 0.5);
      p.setXYZ(i, x, y, faceZ(x, y) + off);
    }
    g.computeVertexNormals();
    const m = mesh(g, mat, parent); m.castShadow = false;
    return m;
  };
  // الحاجبان: شريطان مدببان يلتصقان بقوس الجبهة
  const brows = [];
  for (const s of [1, -1]) {
    const b = group(head, s * 3.6, 1.25, 0);
    const m = patch(M.brow, 0.14, (u, v) => {
      const k = (u + 1) / 2, x = lerp(1.35, 6.05, k);
      const y = 1.75 + 0.42 * sin(k * PI * 0.9) - 0.5 * k * k, h = 0.25 * (1 - k ** 3) * smooth(-0.35, 0.2, k);
      return [s * x, y + (v - 0.5) * 2 * h];
    }, b);
    m.position.set(-s * 3.6, -1.25, 0);
    brows.push(b);
  }
  const line = (pts, r, mat, parent) => {
    const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new V3(x, y, faceZ(x, y) + 0.02)));
    mesh(new THREE.TubeGeometry(c, 24, r, 8), mat, parent).castShadow = false;
  };
  const mouths = {};
  mouths.smile = group(head);
  line([[-2.75, -5.95], [-1.8, -6.42], [-0.6, -6.6], [0, -6.63], [0.6, -6.6], [1.8, -6.42], [2.75, -5.95]], 0.1, M.lip, mouths.smile);
  const openMouth = (w, h) => {
    const g = group(head);
    const top = (x) => -5.75 - 0.3 * (1 - (x / w) ** 2);
    const bot = (x) => top(x) - h * sqrt(max(0, 1 - (x / w) ** 2));
    patch(M.mouthIn, 0.1, (u, v) => [u * w, lerp(bot(u * w), top(u * w), v)], g);
    patch(M.teeth, 0.17, (u, v) => { const x = u * w * 0.88; return [x, lerp(max(bot(x), top(x) - h * 0.36), top(x) - 0.05, v)]; }, g);
    patch(M.tongue, 0.15, (u, v) => { const x = u * w * 0.55; return [x, lerp(bot(x) + 0.15, bot(x) + 0.15 + h * 0.3 * sqrt(max(0, 1 - u * u)), v)]; }, g);
    const xs = [-1, -0.75, -0.4, 0, 0.4, 0.75, 1];
    line(xs.map((u) => [u * w, top(u * w)]), 0.17, M.lip, g);
    line(xs.map((u) => [u * w, bot(u * w)]), 0.22, M.lip, g);
    return g;
  };
  mouths.open = openMouth(2.3, 1.9);
  mouths.grin = openMouth(2.8, 2.1);
  mouths.grit = group(head);
  patch(M.teeth, 0.12, (u, v) => [u * 2.1, lerp(-6.95, -6.1, v)], mouths.grit);
  line([[-2.2, -6.15], [0, -6], [2.2, -6.15]], 0.19, M.lip, mouths.grit);
  line([[-2.2, -6.85], [0, -7.05], [2.2, -6.85]], 0.19, M.lip, mouths.grit);
  mouths.sad = group(head);
  line([[-2.2, -7.1], [-1, -6.6], [0, -6.45], [1, -6.6], [2.2, -7.1]], 0.22, M.lip, mouths.sad);

  /* ---- أغطية الرأس بحسب الزي ---- */
  const hats = {};
  hats.helm = group(head, 0, 2.6, -0.8);
  mesh(new THREE.SphereGeometry(1, 40, 20, 0, PI * 2, 0, PI / 2), M.metal, hats.helm).scale.set(11.4, 11.4, 12);
  const rimM = mesh(new THREE.TorusGeometry(1, 0.05, 10, 48), M.gold, hats.helm); rimM.rotation.x = PI / 2; rimM.scale.set(11.4, 12, 11);
  const crest = mesh(new THREE.TorusGeometry(11.3, 0.8, 10, 30, PI * 0.8), M.gold, hats.helm, 0, 0.3, 0);
  crest.rotation.set(0, PI / 2, 0); crest.rotation.z = 0.3;
  hats.band = group(head, 0, 6.5, -0.7);
  mesh(loft([[-1.3, 9.9, 10.5], [-1, 10.3, 11], [1, 9.9, 10.7], [1.5, 9.2, 10]], 48, 8), M.red, hats.band);
  const tails = group(hats.band, 0, 0, -10.4);
  for (const s of [1, -1]) {
    const r = mesh(new THREE.PlaneGeometry(1.8, 8, 1, 8), M.red, tails, s * 0.9, -3.4, -1.2);
    r.rotation.set(0.35, 0, s * 0.18);
  }
  hats.antenna = group(head, 0, 11.4, -0.8);
  mesh(new THREE.CylinderGeometry(0.35, 0.5, 7, 12), M.metal, hats.antenna, 0, 3, 0);
  mesh(new THREE.SphereGeometry(1.4, 20, 14), M.glow, hats.antenna, 0, 7, 0);
  hats.visor = group(head, 0, -0.6, -0.2);
  const arc = (keys, mat) => mesh(loft(keys, 48, 8), mat, hats.visor);
  arc([[-2.7, 10.9, 12], [0, 11.1, 12.3], [2.7, 10.7, 11.9]], M.glass);
  for (const y of [-2.8, 2.8]) { const r = mesh(new THREE.TorusGeometry(1, 0.045, 8, 48), M.rubber, hats.visor, 0, y, 0); r.rotation.x = PI / 2; r.scale.set(10.9, 12, 9); }
  hats.fedora = group(head, 0, 5.6, -0.8);
  mesh(surf((u, t) => { const r = lerp(8.8, 15.2, t); return [cos(u) * r * 0.96, 1.5 * t * t * abs(cos(u)) - 0.5 * t, sin(u) * r]; }, 56, 8), M.felt, hats.fedora);
  mesh(loft([[-0.2, 9.8, 10.5], [3, 9.5, 10.2], [6.5, 8.6, 9.4], [8.6, 7, 8], [8.4, 3, 4.6], [7.8, 0.05, 0.05]], 48, 20), M.felt, hats.fedora);
  mesh(loft([[0, 10, 10.7], [2.2, 9.75, 10.45]], 48, 2), M.dark, hats.fedora);

  let outfit = null;
  function setOutfit(o) {
    if (o === RN.C.OUTFITS.explorer) o = CASUAL;
    if (o === outfit) return;
    outfit = o;
    for (const m of tee) m.visible = !o.hoodie;
    for (const m of casual) m.visible = !!o.hoodie;
    head3.decal.position.z = o.hoodie ? 0.65 : 0;
    M.shirt.color.set(o.shirt); M.legs.color.set(o.pants); M.shoe.color.set(o.shoes);
    M.legs.map = o.hoodie ? M.denim.map : null; M.legs.needsUpdate = true;
    M.trim.color.set(o.shirt).multiplyScalar(0.8);
    for (const k in hats) hats[k].visible = k === o.hat;
    head.userData.tufts.visible = o.hat !== 'helm' && o.hat !== 'fedora';
    const g = decalCanvas.getContext('2d');
    g.clearRect(0, 0, 256, 160);
    g.save();
    if (o.hoodie) {
      // تصميم أصلي: اسم ريان بين خطين فوق لوح التزلج
      g.fillStyle = '#f4f1ea';
      g.fillRect(28, 12, 200, 5); g.fillRect(28, 78, 200, 5);
      g.font = 'italic 900 56px "Arial Black", Arial, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr';
      g.fillText('RAYAN', 128, 49, 196);
      g.translate(128, 116); g.rotate(-0.2); g.scale(0.72, 0.72);
    } else { g.translate(128, 80); g.rotate(-0.42); }
    const board = new Path2D(); board.roundRect(-92, -20, 184, 36, 18);
    g.fillStyle = o.shirtDeco; g.fill(board);
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(-74, -13, 148, 7);
    g.strokeStyle = 'rgba(50,25,10,0.65)'; g.lineWidth = 5; g.stroke(board);
    for (const x of [-52, 52]) {
      g.fillStyle = '#4a2c14'; g.beginPath(); g.arc(x, 28, 14, 0, 7); g.fill();
      g.fillStyle = '#e8dccb'; g.beginPath(); g.arc(x, 28, 5, 0, 7); g.fill();
    }
    g.restore();
    decalTex.needsUpdate = true;
  }

  return {
    root, body, torso, head, setOutfit, eyes, glints, lids, brows, mouths, tails,
    armR: makeArm(-1), armL: makeArm(1), legR: makeLeg(-1), legL: makeLeg(1),
  };
}

/* ============================================================
   الوضعيات — نفس أسماء الحالات والإيقاع في characters.js
   الزاوية الموجبة للخلف، السالبة للأمام. A = الجهة الأقرب للكاميرا
   ============================================================ */
function pose3D(state, t) {
  const p = {
    hipA: 0, hipB: 0, kneeA: 0.06, kneeB: 0.06, shA: 0, shB: 0, elA: -0.25, elB: -0.25,
    outA: 0.14, outB: 0.14, lean: 0, twist: 0, nod: 0, tilt: 0, lift: 0, yaw: 0.62, breath: 0, brow: 0,
    mouth: 'smile', shut: 0, plant: true,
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
    case 'run': gait(13, 0.85, 1.35, 0.85, 1.35, 0.2, 1.1); p.mouth = 'open'; break;
    case 'sprint': gait(16, 1.0, 1.6, 1.05, 1.5, 0.3, 1.18); p.mouth = 'grit'; break;
    case 'jump':
      Object.assign(p, { hipA: -1.0, kneeA: 1.3, hipB: 0.3, kneeB: 0.45, shA: -2.6, elA: -0.3, shB: 0.6, elB: -0.7, lean: 0.06, yaw: 0.95, mouth: 'open', plant: false, nod: -0.15 }); break;
    case 'fall':
      Object.assign(p, { hipA: -0.45, kneeA: 0.75, hipB: 0.15, kneeB: 0.6, shA: -2.2, shB: -2.0, outA: 0.6, outB: 0.6, elA: -0.4, elB: -0.4, yaw: 0.85, mouth: 'open', plant: false, nod: 0.18 }); break;
    case 'doubleJump':
      Object.assign(p, { hipA: -1.5, kneeA: 1.9, hipB: -1.2, kneeB: 1.8, shA: -2.7, shB: -2.7, outA: 0.5, outB: 0.5, lean: 0.25, yaw: 0.9, mouth: 'grin', plant: false }); break;
    case 'wallSlide':
      Object.assign(p, { hipA: -0.7, kneeA: 1.2, hipB: -0.2, kneeB: 0.7, shA: -1.9, elA: -0.5, shB: -1.2, elB: -0.6, lean: -0.12, yaw: 1.15, mouth: 'grit', plant: false }); break;
    case 'climb': {
      const k = s(t * 7);
      Object.assign(p, { hipA: -0.7 - k * 0.45, kneeA: 1.1 + k * 0.5, hipB: -0.7 + k * 0.45, kneeB: 1.1 - k * 0.5, shA: -2.5 + k * 0.4, shB: -2.5 - k * 0.4, elA: -0.5, elB: -0.5, yaw: 2.55, nod: -0.25, plant: false }); break;
    }
    case 'dash':
      Object.assign(p, { hipA: -1.0, kneeA: 1.2, hipB: 0.9, kneeB: 0.5, shA: 1.3, elA: -0.5, shB: -1.6, elB: -0.5, lean: 0.55, nod: -0.4, yaw: 1.2, mouth: 'grit', plant: false }); break;
    case 'slide':
      Object.assign(p, { hipA: -1.5, kneeA: 0.3, hipB: -1.2, kneeB: 1.5, shA: 0.8, shB: 0.4, lean: -0.5, nod: 0.4, yaw: 1.1, mouth: 'grit' }); break;
    case 'attack': {
      const k = clamp(t / 0.22, 0, 1), e = 1 - (1 - k) ** 2;
      Object.assign(p, { shA: -2.7 + e * 2.7, elA: -0.35 + e * 0.2, outA: 0.05, shB: 0.6, elB: -1.1, twist: 0.5 - e * 0.9, lean: 0.05 + 0.2 * e, hipA: -0.5, kneeA: 0.5, hipB: 0.45, kneeB: 0.25, yaw: 0.95, mouth: 'grit', brow: 1 }); break;
    }
    case 'shoot':
      Object.assign(p, { shA: -1.05, elA: -0.05, outA: 0, shB: 0.4, elB: -1.2, hipA: -0.35, kneeA: 0.35, hipB: 0.35, kneeB: 0.2, lean: 0.06, yaw: 1.05, mouth: 'grit', brow: 1 }); break;
    case 'slam':
      Object.assign(p, { hipA: -1.3, kneeA: 1.8, hipB: -1.1, kneeB: 1.8, shA: -2.8, shB: -2.8, elA: -0.5, elB: -0.5, lean: 0.25, yaw: 0.8, mouth: 'grit', brow: 1, plant: false }); break;
    case 'glide':
      Object.assign(p, { hipA: -0.3 + s(t * 3) * 0.12, kneeA: 0.5, hipB: 0.1 + s(t * 3) * 0.12, kneeB: 0.6, shA: -2.95, shB: -2.95, outA: 0.35, outB: 0.35, elA: -0.1, elB: -0.1, yaw: 0.75, mouth: 'grin', plant: false }); break;
    case 'hurt':
      Object.assign(p, { hipA: -0.6, kneeA: 0.5, hipB: 0.4, kneeB: 0.7, shA: -1.5, shB: -1.1, outA: 0.7, outB: 0.7, lean: -0.35, nod: 0.2, yaw: 0.8, mouth: 'sad', shut: 1, brow: -1, plant: false }); break;
    case 'death':
      Object.assign(p, { hipA: -0.55, kneeA: 2.05, hipB: -0.35, kneeB: 1.9, shA: -0.25, shB: -0.15, elA: -0.15, elB: -0.15, lean: 0.5, nod: 0.55, yaw: 0.8, mouth: 'sad', shut: 1, brow: -1 }); break;
    case 'victory': {
      const k = s(t * 6);
      Object.assign(p, { shA: -2.9 + k * 0.15, shB: -2.9 - k * 0.15, outA: 0.4, outB: 0.4, elA: -0.25, elB: -0.25, hipA: -abs(k) * 0.35, kneeA: 0.1 + abs(k) * 0.8, lift: abs(k) * 5, yaw: 0.3, mouth: 'grin' }); break;
    }
    case 'celebrate':
      Object.assign(p, { shA: -2.8, elA: -0.3, shB: 0.1, elB: -1.7, outB: 0.5, lift: abs(s(t * 5)) * 3, yaw: 0.4, mouth: 'grin' }); break;
  }
  return p;
}

/* ============================================================
   العارض
   ============================================================ */
let R = null, scene, cam, rig, naya, dead = false;
const FOV = 16, DIST = VIEW_H / 2 / Math.tan(FOV / 2 * PI / 180);

function init() {
  const canvas = document.createElement('canvas');
  R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  R.setClearColor(0, 0);
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.02;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFShadowMap;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; });
  canvas.addEventListener('webglcontextrestored', () => { dead = false; });

  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(FOV, VIEW_W / VIEW_H, DIST - 90, DIST + 90);
  cam.position.set(0, VIEW_CY, DIST);

  // إضاءة محيطية: سماء وأرض ولوحان مضيئان (انعكاسات العين والحذاء)
  const env = new THREE.Scene();
  const box = (c, k, sx, sy, sz, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); env.add(m);
  };
  box('#a8c4dc', 0.8, 40, 40, 40, 0, 0, 0);
  box('#c9b79a', 1.1, 39, 1, 39, 0, -15, 0);
  box('#fff2dc', 7, 14, 1, 12, 5, 16, 5);
  box('#ffffff', 4, 1, 14, 9, -17, 4, 6);
  const pm = new THREE.PMREMGenerator(R);
  scene.environment = pm.fromScene(env, 0.03).texture;
  scene.environmentIntensity = 0.55;
  pm.dispose();

  // الشمس في خلفية المرحلة الأولى أعلى اليمين
  const sun = new THREE.DirectionalLight('#fff0d8', 2.5);
  sun.position.set(38, 88, 62); sun.target.position.set(0, 30, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 10, far: 190 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.35; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight('#d8e6f4', 1.1);
  rim.position.set(-50, 55, -60);
  scene.add(rim);

  rig = buildRayan();
  scene.add(rig.root);
  naya = buildNaya({ ell, smin, smax, traceIn, sculpt, loft, surf, canvasTex, lerp, clamp, smooth, ...shared });
  naya.root.visible = false;
  scene.add(naya.root);
}

// حالة التنعيم بين الإطارات (وضعية + اتجاه)
const cur = { p: null, yaw: 0, time: 0 };
const SMOOTH = ['hipA', 'hipB', 'kneeA', 'kneeB', 'shA', 'shB', 'elA', 'elB', 'outA', 'outB', 'lean', 'twist', 'nod', 'tilt', 'lift', 'brow', 'breath', 'shut'];
const tmpV = new V3(), tmpV2 = new V3();

function applyPose(state, t, facing, fx, dt) {
  const p = pose3D(state, t);
  const snap = !cur.p || dt > 0.3;
  const rate = state === 'attack' || state === 'hurt' || state === 'dash' ? 38 : 20;
  const k = snap ? 1 : 1 - exp(-dt * rate);
  if (snap) cur.p = { ...p };
  // عند تغيير الاتجاه تتبدل الجهة القريبة، فنبدّل القيم المنعّمة معها
  else if (cur.facing !== facing) for (const n of ['hip', 'knee', 'sh', 'el', 'out']) {
    const a = cur.p[n + 'A']; cur.p[n + 'A'] = cur.p[n + 'B']; cur.p[n + 'B'] = a;
  }
  cur.facing = facing;
  const c = cur.p;
  for (const n of SMOOTH) c[n] = lerp(c[n], p[n], n === 'shut' ? max(k, 0.6) : k);
  cur.yaw = snap ? p.yaw * facing : lerp(cur.yaw, p.yaw * facing, 1 - exp(-dt * 14));

  const near = facing > 0 ? 'R' : 'L', far = facing > 0 ? 'L' : 'R';
  const A = rig['arm' + near], B = rig['arm' + far], LA = rig['leg' + near], LB = rig['leg' + far];
  const sA = near === 'R' ? -1 : 1;
  rig.root.rotation.y = cur.yaw;
  rig.root.position.y = 0;
  rig.torso.rotation.set(c.lean, c.twist * facing, 0);
  rig.body.rotation.set(c.lean * 0.25, 0, 0);
  rig.torso.scale.set(1 + c.breath * 0.012, 1 + c.breath * 0.008, 1 + c.breath * 0.03);
  A.sh.rotation.set(c.shA, 0, sA * c.outA); B.sh.rotation.set(c.shB, 0, -sA * c.outB);
  A.el.rotation.x = c.elA; B.el.rotation.x = c.elB;
  for (const [L, h, kn] of [[LA, c.hipA, c.kneeA], [LB, c.hipB, c.kneeB]]) {
    L.hip.rotation.x = h; L.knee.rotation.x = kn;
    L.foot.rotation.x = p.plant ? clamp(-(h + kn) * 0.75 - c.lean * 0.25, -0.9, 0.9) : 0.35;
  }
  // في الأوضاع الجانبية يلتفت الوجه قليلًا نحو الكاميرا كي تبقى ملامحه ظاهرة
  const turn = state === 'climb' ? 0 : -clamp(cur.yaw - facing * 0.55, -0.5, 0.5);
  rig.head.rotation.set(c.nod, turn, c.tilt);

  for (const e of rig.eyes) e.rotation.set(-(fx.lookY || 0) * -0.22, facing * (fx.lookX || 0) * 0.16, 0);
  for (const l of rig.lids) l.rotation.x = lerp(c.brow > 0.3 ? -0.32 : -0.49, 0.4, c.shut);
  for (const g of rig.glints) g.visible = c.shut < 0.4;
  rig.brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * c.brow * 0.24; b.position.y = 1.25 - max(0, c.brow) * 0.4; });
  for (const m in rig.mouths) rig.mouths[m].visible = m === p.mouth;
  rig.tails.rotation.set(0.5 + sin(performance.now() / 160) * 0.15 + abs(c.lean) * 2, 0, 0);

  // تثبيت أخفض نقطة (نعل أو ركبة) على الأرض حتى لا تطفو القدمان أو تغوصا
  rig.root.updateMatrixWorld(true);
  if (p.plant) {
    let low = Infinity;
    for (const L of [LA, LB]) {
      for (const z of [-4.4, 6.6]) low = min(low, tmpV.set(0, -2.6, z).applyMatrix4(L.foot.matrixWorld).y);
      low = min(low, tmpV.set(0, 0, 0).applyMatrix4(L.knee.matrixWorld).y - 2.3);
    }
    rig.root.position.y = c.lift - low;
    rig.root.updateMatrixWorld(true);
  }
  return { hand: A.hand };
}

/* ---- خفض تلقائي: دقة أقل ثم العودة للرسم القديم إن بقي بطيئًا ---- */
const perf = { sum: 0, n: 0, q: 1 };
function watchPerf(dt) {
  if (MODE === '3d' || dt > 0.25) return;
  perf.sum += dt;
  if (++perf.n < 120) return;
  if (perf.sum / perf.n > 1 / 34) {
    if (perf.q > 0.5) perf.q *= 0.7;
    else { api.disabled = true; console.info('[RN] 3D disabled: slow device'); }
  }
  perf.sum = perf.n = 0;
}

// لا نعيد التحجيم للفروق الصغيرة: الشخصيتان تتشاركان اللوحة في الإطار نفسه
function fit(px) {
  const h = R.domElement.height;
  if (h < px || h > px * 1.4) R.setSize(px * VIEW_W / VIEW_H, px, false);
}

function showNaya(on) { naya.root.visible = on; rig.root.visible = !on; }

const api = {
  disabled: false,
  // هل تُرسم الشخصيات ثلاثية الأبعاد في المشهد الحالي؟
  active() {
    if (MODE === '2d' || this.disabled || dead || !R) return false;
    if (MODE === '3d') return true;
    const s = RN.Engine.scene;
    return RN.Save.settings.quality > 0 && (s instanceof RN.Scenes.MenuScene || (s instanceof RN.LevelScene && s.wi === 0 && s.li === 0));
  },

  // لقطة ثابتة بزاوية وإطار محددين (للمعاينة والصور الشخصية)
  snapshot(outfit, { yaw = 0, cy = VIEW_CY, h = VIEW_H, px = 768, state = 'idle', who = 'rayan' } = {}) {
    const g = who === 'naya' ? naya : rig;
    showNaya(g === naya);
    g.setOutfit(outfit);
    cur.p = null;
    if (g === naya) naya.apply(state, 0.3, 1, 0);
    else applyPose(state, 0.3, 1, { lookX: 0 }, 1);
    g.head.rotation.set(0, 0, 0);
    g.root.rotation.y = yaw;
    const c2 = cam.clone();
    c2.aspect = 1; c2.fov = 2 * Math.atan(h / 2 / DIST) * 180 / PI; c2.position.y = cy; c2.updateProjectionMatrix();
    R.setSize(px, px, false);
    R.render(scene, c2);
    const out = document.createElement('canvas');
    out.width = out.height = px;
    out.getContext('2d').drawImage(R.domElement, 0, 0);
    cur.p = null;
    showNaya(false);
    return out;
  },

  // نفس توقيع drawNaya (بإطار أدق لأنها أقصر)
  drawNaya(ctx, x, y, pose, t, facing, outfitId, scale, look) {
    try {
      const px = clamp(Math.round(VIEW_H * scale * RN.Engine.scale * perf.q / 32) * 32, 96, 1024);
      fit(px);
      showNaya(true);
      naya.setOutfit(outfitId || 'princess');
      naya.apply(pose, t, facing || 1, look);
      R.render(scene, cam);
      ctx.fillStyle = 'rgba(20,10,30,0.2)';
      ctx.beginPath(); ctx.ellipse(x, y + 1.5 * scale, 12 * scale, 3 * scale, 0, 0, 7); ctx.fill();
      ctx.drawImage(R.domElement, x - VIEW_W / 2 * scale, y - (VIEW_CY + VIEW_H / 2) * scale, VIEW_W * scale, VIEW_H * scale);
      return true;
    } catch (err) {
      console.error('[RN] naya3d error:', err);
      this.disabled = true;
      return false;
    } finally { showNaya(false); }
  },

  // نفس توقيع drawRayan. يعيد false إن فشل كي يُستخدم الرسم القديم
  draw(ctx, x, y, state, t, facing, outfit, fx) {
    try {
      const now = performance.now(), dt = (now - cur.time) / 1000;
      cur.time = now;
      watchPerf(dt);
      const sc = fx.scale;
      const px = clamp(Math.round(VIEW_H * sc * RN.Engine.scale * perf.q / 32) * 32, 96, 1024);
      fit(px);
      rig.setOutfit(outfit);
      const { hand } = applyPose(state, t, facing, fx, dt);
      R.render(scene, cam);

      ctx.save();
      ctx.translate(x, y);
      if (fx.shield) {
        const g = ctx.createRadialGradient(0, -31 * sc, 10 * sc, 0, -31 * sc, 40 * sc);
        g.addColorStop(0, 'rgba(122,255,200,0.05)');
        g.addColorStop(0.8, `rgba(122,255,200,${0.28 + sin(t * 8) * 0.08})`);
        g.addColorStop(1, 'rgba(122,255,200,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, -31 * sc, 40 * sc, 0, 7); ctx.fill();
      }
      if (fx.invincible) ctx.globalAlpha = 0.92 + sin(t * 20) * 0.08;
      ctx.drawImage(R.domElement, -VIEW_W / 2 * sc, -(VIEW_CY + VIEW_H / 2) * sc, VIEW_W * sc, VIEW_H * sc);
      if (state === 'attack') blade(ctx, hand, sc, fx.power2x);
      ctx.restore();
      return true;
    } catch (err) {
      console.error('[RN] rayan3d error:', err);
      this.disabled = true;
      return false;
    }
  },
};

// شفرة الطاقة: تُرسم على لوحة اللعبة كي يعمل التوهج فوق الخلفية
function blade(ctx, hand, sc, power) {
  const a = tmpV.set(0, -2, 0).applyMatrix4(hand.matrixWorld);
  const b = tmpV2.set(0, -30, 0).applyMatrix4(hand.matrixWorld);
  const g = ctx.createLinearGradient(a.x * sc, -a.y * sc, b.x * sc, -b.y * sc);
  const c = power ? '255,90,138' : '90,216,255';
  g.addColorStop(0, `rgba(${c},0.95)`); g.addColorStop(1, `rgba(${c},0)`);
  ctx.globalCompositeOperation = 'screen';
  ctx.lineCap = 'round';
  for (const [style, w] of [[g, 10], ['rgba(255,255,255,0.9)', 3]]) {
    ctx.strokeStyle = style; ctx.lineWidth = w * sc * 0.8;
    ctx.beginPath(); ctx.moveTo(a.x * sc, -a.y * sc);
    const e = w > 5 ? 1 : 0.8;
    ctx.lineTo(lerp(a.x, b.x, e) * sc, -lerp(a.y, b.y, e) * sc); ctx.stroke();
  }
}

if (MODE !== '2d') {
  try {
    init();
    // تجهيز مسبق للـ shaders حتى لا يتقطع أول إطار داخل المرحلة
    rig.setOutfit(RN.C.OUTFITS.explorer);
    applyPose('idle', 0, 1, {}, 1);
    R.setSize(128, 128, false);
    R.render(scene, cam);
    naya.setOutfit('princess');
    showNaya(true); R.render(scene, cam); showNaya(false);
    cur.p = null;
    RN.Rayan3D = api;
  } catch (err) {
    console.info('[RN] 3D unavailable, using 2D:', err.message);
  }
}
