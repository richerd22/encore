"""OG image + touch icon for The Encore: a setlist taped to a black stage."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get("ENCORE_OUT", "/home/claude/encore"); F = lambda n, s: ImageFont.truetype(f"{H}/ttf/{n}.ttf", int(s))
D = "covered-by-your-grace-latin-400-normal"
im = Image.new("RGB", (2400, 1260), "#17161a"); d = ImageDraw.Draw(im)
for x in range(0, 2400, 240): d.line((x, 0, x, 1260), fill="#222127", width=4)
p = Image.new("RGBA", (1500, 960), "#fbf9f1"); q = ImageDraw.Draw(p)
q.text((110, 20), "THE", font=F(D, 420), fill="#131215"); q.rectangle((100, 430, 1400, 452), fill="#131215"); q.text((110, 450), "ENCORE", font=F(D, 480), fill="#c4136b")
p = p.rotate(2.5, expand=True, resample=Image.BICUBIC); im.paste(p, (420, 70), p)
def tape(x, y, w, h, a, col):
    t = Image.new("RGBA", (w, h), col).rotate(a, expand=True, resample=Image.BICUBIC); im.paste(t, (x, y), t)
tape(330, 60, 330, 100, 38, "#ff4fa3"); tape(1760, 930, 330, 100, 38, "#d9ff3f")
n = sys.argv[1] if len(sys.argv) > 1 else ""; d.text((90, 1165), "COLD.FYI DEEP DIVE NO. 48" + (f"  -  {n} SOURCES" if n else ""), font=F("ibm-plex-mono-latin-600-normal", 46), fill="#d9ff3f")
im.resize((1200, 630), Image.LANCZOS).save(f"{OUT}/og.png")
ic = Image.new("RGB", (720, 720), "#17161a"); d = ImageDraw.Draw(ic); d.rectangle((110, 90, 610, 640), fill="#fbf9f1"); d.rectangle((60, 60, 330, 150), fill="#ff4fa3"); d.rectangle((160, 340, 560, 362), fill="#131215")
d.text((360, 240), "BYE", font=F(D, 230), fill="#131215", anchor="mm"); d.text((360, 490), "+1", font=F(D, 300), fill="#c4136b", anchor="mm"); ic.resize((180, 180), Image.LANCZOS).save(f"{OUT}/apple-touch-icon.png"); print("og ok")
