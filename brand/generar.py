"""Genera las imágenes de marca (íconos, favicon, imagen para compartir) a partir de los SVG.
Uso: python brand/generar.py   (necesita playwright con chromium)"""
import base64, glob, pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
brand, public = root / "brand", root / "apps/web/public"
iso = (brand / "isotipo.svg").read_text()
logo = (brand / "logotipo.svg").read_text()
woff = pathlib.Path(glob.glob(str(root / "node_modules/.pnpm/@fontsource+figtree@*/node_modules/@fontsource/figtree/files/figtree-latin-300-normal.woff"))[0])
font = "data:font/woff;base64," + base64.b64encode(woff.read_bytes()).decode()
NOCHE = "#07080c"

def page(body, w, h):
    return f"""<html><head><style>@font-face{{font-family:F;src:url({font})}}
    html,body{{margin:0;width:{w}px;height:{h}px;overflow:hidden;background:{NOCHE}}}
    svg{{display:block}}</style></head><body>{body}</body></html>"""

def icon(size, scale):
    s = int(size * scale); o = (size - s) // 2
    return page(f'<div style="position:absolute;left:{o}px;top:{o}px;width:{s}px;height:{s}px">{iso.replace("<svg ", f"<svg width={s} height={s} ")}</div>', size, size)

og = page(f"""
<div style="position:absolute;inset:0;background:radial-gradient(90% 80% at 30% 50%,#0f1324 0%,{NOCHE} 70%)"></div>
<div style="position:absolute;left:80px;top:65px;width:500px;height:500px">{iso.replace('<svg ', '<svg width=500 height=500 ')}</div>
<div style="position:absolute;left:600px;top:236px;width:430px">{logo.replace('<svg ', '<svg width=430 ')}</div>
<div style="position:absolute;left:604px;top:430px;font:300 34px F;letter-spacing:.03em;color:#7a8093">no tenés que hacer nada</div>
""", 1200, 630)

jobs = [
    ("icon-512.png", icon(512, .9), 512, 512),
    ("icon-192.png", icon(192, .9), 192, 192),
    ("icon-maskable-512.png", icon(512, .62), 512, 512),
    ("apple-touch-icon.png", icon(180, .82), 180, 180),
    ("og.png", og, 1200, 630),  # se pasa a JPEG abajo
]
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, html, w, h in jobs:
        pg = b.new_page(viewport={"width": w, "height": h})
        pg.set_content(html); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(public / name))
        pg.close()
    b.close()

# La imagen para compartir va en JPEG: pesa 15 veces menos.
from PIL import Image
Image.open(public / "og.png").convert("RGB").save(public / "og.jpg", quality=88)
(public / "og.png").unlink()

# Favicon: el isotipo sobre la noche, en SVG.
fav = iso.replace('<circle cx="256" cy="256" r="250"', f'<rect width="512" height="512" rx="112" fill="{NOCHE}"/><circle cx="256" cy="256" r="250"')
(public / "favicon.svg").write_text(fav)
# El logotipo que usa la app.
(public / "logotipo.svg").write_text(logo)
print("listo")
