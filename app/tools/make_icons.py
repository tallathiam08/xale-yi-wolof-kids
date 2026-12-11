"""Génère l'icône de l'appli « Apprendre le wolof » (iPhone, Android, web) dans assets/.
Usage : python3 tools/make_icons.py  (depuis le dossier app/)
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
A = ROOT / "assets"
FONT = ROOT / "node_modules/@expo-google-fonts/fraunces/700Bold/Fraunces_700Bold.ttf"

NIGHT = (14, 13, 11)
SAFFRON = (216, 180, 106)
TERRA = (138, 106, 52)
SAND = (14, 13, 11)


def wax(img, x0, y0, width, h):
    """Bande de triangles façon wax (coupée net à la largeur voulue)."""
    band = Image.new("RGBA", (width, h), SAFFRON + (255,))
    d = ImageDraw.Draw(band)
    w = h * 2
    i = 0
    while i * w < width:
        x = i * w
        d.polygon([(x, h), (x + h, 0), (x + w, h)], fill=TERRA)
        r = h * 0.14
        d.ellipse([x + h - r, h * 0.7 - r, x + h + r, h * 0.7 + r], fill=SAND)
        i += 1
    m = Image.new("L", (width, h), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, width, h], radius=h // 3, fill=255)
    img.paste(band, (x0, y0), m)


def mark(size, bg=True, color=SAFFRON, band=True):
    """Le logo : « Wo » en grand + bande wax."""
    img = Image.new("RGBA", (size, size), NIGHT + (255,) if bg else (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    font = ImageFont.truetype(str(FONT), int(size * 0.46))
    text = "Wo"
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (size - tw) / 2 - bbox[0]
    y = (size - th) / 2 - bbox[1] - size * 0.07
    d.text((x, y), text, font=font, fill=color)
    if band:
        bh = int(size * 0.07)
        wax(img, int(size * 0.22), int(size * 0.76), int(bh * 2 * 4), bh)
    return img


def rounded_mask(img, radius):
    m = Image.new("L", img.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, img.size[0], img.size[1]], radius=radius, fill=255)
    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    out.paste(img, (0, 0), m)
    return out


# iOS / général : carré plein (Apple arrondit lui-même)
mark(1024).convert("RGB").save(A / "icon.png")

# Android adaptatif : premier plan transparent, contenu dans la zone sûre (66 %)
fg = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
inner = mark(680, bg=False)
fg.paste(inner, (172, 172), inner)
fg.save(A / "android-icon-foreground.png")
Image.new("RGB", (1024, 1024), NIGHT).save(A / "android-icon-background.png")
mono = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
inner_m = mark(680, bg=False, color=(255, 255, 255), band=False)
mono.paste(inner_m, (172, 172), inner_m)
mono.save(A / "android-icon-monochrome.png")

# Écran de démarrage : logo seul sur fond transparent (le fond bleu nuit vient de app.json)
mark(1024, bg=False).save(A / "splash-icon.png")

# Favicon web
rounded_mask(mark(192), 40).resize((48, 48), Image.LANCZOS).save(A / "favicon.png")
print("Icônes générées dans", A)
