"""Brand tokens for Flagstruct (formerly Remix Atlas). Keep every video, thumbnail and channel graphic on these values."""
import os
from functools import lru_cache
from PIL import ImageFont

BRAND = {
    "name": "Flagstruct",
    "ink": (29, 35, 64),       # #1D2340 text, frames
    "cream": (255, 244, 224),  # #FFF4E0 background
    "coral": (255, 90, 78),    # #FF5A4E accent / subtitle pills
    "sun": (255, 194, 51),     # #FFC233 timers, highlights
    "teal": (31, 181, 168),    # #1FB5A8 secondary accent
}

FONT_DIR = "/usr/share/fonts/opentype/inter"  # Inter, SIL Open Font License
_FILES = {"black": "InterDisplay-Black.otf", "xbold": "InterDisplay-ExtraBold.otf", "bold": "InterDisplay-Bold.otf"}


@lru_cache(None)
def font(weight, size):
    local = os.path.join(os.path.dirname(__file__), "..", "..", "ASSETS", "fonts", _FILES[weight])
    path = local if os.path.exists(local) else os.path.join(FONT_DIR, _FILES[weight])
    return ImageFont.truetype(path, size)
