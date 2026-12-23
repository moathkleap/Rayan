/* ============================================================
   Rayan & Naya — نايا ثلاثية الأبعاد
   تُبنى بأدوات النحت نفسها في rayan3d.js (تصل عبر K) وتُعرض بعارضه.
   النِسَب من صور نايا الحقيقية: شعر مجعد نصف مرفوع بفيونكة بيضاء،
   فستان مشجّر بأكمام منفوخة، وحذاء أبيض. الارتفاع ~65.5 وحدة.
   ============================================================ */
import * as THREE from '../vendor/three/three.custom.min.js';

const { sin, cos, abs, max, min, PI, sqrt, exp, hypot } = Math;
const V3 = THREE.Vector3;

export function buildNaya(K) {
  const { ell, smin, smax, traceIn, sculpt, loft, surf, canvasTex, lerp, clamp, smooth, irisTex, lockGeo } = K;

  const headSDF = (x, y, z) => {
    const ax = abs(x);
    let d = ell(x, y, z, 0, 2.8, -1.2, 7.7, 8.6, 8.8);
    d = smin(d, ell(x, y, z, 0, -2.4, 1.5, 6.6, 7.4, 7), 3);
    d = smin(d, ell(x, y, z, 0, 3.2, 2.9, 6.3, 5.2, 5.7), 2.5);
    d = smin(d, ell(ax, y, z, 3.4, -4.1, 4.8, 2.9, 2.8, 2.7), 3.5);      // خدان ممتلئان
    d = smin(d, ell(x, y, z, 0, -8.6, 5.4, 2.7, 1.7, 2.2), 3.4);
    d = smin(d, ell(ax, y, z, 2.9, 1.2, 6.6, 2.5, 0.7, 1.4), 2.6);
    d = smax(d, -ell(ax, y, z, 2.98, -0.75, 9.95, 2.4, 1.75, 2.5), 1.7);
    d = smin(d, ell(x, y, z, 0, -1.5, 7.8, 0.68, 2.4, 1), 1.8);
    d = smin(d, ell(x, y, z, 0, -3.45, 8.85, 0.92, 0.82, 1.05), 1.2);
    d = smin(d, ell(ax, y, z, 1, -3.75, 8.05, 0.58, 0.5, 0.8), 0.7);
    d = smin(d, ell(x, y, z, 0, -6.5, 7.45, 1.9, 0.5, 1), 1.5);
    d = smin(d, ell(x, y, z, 0, -7.25, 7.4, 1.5, 0.58, 1.05), 1.3);
    let ear = ell(ax - 0.12 * (y + 2.9), y, z, 7.5, -2.8, -1.1, 0.95, 2.6, 1.75);
    ear = smax(ear, -ell(ax, y, z, 8.35, -2.5, -0.5, 0.85, 1.7, 1.05), 0.4);
    return smin(d, ear, 0.8);
  };
  const hairSkull = (x, y, z) => ell(x, y, z, 0, 3.1, -1.3, 8.2, 8.7, 9.3);
  const hairLine = (x, z) => {
    const front = 7 - 2.7 * (x / 5) ** 2;
    if (z > 0.6) return lerp(-0.4, front, smooth(1.4, 4.6, z));
    if (z > -3) return 0.2;
    return -8;
  };

  const SKIN = new THREE.Color('#e9b18d'), RED = new THREE.Color('#e2816f'), LIP = new THREE.Color('#d0686c');
  const HAIR = new THREE.Color('#24160f'), tmp = new THREE.Color();
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const M = {
    skin: std({ color: SKIN, roughness: 0.55 }),
    face: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.54, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ff9a70') }),
    lid: std({ color: '#cd9472', roughness: 0.7 }),
    hairIn: std({ color: '#160d08', roughness: 0.85 }),
    hair: std({ map: K.hairTex, roughness: 0.56, side: THREE.DoubleSide }),
    curl: std({ color: '#3b2417', roughness: 0.68, envMapIntensity: 0.55 }),
    brow: std({ color: '#33211a', roughness: 0.9, side: THREE.DoubleSide }),
    dark: std({ color: '#140b07', roughness: 0.7 }),
    white: new THREE.MeshPhysicalMaterial({ color: '#f6f3ee', roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.1 }),
    iris: new THREE.MeshPhysicalMaterial({ map: irisTex, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.1 }),
    lip: std({ color: '#b3545a', roughness: 0.45 }),
    mouthIn: std({ color: '#4a1613', roughness: 0.6 }),
    teeth: std({ color: '#fbf8f0', roughness: 0.25 }),
    tongue: std({ color: '#d0625c', roughness: 0.45 }),
    ribbon: std({ color: '#f7f2e8', roughness: 0.75, side: THREE.DoubleSide }),
    shoe: std({ color: '#f5f3f0', roughness: 0.3 }),
    sole: std({ color: '#b99c80', roughness: 0.8 }),
  };
  const cloth = () => std({ roughness: 0.86, side: THREE.DoubleSide, shadowSide: THREE.BackSide });
  M.skirt = cloth(); M.bodice = cloth(); M.sleeve = cloth();

  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g;
  };
  const root = new THREE.Group();
  const HIP = 26;
  const torso = group(root, 0, HIP, 0);

  /* ---- الفستان ---- */
  mesh(loft([[10.6, 5.5, 4.2, 0], [13, 5.8, 4.5, 0.1], [15.5, 6, 4.4, 0.1], [17.2, 5.7, 3.95, 0], [18.1, 5, 3.75, -0.1], [18.3, 4.5, 3.5, -0.1]], 48, 24, null, 2.2), M.bodice, torso);
  const waist = mesh(new THREE.TorusGeometry(1, 0.05, 8, 48), M.ribbon, torso, 0, 10.9, 0);
  waist.rotation.x = PI / 2; waist.scale.set(5.6, 4.35, 5);
  const skirt = group(torso, 0, 11, 0);
  mesh(loft([[-23, 9.5, 8.3, 0], [-22.8, 9.9, 8.7, 0], [-16, 8.8, 7.6, 0], [-8, 7.5, 6.2, 0], [-2, 6.1, 4.8, 0], [0, 5.5, 4.2, 0]], 120, 26,
    (u, t) => (0.42 * sin(u * 15 + 0.6 * sin(u * 4)) + 0.2 * sin(u * 7)) * (1 - t * 0.75), 2), M.skirt, skirt).castShadow = false; // ظل الحافة المتموج يلطخ الساقين

  /* ---- الذراعان ---- */
  const makeArm = (side) => {
    const sh = group(torso, side * 5.7, 16.6, 0);
    mesh(loft([[-6.6, 1.9, 1.9], [-6.8, 2.3, 2.3], [-5.9, 3.5, 3.5], [-3.6, 4, 4], [-0.8, 3.6, 3.6], [1.4, 2.3, 2.5], [2, 0.05, 0.05]], 48, 26,
      (u, t) => 0.16 * sin(u * 14) * (1 - smooth(0.7, 1, t))), M.sleeve, sh);
    mesh(loft([[-8.6, 1.42, 1.42], [-6, 1.6, 1.65], [-2, 1.8, 1.8]], 18, 8), M.skin, sh);
    const el = group(sh, 0, -8.6, 0);
    mesh(new THREE.SphereGeometry(1.44, 18, 14), M.skin, el);
    mesh(loft([[-8.3, 0.3, 0.3], [-7.6, 0.85, 0.95], [-6.6, 0.95, 0.98], [-4, 1.3, 1.25], [-1.6, 1.5, 1.48], [0, 1.42, 1.42]], 18, 14), M.skin, el);
    const hand = group(el, 0, -7.3, 0);
    mesh(new THREE.SphereGeometry(1, 18, 14), M.skin, hand, 0, -0.9, 0).scale.set(0.85, 1.4, 1.35);
    for (let i = 0; i < 4; i++) {
      const f = group(hand, 0, -1.9, 0.98 - i * 0.64);
      f.rotation.z = -side * 0.25;
      mesh(new THREE.CapsuleGeometry(0.33, 1.3 - abs(i - 1.3) * 0.2, 4, 8), M.skin, f, 0, -0.65, 0);
    }
    const th = mesh(new THREE.CapsuleGeometry(0.36, 1, 4, 8), M.skin, hand, -side * 0.4, -1.1, 1.35);
    th.rotation.set(-0.6, 0, -side * 0.3);
    return { sh, el, hand, side };
  };

  /* ---- الساقان والحذاء ---- */
  const shoeSDF = (x, y, z) => {
    let d = ell(x, y, z, 0, 0.2, -1.6, 2, 2.3, 2.5);
    d = smin(d, ell(x, y, z, 0, -0.3, 2.1, 2.35, 1.75, 3.2), 2);
    d = smax(d, -(y + 1.2), 0.3);
    return smax(d, -ell(x, y, z, 0, 2.7, -0.3, 1.75, 2.3, 2.9), 0.35);
  };
  const shoeGeo = sculpt(shoeSDF, 40, 28, 8);
  const makeLeg = (side) => {
    const hip = group(root, side * 2.9, HIP, 0);
    mesh(loft([[-12.4, 1.95, 2], [-8, 2.4, 2.5], [-2, 3, 3.2]], 20, 10), M.skin, hip);
    const knee = group(hip, 0, -12.4, 0);
    mesh(new THREE.SphereGeometry(2, 20, 16), M.skin, knee, 0, 0, 0.05);
    mesh(loft([[-11.4, 1.35, 1.45, 0], [-9.6, 1.25, 1.35, 0], [-6, 1.75, 1.9, -0.2], [-3, 2, 2.15, -0.25], [0, 1.95, 1.98, 0]], 20, 14), M.skin, knee);
    const foot = group(knee, 0, -11.2, 0);
    mesh(new THREE.SphereGeometry(1, 20, 14), M.skin, foot, 0, 0, 0.6).scale.set(1.6, 1.25, 3);
    mesh(shoeGeo, M.shoe, foot, 0, 0, 0.3);
    mesh(new THREE.SphereGeometry(1, 28, 10), M.sole, foot, 0, -1.25, 0.85).scale.set(2.35, 0.55, 4.6);
    const strap = mesh(new THREE.TorusGeometry(1.75, 0.28, 8, 24, PI), M.shoe, foot, 0, 0.3, 0.3);
    strap.scale.z = 1.8;
    for (const s of [1, -1]) mesh(new THREE.SphereGeometry(1, 12, 8), M.ribbon, foot, s * 0.7, 1.35, 3).scale.set(0.75, 0.42, 0.4);
    mesh(new THREE.SphereGeometry(0.3, 10, 8), M.ribbon, foot, 0, 1.4, 3.15);
    return { hip, knee, foot };
  };

  /* ---- الرأس ---- */
  mesh(loft([[17, 2.7, 2.6, -0.3], [19.5, 2, 2.1, -0.2], [23, 2.1, 2.3, 0]], 22, 8), M.skin, torso);
  mesh(new THREE.SphereGeometry(1, 28, 14), M.skin, torso, 0, 17.1, -0.1).scale.set(4.9, 1.9, 3.6); // أعلى الصدر داخل الياقة
  const head = group(torso, 0, 29.2, 0.6);
  head.scale.setScalar(0.8);
  mesh(sculpt(headSDF, 120, 88, 14, (x, y, z, c) => {
    const ax = abs(x);
    c.copy(SKIN);
    c.lerp(RED, 0.4 * exp(-((ax - 4.3) ** 2 + (y + 4.1) ** 2) / 5) * smooth(2, 6, z));
    c.lerp(RED, 0.22 * exp(-(x * x + (y + 3.5) ** 2) / 1.8) * smooth(7, 9, z));
    c.lerp(RED, 0.3 * smooth(7.5, 8.5, ax));
    c.lerp(LIP, 0.85 * (1 - smooth(0.7, 1.1, hypot(x / 2.05, (y + 6.9 - 0.05 * x * x) / 1)))
      * smooth(5, 7, z));
    if (ax < 7.5 || y > 0.2) c.lerp(tmp.copy(HAIR), 0.8 * smooth(-0.8, 0.7, y - hairLine(x, z)));
  }), M.face, head);
  const faceZ = (x, y) => { let z = 14; for (let i = 0; i < 40; i++) { const d = headSDF(x, y, z); if (d < 0.01) break; z -= d * 0.8; } return z; };

  /* ---- الشعر: علوي مشدود نحو الفيونكة + حلقات مجعدة متدلية ---- */
  const BOW = new V3(0, 10.6, -6.2);
  const rndOf = (i) => (n) => { const k = sin(i * 12.9898 + n * 78.233) * 43758.5453; return k - Math.floor(k); };
  {
    const g = new THREE.SphereGeometry(1, 80, 56), p = g.attributes.position, v = new V3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const r = traceIn(hairSkull, v.x, v.y, v.z, 14);
      const k = smooth(-0.2, 0.8, v.y * r - hairLine(v.x * r, v.z * r));
      v.multiplyScalar(r - 0.1 - 2.6 * (1 - k));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    mesh(g, M.hairIn, head);
    mesh(new THREE.SphereGeometry(1, 32, 24), M.hairIn, head, 0, -2.4, -5.6).scale.set(8.2, 9, 5.6);

    const items = [], P = new V3(), n = new V3(), f = new V3(), s = new V3(), d = new V3(), m4 = new THREE.Matrix4();
    for (let i = 0; i < 1500; i++) {
      const rnd = rndOf(i), dy = 1 - (i + 0.5) / 1500 * 1.35, rr = sqrt(max(0, 1 - dy * dy)), a = i * 2.39996;
      d.set(cos(a) * rr, dy, sin(a) * rr);
      P.copy(d).multiplyScalar(traceIn(hairSkull, d.x, d.y, d.z, 14));
      if (P.y - hairLine(P.x, P.z) < 0.25) continue;
      n.set(P.x / 67, (P.y - 3.1) / 76, (P.z + 1.3) / 86).normalize();
      f.copy(BOW).sub(P);
      if (f.length() < 2) continue;
      f.normalize();
      if (P.z < -4 && P.y < 8) f.set(P.x * 0.03, -1, 0); // خلف الفيونكة ينسدل للأسفل
      f.x += (rnd(1) - 0.5) * 0.5; f.y += (rnd(2) - 0.5) * 0.35; f.z += (rnd(3) - 0.5) * 0.35;
      f.addScaledVector(n, -f.dot(n)).normalize().addScaledVector(n, 0.02 + rnd(4) * 0.1).normalize();
      s.crossVectors(f, n).normalize(); n.crossVectors(s, f);
      const len = 0.6 + rnd(5) * 0.35;
      m4.makeBasis(s.multiplyScalar(0.9 + rnd(6) * 0.4), f.multiplyScalar(len), n.multiplyScalar(len * 0.8)).setPosition(P.x, P.y, P.z);
      items.push([m4.clone(), 0.85 + rnd(7) * 0.55]);
    }
    const inst = new THREE.InstancedMesh(lockGeo, M.hair, items.length);
    items.forEach(([m, k], i) => { inst.setMatrixAt(i, m); inst.setColorAt(i, tmp.setScalar(k)); });
    inst.receiveShadow = true;
    head.add(inst);
  }
  // قالب الحلقة: أنبوب حلزوني مدبب يتدلى للأسفل ويتباعد قليلًا نحو +z
  const ringlet = (len, turns, rad, thick, ph = 0) => {
    const steps = Math.round(turns * 11), pts = (t) => {
      const a = ph + (ph > 3 ? -1 : 1) * t * turns * PI * 2 + 0.7 * sin(t * 5 + ph), r = rad * smooth(-0.1, 0.35, t) * (1 + 0.25 * t);
      return new V3(cos(a) * r, -len * t, sin(a) * r + 2.1 * t * t);
    };
    const g = surf((u, v) => {
      const c = pts(v), q = pts(min(1, v + 0.01)).sub(pts(max(0, v - 0.01))).normalize();
      const e1 = new V3(0, 1, 0).cross(q).normalize(), e2 = q.clone().cross(e1);
      const w = thick * smooth(-0.15, 0.15, v) * sqrt(max(0.02, 1 - v ** 5));
      return [c.x + (e1.x * cos(u) + e2.x * sin(u)) * w, c.y + (e1.y * cos(u) + e2.y * sin(u)) * w, c.z + (e1.z * cos(u) + e2.z * sin(u)) * w];
    }, 5, steps);
    return g;
  };
  const curls = group(head, 0, 4, -3);
  {
    const temps = [], N = 4; // أربع حلقات مختلفة لكل طول كي لا يتكرر النمط
    for (const [L, tu] of [[7.5, 2.1], [10.5, 2.9]]) for (let k = 0; k < N; k++) temps.push(ringlet(L, tu + (k % 3) * 0.3, 0.72 + (k % 2) * 0.2, 0.5, k * 1.7));
    const lists = temps.map(() => []), q = new THREE.Quaternion(), up = new V3(0, 1, 0);
    let i = 0;
    // كل طبقة: [ارتفاع البداية، أقل زاوية عن الأمام، العدد، الطول، القالب]
    for (const [y0, a0, cnt, L, k] of [[5, 1.75, 26, 1, 1], [2, 1.72, 30, 1, 1], [-0.5, 1.7, 32, 1, 0], [-3.5, 1.72, 32, 1, 0], [-1.5, 1.8, 24, 1.05, 1]]) {
      for (let j = 0; j < cnt; j++, i++) {
        const rnd = rndOf(i + 400);
        const th = lerp(a0, 2 * PI - a0, (j + rnd(1) * 0.8) / (cnt - 0.2));
        const y = y0 + (rnd(2) - 0.5) * 2, back = smooth(0, -0.9, cos(th));
        const wy = sqrt(max(0.3, 1 - ((min(y, 2) - 3.1) / 13) ** 2));
        const x = sin(th) * 8.1 * wy, z = cos(th) * 8.6 * wy - 1.6;
        q.setFromAxisAngle(up, th + (rnd(3) - 0.5) * 0.8);
        const sl = L * (0.8 + rnd(4) * 0.22 + back * 0.12), sw = 0.9 + rnd(5) * 0.35;
        const m = new THREE.Matrix4().compose(new V3(x, y - 4, z + 3), q, new V3(sw, sl, sw));
        lists[k * N + Math.floor(rnd(8) * N)].push([m, 0.65 + rnd(7) * 0.75]);
      }
    }
    // التفاف معاكس يأتي من القالب نفسه: مقياس سالب يقلب الإضاءة في InstancedMesh
    const mat = M.curl; mat.side = THREE.DoubleSide;
    lists.forEach((l, k) => {
      const inst = new THREE.InstancedMesh(temps[k], mat, l.length);
      l.forEach(([m, c], n) => { inst.setMatrixAt(n, m); inst.setColorAt(n, tmp.setScalar(c)); });
      inst.receiveShadow = true;
      curls.add(inst);
    });
    // خصلات ناعمة حول الجبهة والسالفين
    const wisp = ringlet(3.6, 0.7, 0.5, 0.1);
    for (const [x, y, rz, s] of [[-4.6, 5.6, -0.55, 1], [-5.4, 4.4, -0.35, 0.95], [4.6, 5.6, 0.55, 1.05], [5.4, 4.3, 0.3, 0.9], [-3.4, 6.5, -0.9, 0.8], [3.2, 6.6, 0.9, 0.75], [-6.1, 2, -0.1, 0.9], [6.1, 2, 0.1, 0.9]]) {
      const w = mesh(wisp, M.curl, head, x, y, faceZ(x, y) + 0.1);
      w.rotation.set(-0.12, x > 0 ? 0.5 : -0.5, rz); w.scale.set(1, s, 0.7); w.castShadow = false;
    }
  }
  // الفيونكة
  const bow = group(head, BOW.x, BOW.y + 0.5, BOW.z - 1.3);
  bow.rotation.x = 0.6; bow.scale.setScalar(1.25);
  for (const s of [1, -1]) {
    const lp = mesh(surf((u, v) => {
      const k = sin(v * PI * 0.93 + 0.12);
      return [s * v * 5, cos(u) * 1.9 * k * (0.6 + v * 0.6) + v * 0.6, sin(u) * 0.75 * k + 0.1 * sin(v * 9 + cos(u) * 3)];
    }, 24, 14), M.ribbon, bow);
    lp.rotation.z = s * 0.1;
    const tail = new THREE.PlaneGeometry(1.9, 5, 4, 8), p = tail.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = 0.5 - p.getY(i) / 5; p.setX(i, p.getX(i) * (0.35 + t * 0.9)); p.setZ(i, -0.5 + 0.35 * sin(t * 5)); }
    tail.computeVertexNormals();
    mesh(tail, M.ribbon, bow, s * 1.9, -2.2, -0.2).rotation.z = s * 0.7;
  }
  mesh(new THREE.SphereGeometry(1, 16, 12), M.ribbon, bow).scale.set(0.95, 1.05, 0.95);

  /* ---- ملامح الوجه ---- */
  const looks = [], lids = [], glints = [], brows = [], mouths = {};
  const patch = (mat, off, edge, parent) => {
    const g = new THREE.PlaneGeometry(1, 1, 18, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const [x, y] = edge(p.getX(i) * 2, p.getY(i) + 0.5); p.setXYZ(i, x, y, faceZ(x, y) + off); }
    g.computeVertexNormals();
    const m = mesh(g, mat, parent); m.castShadow = false; return m;
  };
  const line = (pts, r, mat, parent) => {
    const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new V3(x, y, faceZ(x, y) + 0.02)));
    mesh(new THREE.TubeGeometry(c, 24, r, 8), mat, parent).castShadow = false;
  };
  for (const s of [1, -1]) {
    const e = group(head, s * 2.98, -0.75, 5.95);
    e.rotation.set(0, s * 0.16, s * 0.04); e.scale.setScalar(0.9);
    mesh(new THREE.SphereGeometry(2.55, 28, 20), M.white, e).castShadow = false;
    const look = group(e);
    const iris = mesh(new THREE.SphereGeometry(2.6, 32, 10, 0, PI * 2, 0, 0.6), M.iris, look);
    iris.rotation.x = PI / 2; iris.castShadow = false;
    const gl = mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), e, 0.6, 0.75, 2.45);
    gl.castShadow = false; glints.push(gl);
    const up = group(e);
    mesh(new THREE.SphereGeometry(2.78, 28, 14, 0, PI * 2, 0, PI / 2), M.lid, up).castShadow = false;
    const lash = mesh(new THREE.TorusGeometry(2.82, 0.19, 8, 28, PI), M.dark, up);
    lash.rotation.x = PI / 2; lash.castShadow = false;
    for (let i = 0; i < 4; i++) { // رموش عند الزاوية الخارجية
      const a = (s > 0 ? 0.42 : PI - 0.42) + (s > 0 ? 1 : -1) * i * 0.2;
      const l = mesh(new THREE.ConeGeometry(0.1, 1, 5), M.dark, up, cos(a) * 3.15, 0.15, sin(a) * 3.15);
      l.quaternion.setFromUnitVectors(new V3(0, 1, 0), new V3(cos(a), 0.6, sin(a)).normalize()); l.castShadow = false;
    }
    const lo = group(e); lo.rotation.x = 0.42;
    mesh(new THREE.SphereGeometry(2.7, 28, 14, 0, PI * 2, PI / 2, PI / 2), M.skin, lo).castShadow = false;
    looks.push(look); lids.push(up);
    const b = group(head, s * 3.3, 1.3, 0);
    patch(M.brow, 0.13, (u, v) => {
      const k = (u + 1) / 2, x = lerp(1.3, 5.4, k);
      return [s * x, 1.25 + 0.55 * sin(k * PI * 0.8) - 0.35 * k * k + (v - 0.5) * 0.68 * (1 - k ** 3) * smooth(-0.35, 0.2, k)];
    }, b).position.set(-s * 3.3, -1.3, 0);
    brows.push(b);
  }
  mouths.smile = group(head);
  line([[-2.1, -6.45], [-1.3, -6.8], [-0.5, -6.9], [0, -6.95], [0.5, -6.9], [1.3, -6.8], [2.1, -6.45]], 0.09, M.lip, mouths.smile);
  mouths.sad = group(head);
  line([[-1.7, -7.25], [-0.8, -6.9], [0, -6.8], [0.8, -6.9], [1.7, -7.25]], 0.13, M.lip, mouths.sad);
  mouths.grin = group(head);
  {
    const w = 2.3, h = 1.9, top = (x) => -6.15 - 0.3 * (1 - (x / w) ** 2), bot = (x) => top(x) - h * sqrt(max(0, 1 - (x / w) ** 2)), g = mouths.grin;
    patch(M.mouthIn, 0.1, (u, v) => [u * w, lerp(bot(u * w), top(u * w), v)], g);
    patch(M.teeth, 0.17, (u, v) => { const x = u * w * 0.88; return [x, lerp(max(bot(x), top(x) - h * 0.36), top(x) - 0.05, v)]; }, g);
    patch(M.tongue, 0.15, (u, v) => { const x = u * w * 0.55; return [x, lerp(bot(x) + 0.15, bot(x) + 0.15 + h * 0.3 * sqrt(max(0, 1 - u * u)), v)]; }, g);
    const xs = [-1, -0.75, -0.4, 0, 0.4, 0.75, 1];
    line(xs.map((u) => [u * w, top(u * w)]), 0.15, M.lip, g);
    line(xs.map((u) => [u * w, bot(u * w)]), 0.2, M.lip, g);
  }

  /* ---- قماش الفستان: زهور توليب مائية مرسومة لكل زي ---- */
  const fabrics = {};
  function fabric(id, o) {
    if (fabrics[id]) return fabrics[id];
    const real = id === 'princess';
    const base = real ? '#fdf1ee' : o.dress, deco = real ? '#ee7fa0' : o.deco;
    const tex = canvasTex(512, 512, (g) => {
      g.fillStyle = base; g.fillRect(0, 0, 512, 512);
      const wrap = (x, y, r, fn) => { for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) if (abs(x + dx - 256) < 256 + r && abs(y + dy - 256) < 256 + r) { g.save(); g.translate(x + dx, y + dy); fn(); g.restore(); } };
      for (let i = 0; i < 26; i++) {
        const r = rndOf(i), R = 40 + r(3) * 50;
        wrap(r(1) * 512, r(2) * 512, R, () => {
          const w = g.createRadialGradient(0, 0, 0, 0, 0, R);
          w.addColorStop(0, real ? 'rgba(248,170,180,0.42)' : 'rgba(255,255,255,0.14)'); w.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = w; g.fillRect(-R, -R, 2 * R, 2 * R);
        });
      }
      for (let i = 0; i < 30; i++) {
        const r = rndOf(i + 60), x = ((i % 5) + 0.2 + r(1) * 0.6) * 102.4, y = (Math.floor(i / 5) + 0.2 + r(2) * 0.6) * 85.3;
        const small = i % 3 === 2, k = small ? 0.65 : 1 + r(3) * 0.25;
        wrap(x, y, 90, () => {
          g.rotate((r(4) - 0.5) * 0.9); g.scale(k, k);
          g.strokeStyle = 'rgba(150,165,110,0.75)'; g.lineWidth = 3.5;
          g.beginPath(); g.moveTo(0, 18); g.quadraticCurveTo(6, 45, -4, 70); g.stroke();
          g.fillStyle = 'rgba(165,180,125,0.6)';
          g.beginPath(); g.moveTo(1, 60); g.quadraticCurveTo(26, 44, 26, 18); g.quadraticCurveTo(8, 34, 1, 60); g.fill();
          g.fillStyle = small && real ? '#f5b59c' : deco;
          for (const [rot, a] of [[-0.38, 0.55], [0.38, 0.55], [0, 0.85]]) {
            g.save(); g.translate(0, 20); g.rotate(rot); g.globalAlpha = a;
            g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-21, -10, -15, -36, 0, -48); g.bezierCurveTo(15, -36, 21, -10, 0, 0); g.fill();
            g.restore();
          }
        });
      }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    const rep = (a, b) => { const t = tex.clone(); t.repeat.set(a, b); t.needsUpdate = true; return t; };
    return (fabrics[id] = { skirt: rep(2, 0.95), bodice: rep(2, 0.45), sleeve: rep(1, 0.42) });
  }
  let outfit = null;
  function setOutfit(id) {
    const o = RN.C.NAYA_OUTFITS[id] || RN.C.NAYA_OUTFITS.princess;
    if (outfit === id) return;
    outfit = id;
    const f = fabric(id, o);
    for (const k of ['skirt', 'bodice', 'sleeve']) { M[k].map = f[k]; M[k].needsUpdate = true; }
  }

  const arms = { R: makeArm(-1), L: makeArm(1) }, legs = { R: makeLeg(-1), L: makeLeg(1) };
  const tv = new V3();

  // نفس وضعيات drawNaya. A = الجهة الأقرب للكاميرا
  function apply(pose, t, facing, look) {
    const s = sin;
    const p = { shA: s(t * 2.3) * 0.04, shB: -s(t * 2.3) * 0.04, outA: 0.2, outB: 0.2, elA: -0.22, elB: -0.22, wave: 0, hipA: 0.05, hipB: -0.05, kneeA: 0.06, kneeB: 0.06, yaw: 0.45, nod: s(t * 2.3) * 0.02, tilt: s(t * 0.9) * 0.05, lift: 0, brow: 0, shut: (t % 3.1) > 2.95, mouth: 'smile', sway: s(t * 2.2) * 0.02 };
    switch (pose) {
      case 'walk': { const k = s(t * 8); Object.assign(p, { shA: -k * 0.5, shB: k * 0.5, hipA: k * 0.4, hipB: -k * 0.4, kneeA: 0.1 + 0.6 * max(0, -cos(t * 8)), kneeB: 0.1 + 0.6 * max(0, cos(t * 8)), yaw: 0.95, sway: k * 0.05 }); break; }
      case 'wave': Object.assign(p, { shA: 0, outA: 2.35, elA: 0, wave: 0.45 + s(t * 7) * 0.4, mouth: 'grin', yaw: 0.35, tilt: 0.08 + s(t * 3) * 0.03 }); break;
      case 'cheer': { const h = abs(s(t * 6)); Object.assign(p, { shA: -2.85, shB: -2.85, outA: 0.3, outB: 0.3, lift: h * 4, kneeA: 0.1 + (1 - h) * 0.2, kneeB: 0.1 + (1 - h) * 0.2, mouth: 'grin', yaw: 0.35 }); break; }
      case 'worried': Object.assign(p, { shA: -0.75, shB: -0.75, outA: -0.1, outB: -0.1, elA: -2.05, elB: -2.05, mouth: 'sad', brow: -1, nod: 0.06 + s(t * 3) * 0.02, yaw: 0.6 }); break;
      case 'captive': Object.assign(p, { shA: -1.35, shB: -1.35, outA: 0.05, outB: 0.05, elA: -0.55, elB: -0.55, mouth: 'sad', brow: -1, yaw: 0.6 }); break;
      case 'think': Object.assign(p, { shA: -0.85, outA: -0.2, elA: -2.2, shB: -0.3, elB: -1.35, outB: -0.15, tilt: 0.12, nod: -0.05, brow: -0.4, shut: (t % 2.7) > 2.55 }); break;
    }
    const n = facing > 0 ? 'R' : 'L', f = facing > 0 ? 'L' : 'R';
    root.rotation.y = p.yaw * facing; root.position.y = 0;
    for (const [A, sh, out, el, w] of [[arms[n], p.shA, p.outA, p.elA, p.wave], [arms[f], p.shB, p.outB, p.elB, 0]]) {
      A.sh.rotation.set(sh, 0, A.side * out); A.el.rotation.set(el, 0, A.side * w);
    }
    for (const [L, h, k] of [[legs[n], p.hipA, p.kneeA], [legs[f], p.hipB, p.kneeB]]) {
      L.hip.rotation.x = h; L.knee.rotation.x = k; L.foot.rotation.x = clamp(-(h + k) * 0.75, -0.8, 0.8);
    }
    torso.scale.set(1, 1, 1 + (s(t * 2.3) * 0.5 + 0.5) * 0.02);
    skirt.rotation.set(p.sway, 0, p.sway * 0.6);
    curls.rotation.set(p.sway * 0.8, 0, s(t * 2.2 - 0.6) * 0.025);
    head.rotation.set(p.nod, -clamp(root.rotation.y - facing * 0.5, -0.4, 0.4), p.tilt * facing);
    for (const e of looks) e.rotation.set(0, facing * (look === undefined ? 0.4 : look) * 0.15, 0);
    for (const l of lids) l.rotation.x = p.shut ? 0.42 : -0.46;
    for (const g of glints) g.visible = !p.shut;
    brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * p.brow * 0.22; });
    for (const m in mouths) mouths[m].visible = m === p.mouth;
    root.updateMatrixWorld(true);
    let low = Infinity;
    for (const k in legs) for (const z of [-3.4, 5]) low = min(low, tv.set(0, -1.8, z).applyMatrix4(legs[k].foot.matrixWorld).y);
    root.position.y = p.lift - low;
  }
  return { root, head, setOutfit, apply };
}
