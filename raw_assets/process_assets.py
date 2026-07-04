"""Process raw Gemini pixel art into exact-size game assets for Browser Hero.

- Flood-fills the white background to transparency (preserves whites inside sprites).
- Detects sprite frames by clustering non-transparent pixel columns.
- Keeps a shared vertical band per sheet so frame baselines stay aligned.
- Composes exact 64x64 / 48x48 frame grids with NEAREST resizing.
"""
from pathlib import Path

from PIL import Image, ImageDraw

RAW = Path(r"C:\Users\User\Documents\Projects\browser-hero\raw_assets")
OUT = Path(r"C:\Users\User\Documents\Projects\browser-hero\public\assets")


def white_to_alpha(img: Image.Image, thresh: int = 60) -> Image.Image:
    """Flood-fill near-white background to transparent from many border seeds."""
    img = img.convert("RGBA")
    w, h = img.size
    seeds = [
        (0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1),
        (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2),
        (w // 4, 0), (3 * w // 4, 0), (w // 4, h - 1), (3 * w // 4, h - 1),
    ]
    for seed in seeds:
        r, g, b, a = img.getpixel(seed)
        if a == 0:
            continue  # already filled from an earlier seed
        if r > 230 and g > 230 and b > 230:
            ImageDraw.floodfill(img, seed, (0, 0, 0, 0), thresh=thresh)
    return img


def column_clusters(img: Image.Image, min_gap: int = 8, min_width: int = 12):
    """Return [(x0, x1)] spans of columns containing any opaque pixel."""
    alpha = img.getchannel("A")
    w, h = img.size
    data = alpha.load()
    occupied = []
    for x in range(w):
        col = any(data[x, y] > 10 for y in range(h))
        occupied.append(col)
    clusters = []
    x = 0
    while x < w:
        if occupied[x]:
            start = x
            gap = 0
            end = x
            while x < w and gap < min_gap:
                if occupied[x]:
                    end = x
                    gap = 0
                else:
                    gap += 1
                x += 1
            if end - start + 1 >= min_width:
                clusters.append((start, end))
        else:
            x += 1
    return clusters


def alpha_row_band(img: Image.Image, clusters):
    """Global (ymin, ymax) of opaque pixels across the given column clusters."""
    alpha = img.getchannel("A")
    data = alpha.load()
    h = img.size[1]
    ymin, ymax = h, -1
    for (x0, x1) in clusters:
        for y in range(h):
            if any(data[x, y] > 10 for x in range(x0, x1 + 1)):
                ymin = min(ymin, y)
                ymax = max(ymax, y)
    return ymin, ymax


def build_sheet(raw_name: str, out_name: str, n_frames: int, frame_size: int):
    img = white_to_alpha(Image.open(RAW / raw_name))
    clusters = column_clusters(img)
    print(f"{raw_name}: found {len(clusters)} clusters: {clusters}")
    if len(clusters) > n_frames:
        # Keep the n widest clusters (drops e.g. the detached flying arrow),
        # preserving left-to-right order.
        widest = sorted(clusters, key=lambda c: c[1] - c[0], reverse=True)[:n_frames]
        clusters = sorted(widest, key=lambda c: c[0])
        print(f"  -> kept widest {n_frames}: {clusters}")
    assert len(clusters) == n_frames, f"expected {n_frames} frames, got {len(clusters)}"

    ymin, ymax = alpha_row_band(img, clusters)
    band_h = ymax - ymin + 1
    max_w = max(x1 - x0 + 1 for (x0, x1) in clusters)
    cell = max(band_h, max_w) + 4  # small margin so sprites don't touch edges

    sheet = Image.new("RGBA", (frame_size * n_frames, frame_size), (0, 0, 0, 0))
    for i, (x0, x1) in enumerate(clusters):
        crop = img.crop((x0, ymin, x1 + 1, ymax + 1))
        square = Image.new("RGBA", (cell, cell), (0, 0, 0, 0))
        # Bottom-anchor the shared band, center horizontally.
        square.paste(crop, ((cell - crop.width) // 2, cell - 2 - crop.height))
        frame = square.resize((frame_size, frame_size), Image.NEAREST)
        sheet.paste(frame, (i * frame_size, 0))
    sheet.save(OUT / out_name)
    print(f"  -> saved {out_name} {sheet.size}")


def build_arrow():
    img = white_to_alpha(Image.open(RAW / "arrow_raw.png"))
    bbox = img.getchannel("A").getbbox()
    crop = img.crop(bbox)
    # Pad to 4:1 aspect (32x8 target) so the arrow isn't distorted.
    w, h = crop.size
    target_ratio = 4.0
    if w / h > target_ratio:
        new_h = round(w / target_ratio)
        padded = Image.new("RGBA", (w, new_h), (0, 0, 0, 0))
        padded.paste(crop, (0, (new_h - h) // 2))
    else:
        new_w = round(h * target_ratio)
        padded = Image.new("RGBA", (new_w, h), (0, 0, 0, 0))
        padded.paste(crop, ((new_w - w) // 2, 0))
    padded.resize((32, 8), Image.NEAREST).save(OUT / "arrow.png")
    print(f"arrow: bbox {bbox} -> saved arrow.png (32, 8)")


def build_background():
    img = Image.open(RAW / "bg_forest_raw.png").convert("RGB")
    w, h = img.size  # 1536x1024
    crop_h = round(w * 9 / 16)  # 864 -> 16:9
    # Top-aligned crop drops most of the flat black silhouette band at the bottom.
    img.crop((0, 0, w, crop_h)).resize((960, 540), Image.NEAREST).save(OUT / "bg_sky.png")
    print("bg_sky: saved (960, 540)")


def build_ground():
    img = white_to_alpha(Image.open(RAW / "ground_tile_raw.png"))
    bbox = img.getchannel("A").getbbox()
    img.crop(bbox).resize((128, 64), Image.NEAREST).save(OUT / "ground_tile.png")
    print(f"ground_tile: bbox {bbox} -> saved (128, 64)")


def build_hills():
    Image.new("RGBA", (960, 200), (0, 0, 0, 0)).save(OUT / "bg_hills.png")
    print("bg_hills: saved fully transparent (960, 200)")


if __name__ == "__main__":
    build_sheet("ranger_run_raw.png", "ranger_run.png", 6, 64)
    build_sheet("ranger_attack_raw.png", "ranger_attack.png", 4, 64)
    build_sheet("enemy_slime_raw.png", "enemy_slime.png", 4, 48)
    build_arrow()
    build_background()
    build_ground()
    build_hills()
    print("ALL DONE")
