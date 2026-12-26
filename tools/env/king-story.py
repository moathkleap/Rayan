"""صور ملك الظلال لمشاهد القصة: نسخة خفيفة من صور الزعيم كي يحمّلها الهاتف قبل المقدمة.
بعد كل تغيير في art/env/dark/boss.webp: python3 tools/env/king-story.py"""
import json
from PIL import Image
D = 'art/env/dark/'
m = json.load(open(D + 'boss.json')); src = Image.open(D + 'boss.webp').convert('RGBA')
POSES = {'hover': 1, 'orbs': 1, 'clones': 1, 'stun': 2}  # خطوة أخذ اللقطات
K, COLS = 1.6, 5
sw, sh, w, h = m['w'] * m['K'], m['h'] * m['K'], round(m['w'] * K), round(m['h'] * K)
cells = [(p, at) for p, s in POSES.items() for at in m['fr'][p][::s]]
out = Image.new('RGBA', (COLS * w, -(-len(cells) // COLS) * h)); fr = {}
for i, (p, (x, y)) in enumerate(cells):
    at = (i % COLS * w, i // COLS * h)
    out.paste(src.crop((x, y, x + sw, y + sh)).resize((w, h), Image.LANCZOS), at)
    fr.setdefault(p, []).append(at)
out.save(D + 'king.webp', quality=86, method=6)
json.dump({'w': w, 'h': h, 'K': K, 'ax': m['ax'], 'ay': m['ay'], 'fr': fr}, open(D + 'king.json', 'w'), separators=(',', ':'))
