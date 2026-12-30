"""Cuts the sky out of the hero photo so the 3D plane can fly behind the mountain.
Run: python scripts/hero.py   (needs numpy, scipy, pillow)"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
im = Image.open('public/photos/hero-2560.webp').convert('RGB'); a = np.asarray(im).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
h, w = r.shape; yy = np.arange(h)[:, None]
# The sky is smooth, so in each column the ridge is the first place where the picture stops matching the sky just above it.
v = nd.gaussian_filter(a, (1.0, 1.0, 0)); k = 26
c = np.cumsum(np.vstack([np.zeros((1, w, 3), np.float32), v]), 0)
mean = np.zeros_like(v); mean[k:] = (c[k:h] - c[:h - k]) / k
diff = np.abs(v - mean).sum(2); diff[:k] = 0
hit = nd.uniform_filter1d((diff > 26).astype(np.float32), 7, axis=0, origin=-3) > .7
ridge = np.where(hit.any(0), hit.argmax(0), h).astype(np.float32)
med = nd.median_filter(ridge, 41); bad = np.abs(ridge - med) > 60; ridge[bad] = med[bad]; ridge = nd.median_filter(ridge, 3) - 1
sky = yy < ridge[None, :]
m = nd.gaussian_filter((~sky).astype(np.float32), 1.0); m = np.clip((m - .3) / .6, 0, 1)
print('sky share', sky.mean(), 'lowest sky row', np.where(sky.any(1))[0].max() / h)
col = [np.argmax(m[:, x] > .5) / h for x in range(0, w, w // 24)]; print('ridge', [round(c, 2) for c in col])
out = Image.fromarray(np.dstack([a, m * 255]).astype(np.uint8), 'RGBA'); out.save('public/photos/hero-front-2560.webp', quality=74, method=5); out.resize((1600, round(1600 * h / w))).save('public/photos/hero-front-1600.webp', quality=74, method=5)
t = Image.new('RGB', im.size, (255, 0, 160)); t.paste(out, mask=out.split()[3]); s = Image.new('RGB', (1500, 510)); s.paste(im.resize((745, 497))); s.paste(t.resize((745, 497)), (752, 0)); import sys; s.save(sys.argv[1], quality=80)
