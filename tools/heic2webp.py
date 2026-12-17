"""Convert HEIC/HEIF photos uploaded from a phone into webp siblings.

Runs in GitHub Actions on every push that adds a .heic or .heif file.
For each phone photo it writes a .webp next to it with the same base name,
so the site keeps serving the converted copy while the original name stays
recognisable. Safe to run again: an existing webp is left alone.
"""
from pathlib import Path

from PIL import Image, ImageOps
from pillow_heif import register_heif_opener

ROOT = Path(__file__).resolve().parent.parent
MAX_SIDE = 2000
QUALITY = 82

register_heif_opener()


def main() -> int:
    converted = 0
    for src in sorted(ROOT.rglob("*")):
        if not src.is_file() or ".git" in src.parts:
            continue
        if src.suffix.lower() not in {".heic", ".heif"}:
            continue
        dst = src.with_suffix(".webp")
        if dst.exists() and dst.stat().st_size > 0:
            print(f"skip {dst.name}: already converted")
            continue
        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im)
            if im.mode not in ("RGB", "RGBA"):
                im = im.convert("RGB")
            width, height = im.size
            scale = min(1.0, MAX_SIDE / max(width, height))
            if scale < 1.0:
                im = im.resize((round(width * scale), round(height * scale)), Image.LANCZOS)
            im.save(dst, "WEBP", quality=QUALITY, method=6)
        converted += 1
        print(f"converted {src.name} -> {dst.name} ({dst.stat().st_size} bytes)")
    print(f"done: {converted} file(s) converted")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
