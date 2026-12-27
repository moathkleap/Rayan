/* ============================================================
   بيئة ثلاثية الأبعاد مصوَّرة مسبقًا: المشهد يُبنى ويُضاء بأداة tools/env
   ثم يُحفظ طبقاتٍ من الصور، فترسمه اللعبة بسرعة الصور العادية على الهاتف.
   الخريطة والفيزياء كما هي؛ وعند غياب الصور أو اختلاف الخريطة يعود الرسم القديم.
   ============================================================ */
(function () {
  'use strict';
  const RN = window.RN;
  // العوالم المصوَّرة برقم العالم. boss: مرحلة الزعيم إن كان مصوَّرًا
  const WORLDS = [
    { dir: 'forest', boss: '0-7', wait: ['#2f7fae', '#3f8f4a'] },
    { dir: 'desert', boss: '1-7', wait: ['#3b8fd0', '#e0a552'] },
    { dir: 'ice', boss: '2-7', wait: ['#2f7fd0', '#bfe0f8'] },
    { dir: 'lava', boss: '3-7', wait: ['#6a3a86', '#f08a5a'] },
    { dir: 'sky', boss: '4-7', wait: ['#3f8ce0', '#f4ecff'] },
    { dir: 'stars', boss: '5-7', wait: ['#1f4fb4', '#b8f0f0'] },
    { dir: 'dark', boss: '6-7', wait: ['#33209a', '#c8a0ff'] },
  ];
  const LEVELS = WORLDS.flatMap((_, w) => [0, 1, 2, 3, 4, 5, 6, 7].map((l) => w + '-' + l));
  const worldOf = (key) => WORLDS[key.split('-')[0]];
  const WAIT = 8; // ثوانٍ: أطول انتظار للصور قبل الرجوع إلى الرسم القديم
  const MODE = new URLSearchParams(location.search).get('env'); // 2d للمقارنة
  const sets = {};

  // بصمة شكل الأرض: الصور صالحة لهذه الخريطة وحدها
  function hash(level) {
    const T = RN.C.T;
    let h = 7;
    for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
      const t = level.tileAt(x, y);
      h = (Math.imul(h, 31) + (t === T.SOLID || t === T.PLATFORM || t === T.GATE || t === T.SAND || t === T.ICE ? t : 0)) | 0;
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

  const json = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
  const bitmaps = async (dir, names) => {
    const a = await Promise.all(names.map((n) => bitmap(dir + n + '.webp')));
    return Object.fromEntries(names.map((n, i) => [n, a[i]]));
  };
  const free = (img) => { for (const k in img) if (img[k].close) img[k].close(); };

  // ما تشترك فيه مراحل العالم: العناصر والأعداء. كل صورة تعرف ورقتها.
  // العناصر العامة (جواهر وأعلام وصناديق…) في ورقة الغابة، ولكل عالم أن يستبدل ما يخصه
  const shared = {};
  function loadShared(dir) {
    if (!shared[dir]) shared[dir] = (async () => {
      const [base, m, img] = await Promise.all([
        dir === 'forest' ? null : loadShared('forest'), json(`art/env/${dir}/meta.json`), bitmap(`art/env/${dir}/sprites.webp`),
      ]);
      for (const k in m.sprites) m.sprites[k].img = img;
      if (base) m.sprites = Object.assign({}, base.sprites, m.sprites);
      return m;
    })().catch((e) => { delete shared[dir]; throw e; });
    return shared[dir];
  }

  function load(key) {
    if (sets[key]) return sets[key];
    // مرحلة واحدة في الذاكرة: صور المرحلة السابقة تُحرَّر
    for (const k in sets) { if (sets[k].ready) free(sets[k].own); else sets[k].dropped = true; delete sets[k]; }
    const { dir, boss } = worldOf(key);
    const set = sets[key] = { key, ready: false, failed: false };
    set.promise = (async () => {
      const [sh, m] = await Promise.all([loadShared(dir), json(`art/env/${key}/meta.json`)]);
      const [front, back] = await Promise.all([
        bitmaps(`art/env/${key}/`, m.front.map((f) => f[0])),
        bitmaps(`art/env/${dir}/${m.theme}-`, ['sky', 'mountains', 'valley', 'clouds']),
      ]);
      set.own = Object.assign(front, back);
      if (key === boss) { set.boss = await json(`art/env/${dir}/boss.json`); set.own.boss = await bitmap(`art/env/${dir}/boss.webp`); }
      if (set.dropped) return free(set.own);
      set.img = set.own;
      set.m = Object.assign({}, sh, m, { back: sh.themes[m.theme] });
      set.ready = true;
    })().catch((e) => { set.failed = true; console.warn('Env3D:', e.message); });
    return set;
  }

  // تُحمَّل ملفات المرحلة التالية مسبقًا إلى ذاكرة المتصفح
  async function prefetch(key) {
    if (!LEVELS.includes(key) || sets[key]) return;
    const { dir, boss } = worldOf(key);
    try {
      await loadShared(dir);
      const m = await json(`art/env/${key}/meta.json`);
      for (const f of m.front) await (await fetch(`art/env/${key}/${f[0]}.webp`)).blob();
      if (key === boss) for (const n of ['boss.json', 'boss.webp']) await (await fetch(`art/env/${dir}/${n}`)).blob();
      for (const n of ['sky', 'mountains', 'valley', 'clouds']) await (await fetch(`art/env/${dir}/${m.theme}-${n}.webp`)).blob();
    } catch (e) { /* ستُجلب عند الدخول */ }
  }

  const wanted = (scene) => MODE !== '2d' && RN.Save.settings.quality > 0 && LEVELS.includes(scene.wi + '-' + scene.li);

  // المشهد ينتظر الصور عند الدخول بدل أن يتبدّل شكله أثناء اللعب
  function waiting(scene) {
    if (scene._envOk !== undefined || !wanted(scene)) return false;
    const set = load(scene.wi + '-' + scene.li);
    if (set.ready) return false;
    const now = performance.now();
    scene._envT0 = scene._envT0 || now;
    if (!set.failed && now - scene._envT0 < WAIT * 1000) return true;
    scene._envOk = false; // تعذّر التحميل: الرسم القديم لبقية هذه المرحلة
    return false;
  }

  function renderWait(ctx, time, wi) {
    const g = ctx.createLinearGradient(0, 0, 0, RN.VH);
    WORLDS[wi].wait.forEach((c, i) => g.addColorStop(i, c));
    ctx.fillStyle = g; ctx.fillRect(-2, -2, RN.VW + 4, RN.VH + 4);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.283 + time * 3;
      ctx.fillStyle = `rgba(255,255,255,${0.2 + i * 0.1})`;
      ctx.beginPath(); ctx.ellipse(RN.VW / 2 + Math.cos(a) * 30, RN.VH / 2 + Math.sin(a) * 30, 9, 4.5, a + 0.7, 0, 7); ctx.fill();
    }
  }

  // يعيد مجموعة الصور إن كانت صالحة لهذا المشهد الآن
  function active(scene) {
    if (!wanted(scene) || scene._envOk === false) return null;
    const set = load(scene.wi + '-' + scene.li);
    if (!set.ready) return null;
    if (scene._envOk === undefined) {
      const L = scene.level, T = RN.C.T;
      scene._envOk = hash(L) === set.m.hash;
      // الجسور تُبنى أثناء اللعب فلا توجد في الصور: تُرسم ألواحًا
      L._planks = new Set(Object.values(L.gates || {}).flat().filter(([x, y]) => L.tileAt(x, y) === T.EMPTY).map(([x, y]) => L.idx(x, y)));
      if (scene._envOk) setTimeout(prefetch, 4000, LEVELS[LEVELS.indexOf(scene.wi + '-' + scene.li) + 1]);
      if (set.boss) setTimeout(prefetchStory, 6000, scene.wi + 1 < WORLDS.length ? prison(scene.wi + 1) : FINALE);
    }
    return scene._envOk ? set : null;
  }

  // بلاطات اللعب فوق الصور. يعيد true إذا تكفّل بالبلاطة
  function renderTile(ctx, set, level, id, tx, ty, px, py, time) {
    const T = RN.C.T;
    switch (id) {
      case T.SOLID: case T.SAND: case T.ICE: case T.GATE: case T.CLIMB: return true;
      case T.SPIKE: return RN.Save.settings.colorMode !== 3; // اللون المميز لعمى الألوان يبقى
      case T.PLATFORM: if (level._planks.has(level.idx(tx, ty))) sprite(ctx, set, 'plank', 0, px, py); return true;
      case T.BREAK: sprite(ctx, set, 'break', 0, px, py); return true;
      case T.CRUMBLE: sprite(ctx, set, 'crumble', 0, px, py); return true;
      case T.WATER: {
        if (level.tileAt(tx, ty - 1) === T.WATER) return true;
        // لمعان متحرك فوق سطح الماء المصوَّر
        for (let i = 0; i < 3; i++) {
          const a = 0.5 + 0.5 * Math.sin(time * 1.7 + tx * 1.9 + i * 2.3);
          ctx.fillStyle = `rgba(255,255,255,${a * 0.5})`;
          ctx.beginPath(); ctx.ellipse(px + 16 + Math.sin(time * 0.6 + tx * 2.1 + i * 4) * 12, py + 2 - i * 13 - ((tx * 7) % 5), 9 - i * 2, 1.3, 0, 0, 7); ctx.fill();
        }
        ctx.fillStyle = 'rgba(235,255,255,0.75)';
        ctx.fillRect(px, py + 8 + Math.sin(time * 2.2 + tx * 0.8) * 1.2, 32, 1.6);
        return true;
      }
      case T.LAVA: {
        if (level.tileAt(tx, ty - 1) === T.LAVA) return true;
        // حمم حية فوق الصورة: وهج ينبض، وموجة مضيئة، وفقاعات
        const a = 0.5 + 0.5 * Math.sin(time * 1.6 + tx * 0.7), g = ctx.createLinearGradient(0, py - 46, 0, py + 6);
        g.addColorStop(0, 'rgba(255,120,30,0)'); g.addColorStop(1, `rgba(255,150,50,${0.12 + a * 0.16})`);
        ctx.fillStyle = g; ctx.fillRect(px, py - 46, 32, 52);
        ctx.fillStyle = 'rgba(255,244,170,0.85)';
        ctx.fillRect(px, py + 7 + Math.sin(time * 2 + tx * 0.8) * 1.4, 32, 2);
        for (let i = 0; i < 2; i++) {
          const k = (time * 0.5 + tx * 0.37 + i * 0.53) % 1, s = 3 + ((tx * 5 + i * 3) % 4);
          ctx.globalAlpha = 1 - k * k; ctx.fillStyle = i ? '#ffd45a' : '#ffa62e';
          ctx.beginPath(); ctx.arc(px + 6 + ((tx * 13 + i * 17) % 22), py + 4 - i * 14 - k * 5, s * Math.min(1, k * 2.5), 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
        return true;
      }
      default: return false;
    }
  }

  // الأعداء: السياق مُزاح إلى منتصف قدمي العدو ومعكوس حسب اتجاهه
  function renderEnemy(ctx, scene, e, time) {
    const set = scene && scene._env;
    if (!set) return false;
    const a = e._animT || 0;
    switch (e.type) {
      case 'beetle': sprite(ctx, set, e.adapted ? 'beetleS' : 'beetle', a * 12, 0, 0); return true;
      case 'wasp': sprite(ctx, set, 'wasp', a * 26, 0, 0); return true;
      case 'hopper': sprite(ctx, set, 'hopper', e._onGround === false ? 4 + (Math.floor(a * 8) % 4) : Math.floor(a * 6) % 4, 0, 0); return true;
      case 'plant': sprite(ctx, set, 'plant', e.state === 'snap' ? 6 + (Math.floor(a * 14) % 6) : Math.floor(a * 5) % 6, 0, 0); return true;
      case 'scorpion': sprite(ctx, set, e.adapted ? 'scorpionS' : 'scorpion', a * 13, 0, 0); return true;
      case 'statue': sprite(ctx, set, e.state === 'active' ? 'statueOn' : 'statue', a * 9, 0, 0); return true;
      case 'vulture': sprite(ctx, set, e.state === 'dive' ? 'vultureDive' : 'vulture', a * 12, 0, 0); return true;
      case 'mummyRat': sprite(ctx, set, 'mummyRat', a * 18, 0, 0); return true;
      case 'snowWolf': sprite(ctx, set, 'snowWolf', a * (e.alerted ? 18 : 10), 0, 0); return true;
      case 'frostBat': sprite(ctx, set, 'frostBat', a * 16, 0, 0); return true;
      // يرفع ذراعه قبيل رمي الجليد
      case 'iceGolem': sprite(ctx, set, e.shootCd < 0.35 ? 'iceGolemUp' : 'iceGolem', a * 7, 0, 0); return true;
      case 'icicle': sprite(ctx, set, e.state === 'fall' ? 'icicleFall' : 'icicle', a * 7, 0, 3); return true;
      case 'lavaSlug': sprite(ctx, set, 'lavaSlug', a * 7, 0, 0); return true;
      case 'rockCrawler': sprite(ctx, set, 'rockCrawler', a * 12, 0, 0); return true;
      // يفتح فمه أو تشتعل فوهته قبيل الرمي
      case 'fireImp': sprite(ctx, set, e.shootCd < 0.35 ? 'fireImpHot' : 'fireImp', a * 10, 0, 0); return true;
      case 'magmaTurret': sprite(ctx, set, e.shootCd < 0.45 ? 'magmaTurretFire' : 'magmaTurret', a * 9, 0, 0); return true;
      case 'stormBird': sprite(ctx, set, e.state === 'dive' ? 'stormBirdDive' : 'stormBird', a * 12, 0, 0); return true;
      case 'cloudJelly': sprite(ctx, set, 'cloudJelly', a * 8, 0, 0); return true;
      case 'windWisp': sprite(ctx, set, 'windWisp', a * 14, 0, 0); return true;
      // يفتح فمه وتلمع الشرارة قبيل إطلاق البرق
      case 'skyDrake': sprite(ctx, set, e.shootCd < 0.35 ? 'skyDrakeHot' : 'skyDrake', a * 10, 0, 0); return true;
      case 'starWisp': sprite(ctx, set, 'starWisp', a * 12, 0, 0); return true;
      case 'cometHawk': sprite(ctx, set, e.state === 'dive' ? 'cometHawkDive' : 'cometHawk', a * 12, 0, 0); return true;
      case 'nebulaJelly': sprite(ctx, set, 'nebulaJelly', a * 8, 0, 0); return true;
      // تتوهج عصاه قبيل إطلاق البرق
      case 'starSentinel': sprite(ctx, set, e.shootCd < 0.35 ? 'starSentinelHot' : 'starSentinel', a * 8, 0, 0); return true;
      // يبهت وهو يلاحق، ويبقى مرئيًا للطفل
      case 'shadowGhost': if (!(e.flash > 0) && e._visible < 1) ctx.globalAlpha = 0.68; sprite(ctx, set, 'shadowGhost', a * 9, 0, 0); return true;
      case 'darkKnight': sprite(ctx, set, 'darkKnight', a * 10, 0, 0); return true;
      // يحوم منتظرًا، ثم ينقضّ ويطارد على الأرض
      case 'gargoyle': sprite(ctx, set, e.state === 'chase' ? 'gargoyle' : 'gargoyleFly', a * (e.state === 'fall' ? 20 : 11), 0, 0); return true;
      // تتوهج كرته قبيل رميها
      case 'shadeCaster': sprite(ctx, set, e.shootCd < 0.35 ? 'shadeCasterHot' : 'shadeCaster', a * 8, 0, 0); return true;
      default: return false;
    }
  }

  // وضعية كل زعيم من حالة القتال، وسرعة إطاراتها
  const BOSS_POSE = {
    spider(b) {
      if (b.dead || b.stun > 0) return ['stun', 7];
      if (b.state === 'lunge') return [b.timer > 0.35 ? 'crouch' : 'lunge', 8];
      if (b.state === 'web' || b.state === 'intro') return ['web', 6];
      if (b.state === 'ceiling') return [b._cState === 'hover' ? 'hover' : b._cState === 'drop' ? 'drop' : 'up', 6];
      return ['move', 9];
    },
    sandKing(b) {
      if (b.dead || b.stun > 0) return ['stun', 8];
      if (b.state === 'whirl') return ['whirl', 16];
      if (b.state === 'wave') return ['wave', 9];
      if (b.state === 'summon' || b.state === 'intro') return ['summon', 9];
      return ['move', 10];
    },
    iceDragon(b) {
      if (b.dead || b.stun > 0) return ['stun', 8];
      if (b.state === 'breath') return b._breathing ? ['breath', 12] : b.groundY - b.y - b.h < 40 ? ['land', 6] : ['fly', 12];
      if (b.state === 'rain' || b.state === 'intro') return ['rain', 7];
      if (b.state === 'sweep') return ['sweep', 10];
      return ['fly', 10];
    },
    lavaBeast(b) {
      if (b.dead || b.stun > 0) return ['stun', 8];
      if (b.state === 'lob') return ['lob', 7];
      if (b.state === 'erupt') return ['erupt', 9];
      if (b.state === 'rocks' || b.state === 'intro') return ['rocks', 7];
      return ['move', 8];
    },
    skyWarden(b) {
      if (b.dead || b.stun > 0) return ['stun', 8];
      if (b.state === 'bolt' || b.state === 'intro') return ['bolt', 9];
      if (b.state === 'gust') return ['gust', 12];
      if (b.state === 'dive') return ['dive', 12];
      return ['hover', 9];
    },
    cometTitan(b) {
      if (b.dead || b.stun > 0) return ['stun', 8];
      if (b.state === 'meteors' || b.state === 'intro') return ['meteors', 8];
      if (b.state === 'burst') return ['burst', 9];
      if (b.state === 'crash') return ['crash', 12];
      return ['orbit', 9];
    },
    shadowKing(b) {
      if (b.dead || b.stun > 0) return ['stun', 8];
      if (b.state === 'orbs') return ['orbs', 8];
      if (b.state === 'clones' || b.state === 'intro') return ['clones', 8];
      if (b.state === 'barrage') return ['barrage', 12];
      return ['hover', 8];
    },
  };
  function renderBoss(ctx, scene, b, camX, camY) {
    const set = scene && scene._env, B = set && set.boss, poseOf = BOSS_POSE[b.def.id];
    if (!B || !poseOf) return false;
    const [pose, fps] = poseOf(b), f = b.animT * fps;
    const fr = B.fr[pose], [sx, sy] = fr[Math.floor(f) % fr.length];
    const x = b.x - camX + b.w / 2, y = b.y - camY + b.h, ground = b.groundY - camY;
    const alpha = b.dead ? Math.max(0.15, b.dying / 2.5) : b.flash > 0 ? 0.55 : 1;
    const k = Math.max(0.35, 1 - (ground - y) / 500); // الظل يصغر كلما ارتفع
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(20,40,10,0.28)';
    ctx.beginPath(); ctx.ellipse(x, ground - 1, (B.shadow || 62) * k, 9 * k, 0, 0, 7); ctx.fill();
    ctx.translate(x, y + 3);
    ctx.scale(b.dir, 1);
    if (pose === 'hover') { ctx.fillStyle = '#f4f8ff'; ctx.fillRect(-21.3, -B.ay - 600, 1.8, 601); } // بقية الخيط إلى الأعلى
    ctx.drawImage(set.img.boss, sx, sy, B.w * B.K, B.h * B.K, -B.ax, -B.ay, B.w, B.h);
    ctx.restore();
    return true;
  }

  // نار البراكين: تحذير على الأرض أولًا، ثم عمود لهب بعرض منطقة الأذى نفسها
  const inLava = (scene) => !!(scene && scene._env && scene.wi === 3);
  function renderFireWarn(ctx, scene, x, ground, time) {
    if (!inLava(scene)) return false;
    const a = 0.65 + 0.35 * Math.sin(time * 14), g = ctx.createLinearGradient(0, ground - 180, 0, ground);
    g.addColorStop(0, 'rgba(255,190,60,0)'); g.addColorStop(1, `rgba(255,200,70,${0.75 * a})`);
    ctx.save();
    ctx.fillStyle = g; ctx.fillRect(x - 26, ground - 180, 52, 180);
    ctx.fillStyle = 'rgba(60,8,20,0.8)'; ctx.beginPath(); ctx.ellipse(x, ground + 2, 36, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(255,90,20,${0.9 * a})`; ctx.beginPath(); ctx.ellipse(x, ground + 2, 31, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(255,240,150,${a})`; ctx.beginPath(); ctx.ellipse(x, ground + 2, 20, 4.5, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const k = (time * 1.4 + i * 0.37) % 1;
      ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(x - 20 + ((i * 17) % 41), ground - k * 90, 2.6 - k * 1.4, 0, 7); ctx.fill();
    }
    ctx.restore();
    return true;
  }
  function renderFire(ctx, scene, h, camX, camY, time) {
    if (!inLava(scene)) return false;
    const x = h.x - camX + h.w / 2, y = h.y - camY + h.h;
    if (h.delay > 0) return renderFireWarn(ctx, scene, x, y, time);
    const k = Math.min(1, (1 - h.t) / 0.1 + 0.25) * Math.min(1, h.t / 0.2 + 0.1);
    const glow = ctx.createRadialGradient(x, y - 70, 10, x, y - 70, 120);
    glow.addColorStop(0, 'rgba(255,150,40,0.45)'); glow.addColorStop(1, 'rgba(255,110,20,0)');
    ctx.save();
    ctx.fillStyle = glow; ctx.fillRect(x - 120, y - 190, 240, 240);
    [['#ff4a12', 1, 1], ['#ff8a1e', 0.78, 0.9], ['#ffd040', 0.52, 0.74], ['#fff6c0', 0.26, 0.5]].forEach(([c, ws, hs], n) => {
      const w = (h.w / 2 + 3) * ws, H = (h.h + 8) * hs * k, N = 12;
      const edge = (i, s) => {
        const t = i / N, wob = Math.sin(time * 16 - t * 9 + n * 1.3) * 5 * t * ws;
        return [x + wob + s * w * (1 - Math.pow(t, 3)) * (0.86 + 0.14 * Math.sin(time * 21 - t * 13 + s * 2 + n)), y + 3 - t * H];
      };
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w, y + 3);
      for (let i = 1; i <= N; i++) ctx.lineTo(...edge(i, -1));
      for (let i = N; i >= 0; i--) ctx.lineTo(...edge(i, 1));
      ctx.quadraticCurveTo(x, y + 9, x - w, y + 3); ctx.fill();
    });
    ctx.restore();
    return true;
  }
  // كرة حمم بذيل نار، وصخرة متساقطة بحافة متوهجة
  // صاعقة السماء: عمود تحذير بعرض منطقة الأذى وحلقة على الأرض، ثم خط برق متعرج
  const inSky = (scene) => !!(scene && scene._env && scene.wi === 4);
  function renderBoltWarn(ctx, scene, x, ground, time) {
    if (!inSky(scene)) return false;
    const a = 0.65 + 0.35 * Math.sin(time * 14), g = ctx.createLinearGradient(x - 24, 0, x + 24, 0);
    g.addColorStop(0, 'rgba(255,226,90,0)'); g.addColorStop(0.5, `rgba(255,232,120,${0.6 * a})`); g.addColorStop(1, 'rgba(255,226,90,0)');
    ctx.save();
    ctx.fillStyle = g; ctx.fillRect(x - 24, 0, 48, ground);
    ctx.fillStyle = `rgba(255,214,60,${0.4 * a})`; ctx.strokeStyle = `rgba(255,240,150,${a})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, ground + 1, 30, 8, 0, 0, 7); ctx.fill(); ctx.stroke();
    const k = 1 - (time * 1.6) % 1;
    ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.ellipse(x, ground + 1, 30 + 34 * k, 8 + 9 * k, 0, 0, 7); ctx.stroke();
    ctx.restore();
    return true;
  }
  function renderBolt(ctx, scene, h, camX, camY, time) {
    if (!inSky(scene)) return false;
    const x = h.x - camX + h.w / 2, ground = (scene.boss ? scene.boss.groundY : h.y + h.h) - camY, a = Math.min(1, h.t / 0.2);
    const n = Math.floor(time * 18) * 13.7 + h.x, rnd = (i) => { const s = Math.sin(n + i * 47.3) * 43758.5; return s - Math.floor(s); };
    ctx.save();
    ctx.globalAlpha = a; ctx.lineJoin = ctx.lineCap = 'round';
    const g = ctx.createLinearGradient(x - 24, 0, x + 24, 0);
    g.addColorStop(0, 'rgba(255,236,130,0)'); g.addColorStop(0.5, 'rgba(255,244,180,0.75)'); g.addColorStop(1, 'rgba(255,236,130,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 24, 0, 48, ground);
    ctx.beginPath(); ctx.moveTo(x, -10);
    const N = 9, pt = [];
    for (let i = 1; i <= N; i++) { const p = [x + (i < N ? (rnd(i) - 0.5) * 38 : 0), (ground * i) / N]; pt.push(p); ctx.lineTo(...p); }
    for (const i of [2, 5]) { const s = rnd(i + 20) < 0.5 ? -1 : 1; ctx.moveTo(...pt[i]); ctx.lineTo(pt[i][0] + s * 20, pt[i][1] + 22); ctx.lineTo(pt[i][0] + s * 26, pt[i][1] + 46); }
    for (const [c, w] of [['rgba(255,200,40,0.55)', 15], ['#ffe14a', 8], ['#ffffff', 3.4]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    const r = ctx.createRadialGradient(x, ground, 2, x, ground, 70);
    r.addColorStop(0, 'rgba(255,255,230,0.95)'); r.addColorStop(0.3, 'rgba(255,226,90,0.6)'); r.addColorStop(1, 'rgba(255,210,60,0)');
    ctx.fillStyle = r; ctx.fillRect(x - 70, ground - 70, 140, 84);
    ctx.restore();
    return true;
  }

  // نيازك زعيم النجوم: عمود تحذير ودائرة على الأرض مكان السقوط، ثم صخرة بذيل نار
  const inStars = (scene) => !!(scene && scene._env && scene.wi === 5);
  function renderMeteorWarn(ctx, scene, x, ground, time) {
    if (!inStars(scene)) return false;
    const a = 0.84 + 0.16 * Math.sin(time * 14), g = ctx.createLinearGradient(x - 22, 0, x + 22, 0);
    g.addColorStop(0, 'rgba(255,120,40,0)'); g.addColorStop(0.5, `rgba(255,150,50,${0.62 * a})`); g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.save();
    ctx.fillStyle = g; ctx.fillRect(x - 22, 0, 44, ground);
    ctx.fillStyle = `rgba(210,20,20,${0.72 * a})`; ctx.strokeStyle = `rgba(255,226,120,${a})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, ground + 1, 28, 8, 0, 0, 7); ctx.fill(); ctx.stroke();
    // أسهم نازلة تدل على جهة الخطر
    ctx.lineWidth = 4; ctx.lineCap = ctx.lineJoin = 'round';
    for (let i = 0; i < 3; i++) {
      const k = (time * 1.5 + i / 3) % 1, y = ground - 110 + k * 90;
      ctx.globalAlpha = Math.sin(k * Math.PI);
      ctx.beginPath(); ctx.moveTo(x - 9, y - 7); ctx.lineTo(x, y); ctx.lineTo(x + 9, y - 7); ctx.stroke();
    }
    ctx.restore();
    return true;
  }
  function renderMeteor(ctx, p, x, y, time) {
    const v = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / v, uy = p.vy / v, g = ctx.createRadialGradient(x, y, 3, x, y, 30);
    g.addColorStop(0, 'rgba(255,190,70,0.85)'); g.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.save();
    ctx.fillStyle = g; ctx.fillRect(x - 30, y - 30, 60, 60);
    for (const [c, w, L] of [['rgba(255,74,20,0.75)', 11, 74], ['rgba(255,160,40,0.9)', 7.5, 54], ['#fff2b0', 4, 32]]) {
      const sway = Math.sin(time * 24 + w) * 4;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - uy * w, y + ux * w);
      ctx.quadraticCurveTo(x - ux * L * 0.5 - uy * w * 0.8, y - uy * L * 0.5 + ux * w * 0.8, x - ux * L - uy * sway, y - uy * L + ux * sway);
      ctx.quadraticCurveTo(x - ux * L * 0.5 + uy * w * 0.8, y - uy * L * 0.5 - ux * w * 0.8, x + uy * w, y - ux * w);
      ctx.fill();
    }
    ctx.translate(x, y); ctx.rotate(p.life * 6);
    const r = ctx.createRadialGradient(-3, -4, 1, 0, 0, 12);
    r.addColorStop(0, '#b49cf0'); r.addColorStop(0.55, '#5a48a8'); r.addColorStop(1, '#2a1c5c');
    ctx.fillStyle = r; ctx.strokeStyle = '#ffb040'; ctx.lineWidth = 1.6;
    ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i * 0.698, q = 10.5 + (i % 3) - 1; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(30,16,70,0.6)';
    ctx.beginPath(); ctx.arc(3.5, 2.5, 3, 0, 7); ctx.arc(-4, 4, 1.8, 0, 7); ctx.fill();
    ctx.restore();
    return true;
  }
  // طلقات عالم النجوم: نجمة ذهبية دوّارة
  function renderStarShot(ctx, x, y, time) {
    const g = ctx.createRadialGradient(x, y, 1, x, y, 19);
    g.addColorStop(0, 'rgba(255,246,190,0.9)'); g.addColorStop(0.4, 'rgba(255,200,60,0.5)'); g.addColorStop(1, 'rgba(255,170,40,0)');
    ctx.save();
    ctx.fillStyle = g; ctx.fillRect(x - 19, y - 19, 38, 38);
    ctx.translate(x, y); ctx.rotate(time * 7);
    ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283, q = i % 2 ? 4.6 : 10; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    ctx.closePath(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#b85a00'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffd23c'; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,230,0.9)'; ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, 7); ctx.fill();
    ctx.restore();
    return true;
  }

  // كرة سحر ساحر الظل: وهج وردي وذيل يتلاشى
  const inDark = (scene) => !!(scene && scene._env && scene.wi === 6);
  function renderShadowOrb(ctx, p, x, y, time) {
    const v = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / v, uy = p.vy / v;
    ctx.save();
    for (let i = 5; i > 0; i--) {
      ctx.globalAlpha = 0.5 * (1 - i / 6); ctx.fillStyle = i % 2 ? '#ff7ae8' : '#a040ff';
      ctx.beginPath(); ctx.arc(x - ux * i * 6, y - uy * i * 6 + Math.sin(time * 18 + i) * 1.6, 8.5 - i, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    let g = ctx.createRadialGradient(x, y, 2, x, y, 21);
    g.addColorStop(0, 'rgba(255,190,255,0.95)'); g.addColorStop(0.45, 'rgba(230,70,255,0.5)'); g.addColorStop(1, 'rgba(150,40,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 21, y - 21, 42, 42);
    g = ctx.createRadialGradient(x - 2.5, y - 3, 1, x, y, 9);
    g.addColorStop(0, '#fff0ff'); g.addColorStop(0.45, '#ff6af0'); g.addColorStop(1, '#6a10c8');
    ctx.fillStyle = g; ctx.strokeStyle = '#3a0c78'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    return true;
  }

  // ألعاب المرايا: الشعاع يصل من المنبع إلى كل مرآة صحيحة، ثم إلى البوابة بعد الحل
  function renderBeam(ctx, scene, e, x, y, time) {
    const L = scene.level, ms = L.entities.filter((o) => o.type === 'mirror' && o.id === e.id).sort((a, b) => a.x - b.x);
    const i = ms.indexOf(e);
    for (let k = 0; k <= i; k++) if (ms[k].state !== ms[k].want) return;
    const open = (L.gates[e.id] || []).every(([tx, ty]) => L.tileAt(tx, ty) !== RN.C.T.GATE);
    const from = i < 0 ? x + 16 : x, to = i + 1 < ms.length ? ms[i + 1].x - e.x + x : x + (open ? 170 : 76);
    const by = (i < 0 ? y + 64 : y + 32) - 53, a = 0.8 + 0.2 * Math.sin(time * 9);
    ctx.save();
    ctx.lineCap = 'round';
    for (const [c, w] of [[`rgba(255,200,70,${0.32 * a})`, 15], [`rgba(255,226,120,${0.8 * a})`, 6], ['#fffbe0', 2.4]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(from, by); ctx.lineTo(to, by); ctx.stroke();
    }
    ctx.restore();
  }

  // طلقة التنين الصغير: شرارة برق صغيرة بهالة
  function renderSpark(ctx, p, x, y, time) {
    const g = ctx.createRadialGradient(x, y, 1, x, y, 17);
    g.addColorStop(0, 'rgba(255,250,200,0.9)'); g.addColorStop(0.4, 'rgba(255,214,60,0.5)'); g.addColorStop(1, 'rgba(255,200,40,0)');
    ctx.save();
    ctx.fillStyle = g; ctx.fillRect(x - 17, y - 17, 34, 34);
    ctx.translate(x, y); ctx.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2 + Math.sin(time * 22) * 0.16);
    ctx.beginPath(); [[3, -12], [-6, 1], [-1, 1], [-3, 12], [6, -2], [1, -2]].forEach((q) => ctx.lineTo(...q)); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.strokeStyle = '#b86a00'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = '#ffe95c'; ctx.fill();
    ctx.restore();
    return true;
  }

  function renderShot(ctx, scene, p, x, y, time) {
    if (inDark(scene) && p.kind === 'shadow') return renderShadowOrb(ctx, p, x, y, time);
    if (inStars(scene) && p.kind === 'lightning') return renderStarShot(ctx, x, y, time);
    if (inStars(scene) && p.kind === 'rock') return renderMeteor(ctx, p, x, y, time);
    if (p.kind === 'lightning' && scene && scene._env && scene.wi >= 4) return renderSpark(ctx, p, x, y, time);
    if (!inLava(scene) || (p.kind !== 'magma' && p.kind !== 'rock')) return false;
    const magma = p.kind === 'magma', v = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / v, uy = p.vy / v;
    ctx.save();
    for (let i = 5; i > 0; i--) {
      ctx.globalAlpha = (magma ? 0.5 : 0.28) * (1 - i / 6);
      ctx.fillStyle = i > 3 ? '#ff5a1a' : '#ffa030';
      ctx.beginPath(); ctx.arc(x - ux * i * 5, y - uy * i * 5 + Math.sin(time * 20 + i) * 1.2, 8 - i, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.translate(x, y); ctx.rotate(p.x * 0.03 + p.life * 5);
    const g = ctx.createRadialGradient(-2, -3, 1, 0, 0, 9);
    if (magma) { g.addColorStop(0, '#fff3a0'); g.addColorStop(0.5, '#ff9a24'); g.addColorStop(1, '#d83a10'); }
    else { g.addColorStop(0, '#b08ac0'); g.addColorStop(0.6, '#6a4480'); g.addColorStop(1, '#3a2048'); }
    ctx.fillStyle = g; ctx.strokeStyle = magma ? '#7a2410' : '#ff8a30'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 9; i++) { const a = i * 0.698, r = magma ? 8.5 : 9 + (i % 3) - 1; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); if (!magma) ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(0, 0); ctx.lineTo(5, -3); ctx.moveTo(0, 0); ctx.lineTo(-1, 6); ctx.stroke();
    ctx.restore();
    return true;
  }

  function sprite(ctx, set, name, frame, x, y, sx, sy) {
    const s = set.m.sprites[name], K = set.m.K, f = s.fr[((Math.floor(frame) % s.fr.length) + s.fr.length) % s.fr.length];
    sx = sx || 1; sy = sy || 1;
    ctx.drawImage(s.img, f[0], f[1], s.w * K, s.h * K, x - s.ax * sx, y - s.ay * sy, s.w * sx, s.h * sy);
  }

  function renderBack(ctx, set, level, camX, camY, time) {
    const b = set.m.back, VW = RN.VW, VH = RN.VH;
    const span = Math.max(1, level.w * 32 - VW);
    const dy = 304 - camY;
    ctx.drawImage(set.img.sky, -2, -2, VW + 4, VH + 4);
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
      const y = -36 + ((i * 47) % 90) + dy * 0.03;
      ctx.drawImage(set.img.clouds, 0, c.y, c.w * 2, c.h * 2, x, y, c.w, c.h);
    }
    lay('mountains', 0.04);
    if (set.key[0] === '4' && set.m.theme === 'storm') bolt(ctx, time);
    if (set.key[0] === '5') meteor(ctx, time);
    lay('valley', 0.1);
  }

  // برق بعيد خلف القصر كل بضع ثوانٍ: خط رفيع يخفت بلطف، بلا وميض يملأ الشاشة
  function bolt(ctx, time) {
    const n = Math.floor(time / 4.2), t = time - n * 4.2;
    if (t > 0.7) return;
    const rnd = (i) => { const s = Math.sin(n * 91.7 + i * 47.3) * 43758.5; return s - Math.floor(s); };
    const path = (x, y, i, k) => { ctx.moveTo(x, y); for (let j = 0; j < k; j++) { x += (rnd(i + j) - 0.5) * 54; y += 20 + rnd(i + j + 9) * 22; ctx.lineTo(x, y); if (j === 2 && k > 5) path(x, y, i + 30, 4), ctx.moveTo(x, y); } };
    ctx.save();
    ctx.globalAlpha = Math.min(1, t / 0.08) * (1 - t / 0.7);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath(); path(120 + rnd(1) * 720, 50 + rnd(2) * 40, 3, 8);
    ctx.strokeStyle = 'rgba(140,190,255,0.25)'; ctx.lineWidth = 16; ctx.stroke();
    ctx.strokeStyle = 'rgba(170,210,255,0.5)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = '#fffbe6'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.restore();
  }

  // شهاب يعبر سماء النجوم كل بضع ثوانٍ
  function meteor(ctx, time) {
    const n = Math.floor(time / 5.3), t = (time - n * 5.3) / 0.9;
    if (t > 1) return;
    const r = Math.abs(Math.sin(n * 91.7) * 43758.5) % 1, x = 240 + r * 680 - t * 230, y = 26 + r * 60 + t * 110;
    const g = ctx.createLinearGradient(x, y, x + 105, y - 50);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.25, 'rgba(190,235,255,0.6)'); g.addColorStop(1, 'rgba(160,190,255,0)');
    ctx.save();
    ctx.globalAlpha = Math.sin(t * Math.PI);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 3, 0.6, 3.9); ctx.lineTo(x + 105, y - 50); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function renderFront(ctx, set, level, camX, camY, time) {
    for (const [n, x, y, w, h] of set.m.front) {
      if (x - camX > RN.VW || x + w < camX || y - camY > RN.VH || y + h < camY) continue;
      ctx.drawImage(set.img[n], x - camX, y - camY, w, h);
    }
    // ماء الشلالات يجري فوق الصورة
    for (const [fx, top] of set.m.falls || []) {
      const x = fx - camX, y0 = top - camY + 14, len = Math.max(0, 868 - top - 14);
      if (x < -40 || x > RN.VW + 40 || len < 40) continue;
      for (let i = 0; i < 9; i++) {
        const k = (time * (0.55 + (i % 3) * 0.12) * 220 / len + i * 0.37) % 1, l = 26 + (i % 4) * 9;
        ctx.globalAlpha = 0.75 * Math.sin(k * Math.PI);
        ctx.fillStyle = i % 3 ? '#ffffff' : '#bfe4ff';
        ctx.fillRect(x - 16 + ((i * 11) % 32), y0 + k * (len - l), 2, l);
      }
      ctx.globalAlpha = 1;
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
      case 'chest':
        sprite(ctx, set, e.opened ? 'chestOn' : 'chestOff', 0, x, y);
        return true;
      case 'lever':
        sprite(ctx, set, e.on ? 'leverOn' : 'leverOff', 0, x + 12, y + 32);
        return true;
      case 'powerup': {
        if (e.taken) return true;
        const by = y + Math.sin(time * 2.5 + e.x) * 4;
        ctx.save();
        ctx.fillStyle = RN.C.POWERUPS[e.kind].color;
        ctx.font = '17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(RN.C.POWERUPS[e.kind].icon, x, by + 1);
        ctx.restore();
        sprite(ctx, set, 'orb', 0, x, by);
        return true;
      }
      case 'torch':
        if (!set.m.sprites.torch) return false;
        sprite(ctx, set, e.lit ? 'torchOn' : 'torch', time * 10 + e.x, x, y + 32);
        return true;
      case 'beamSource':
        if (!set.m.sprites.beam) return false;
        renderBeam(ctx, scene, e, x, y, time);
        sprite(ctx, set, 'beam', time * 7, x + 16, y + 64);
        return true;
      case 'mirror':
        if (!set.m.sprites.mirror0) return false;
        renderBeam(ctx, scene, e, x, y, time);
        sprite(ctx, set, e.state === e.want ? 'mirror1' : 'mirror0', 0, x, y + 32);
        return true;
      case 'movingPlatform':
        if (!set.m.sprites['lift' + e.w]) return false;
        sprite(ctx, set, 'lift' + e.w, 0, x, y);
        return true;
      case 'button':
        sprite(ctx, set, e.timer > 0 ? 'plateOn' : 'plateOff', 0, x, y + 32);
        if (e.timer > 0) { // الثواني الباقية قبل أن تُغلق البوابة
          ctx.save();
          ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
          ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,30,10,0.85)'; ctx.fillStyle = '#ffffff';
          ctx.strokeText(Math.ceil(e.timer), x + 16, y + 8); ctx.fillText(Math.ceil(e.timer), x + 16, y + 8);
          ctx.restore();
        }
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

  // ملك الظلال في مشاهد القصة: صور خفيفة من مجسم الزعيم نفسه. (x, y) موضع قدميه، وfacing: 1 يمين
  let king = null;
  function loadKing() {
    if (king || MODE === '2d' || RN.Save.settings.quality === 0) return;
    const k = king = {};
    Promise.all([json('art/env/dark/king.json'), bitmap('art/env/dark/king.webp')])
      .then(([m, img]) => { k.m = m; k.img = img; })
      .catch((e) => { king = null; console.warn('Env3D:', e.message); });
  }
  const kingReady = () => !!(king && king.img);
  function drawKing(ctx, x, y, t, pose, facing, scale) {
    const { m, img } = king, fr = m.fr[pose], [sx, sy] = fr[Math.floor(t * (pose === 'stun' ? 4 : 8)) % fr.length];
    ctx.save();
    ctx.translate(x, y); ctx.scale(facing * scale, scale);
    ctx.drawImage(img, sx, sy, m.w, m.h, -m.ax, -m.ay, m.w / m.K, m.h / m.K);
    ctx.restore();
  }

  // خلفيات مشاهد القصة: صور جاهزة، وما يتحرك فيها (الطاحونة والأقفاص والجزر) قِطع منفصلة
  const STORY = 'art/env/story/';
  const INTRO = [['village', 'ruins', 'ruins-night', 'path'], ['blades', 'swirl', 'islands']];
  const FINALE = [['meadow', 'meadow-night'], ['blades', 'blades-night']];
  const prison = (wi) => [['p' + wi], ['cage' + wi]];
  function storyFiles(m, [names, sheets]) {
    const skies = [...new Set(names.map((n) => m.scenes[n].sky).filter(Boolean))];
    return [...[...names, ...sheets].map((n) => [n, STORY + n + '.webp']),
      ...skies.flatMap((k) => ['sky', 'clouds'].map((p) => [k + p, `art/env/${k}-${p}.webp`]))];
  }
  let storyMeta = null;
  const loadStoryMeta = () => storyMeta || (storyMeta = json(STORY + 'meta.json').catch((e) => { storyMeta = null; throw e; }));
  // يعيد null إن كان الرسم القديم مطلوبًا. الصور ملك المشهد: تزول معه
  function loadStory(want) {
    if (MODE === '2d' || RN.Save.settings.quality === 0) return null;
    const set = { ready: false, failed: false, img: {}, t0: performance.now() };
    (async () => {
      set.m = await loadStoryMeta();
      await Promise.all(storyFiles(set.m, want).map(async ([k, u]) => { set.img[k] = await bitmap(u); }));
      set.ready = true;
    })().catch((e) => { set.failed = true; console.warn('Env3D:', e.message); });
    return set;
  }
  const storyWaiting = (set) => !!set && !set.ready && !set.failed && performance.now() - set.t0 < WAIT * 1000;
  async function prefetchStory(want) {
    try { for (const [, u] of storyFiles(await loadStoryMeta(), want)) await (await fetch(u)).blob(); } catch (e) { /* ستُجلب عند المشهد */ }
  }
  const CLOUDS = [[0, 204, 126], [254, 163, 110], [476, 227, 135], [748, 147, 104], [958, 186, 119]];
  // speed: سرعة الغيوم والطاحونة
  function drawStory(ctx, set, name, t, speed = 1) {
    const s = set.m.scenes[name], VW = RN.VW, VH = RN.VH;
    if (s.sky) {
      ctx.drawImage(set.img[s.sky + 'sky'], -2, -2, VW + 4, VH + 4);
      for (let i = 0; i < 6; i++) {
        const [cy, w, h] = CLOUDS[i % 5];
        const x = (i * 211 + t * speed * (9 + (i % 3) * 4)) % (VW + 320) - 260;
        ctx.drawImage(set.img[s.sky + 'clouds'], 0, cy, w * 2, h * 2, x, 34 + ((i * 47) % 70), w, h);
      }
    }
    ctx.drawImage(set.img[name], 0, 0, VW, VH);
    if (!s.hub) return;
    const sheet = name === 'meadow-night' ? 'blades-night' : 'blades', [, , w, h] = set.m.parts[sheet], k = set.m.K * (name === 'meadow' ? set.m.mill : 1);
    ctx.save(); ctx.translate(...s.hub); ctx.rotate(t * speed * 0.45);
    ctx.drawImage(set.img[sheet], -w / k / 2, -h / k / 2, w / k, h / k); ctx.restore();
    // دخان المداخن
    s.smoke.forEach(([x, y, z], i) => {
      for (let j = 0; j < 4; j++) {
        const p = (t * 0.22 + j * 0.25 + i * 0.37) % 1;
        ctx.fillStyle = `rgba(255,255,255,${0.42 * Math.sin(p * Math.PI)})`;
        ctx.beginPath(); ctx.arc(x + (Math.sin(p * 5 + i) * 6 + p * 12) * z, y - p * 52 * z, (3 + p * 9) * z, 0, 7); ctx.fill();
      }
    });
  }
  // قطعة في موضعها الأصلي من الشاشة
  function drawPart(ctx, set, sheet, part) {
    const [sx, sy, w, h, x, y] = set.m.parts[part], K = set.m.K;
    ctx.drawImage(set.img[sheet], sx, sy, w, h, x, y, w / K, h / K);
  }

  RN.Env3D = {
    INTRO, FINALE, prison, loadStory, storyWaiting, drawStory, drawPart,
    loadKing, kingReady, drawKing,
    hash, active, waiting, load, renderBack, renderFront, renderEntity, renderTile, renderEnemy, renderBoss, renderFireWarn, renderFire, renderBoltWarn, renderBolt, renderMeteorWarn, renderShot, renderWait,
    // يبدأ التحميل أثناء القائمة كي تكون المرحلة جاهزة عند دخولها
    preload() { if (MODE !== '2d' && RN.Save.settings.quality > 0) { load(LEVELS[0]); loadKing(); prefetchStory(INTRO); } },
  };
})();
