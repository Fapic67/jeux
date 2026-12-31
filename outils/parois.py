"""Découpe les deux parois peintes sur outils/gabarit-parois-iso.png : python3 outils/parois.py image.jpg
Écrit until-dark/art/wall-high.webp (bord haut gauche) et wall-low.webp (bord bas gauche), 640 px de large pour une dalle de 1000 px (repères dans shape.js)."""
import sys
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
im = np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((1200, 900), Image.LANCZOS)).astype(float)
m = np.minimum(im[..., 0], im[..., 2]) - im[..., 1]; a = 1 - np.clip((m / 255 - .08) / .72, 0, 1)
rgb = np.clip((im - (1 - a[..., None]) * np.array([255, 0, 255])) / np.maximum(a[..., None], .05), 0, 255)
ex = np.maximum(0, np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] - 6); rgb[..., 0] -= ex; rgb[..., 2] -= ex
al = Image.fromarray((a * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6))
o = Image.fromarray(rgb.clip(0, 255).astype('uint8')).convert('RGBA'); o.putalpha(al)
for n, box, lum in (('high', (40, 40, 680, 550), .86), ('low', (500, 460, 1140, 860), .74)):   # assombries : le sol reste le plus clair
    p = o.crop(box); q = p.getchannel('A'); p = ImageEnhance.Brightness(p.convert('RGB')).enhance(lum).convert('RGBA'); p.putalpha(q)
    p.save(f'until-dark/art/wall-{n}.webp', quality=86, method=6)
