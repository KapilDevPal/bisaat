"""
Builds the app icons from the sliced artwork (run scripts/slice-assets.py first).

    python3 scripts/make-icons.py

Writes assets/icon.png (1024, iOS + default), the Android adaptive layers
(android-icon-foreground/background/monochrome.png), assets/favicon.png and
store-assets/google-play/icon-512.png. The design is the painted board with a pair of
long dice in front of it, on a maroon field.
"""
import os

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..')
IMAGES = os.path.join(ROOT, 'assets', 'images')
OUT = os.path.join(ROOT, 'assets')
STORE = os.path.join(ROOT, 'store-assets', 'google-play')

MAROON_IN, MAROON_OUT = (150, 38, 30), (52, 10, 8)
GOLD, GOLD_DARK, GOLD_LIGHT = (226, 174, 72), (150, 98, 30), (255, 226, 150)
IVORY = (247, 234, 201)
ARMS = {'top': (245, 194, 27), 'right': (52, 168, 58), 'bottom': (226, 50, 43), 'left': (31, 99, 216)}


def radial(size, inner, outer):
    """A radial gradient, light in the middle."""
    small = Image.new('RGB', (256, 256))
    px = small.load()
    for y in range(256):
        for x in range(256):
            d = min(1.0, (((x - 128) ** 2 + (y - 110) ** 2) ** 0.5) / 180)
            px[x, y] = tuple(int(inner[i] + (outer[i] - inner[i]) * d) for i in range(3))
    return small.resize((size, size), Image.BICUBIC)


def cross_layer(size, scale):
    """The cross with gold rim, ivory arms, coloured home strips and the medallion, transparent around it."""
    s = size
    layer = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    c = s / 2
    arm = s * 0.25 * scale  # arm thickness
    reach = s * 0.40 * scale  # centre to arm tip
    r = arm * 0.28

    def arms(pad, fill):
        d.rounded_rectangle((c - arm / 2 - pad, c - reach - pad, c + arm / 2 + pad, c + reach + pad), radius=r + pad, fill=fill)
        d.rounded_rectangle((c - reach - pad, c - arm / 2 - pad, c + reach + pad, c + arm / 2 + pad), radius=r + pad, fill=fill)

    # Soft shadow under the cross.
    shadow = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    pad = s * 0.022
    sd.rounded_rectangle((c - arm / 2 - pad, c - reach - pad + s * 0.02, c + arm / 2 + pad, c + reach + pad + s * 0.02), radius=r, fill=(0, 0, 0, 150))
    sd.rounded_rectangle((c - reach - pad, c - arm / 2 - pad + s * 0.02, c + reach + pad, c + arm / 2 + pad + s * 0.02), radius=r, fill=(0, 0, 0, 150))
    layer.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(s * 0.02)))

    arms(s * 0.022, GOLD_DARK + (255,))
    arms(s * 0.014, GOLD + (255,))
    arms(0, IVORY + (255,))

    # Coloured strips down the middle of each arm.
    w = arm * 0.3
    inner = arm * 0.62
    tip = reach - arm * 0.22
    d.rounded_rectangle((c - w / 2, c - tip, c + w / 2, c - inner), radius=w / 3, fill=ARMS['top'])
    d.rounded_rectangle((c - w / 2, c + inner, c + w / 2, c + tip), radius=w / 3, fill=ARMS['bottom'])
    d.rounded_rectangle((c + inner, c - w / 2, c + tip, c + w / 2), radius=w / 3, fill=ARMS['right'])
    d.rounded_rectangle((c - tip, c - w / 2, c - inner, c + w / 2), radius=w / 3, fill=ARMS['left'])

    # Lotus medallion in a gold ring.
    m = arm * 1.02
    d.ellipse((c - m / 2 - s * 0.012, c - m / 2 - s * 0.012, c + m / 2 + s * 0.012, c + m / 2 + s * 0.012), fill=GOLD_LIGHT)
    d.ellipse((c - m / 2 - s * 0.005, c - m / 2 - s * 0.005, c + m / 2 + s * 0.005, c + m / 2 + s * 0.005), fill=GOLD_DARK)
    med = Image.open(os.path.join(IMAGES, 'board-medallion.png')).convert('RGBA').resize((int(m), int(m)), Image.LANCZOS)
    layer.alpha_composite(med, (int(c - m / 2), int(c - m / 2)))
    return layer


def board_and_dice(size, scale):
    """The painted board, tilted a little, with the painted dice resting on its lower-right corner."""
    layer = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    board = Image.open(os.path.join(IMAGES, 'board-showcase.png')).convert('RGBA')
    bw = int(size * 0.80 * scale)
    board = board.resize((bw, int(bw * board.height / board.width)), Image.LANCZOS).rotate(-8, Image.BICUBIC, expand=True)
    bx = (size - board.width) // 2 - int(size * 0.05 * scale)
    by = (size - board.height) // 2 - int(size * 0.06 * scale)
    shadow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    shadow.paste((0, 0, 0, 170), (bx + int(size * 0.02), by + int(size * 0.035)), board.getchannel('A'))
    layer.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(size * 0.025)))
    layer.alpha_composite(board, (bx, by))

    dice = Image.open(os.path.join(IMAGES, 'dice-pair.png')).convert('RGBA')
    # The cut-out carries a dark painted shadow; drop it (we cast our own).
    px = dice.load()
    for y in range(dice.height):
        for x in range(dice.width):
            r, g, b, a = px[x, y]
            lum = 0.3 * r + 0.59 * g + 0.11 * b
            if lum < 70:
                px[x, y] = (r, g, b, int(a * max(0, lum - 40) / 30))
    dh = int(size * 0.52 * scale)
    dice = dice.resize((int(dh * dice.width / dice.height), dh), Image.LANCZOS)
    dx = size // 2 + int(size * 0.40 * scale) - dice.width
    dy = size // 2 + int(size * 0.44 * scale) - dice.height
    shadow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    shadow.paste((0, 0, 0, 190), (dx + int(size * 0.015), dy + int(size * 0.025)), dice.getchannel('A'))
    layer.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(size * 0.018)))
    layer.alpha_composite(dice, (dx, dy))
    return layer


def icon(size=1024):
    base = radial(size, MAROON_IN, MAROON_OUT).convert('RGBA')
    base.alpha_composite(board_and_dice(size, 1.0))
    return base.convert('RGB')


os.makedirs(STORE, exist_ok=True)
big = icon(1024)
big.save(os.path.join(OUT, 'icon.png'))
big.resize((512, 512), Image.LANCZOS).save(os.path.join(STORE, 'icon-512.png'), optimize=True)
big.resize((48, 48), Image.LANCZOS).save(os.path.join(OUT, 'favicon.png'))

# Android adaptive icon: the launcher masks to a circle/squircle and only the middle 66% is
# always visible, so the foreground is drawn smaller on a transparent layer.
fg = board_and_dice(1024, 0.74)
fg.save(os.path.join(OUT, 'android-icon-foreground.png'))
radial(1024, MAROON_IN, MAROON_OUT).save(os.path.join(OUT, 'android-icon-background.png'))
alpha = fg.getchannel('A').point(lambda a: 255 if a > 200 else 0)
mono = Image.new('RGBA', fg.size, (255, 255, 255, 0))
mono.putalpha(ImageChops.multiply(alpha, Image.new('L', fg.size, 255)))
mono.save(os.path.join(OUT, 'android-icon-monochrome.png'))

for f in ['icon.png', 'android-icon-foreground.png', 'android-icon-background.png', 'android-icon-monochrome.png', 'favicon.png']:
    print(f, Image.open(os.path.join(OUT, f)).size)
print('store icon-512.png', os.path.getsize(os.path.join(STORE, 'icon-512.png')) // 1024, 'KB')
