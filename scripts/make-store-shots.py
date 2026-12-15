"""Compose store screenshots and the Play feature graphic.

Usage: python3 scripts/make-store-shots.py <raw-dir>
<raw-dir> holds one folder per capture size (gp-phone, fold-1x1, fold-4x3,
ios-6.9, ios-6.5, ipad-13), each with game/home/modes/setup/guide/story.png
captured from the web preview at the exact store pixel size.
Writes into store-assets/google-play and store-assets/app-store.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = sys.argv[1]
OUT = os.path.join(ROOT, 'store-assets')
IMG = os.path.join(ROOT, 'assets', 'images')
FONT = '/usr/share/fonts/truetype/noto/NotoSerifDisplay-Bold.ttf'
FONT_BODY = '/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf'

GOLD = (246, 205, 120)
GOLD_DARK = (176, 122, 48)
CREAM = (255, 240, 210)

CAPTIONS = {
    'game': 'The royal game of ancient India',
    'home': 'Beautifully crafted, fully offline',
    'modes': 'Six ways to play',
    'setup': 'Long dice or cowrie shells · 2–4 players',
    'guide': 'Learn to play in minutes',
    'story': 'Born in the royal courts',
}
ORDER = ['game', 'home', 'modes', 'setup', 'guide', 'story']


def radial(size, inner=(150, 38, 30), outer=(40, 8, 6)):
    w, h = size
    small = Image.new('RGB', (64, 64))
    px = small.load()
    for y in range(64):
        for x in range(64):
            d = min(1.0, (((x - 32) / 32) ** 2 + ((y - 26) / 36) ** 2) ** 0.5)
            px[x, y] = tuple(int(inner[i] + (outer[i] - inner[i]) * d) for i in range(3))
    return small.resize((w, h), Image.BICUBIC)


def background(size, shot):
    """Blurred, darkened copy of the screenshot over a maroon glow."""
    w, h = size
    bg = shot.convert('RGB')
    s = max(w / bg.width, h / bg.height)
    bg = bg.resize((int(bg.width * s) + 1, int(bg.height * s) + 1), Image.LANCZOS)
    bg = bg.crop(((bg.width - w) // 2, (bg.height - h) // 2, (bg.width - w) // 2 + w, (bg.height - h) // 2 + h))
    bg = bg.resize((max(1, w // 8), max(1, h // 8))).filter(ImageFilter.GaussianBlur(4)).resize((w, h), Image.BICUBIC)
    return Image.blend(bg, radial(size), 0.72)


def fit_font(text, max_w, size, path=FONT):
    while size > 10:
        f = ImageFont.truetype(path, size)
        if f.getlength(text) <= max_w:
            return f
        size -= 2
    return ImageFont.truetype(path, size)


def caption(canvas, text, box):
    """Gold caption centred in box=(x0, y0, x1, y1) with a soft shadow."""
    x0, y0, x1, y1 = box
    font = fit_font(text, (x1 - x0) * 0.92, int((y1 - y0) * 0.5))
    d = ImageDraw.Draw(canvas)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    sh = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((cx, cy + font.size * 0.06), text, font=font, fill=(0, 0, 0, 200), anchor='mm')
    canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(font.size * 0.08)))
    d.text((cx, cy), text, font=font, fill=GOLD, anchor='mm', stroke_width=max(1, font.size // 28), stroke_fill=GOLD_DARK)
    # small ornament under the text
    tw = font.getlength(text)
    ly = cy + font.size * 0.62
    for side in (-1, 1):
        xa = cx + side * (tw * 0.18)
        xb = cx + side * (tw * 0.02 + font.size * 0.3)
        d.line([(xa, ly), (xb, ly)], fill=GOLD_DARK, width=max(2, font.size // 22))
    r = font.size * 0.09
    d.polygon([(cx, ly - r), (cx + r, ly), (cx, ly + r), (cx - r, ly)], fill=GOLD)


def framed(shot, w):
    """Scale shot to width w, round its corners, add a gold border and drop shadow."""
    h = round(shot.height * w / shot.width)
    img = shot.convert('RGB').resize((w, h), Image.LANCZOS)
    rad = max(8, w // 60)
    border = max(4, w // 220)
    pad = border * 6
    out = Image.new('RGBA', (w + 2 * border + 2 * pad, h + 2 * border + 2 * pad), (0, 0, 0, 0))
    shadow = Image.new('RGBA', out.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((pad, pad + border * 2, pad + w + 2 * border, pad + h + 2 * border + border * 2), rad + border, fill=(0, 0, 0, 170))
    out.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(pad / 2.2)))
    ImageDraw.Draw(out).rounded_rectangle((pad, pad, pad + w + 2 * border, pad + h + 2 * border), rad + border, fill=GOLD)
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), rad, fill=255)
    out.paste(img, (pad + border, pad + border), mask)
    return out, pad


def save(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    rgb = img.convert('RGB')
    rgb.save(path, optimize=True)
    if os.path.getsize(path) > 7.5 * 1024 * 1024:
        os.remove(path)
        path = path[:-4] + '.jpg'
        rgb.save(path, quality=92)
    print(f'{os.path.relpath(path, ROOT)}  {rgb.size[0]}x{rgb.size[1]}  {os.path.getsize(path) // 1024} KB')


def load(size_dir, name):
    p = os.path.join(RAW, size_dir, f'{name}.png')
    if name == 'game':
        alt = os.path.join(RAW, size_dir, 'game2.png')
        # pick whichever capture is not a blank first-load frame
        if os.path.exists(alt):
            a, b = Image.open(p).convert('L'), Image.open(alt).convert('L')
            if (b.getextrema()[1] - b.getextrema()[0]) > (a.getextrema()[1] - a.getextrema()[0]):
                p = alt
    return Image.open(p)


def landscape_frame(size, shot, text):
    w, h = size
    canvas = background(size, shot).convert('RGBA')
    cap_h = int(h * 0.16)
    caption(canvas, text, (0, int(h * 0.015), w, cap_h))
    avail_w, avail_h = w * 0.9, h - cap_h - h * 0.045
    sw = int(min(avail_w, avail_h * shot.width / shot.height))
    frame, pad = framed(shot, sw)
    canvas.alpha_composite(frame, ((w - frame.width) // 2, cap_h + int((h - cap_h - frame.height + pad) / 2) - pad // 2))
    return canvas


def portrait_stack(size, shots, texts):
    """Two landscape screens stacked on a portrait canvas (foldable outer screen)."""
    w, h = size
    canvas = background(size, shots[0]).convert('RGBA')
    half = h / 2
    for i, (shot, text) in enumerate(zip(shots, texts)):
        y0 = int(i * half)
        cap_h = int(half * 0.2)
        caption(canvas, text, (0, y0 + int(half * 0.03), w, y0 + cap_h))
        sw = int(min(w * 0.9, (half - cap_h - half * 0.06) * shot.width / shot.height))
        frame, pad = framed(shot, sw)
        canvas.alpha_composite(frame, ((w - frame.width) // 2, y0 + cap_h - pad // 2))
    return canvas


def feature_graphic():
    w, h = 1024, 500
    canvas = radial((w, h), (160, 44, 32), (44, 9, 6)).convert('RGBA')
    board = Image.open(os.path.join(IMG, 'board-showcase.png')).convert('RGBA')
    s = 430 / board.height
    board = board.resize((int(board.width * s), 430), Image.LANCZOS).rotate(-6, expand=True, resample=Image.BICUBIC)
    shadow = Image.new('RGBA', board.size, (0, 0, 0, 0))
    shadow.putalpha(board.getchannel('A').point(lambda a: int(a * 0.6)))
    bx, by = w - board.width - 20, (h - board.height) // 2
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(14)), (bx + 10, by + 16))
    canvas.alpha_composite(board, (bx, by))
    dice = Image.open(os.path.join(IMG, 'dice-pair.png')).convert('RGBA')
    px = dice.load()
    for y in range(dice.height):
        for x in range(dice.width):
            r, g, b, a = px[x, y]
            if a and (r + g + b) / 3 < 70:
                px[x, y] = (r, g, b, int(a * max(0, ((r + g + b) / 3 - 30) / 40)))
    ds = 190 / dice.height
    dice = dice.resize((int(dice.width * ds), 190), Image.LANCZOS)
    canvas.alpha_composite(dice, (bx - dice.width // 2 + 10, h - dice.height - 18))
    d = ImageDraw.Draw(canvas)
    title = ImageFont.truetype(FONT, 104)
    tx, ty = 64, 150
    sh = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((tx + 3, ty + 6), 'Chausar', font=title, fill=(0, 0, 0, 190))
    canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6)))
    d.text((tx, ty), 'Chausar', font=title, fill=GOLD, stroke_width=3, stroke_fill=GOLD_DARK)
    sub = ImageFont.truetype(FONT_BODY, 30)
    d.text((tx + 4, ty + 140), 'The royal board game', font=sub, fill=CREAM)
    d.text((tx + 4, ty + 180), 'of ancient India', font=sub, fill=CREAM)
    small = ImageFont.truetype(FONT_BODY, 20)
    d.text((tx + 4, ty + 238), 'Offline  ·  No ads  ·  2–4 players', font=small, fill=GOLD)
    save(canvas, os.path.join(OUT, 'google-play', 'feature-graphic-1024x500.png'))


def main():
    only = sys.argv[2:] 
    if not only:
        feature_graphic()
    targets = [
        ('gp-phone', (1920, 1080), 'google-play/phone', ORDER),
        ('fold-1x1', (2160, 2160), 'google-play/foldable', ['game', 'home', 'modes']),
        ('fold-4x3', (2400, 1800), 'google-play/foldable', ['game', 'setup', 'guide']),
        ('ios-6.3', (2622, 1206), 'app-store/iphone-6.3', ORDER),
        ('ios-6.1', (2556, 1179), 'app-store/iphone-6.1', ORDER),
        ('ios-6.9', (2868, 1320), 'app-store/iphone-6.9', ORDER),
        ('ios-6.5', (2778, 1284), 'app-store/iphone-6.5', ORDER),
        ('ipad-13', (2752, 2064), 'app-store/ipad-13', ORDER),
    ]
    for src, size, dest, names in targets:
        if not os.path.isdir(os.path.join(RAW, src)) or (only and src not in only):
            continue
        tag = f'{size[0]}x{size[1]}'
        for i, name in enumerate(names, 1):
            img = landscape_frame(size, load(src, name), CAPTIONS[name])
            save(img, os.path.join(OUT, dest, f'{i:02d}-{name}-{tag}.png'))
    if only or not os.path.isdir(os.path.join(RAW, 'gp-phone')):
        return
    port = portrait_stack((1200, 1920), [load('gp-phone', 'game'), load('gp-phone', 'modes')], [CAPTIONS['game'], CAPTIONS['modes']])
    save(port, os.path.join(OUT, 'google-play/foldable', '07-folded-portrait-1200x1920.png'))


if __name__ == '__main__':
    main()
