"""Crop and grade placeholder photos from the current landskroonwines.com site.

The live site's photography is mostly bright midday light. This applies one
shared "Golden Hour" grade (lifted blacks, softened saturation, warm highlights,
slightly cooler shadows) so the placeholders read as one art-directed set.
They are stand-ins until the new photography and renders arrive.

Usage:  python3 tools/grade_photos.py <folder-with-originals>
Writes: images/photo-*.webp
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "images"

# name: (source file, crop box as fractions l,t,r,b, mood)
PHOTOS = {
    "photo-estate-dam": ("LK_Cottage_images.jpg", (0, 0.04, 1, 0.96), "golden"),
    "photo-valley-view": ("landscape1-scaled.jpg", (0, 0, 1, 0.72), "morning"),
    "photo-mountain-panorama": ("LK_Cottage_images-03-scaled.jpg", (0, 0, 1, 1), "dusk"),
    "photo-farm-panorama": ("LK_VisitUs_images-06-scaled.jpg", (0, 0, 1, 1), "golden"),
    "photo-driveway-lawn": ("Landskroon-View-2.jpg", (0, 0.05, 1, 1), "afternoon"),
    "photo-homestead-oak": ("LK_VisitUs_images-04.jpg", (0, 0, 1, 1), "morning"),
    "photo-cellar-barrel": ("LK_VisitUs_images-05.jpg", (0, 0, 1, 1), "night"),
    "photo-red-pour": ("LK_VisitUs_images-03.jpg", (0, 0, 1, 1), "evening"),
    "photo-rose-table": ("Blanc-de-Noir-Styled-1_crop-scaled.jpg", (0, 0, 1, 0.85), "noon"),
    "photo-cottage-gable": ("LK_Cottage_images-02.jpg", (0, 0, 1, 1), "morning"),
    "photo-reds-bar": ("Landskroon-4-reds-.jpg", (0, 0, 1, 1), "evening"),
    "photo-heritage-lupins": ("Landskroon-History-3-1.jpg", (0, 0, 1, 1), "archive"),
}

# Per-mood tint for highlights / shadows (RGB multipliers) and saturation
MOODS = {
    "morning":   dict(hi=(1.03, 1.00, 0.95), lo=(0.96, 0.99, 1.04), sat=0.78, lift=0.06, exp=1.00),
    "noon":      dict(hi=(1.04, 1.01, 0.95), lo=(0.98, 0.99, 1.02), sat=0.82, lift=0.05, exp=1.00),
    "afternoon": dict(hi=(1.06, 1.01, 0.91), lo=(0.98, 0.98, 1.02), sat=0.80, lift=0.05, exp=0.98),
    "golden":    dict(hi=(1.09, 1.00, 0.86), lo=(0.98, 0.96, 1.00), sat=0.84, lift=0.05, exp=0.97),
    "evening":   dict(hi=(1.07, 0.99, 0.88), lo=(0.95, 0.94, 1.02), sat=0.85, lift=0.04, exp=0.92),
    "dusk":      dict(hi=(1.05, 0.93, 0.88), lo=(0.86, 0.84, 1.00), sat=0.70, lift=0.03, exp=0.70),
    "night":     dict(hi=(1.06, 0.98, 0.88), lo=(0.92, 0.90, 0.96), sat=0.86, lift=0.03, exp=0.90),
    "archive":   dict(hi=(1.04, 1.00, 0.92), lo=(0.98, 0.96, 0.94), sat=0.00, lift=0.08, exp=1.00),
}


def grade(img: Image.Image, m: dict) -> Image.Image:
    a = np.asarray(img.convert("RGB")).astype(np.float32) / 255.0
    lum = (a * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
    a = lum + (a - lum) * m["sat"]                       # soften saturation
    a = a * m["exp"]
    a = 0.5 + (a - 0.5) * 1.06                           # gentle contrast
    a = a * (1 - m["lift"]) + m["lift"]                  # lifted blacks (film)
    w = np.clip(lum * 1.2, 0, 1)                         # split-tone weight
    a = a * (np.array(m["lo"]) * (1 - w) + np.array(m["hi"]) * w)
    a = 1 - np.clip(1 - a, 0, 1) ** 1.04                              # soft shoulder
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def main():
    for name, (src, box, mood) in PHOTOS.items():
        im = Image.open(SRC / src).convert("RGB")
        w, h = im.size
        im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
        im = grade(im, MOODS[mood])
        if max(im.size) > 2000:
            im.thumbnail((2000, 2000), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))
        im.save(OUT / f"{name}.webp", "WEBP", quality=80, method=6)
        print(f"{name}.webp", im.size)


if __name__ == "__main__":
    main()
