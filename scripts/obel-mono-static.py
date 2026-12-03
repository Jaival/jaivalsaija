# Builds app/fonts/ObelMono-Latin-400.ttf, a static instance of the web subset
# (app/fonts/ObelMono-Latin-VF.woff2), for the Open Graph images: ImageResponse
# (satori) reads TTF/OTF/WOFF but not WOFF2 or variable axes.
# Needs: pip install fonttools brotli
# Usage: python scripts/obel-mono-static.py app/fonts/ObelMono-Latin-VF.woff2 app/fonts/ObelMono-Latin-400.ttf
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

src, out = sys.argv[1:]
font = instantiateVariableFont(TTFont(src), {'wght': 400})
font.flavor = None
font.save(out)
print('ok')
