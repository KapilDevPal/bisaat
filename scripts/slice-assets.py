"""
Cut the game's art out of the reference sheets in assets/source into transparent PNGs in assets/images.
Run: python3 scripts/slice-assets.py   (needs Pillow)

Each entry is (output name, sheet, crop box, mask):
  mask 'circle'  keep a centred circle (pieces, avatars, round buttons)
  mask 'flood'   make the dark sheet background transparent by flood-filling from the edges
  mask None      keep the rectangle as it is (illustrations)
"""
import os
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'assets', 'source')
OUT = os.path.join(ROOT, 'assets', 'images')
os.makedirs(OUT, exist_ok=True)

sheets = {name: Image.open(os.path.join(SRC, f'{name}.png')).convert('RGBA') for name in ('sheet-ui', 'sheet-story', 'sheet-screens')}


def circle(img, inset=1):
    w, h = img.size
    s = 4  # supersample for a smooth edge
    mask = Image.new('L', (w * s, h * s), 0)
    ImageDraw.Draw(mask).ellipse((inset * s, inset * s, (w - inset) * s - 1, (h - inset) * s - 1), fill=255)
    img.putalpha(mask.resize((w, h), Image.LANCZOS))
    return img


def keep_main_parts(mask, share=0.15):
    """Drop specks: keep connected opaque regions at least `share` the size of the largest."""
    w, h = mask.size
    mp = mask.load()
    seen = bytearray(w * h)
    parts = []
    for y0 in range(h):
        for x0 in range(w):
            if mp[x0, y0] == 0 or seen[y0 * w + x0]:
                continue
            stack, part = [(x0, y0)], []
            seen[y0 * w + x0] = 1
            while stack:
                x, y = stack.pop()
                part.append((x, y))
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and mp[nx, ny] and not seen[ny * w + nx]:
                        seen[ny * w + nx] = 1
                        stack.append((nx, ny))
            parts.append(part)
    if not parts:
        return mask
    biggest = max(len(p) for p in parts)
    for part in parts:
        if len(part) < biggest * share:
            for x, y in part:
                mp[x, y] = 0
    return mask


def flood(img, thresh=48, centre=False):
    rgb = img.convert('RGB')
    w, h = rgb.size
    key = (255, 0, 255)
    seeds = [(x, 0) for x in range(0, w, 6)] + [(x, h - 1) for x in range(0, w, 6)]
    seeds += [(0, y) for y in range(0, h, 6)] + [(w - 1, y) for y in range(0, h, 6)]
    if centre:
        seeds.append((w // 2, h // 2))
    for p in seeds:
        if rgb.getpixel(p) != key:
            ImageDraw.floodfill(rgb, p, key, thresh=thresh)
    mask = Image.new('L', (w, h), 255)
    px, mp = rgb.load(), mask.load()
    for y in range(h):
        for x in range(w):
            if px[x, y] == key:
                mp[x, y] = 0
    # Soften the cut so it doesn't look jagged, and trim the dark fringe by one pixel.
    mask = keep_main_parts(mask.filter(ImageFilter.MinFilter(3)))
    mask = mask.filter(ImageFilter.GaussianBlur(0.7))
    img.putalpha(mask)
    return img.crop(img.getbbox() or (0, 0, w, h))


def sq(cx, cy, r):
    return (cx - r, cy - r, cx + r, cy + r)


PARTS = [
    # Pieces (one disc per colour)
    ('piece-red', 'sheet-ui', sq(488, 43, 24), 'circle'),
    ('piece-blue', 'sheet-ui', sq(658, 43, 24), 'circle'),
    ('piece-green', 'sheet-ui', sq(490, 155, 24), 'circle'),
    ('piece-yellow', 'sheet-ui', sq(490, 210, 24), 'circle'),
    # Avatars
    ('avatar-arjun', 'sheet-ui', sq(825, 276, 54), 'circle'),
    ('avatar-meera', 'sheet-ui', sq(957, 276, 54), 'circle'),
    ('avatar-dev', 'sheet-ui', sq(825, 394, 54), 'circle'),
    ('avatar-tara', 'sheet-ui', sq(957, 394, 54), 'circle'),
    # Round buttons
    ('btn-sound', 'sheet-ui', sq(1095, 257, 33), 'circle'),
    ('btn-music', 'sheet-ui', sq(1095, 327, 33), 'circle'),
    ('btn-vibrate', 'sheet-ui', sq(1095, 397, 33), 'circle'),
    ('btn-close', 'sheet-ui', sq(1095, 467, 33), 'circle'),
    # Logo, dice, trophy and ornaments
    ('logo', 'sheet-ui', (886, 10, 1152, 202), 'flood'),
    ('dice-pair', 'sheet-ui', (700, 14, 866, 204), 'flood'),
    ('dice-glow-1', 'sheet-ui', (20, 650, 175, 750), 'flood'),
    ('dice-glow-2', 'sheet-ui', (178, 650, 318, 750), 'flood'),
    ('trophy', 'sheet-ui', (722, 486, 888, 598), 'flood'),
    ('crown', 'sheet-ui', (582, 668, 668, 742), 'flood'),
    ('star', 'sheet-ui', (690, 670, 766, 744), 'flood'),
    ('lotus', 'sheet-ui', (906, 664, 1000, 750), 'flood'),
    ('ribbon', 'sheet-ui', (776, 672, 906, 744), 'flood'),
    ('ring', 'sheet-ui', (348, 668, 452, 750), 'flood-ring'),
    ('arrow', 'sheet-ui', (482, 676, 568, 740), 'flood'),
    ('panel', 'sheet-ui', (444, 526, 671, 636), None),
    ('board-showcase', 'sheet-ui', (6, 8, 464, 438), 'flood'),
    ('bg-day', 'sheet-ui', (16, 476, 150, 630), None),
    ('bg-hall', 'sheet-ui', (159, 476, 293, 630), None),
    ('bg-night', 'sheet-ui', (302, 476, 430, 630), None),
    # Story illustrations and the gold skyline border
    ('story-court', 'sheet-story', (0, 0, 958, 690), None),
    ('skyline-border', 'sheet-story', (0, 690, 1373, 781), None),
    ('story-kings', 'sheet-screens', (628, 346, 990, 507), None),
    # Mode tile pictures
    ('mode-classic', 'sheet-screens', (722, 62, 802, 120), 'flood-soft'),
    ('mode-quick', 'sheet-screens', (893, 63, 952, 122), 'flood-soft'),
    ('mode-computer', 'sheet-screens', (1054, 62, 1112, 122), 'flood-soft'),
    ('mode-local', 'sheet-screens', (728, 178, 798, 232), 'flood-soft'),
    ('mode-team', 'sheet-screens', (893, 174, 952, 234), 'flood-soft'),
    ('mode-challenge', 'sheet-screens', (1054, 176, 1112, 232), 'flood-soft'),
]

for name, sheet, box, mask in PARTS:
    img = sheets[sheet].crop(box)
    if mask == 'circle':
        img = circle(img)
    elif mask == 'flood':
        img = flood(img)
    elif mask == 'flood-soft':
        img = flood(img, thresh=85)
    elif mask == 'flood-ring':
        img = flood(img, thresh=60, centre=True)
    # Upscale small cut-outs 2x so they stay crisp on high-density screens.
    if max(img.size) < 200:
        img = img.resize((img.width * 2, img.height * 2), Image.LANCZOS)
    img.save(os.path.join(OUT, f'{name}.png'), optimize=True)
    print(f'{name:16s} {img.size}')


# Board ornaments, cut from the finished board-showcase: the gold filigree corner, the carved lotus
# from a corner square and the lotus of the centre medallion. The wood behind the gold is keyed out
# by brightness, so only the carving is laid over the game's own board.
def gold_key(img, lo, hi):
    out = img.copy()
    px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            lum = 0.3 * r + 0.59 * g + 0.11 * b
            k = max(0.0, min(1.0, (lum - lo) / (hi - lo)))
            px[x, y] = (r, g, b, int(a * k))
    return out


def corner_only(img):
    # Keep the filigree in the top-left; drop the edge of the lotus that pokes into the bottom-right.
    out = gold_key(img, 95, 150)
    px = out.load()
    w, h = out.size
    for y in range(h):
        for x in range(w):
            if x / w + y / h > 1.25:
                r, g, b, a = px[x, y]
                px[x, y] = (r, g, b, 0)
    return out


def round_mask(img):
    mask = Image.new('L', img.size, 0)
    from PIL import ImageDraw
    ImageDraw.Draw(mask).ellipse((0, 0, img.width - 1, img.height - 1), fill=255)
    out = img.copy()
    out.putalpha(Image.composite(img.getchannel('A'), mask, mask))
    return out


board = Image.open(os.path.join(OUT, 'board-showcase.png')).convert('RGBA')
ORNAMENTS = [
    ('board-corner', (30, 12, 86, 70), corner_only),
    ('board-lotus', (60, 40, 132, 104), lambda i: gold_key(i, 105, 150)),
    ('board-medallion', (203, 158, 251, 206), round_mask),
]
for name, box, fx in ORNAMENTS:
    img = fx(board.crop(box))
    img = img.resize((img.width * 4, img.height * 4), Image.LANCZOS)
    img.save(os.path.join(OUT, f'{name}.png'), optimize=True)
    print(f'{name:16s} {img.size}')
