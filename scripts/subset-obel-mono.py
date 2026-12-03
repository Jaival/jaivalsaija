# Builds app/fonts/ObelMono-Latin-VF.woff2 from the Obel Mono release
# (https://typographic.systems/obel-mono, file ObelMono/woff2/ObelMono-VF.woff2).
# Needs: pip install fonttools brotli
# Usage: python scripts/subset-obel-mono.py <ObelMono-VF.woff2> app/fonts/ObelMono-Latin-VF.woff2
#
# Latin subset of Obel Mono for the web: Google's "latin" range minus the arrows
# (Obel draws them small; they fall back to the system font, as on the v4 site),
# plus box drawing (tree output in code blocks), check mark and black circle.
# Weight axis cut to 400-700, the weights the site uses.
import sys
from fontTools.ttLib import TTFont
from fontTools.subset import Options, Subsetter
from fontTools.varLib.instancer import instantiateVariableFont

src, out = sys.argv[1:]
ranges = [
    (0x0000, 0x00FF), (0x0131, 0x0131), (0x0152, 0x0153), (0x02BB, 0x02BC),
    (0x02C6, 0x02C6), (0x02DA, 0x02DA), (0x02DC, 0x02DC), (0x0304, 0x0304),
    (0x0308, 0x0308), (0x0329, 0x0329), (0x2000, 0x206F), (0x20AC, 0x20AC),
    (0x2122, 0x2122), (0x2212, 0x2212), (0x2215, 0x2215), (0x2500, 0x257F),
    (0x25CF, 0x25CF), (0x2713, 0x2713), (0xFEFF, 0xFEFF), (0xFFFD, 0xFFFD),
]
font = TTFont(src, lazy=False)
opts = Options()
# Default features only (kern, liga, calt, ...): the opt-in ss/cv alternates stay out.
opts.layout_features = Options().layout_features
opts.flavor = 'woff2'
opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]  # keep copyright + OFL licence
sub = Subsetter(opts)
sub.populate(unicodes=[c for a, b in ranges for c in range(a, b + 1)])
sub.subset(font)
font = instantiateVariableFont(font, {'wght': (400, 700)})
font.flavor = 'woff2'
font.save(out)
print('ok')
