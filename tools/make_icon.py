from PIL import Image, ImageDraw, ImageFilter
import os
import glob

ROOT = os.getcwd()
SRC = os.path.join(ROOT, 'assets', 'icon-source-0.png')
RES = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'res')

src = Image.open(SRC).convert('RGBA')

# Fill the transparent rounded corners with a blurred, slightly zoomed copy.
big = src.resize((1400, 1400), Image.LANCZOS)
flat = Image.new('RGBA', big.size, (177, 104, 61, 255))
flat.alpha_composite(big)
left = (1400 - 1024) // 2
bg = flat.crop((left, left, left + 1024, left + 1024)).filter(ImageFilter.GaussianBlur(38))
art = src.resize((1024, 1024), Image.LANCZOS)
icon = bg.copy()
icon.alpha_composite(art, (0, 0))
icon = icon.convert('RGB')


def rounded(image, radius_ratio=0.22):
    size = image.size[0]
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=int(size * radius_ratio), fill=255)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(image, (0, 0), mask)
    return out


def circle(image):
    size = image.size[0]
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(image, (0, 0), mask)
    return out


os.makedirs('assets', exist_ok=True)
icon.save(os.path.join('assets', 'icon.png'))
icon.save(os.path.join('assets', 'icon-only.png'))
icon.save(os.path.join('assets', 'icon-foreground.png'))
Image.new('RGB', (1024, 1024), (177, 104, 61)).save(os.path.join('assets', 'icon-background.png'))

# Adaptive icon: full-bleed art, solid matching background.
for density, size in {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}.items():
    d = os.path.join(RES, f'mipmap-{density}')
    os.makedirs(d, exist_ok=True)
    icon.resize((size, size), Image.LANCZOS).save(os.path.join(d, 'ic_launcher_foreground.png'))

# Legacy launcher icons and round icons.
for density, size in {'ldpi': 36, 'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    d = os.path.join(RES, f'mipmap-{density}')
    if not os.path.isdir(d):
        continue
    icon.resize((size, size), Image.LANCZOS).save(os.path.join(d, 'ic_launcher.png'))
    circle(icon.resize((size, size), Image.LANCZOS)).save(os.path.join(d, 'ic_launcher_round.png'))

adaptive = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
'''
for name in ('ic_launcher.xml', 'ic_launcher_round.xml'):
    with open(os.path.join(RES, 'mipmap-anydpi-v26', name), 'w', encoding='utf-8') as fh:
        fh.write(adaptive)

with open(os.path.join(RES, 'values', 'ic_launcher_background.xml'), 'w', encoding='utf-8') as fh:
    fh.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#B1683D</color>\n</resources>\n')

# Splash screens: dark canvas with the rounded icon centered.
splash = Image.new('RGB', (2732, 2732), (10, 11, 13))
splash_icon = rounded(icon, 0.22).resize((920, 920), Image.LANCZOS)
splash.paste(splash_icon, ((2732 - 920) // 2, (2732 - 920) // 2), splash_icon)
splash.save(os.path.join('assets', 'splash.png'))

for path in glob.glob(os.path.join(RES, 'drawable*', 'splash.png')):
    w, h = Image.open(path).size
    canvas = Image.new('RGB', (w, h), (10, 11, 13))
    edge = max(120, int(min(w, h) * 0.34))
    art = rounded(icon, 0.22).resize((edge, edge), Image.LANCZOS)
    canvas.paste(art, ((w - edge) // 2, (h - edge) // 2), art)
    canvas.save(path)

print('icon and splash assets written')
