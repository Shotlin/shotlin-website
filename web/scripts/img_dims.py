"""Writes web/img-dims.json: {"/img/…webp": [width, height]} for every image in public/img.

vite.config.ts uses it to add width/height attributes to <img> tags at build time (prevents layout shift,
a Core Web Vitals / SEO signal). Re-run after adding or replacing images:   python scripts/img_dims.py
"""
import json
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")
out = {}
for base, _, files in os.walk(os.path.join(PUB, "img")):
    for f in files:
        if f.lower().endswith((".webp", ".png", ".jpg", ".jpeg")):
            p = os.path.join(base, f)
            with Image.open(p) as im:
                out["/" + os.path.relpath(p, PUB).replace(os.sep, "/")] = [im.width, im.height]
with open(os.path.join(ROOT, "img-dims.json"), "w", encoding="utf-8") as fh:
    json.dump(out, fh, separators=(",", ":"), sort_keys=True)
print(len(out), "images")
