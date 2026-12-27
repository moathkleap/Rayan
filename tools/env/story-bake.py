"""خلفيات مشاهد القصة: يصوّر المشاهد ثلاثية الأبعاد ويجمعها مع خلفيات العوالم في art/env/story
NODE_PATH=$(npm root -g) THREE_DIR=<مجلد three> python3 tools/env/story-bake.py <مجلد مؤقت>"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
TMP, OUT = sys.argv[1], 'art/env/story/'
os.makedirs(TMP, exist_ok=True); os.makedirs(OUT, exist_ok=True)
K = 2
PRISON = [('forest', 'day'), ('desert', 'gold'), ('ice', 'day'), ('lava', 'eve'), ('sky', 'day'), ('stars', 'day'), None]
# الاسم: (ما يُبنى، العالم الخلفي، مزاجه، طبقاته)
SCENES = {
    'village': ("village();still('village')", 'forest', 'day', ['mountains']),
    'ruins': ('ruins("gold")', 'forest', 'gold', ['mountains']),
    'ruins-night': ('ruins("dark")', 'dark', 'day', ['mountains']),
    'path': ('path()', 'stars', 'day', []),
    'meadow': ("meadow('day');still('meadow')", 'forest', 'day', ['mountains']),
    'meadow-night': ("meadow('dark');still('meadow-night')", 'lava', 'eve', []),
}
for i, p in enumerate(PRISON):
    SCENES[f'p{i}'] = (f'stageOf({i})', *(p or (None, None)), ['mountains', 'valley'] if p else [])
jobs = [(c[0], n) for n, c in SCENES.items()]
jobs += [("village();sails()", 'blades'), ("meadow('dark');sails()", 'blades-night'), ('ruins("dark"),swirl()', 'swirl')]
jobs += [(f'island({i})', f'i{i}') for i in range(7)]
jobs += [(f"cageOf({i},'{p}')", f'{p}{i}') for i in range(7) for p in ('back', 'front')]
log = subprocess.run(['node', 'tools/env/story.js', *[x for j in jobs for x in j]], env={**os.environ, 'OUT': TMP, 'K': str(K)}, stdout=subprocess.PIPE, text=True, check=True).stdout
meta = {'K': K, 'scenes': {}, 'parts': {}}
info = dict(json.loads(l[5:]) for l in log.splitlines() if l.startswith('INFO '))
load = lambda n: Image.open(f'{TMP}/{n}.png').convert('RGBA')
pool = ThreadPoolExecutor(4); saves = []
save = lambda im, n: saves.append(pool.submit(im.save, OUT + n + '.webp', quality=84, method=6))
W, H = 960 * K, 540 * K
for n, (_, w, t, layers) in SCENES.items():
    im = Image.new('RGBA', (W, H)); s = {}
    if w:
        s['sky'] = f'{w}/{t}'
        th = json.load(open(f'art/env/{w}/meta.json'))
        for l in layers:
            x, y, lw, lh = [round(v * K) for v in th['themes'][t][l]]
            c = Image.new('RGBA', (W, H)); c.paste(Image.open(f'art/env/{w}/{t}-{l}.webp').convert('RGBA').resize((lw, lh), Image.LANCZOS), (x, y)); im.alpha_composite(c)
    im.alpha_composite(load(n))
    if not w: im = im.convert('RGB')
    save(im, n); s.update(info.get(n, {})); meta['scenes'][n] = s
# الأجزاء المتحركة: مقصوصة، وrect موضعها على الشاشة. أجزاء المشهد الواحد في ورقة واحدة
def sheet(name, names, pad=4):
    cells = []
    for n in names:
        im = load(n); b = im.getbbox(); b = (max(0, b[0] - 2), max(0, b[1] - 2), min(im.width, b[2] + 2), min(im.height, b[3] + 2)); cells.append((n, im.crop(b), b))
    out = Image.new('RGBA', (sum(c.width + pad for _, c, _ in cells), max(c.height for _, c, _ in cells))); x = 0
    for n, c, b in cells:
        out.paste(c, (x, 0)); meta['parts'][n] = [x, 0, c.width, c.height, b[0] / K, b[1] / K]; x += c.width + pad
    save(out, name)
for i in range(7): sheet(f'cage{i}', [f'back{i}', f'front{i}'])
sheet('islands', [f'i{i}' for i in range(7)])
sheet('blades', ['blades']); sheet('blades-night', ['blades-night'])
save(load('swirl').resize((320, 320), Image.LANCZOS), 'swirl')
meta['mill'] = round(meta['parts']['blades'][2] / meta['parts']['blades-night'][2], 3)  # طاحونة المرج أبعد وأصغر
json.dump(meta, open(OUT + 'meta.json', 'w'), separators=(',', ':'))
for s in saves: s.result()
print(sum(os.path.getsize(OUT + f) for f in os.listdir(OUT)) // 1024, 'KB')
