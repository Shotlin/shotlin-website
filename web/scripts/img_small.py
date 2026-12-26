"""Phone-size copies of the wide screenshots: /img/<dir>/x.webp -> /img/sm/<dir>/x.webp (800px). vite.config.ts adds the srcset."""
import os
from PIL import Image
n = a = b = 0
for d in ("work", "build", "founders"):
    os.makedirs(f"public/img/sm/{d}", exist_ok=True)
    for f in os.listdir(f"public/img/{d}"):
        src = f"public/img/{d}/{f}"
        if not f.endswith(".webp"): continue
        im = Image.open(src)
        if im.width < 1000: continue
        out = f"public/img/sm/{d}/{f}"
        im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS).save(out, quality=76, method=6)
        if os.path.getsize(out) > os.path.getsize(src) * .8: os.remove(out); continue
        n += 1; a += os.path.getsize(src); b += os.path.getsize(out)
print(n, "small copies", a // 1024, "KB ->", b // 1024, "KB")
