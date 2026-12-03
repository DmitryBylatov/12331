from PIL import Image, ImageDraw, ImageFont
import math, os

S = 2048
BG = (185, 189, 191)
BG_LIGHT = (196, 200, 202)
DARK = (91, 97, 101)
DARK_2 = (104, 110, 114)
LIGHT = (243, 243, 242)

os.makedirs('assets', exist_ok=True)

def star_points(cx, cy, r):
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rad = r if i % 2 == 0 else r * 0.42
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
    return pts

def draw_logo(draw, scale=1.0, ox=0, oy=0):
    def p(x, y):
        return (ox + x * scale, oy + y * scale)
    def box(x1, y1, x2, y2):
        return [p(x1, y1), p(x2, y2)]

    # film reel
    cx, cy, r = 520, 970, 255
    draw.ellipse(box(cx - r, cy - r, cx + r, cy + r), fill=DARK)
    draw.ellipse(box(cx - r + 65, cy - r + 65, cx + r - 65, cy + r - 65), fill=BG)
    for i in range(7):
        a = 2 * math.pi * i / 7
        hx = cx + 145 * math.cos(a)
        hy = cy + 145 * math.sin(a)
        hr = 57
        draw.ellipse(box(hx - hr, hy - hr, hx + hr, hy + hr), fill=DARK)
    hub = 67
    draw.ellipse(box(cx - hub, cy - hub, cx + hub, cy + hub), fill=DARK)

    # clapperboard main body
    draw.rounded_rectangle(box(790, 860, 1635, 1320), radius=42 * scale, fill=DARK)

    # top clapper, slightly tilted
    top = [p(820, 735), p(1635, 815), p(1635, 900), p(820, 820)]
    draw.polygon(top, fill=DARK_2)
    # white stripes on the top
    for i in range(5):
        x1 = 900 + i * 135
        x2 = x1 + 52
        stripe = [p(x1, 748), p(x2, 752), p(x2 - 24, 892), p(x1 - 24, 888)]
        draw.polygon(stripe, fill=LIGHT)

    # main star
    draw.polygon(star_points(1212, 1010, 92), fill=LIGHT)
    # five small stars
    for i in range(5):
        draw.polygon(star_points(1110 + i * 78, 1202, 22), fill=LIGHT)

    # shelf line
    draw.rounded_rectangle(box(410, 1365, 1640, 1420), radius=26 * scale, fill=DARK)

    # wordmark
    font_path = 'C:/Windows/Fonts/arialbd.ttf'
    font = ImageFont.truetype(font_path, int(225 * scale))
    draw.text(p(1024, 1645), 'ПОЛКА', font=font, fill=DARK, anchor='mm')

# Full legacy icon: full-bleed light gray
im = Image.new('RGB', (S, S), BG_LIGHT)
d = ImageDraw.Draw(im)
# subtle vertical gradient
for y in range(S):
    t = y / (S - 1)
    c = tuple(int(BG_LIGHT[i] * (1 - t) + BG[i] * t) for i in range(3))
    d.line([(0, y), (S, y)], fill=c)
draw_logo(d, 0.94, 60, 18)
im.resize((1024, 1024), Image.LANCZOS).save('assets/icon.png')
im.resize((1024, 1024), Image.LANCZOS).save('assets/icon-only.png')

# Adaptive foreground: transparent, content inside the safe zone
fg = Image.new('RGBA', (S, S), (0, 0, 0, 0))
fd = ImageDraw.Draw(fg)
draw_logo(fd, 0.70, 307, 320)
fg.resize((1024, 1024), Image.LANCZOS).save('assets/icon-foreground.png')

# Background for adaptive icon
bg = Image.new('RGB', (S, S), BG)
bd = ImageDraw.Draw(bg)
for y in range(S):
    t = y / (S - 1)
    c = tuple(int(BG_LIGHT[i] * (1 - t) + BG[i] * t) for i in range(3))
    bd.line([(0, y), (S, y)], fill=c)
bg.resize((1024, 1024), Image.LANCZOS).save('assets/icon-background.png')

# Splash: dark canvas with the icon centered
sp = Image.new('RGB', (2732, 2732), (10, 11, 13))
icon = Image.open('assets/icon.png').convert('RGB').resize((920, 920), Image.LANCZOS)
sp.paste(icon, ((2732 - 920) // 2, (2732 - 920) // 2))
sp.save('assets/splash.png')

print('assets written')
