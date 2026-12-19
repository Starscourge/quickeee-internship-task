# /// script
# requires-python = ">=3.11"
# dependencies = ["rembg[cpu]", "pillow"]
# ///
"""Download public-domain museum photos, cut the objects out, write WebP.

    uv run scripts/build_images.py            # build anything missing
    uv run scripts/build_images.py egg-watch  # rebuild specific relics

Outputs public/relics/<id>.webp (cutout) and <id>-photo.webp (original photo).
Museum metadata is cached in .cache/relics/<id>.json.
"""
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache" / "relics"
OUT = ROOT / "public" / "relics"
SOURCES = json.loads((Path(__file__).parent / "sources.json").read_text())
CMA = "https://openaccess-api.clevelandart.org/api/artworks/"
MET = "https://collectionapi.metmuseum.org/public/collection/v1/objects/"


def get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; relic-images/1.0)"})
    with urllib.request.urlopen(req, timeout=60) as res:
        return res.read()


def download(item: tuple[str, str]) -> str | None:
    relic, source = item
    raw, meta = CACHE / f"{relic}.jpg", CACHE / f"{relic}.json"
    if raw.exists() and meta.exists():
        return None
    try:
        museum, ref = source.split(":")
        if museum == "cma":
            data = json.loads(get(CMA + ref))["data"]
            if data["share_license_status"] != "CC0":
                return f"{relic}: not CC0"
            image = data["images"]["web"]["url"]
            info = {"title": data["title"], "date": data["creation_date"], "url": data["url"],
                    "technique": data.get("technique"), "about": data.get("description") or data.get("did_you_know")}
        else:
            data = json.loads(get(MET + ref))
            if not data["isPublicDomain"]:
                return f"{relic}: not public domain"
            image = data["primaryImageSmall"]
            info = {"title": data["title"], "date": data["objectDate"], "url": data["objectURL"],
                    "technique": data.get("medium"), "about": None}
        raw.write_bytes(get(image))
        meta.write_text(json.dumps(info, ensure_ascii=False, indent=1))
    except Exception as err:  # report and carry on with the rest
        return f"{relic}: {err}"
    return None


def main() -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    wanted = sys.argv[1:] or [r for r in SOURCES if not (OUT / f"{r}.webp").exists()]
    with ThreadPoolExecutor(4) as pool:
        problems = [p for p in pool.map(download, [(r, SOURCES[r]) for r in wanted]) if p]

    from rembg import new_session, remove
    session = new_session("isnet-general-use")
    for relic in wanted:
        raw = CACHE / f"{relic}.jpg"
        if not raw.exists():
            continue
        photo = Image.open(raw).convert("RGB")
        cut = remove(photo, session=session, post_process_mask=True)
        box = cut.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()
        if not box:
            problems.append(f"{relic}: empty cutout")
            continue
        cut = cut.crop(box)
        cut.thumbnail((760, 760), Image.LANCZOS)
        cut.save(OUT / f"{relic}.webp", quality=82, method=6)
        photo.thumbnail((640, 640), Image.LANCZOS)
        photo.save(OUT / f"{relic}-photo.webp", quality=74, method=6)
        print(relic, cut.size, flush=True)
    print("PROBLEMS:", problems or "none")
    sys.exit(1 if problems else 0)


main()
