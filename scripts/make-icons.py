# Builds the site's icons from docs/assets/logo-source.png: the tab icons
# and touch icon with a soft blue glow built in, and the plain header logo,
# which gets its glow from CSS. Run it from the repository root with
# `python3 -I scripts/make-icons.py` (it needs Pillow).

import sys
from PIL import Image, ImageFilter, ImageChops
src = Image.open("docs/assets/logo-source.png").convert("RGBA")
a = src.getchannel("A").point(lambda v: 255 if v > 24 else 0)
src.putalpha(ImageChops.multiply(src.getchannel("A"), a))
src = src.crop(src.getbbox())
w, h = src.size; side = max(w, h)
def canvas(pad, glow, bg=None):
    S = int(side * (1 + 2 * pad))
    base = Image.new("RGBA", (S, S), bg or (0, 0, 0, 0))
    off = ((S - w) // 2, (S - h) // 2)
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0)); layer.paste(src, off, src)
    if glow:
        halo = Image.new("RGBA", (S, S), (64, 150, 255, 0))
        halo.putalpha(layer.getchannel("A").filter(ImageFilter.GaussianBlur(side * 0.07)).point(lambda v: int(v * 0.75)))
        base = Image.alpha_composite(base, halo)
        shadow = Image.new("RGBA", (S, S), (8, 30, 80, 0))
        shadow.putalpha(layer.getchannel("A").filter(ImageFilter.GaussianBlur(side * 0.025)).point(lambda v: int(v * 0.5)))
        base = Image.alpha_composite(base, ImageChops.offset(shadow, 0, int(side * 0.03)))
    return Image.alpha_composite(base, layer)
out = "public"
fav = canvas(0.12, True)
for n in (32, 64, 192): fav.resize((n, n), Image.LANCZOS).save(f"{out}/favicon-{n}.png", optimize=True)
canvas(0.16, True, (11, 18, 32, 255)).resize((180, 180), Image.LANCZOS).convert("RGB").save(f"{out}/apple-touch-icon.png", optimize=True)
canvas(0.02, False).resize((112, 112), Image.LANCZOS).save(f"{out}/logo.png", optimize=True)
