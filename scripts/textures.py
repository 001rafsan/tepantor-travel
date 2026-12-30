"""Earth and cloud textures for the 3D scenes. Run: python scripts/textures.py <folder with bm.jpg, spec.jpg, clouds.png, topo.png>"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src = sys.argv[1]
# Earth: brighter, calmer water, so it sits on a white page.
a = np.asarray(Image.open(src + '/bm.jpg').convert('RGB').resize((3072, 1536), Image.LANCZOS)).astype(np.float32) / 255
r, g, b = a[..., 0], a[..., 1], a[..., 2]; lum = a.mean(2, keepdims=True)
water = np.asarray(Image.open(src + '/spec.jpg').convert('L').resize((3072, 1536), Image.LANCZOS)).astype(np.float32)[..., None] / 255
water = np.clip((water - .25) * 2, 0, 1); deep = np.clip(lum * 2.1, 0, 1)
sea = np.array([.20, .47, .74]) * (1 - deep) + np.array([.50, .76, .93]) * deep; land = np.clip((a ** .78) * 1.16, 0, 1); land = land * .86 + land.mean(2, keepdims=True) * .14
out = np.clip(land * (1 - water) + np.clip(sea, 0, 1) * water, 0, 1)
Image.fromarray((out * 255).astype(np.uint8)).save('public/tex/earth.webp', quality=80, method=5)
Image.fromarray((255 - water[..., 0] * 255).astype(np.uint8)).resize((1024, 512)).save('public/tex/earth-rough.webp', quality=60)
Image.open(src + '/topo.png').convert('L').resize((1536, 768)).save('public/tex/earth-bump.webp', quality=70)
k = np.asarray(Image.open(src + '/clouds.png').convert('RGBA')).astype(np.float32)
Image.fromarray((nd.gaussian_filter(k[..., 3], .8)).astype(np.uint8)).resize((2048, 1024), Image.BICUBIC).save('public/tex/earth-clouds.webp', quality=70)
# Clouds: layered noise inside a soft lumpy outline, lit from the upper right.
def noise(h, w, seed, octs=7, base=3):
    rng = np.random.default_rng(seed); o = np.zeros((h, w), np.float32); amp = 1.
    for k in range(octs):
        n = base * 2 ** k; g = rng.random((n + 3, n * w // h + 3)).astype(np.float32)
        z = nd.zoom(g, (h / n, h / n), order=3)[:h, :w]; o += amp * z; amp *= .52
    return (o - o.min()) / (o.max() - o.min())
sheet = Image.new('RGBA', (1024, 1024))
for i in range(4):
    H, W = 256, 512; y, x = np.mgrid[0:H, 0:W]; rng = np.random.default_rng(i + 5); body = np.zeros((H, W), np.float32)
    for _ in range(13):
        cx, rad = rng.uniform(.2, .8) * W, rng.uniform(.13, .30) * H; cy = H * .66 - rng.uniform(.0, .2) * H * (1 - abs(cx / W - .5) * 2)
        body = np.maximum(body, np.clip(1 - np.hypot((x - cx) / (rad * 1.55), (y - cy) / rad), 0, 1) ** .7)
    n = noise(H, W, i + 20); d = np.clip(nd.gaussian_filter(body, 5) * 1.5 - (1 - n) * .85, 0, 1); d *= np.clip((np.minimum(np.minimum(x, W - x) / 70, np.minimum(y, H - y) / 34)), 0, 1)
    alpha = np.clip(d * 1.9, 0, 1) ** .9
    light = np.clip(.5 + (nd.shift(nd.gaussian_filter(d, 6), (9, -12), mode='nearest') - nd.gaussian_filter(d, 6)) * -3.2 + (1 - y / H) * .35, 0, 1)
    c = np.array([176, 194, 216]) * (1 - light[..., None]) + np.array([255, 255, 255]) * light[..., None]
    sheet.paste(Image.fromarray(np.dstack([c, alpha * 255]).astype(np.uint8), 'RGBA'), ((i % 2) * 512, (i // 2) * 256))
sheet = sheet.crop((0, 0, 1024, 512)); sheet.save('public/tex/puffs.webp', quality=80)
bg = Image.new('RGB', (1024, 512), (70, 125, 180)); bg.paste(sheet, mask=sheet.split()[3])
e = Image.fromarray((out * 255).astype(np.uint8)).resize((1024, 512)); s = Image.new('RGB', (1024, 1024)); s.paste(bg); s.paste(e, (0, 512)); s.save(sys.argv[2], quality=80)
f = np.asarray(Image.open('public/photos/hero-1600.webp').convert('RGB')); print('sky', [('#%02x%02x%02x' % tuple(int(v) for v in f[int(q * f.shape[0]), 900:1500].mean(0))) for q in (.01, .08, .16, .24, .3)])
