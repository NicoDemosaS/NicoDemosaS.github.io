# Gera as imagens pontilhadas (dither) do hero e das capas.
# Uso: pip install pillow numpy && python3 scripts/gen-art.py  (rodar na raiz do projeto)
# Pra capa nova: copie uma função cover_* , desenhe com PIL em tons de cinza e passe por dither().
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BG = (15, 14, 21); FG = (226, 224, 232)
B8 = np.array([[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],
               [3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]])/64.0

def dither(gray, px=3):
    """gray: L image 0..255 -> tinted ordered-dither RGB, pixel size px"""
    w, h = gray.size
    small = (np.asarray(gray.resize((w//px, h//px), Image.LANCZOS), dtype=np.float32)/255.0)**1.5
    sh, sw = small.shape
    th = np.tile(B8, (sh//8+1, sw//8+1))[:sh, :sw]
    m = small > th
    out = np.zeros((sh, sw, 3), np.uint8); out[:] = BG; out[m] = FG
    return Image.fromarray(out).resize((w, h), Image.NEAREST)

def glow(d, w, h, cx, cy, r, amt):
    y, x = np.ogrid[:h, :w]
    return np.clip(amt*np.exp(-(((x-cx)**2+(y-cy)**2)/(2*r*r))), 0, 255)

def font(sz):
    for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"]:
        try: return ImageFont.truetype(f, sz)
        except: pass
    return ImageFont.load_default()

# ---------- HERO: rede de nós + ondas + grade em perspectiva ----------
def hero(W=1800, H=900):
    random.seed(7)
    base = np.zeros((H, W), np.float32)
    base += glow(None, W, H, W*0.5, H*0.6, 520, 40)
    img = Image.fromarray(base.astype(np.uint8)); d = ImageDraw.Draw(img)
    # grade em perspectiva no chão
    hz = int(H*0.62)
    for i in range(-30, 31):
        x0 = W/2 + i*28; x1 = W/2 + i*260
        d.line([(x0, hz), (x1, H)], fill=120, width=3)
    y = hz; step = 6
    while y < H:
        d.line([(0, y), (W, y)], fill=110, width=3); step *= 1.28; y += int(step)
    # ondas de sinal saindo do centro
    cx, cy = W//2, int(H*0.55)
    for k in range(1, 9):
        r = 70*k
        d.arc([cx-r, cy-r, cx+r, cy+r], 200, 340, fill=230-k*18, width=7)
    # nós de rede
    nodes = [(random.randint(60, W-60), random.randint(40, hz-40)) for _ in range(46)]
    for i, (x, y) in enumerate(nodes):
        for (x2, y2) in nodes[i+1:]:
            if math.hypot(x-x2, y-y2) < 210: d.line([(x, y), (x2, y2)], fill=130, width=3)
    for (x, y) in nodes:
        r = random.choice([6, 8, 10]); d.ellipse([x-r, y-r, x+r, y+r], fill=245)
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    # escurece o centro pra dar leitura ao título
    a = np.asarray(img, np.float32)
    a *= 1 - 0.7*np.exp(-(((np.arange(W)[None,:]-W/2)**2)/(2*380**2) + ((np.arange(H)[:,None]-H*0.42)**2)/(2*150**2)))
    return dither(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), 3)

# ---------- capa: lab Wi-Fi (roteador + ondas + celular) ----------
def cover_wifi(W=1200, H=750):
    base = glow(None, W, H, W*0.45, H*0.55, 380, 55)
    img = Image.fromarray(base.astype(np.uint8)); d = ImageDraw.Draw(img)
    rx, ry = 430, 470
    # roteador
    d.rounded_rectangle([rx-170, ry, rx+170, ry+95], 18, fill=200)
    for i in range(6): d.ellipse([rx-120+i*42, ry+40, rx-104+i*42, ry+56], fill=40)
    for ax in (rx-120, rx+120):
        d.line([(ax, ry), (ax+(-30 if ax < rx else 30), ry-190)], fill=210, width=14)
    # ondas
    for k in range(1, 6):
        r = 85*k
        d.arc([rx-r, ry-60-r, rx+r, ry-60+r], 215, 325, fill=235-k*28, width=12)
    # celular
    px, py = 930, 300
    d.rounded_rectangle([px-80, py, px+80, py+300], 22, fill=190)
    d.rounded_rectangle([px-66, py+22, px+66, py+270], 10, fill=45)
    for j in range(6): d.rectangle([px-48, py+60+j*30, px+(30 if j % 2 else 48), py+72+j*30], fill=150)
    d.ellipse([px-10, py+276, px+10, py+292], fill=90)
    # linhas pontilhadas entre os dois
    for t in range(0, 30):
        x = rx+190 + t*11; yy = ry-40 - t*5
        if t % 2 == 0: d.rectangle([x, yy, x+6, yy+6], fill=160)
    # chão
    for y in range(ry+130, H, 18): d.line([(0, y), (W, y)], fill=35, width=2)
    return dither(img.filter(ImageFilter.GaussianBlur(0.8)), 3)

# ---------- capa: por que esse blog (terminal) ----------
def cover_intro(W=1200, H=750):
    base = glow(None, W, H, W*0.5, H*0.5, 420, 55)
    img = Image.fromarray(base.astype(np.uint8)); d = ImageDraw.Draw(img)
    x0, y0, x1, y1 = 230, 150, 970, 600
    d.rounded_rectangle([x0+18, y0+18, x1+18, y1+18], 20, fill=25)
    d.rounded_rectangle([x0, y0, x1, y1], 20, fill=200)
    d.rounded_rectangle([x0+14, y0+56, x1-14, y1-14], 10, fill=30)
    for i, c in enumerate((120, 150, 180)): d.ellipse([x0+24+i*32, y0+20, x0+44+i*32, y0+40], fill=c)
    f = font(44); fs = font(34)
    d.text((x0+44, y0+96), "$ whoami", font=f, fill=230)
    d.text((x0+44, y0+166), "nicolas", font=fs, fill=200)
    d.text((x0+44, y0+226), "$ cat posts/*.md", font=f, fill=230)
    for j, wdt in enumerate((520, 430, 560, 300)):
        d.rectangle([x0+44, y0+300+j*30, x0+44+wdt, y0+312+j*30], fill=110)
    d.rectangle([x0+44, y1-70, x0+70, y1-34], fill=240)
    return dither(img.filter(ImageFilter.GaussianBlur(0.5)), 3)

# ---------- capa: OSINT Instagram (3 alvos + pessoas em comum) ----------
def cover_osint(W=1200, H=750):
    random.seed(13)
    base = glow(None, W, H, W*0.5, H*0.52, 400, 50)
    img = Image.fromarray(base.astype(np.uint8)); d = ImageDraw.Draw(img)
    alvos = [(250, 400), (950, 190), (950, 610)]
    cx, cy = 640, 400
    # pessoas ligadas a um ou dois alvos
    for _ in range(70):
        a = random.choice(alvos)
        x = random.uniform(330, 860); y = random.uniform(90, H-90)
        if math.hypot(x-cx, y-cy) < 120: continue
        d.line([a, (x, y)], fill=70, width=2)
        if random.random() < 0.3: d.line([random.choice(alvos), (x, y)], fill=60, width=2)
        r = random.choice([6, 7, 9]); d.ellipse([x-r, y-r, x+r, y+r], fill=150)
    # pontes: ligadas aos três
    for k in range(5):
        ang = k*2*math.pi/5
        x = cx + 55*math.cos(ang); y = cy + 55*math.sin(ang)
        for a in alvos: d.line([a, (x, y)], fill=200, width=4)
        d.ellipse([x-14, y-14, x+14, y+14], fill=245)
    # alvos
    for (x, y) in alvos:
        d.ellipse([x-62, y-62, x+62, y+62], fill=90)
        d.ellipse([x-46, y-46, x+46, y+46], fill=250)
    return dither(img.filter(ImageFilter.GaussianBlur(0.6)), 3)

hero().save("public/hero.png")
cover_wifi().save("public/covers/lab-wifi.png")
cover_intro().save("public/covers/intro.png")
cover_osint().save("public/covers/osint-instagram.png")
print("ok")
