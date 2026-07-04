"""Generate Browser Hero pixel art via frame-ronin's Gemini web backend."""
import sys
from pathlib import Path

from frame_ronin_mcp.tools.generate import gemini_web

RAW = Path(r"C:\Users\User\Documents\Projects\browser-hero\raw_assets")

STYLE = (
    "16-bit SNES style pixel art, crisp clean pixels, vibrant fantasy colors, "
    "plain solid white background, no text, no labels, no grid lines, no border"
)

JOBS = {
    "ranger_run": (
        "Create an image: pixel art sprite sheet of a fantasy ranger archer with green hood and "
        "cloak holding a bow, side view facing right, running animation cycle, "
        f"exactly 6 frames in 1 horizontal row, equal width frames, {STYLE}"
    ),
    "ranger_attack": (
        "Create an image: pixel art sprite sheet of a fantasy ranger archer with green hood "
        "and cloak, side view facing right, drawing and shooting an arrow from the "
        f"bow, attack animation, exactly 4 frames in 1 horizontal row, equal width frames, {STYLE}"
    ),
    "enemy_slime": (
        "Create an image: pixel art sprite sheet of a cute purple slime monster enemy, side view, "
        f"bouncing hop animation, exactly 4 frames in 1 horizontal row, equal width frames, {STYLE}"
    ),
    "arrow": (
        f"Create an image: pixel art of a single wooden arrow with steel tip and feather fletching, pointing right, horizontal, {STYLE}"
    ),
    "bg_forest": (
        "Create an image: pixel art game background of a fantasy forest landscape, distant trees and "
        "hills, soft sky, side-scrolling platformer background, wide 16:9 aspect, "
        "16-bit SNES style pixel art, no characters, no text, no watermark"
    ),
    "ground_tile": (
        "Create an image: pixel art of a seamless tileable grass-topped dirt ground strip for a "
        "side-scrolling platformer, horizontal, 16-bit SNES style pixel art, no text"
    ),
}


def main() -> None:
    only = sys.argv[1:] or list(JOBS)
    for name in only:
        out = RAW / f"{name}_raw.png"
        print(f"=== generating {name} -> {out}", flush=True)
        gemini_web.generate(JOBS[name], out, headless=False, timeout=240)
        print(f"=== done {name}", flush=True)


if __name__ == "__main__":
    main()
