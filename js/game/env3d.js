/* ============================================================
   بيئة ثلاثية الأبعاد مصوَّرة مسبقًا: المشهد يُبنى ويُضاء بأداة tools/env
   ثم يُحفظ طبقاتٍ من الصور، فترسمه اللعبة بسرعة الصور العادية على الهاتف.
   الخريطة والفيزياء كما هي؛ وعند غياب الصور أو اختلاف الخريطة يعود الرسم القديم.
   ============================================================ */
(function () {
  'use strict';
  const RN = window.RN;
  const LEVELS = ['0-0'];
  const MODE = new URLSearchParams(location.search).get('env'); // 2d للمقارنة
  const sets = {};

  // بصمة شكل الأرض: الصور صالحة لهذه الخريطة وحدها
  function hash(level) {
    const T = RN.C.T;
    let h = 7;
    for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
      const t = level.tileAt(x, y);
      h = (Math.imul(h, 31) + (t === T.SOLID || t === T.PLATFORM || t === T.GATE ? t : 0)) | 0;
    }
    return h;
  }

  async function bitmap(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url + ' ' + r.status);
    const blob = await r.blob();
    if (window.createImageBitmap) return createImageBitmap(blob); // يُفكّ الآن لا أثناء اللعب
    const im = new Image();
    im.src = URL.createObjectURL(blob);
    await im.decode();
    return im;
  }

  function load(key) {
    if (sets[key]) return sets[key];
    const set = sets[key] = { ready: false, t0: 0 };
    const dir = `art/env/${key}/`;
    set.promise = (async () => {
      const m = await (await fetch(dir + 'meta.json')).json();
      const names = ['sky', 'mountains', 'valley', 'clouds', 'sprites', ...m.front.map((f) => f[0])];
      const imgs = await Promise.all(names.map((n) => bitmap(dir + n + '.webp')));
      set.img = Object.fromEntries(names.map((n, i) => [n, imgs[i]]));
      set.m = m;
      set.ready = true;
    })().catch((e) => { console.warn('Env3D:', e.message); });
    return set;
  }

  // يعيد مجموعة الصور إن كانت صالحة لهذا المشهد الآن
  function active(scene) {
    if (MODE === '2d' || RN.Save.settings.quality === 0) return null;
    const key = scene.wi + '-' + scene.li;
    if (!LEVELS.includes(key)) return null;
    const set = load(key);
    if (!set.ready) return null;
    if (scene._envOk === undefined) scene._envOk = hash(scene.level) === set.m.hash;
    return scene._envOk ? set : null;
  }

  function sprite(ctx, set, name, frame, x, y, sx, sy) {
    const s = set.m.sprites[name], K = set.m.K, f = s.fr[((Math.floor(frame) % s.fr.length) + s.fr.length) % s.fr.length];
    sx = sx || 1; sy = sy || 1;
    ctx.drawImage(set.img.sprites, f[0], f[1], s.w * K, s.h * K, x - s.ax * sx, y - s.ay * sy, s.w * sx, s.h * sy);
  }

  function renderBack(ctx, set, level, camX, camY, time) {
    const b = set.m.back, VW = RN.VW, VH = RN.VH;
    const span = Math.max(1, level.w * 32 - VW);
    const dy = 304 - camY;
    ctx.drawImage(set.img.sky, 0, 0, VW, VH);
    // كل طبقة تنزلق بقدر عرضها الزائد عن الشاشة: القريب أسرع من البعيد
    const lay = (name, ky) => {
      const r = b[name];
      const px = (camX / span) * (r[2] - VW);
      ctx.drawImage(set.img[name], -px, r[1] + dy * ky, r[2], r[3]);
    };
    const cl = set.m.clouds;
    for (let i = 0; i < 7; i++) {
      const c = cl[i % cl.length], w = VW + 320;
      const x = ((i * 211 + time * (3 + (i % 3)) - camX * 0.035) % w + w) % w - 290;
      const y = -14 + ((i * 47) % 90) + dy * 0.03;
      ctx.drawImage(set.img.clouds, 0, c.y, c.w * 2, c.h * 2, x, y, c.w, c.h);
    }
    lay('mountains', 0.04);
    lay('valley', 0.1);
  }

  function renderFront(ctx, set, level, camX, camY) {
    for (const [n, x, y, w, h] of set.m.front) {
      if (x - camX > RN.VW || x + w < camX || y - camY > RN.VH || y + h < camY) continue;
      ctx.drawImage(set.img[n], x - camX, y - camY, w, h);
    }
    // البوابة تختفي بمجرد فتحها
    for (const id in level.gates) {
      const cells = level.gates[id].filter(([tx, ty]) => level.tileAt(tx, ty) === RN.C.T.GATE);
      if (!cells.length) continue;
      const xs = cells.map((c) => c[0]), ys = cells.map((c) => c[1]);
      const gx = Math.min(...xs), gy = Math.max(...ys) + 1;
      const name = `gate${Math.max(...xs) - gx + 1}x${gy - Math.min(...ys)}`;
      if (gx * 32 - camX < RN.VW + 20 && gx * 32 - camX > -120) sprite(ctx, set, name, 0, gx * 32 - camX, gy * 32 - camY);
    }
  }

  // يعيد true إذا رسم العنصر بدل الرسم القديم
  function renderEntity(ctx, set, scene, e, x, y, time) {
    switch (e.type) {
      case 'crystal': {
        if (RN.Save.settings.colorMode) return false; // ألوان عمى الألوان تبقى كما هي
        if (e.taken) return true;
        const s = e.big ? 1.6 : 1;
        sprite(ctx, set, 'crystal', time * 9 + e.x * 0.03, x, y + Math.sin(time * 3 + e.x * 0.05) * 3, s, s);
        return true;
      }
      case 'key':
        if (!e.taken) sprite(ctx, set, 'key', time * 7, x, y + Math.sin(time * 3) * 3);
        return true;
      case 'door': return true; // القفل جزء من صورة البوابة
      case 'checkpoint':
        sprite(ctx, set, e.active ? 'flagOn' : 'flagOff', time * 11, x + 16, y + 32);
        return true;
      case 'spring':
        sprite(ctx, set, 'spring', 0, x + 16, y + 32, e.anim ? 1.18 : 1, e.anim ? 0.62 : 1 + Math.sin(time * 3) * 0.02);
        return true;
      case 'box':
        sprite(ctx, set, 'box', 0, x, y + 31);
        return true;
      case 'plate':
        sprite(ctx, set, e.pressed ? 'plateOn' : 'plateOff', 0, x, y + 32);
        return true;
      case 'goalGate': {
        // ضوء البوابة داخل القوس الحجري
        const cx = x + 24, g = ctx.createLinearGradient(0, y - 104, 0, y);
        g.addColorStop(0, 'rgba(255,255,255,0.95)');
        g.addColorStop(0.45, 'rgba(120,225,255,0.85)');
        g.addColorStop(1, 'rgba(90,200,255,0.35)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, y - 66, 36, Math.PI, 0); ctx.lineTo(cx + 36, y); ctx.lineTo(cx - 36, y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        for (let i = 0; i < 9; i++) {
          const k = (time * 0.35 + i * 0.111) % 1;
          ctx.globalAlpha = Math.sin(k * Math.PI);
          ctx.beginPath(); ctx.arc(cx + Math.sin(i * 2.4 + time) * 26, y - 4 - k * 88, 1.6 + (i % 3) * 0.6, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
        sprite(ctx, set, 'goal', 0, cx, y);
        return true;
      }
      default: return false;
    }
  }

  RN.Env3D = {
    hash, active, load, renderBack, renderFront, renderEntity, sprite,
    // يبدأ التحميل أثناء القائمة كي تكون المرحلة جاهزة عند دخولها
    preload() { if (MODE !== '2d' && RN.Save.settings.quality > 0) LEVELS.forEach(load); },
  };
})();
