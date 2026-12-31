"""Écran-titre : à partir de l'image lampe allumée, fabrique titre-lampe.webp et titre-nuit.webp (même image, lampe éteinte).
Usage : python3 outils/titre_nuit.py image.jpg"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
im = Image.open(sys.argv[1]).convert('RGB').resize((1792, 768), Image.LANCZOS); a = np.asarray(im).astype(float) / 255; k = 1.2
def soft(draw, r):
    m = Image.new('L', im.size, 0); draw(ImageDraw.Draw(m)); return np.asarray(m.filter(ImageFilter.GaussianBlur(r))).astype(float) / 255
P = lambda *p: [(x * k, y * k) for x, y in p]
glow = soft(lambda d: d.ellipse(P((330, 190), (590, 440)), fill=255), 60)                      # brume derrière le spéléologue : elle reste
beam = soft(lambda d: d.polygon(P((478, 280), (490, 272), (800, 372), (900, 440), (700, 430)), fill=255), 9)
corps = soft(lambda d: d.polygon(P((463, 293), (460.5, 287), (460.3, 283), (462, 279), (465.5, 276), (469, 274.7), (473, 275.3), (476, 277.5), (480, 277.6), (482.5, 279.5), (482, 283.5), (479, 285.5), (478.5, 290), (477, 295), (475.5, 298), (478, 301), (482, 306), (485, 316), (486, 330), (452, 330), (452, 305), (458, 298), (463, 297)), fill=255), .9)   # tête, casque et lampe éteinte
flame = soft(lambda d: d.ellipse(P((452, 252), (512, 312)), fill=255), 9)
b = np.asarray(im.filter(ImageFilter.GaussianBlur(26))).astype(float) / 255
g = .30 + .50 * glow
base = a * g[..., None]
haze = np.clip(b.mean(2), 0, 1)
halo = soft(lambda d: d.ellipse(P((420, 222), (560, 362)), fill=255), 40)[..., None]
fill = np.stack([haze * .30, haze * .145, haze * .055], 2) * (.62 + .7 * glow[..., None]) * (1 - halo) + np.array([.235, .125, .06]) * halo       # le faisceau laisse place à la brume
w = np.clip(beam * 1.0 + flame * .55, 0, 1)[..., None]
sil = np.clip((.16 - a.mean(2)) / .08, 0, 1) * soft(lambda d: d.rectangle(P((438, 268), (494, 422)), fill=255), 2)   # la silhouette n'est pas touchée
w = w * (1 - sil[..., None]); base = base * (1 - w) + (fill * .85 + base * .15) * w
base = base * (1 - corps[..., None]) + np.array([.026, .014, .008]) * corps[..., None]
lum = base.mean(2, keepdims=True); base = np.where(lum > .16, base * (.16 + (lum - .16) * .35) / np.maximum(lum, 1e-6), base)
im.save('until-dark/art/titre-lampe.webp', quality=84, method=6)
Image.fromarray((np.clip(base, 0, 1) * 255 + np.random.rand(*a.shape) * .8).astype('uint8')).save('until-dark/art/titre-nuit.webp', quality=80, method=6)
