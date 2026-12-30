"""Draws the soft shades and the passport paper as small pictures (needs: pip install pillow numpy).
Every different CSS gradient makes the graphics card compile something new the first time it is seen, which
shows as a stutter on small laptops. Pictures all go through the same path as the photos."""
import numpy as np
from PIL import Image
from pathlib import Path
out = Path(__file__).parent.parent / "public" / "fx"; out.mkdir(exist_ok=True)
def save(name, a): Image.fromarray(np.clip(a, 0, 255).round().astype("uint8"), "RGBA").save(out / f"{name}.webp", lossless=True, quality=100, method=6); print(name, (out / f"{name}.webp").stat().st_size)
# Dark foot under text on a photo.
y = np.linspace(0, 1, 256)[::-1]; al = np.interp(y, [0, .06, .38, .66, 1], [.88, .88, .55, 0, 0]); a = np.zeros((256, 4, 4)); a[..., :3] = (8, 12, 24); a[..., 3] = al[:, None] * 255; save("foot", a)
# Shadow on the floor.
Y, X = np.mgrid[-1:1:64j, -1:1:512j]; r = np.sqrt(X * X + Y * Y); a = np.zeros((64, 512, 4)); a[..., :3] = (12, 18, 34); a[..., 3] = np.clip(1 - r, 0, 1) * .34 * 255; save("floor", a)
# Security print of a passport page: thin rings.
W, H = 528, 744; Y, X = np.mgrid[0:H, 0:W]; r = np.hypot(X - W * .2, Y - H * 1.1) / 2; k = r % 9; line = np.clip(1 - np.abs(k - .5) / .75, 0, 1) * .11; a = np.zeros((H, W, 4)); a[..., :3] = np.array([241, 244, 236]) * (1 - line[..., None]) + np.array([23, 61, 51]) * line[..., None]; a[..., 3] = 255; Image.fromarray(a[..., :3].round().astype("uint8")).save(out / "page.webp", quality=82, method=6)
# Passport cover: light falls on the spine side.
x = np.linspace(0, 1, 256); c = np.stack([np.interp(x, [0, .12, .7, 1], v) for v in ([15, 29, 26, 20], [45, 74, 68, 56], [38, 62, 57, 48])], -1); Image.fromarray(np.repeat(c[None], 4, 0).round().astype("uint8")).save(out / "cover.webp", quality=95, method=6)
