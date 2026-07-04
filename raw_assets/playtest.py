"""Automated playtest of Browser Hero: screenshots + console error capture."""
import asyncio
from pathlib import Path

from playwright.async_api import async_playwright

OUT = Path(r"C:\Users\User\Documents\Projects\browser-hero\raw_assets\playtest")
OUT.mkdir(exist_ok=True)

CLICK_JS = """
(() => {
  const cv = document.querySelector('canvas');
  const r = cv.getBoundingClientRect();
  const opts = {bubbles:true, cancelable:true, pointerId:1, isPrimary:true,
    pointerType:'mouse', button:0, clientX:r.x+r.width/2, clientY:r.y+r.height/2};
  cv.dispatchEvent(new PointerEvent('pointerdown',{...opts,buttons:1}));
  cv.dispatchEvent(new PointerEvent('pointerup',{...opts,buttons:0}));
  cv.dispatchEvent(new MouseEvent('mousedown',{...opts,buttons:1}));
  cv.dispatchEvent(new MouseEvent('mouseup',{...opts,buttons:0}));
  return 'clicked';
})()
"""


async def main() -> None:
    console_msgs: list[str] = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            headless=True,
            args=[
                "--use-angle=swiftshader",
                "--enable-unsafe-swiftshader",
                "--enable-webgl",
                "--ignore-gpu-blocklist",
            ],
        )
        page = await browser.new_page(viewport={"width": 1280, "height": 800})
        page.on("console", lambda m: console_msgs.append(f"[{m.type}] {m.text}"))
        page.on("pageerror", lambda e: console_msgs.append(f"[pageerror] {e}"))

        await page.goto("http://localhost:5173", wait_until="networkidle")
        await page.wait_for_timeout(2500)
        await page.screenshot(path=str(OUT / "01_title.png"))
        print("title screenshot saved")

        result = await page.evaluate(CLICK_JS)
        print("canvas click:", result)

        await page.wait_for_timeout(8000)
        await page.screenshot(path=str(OUT / "02_gameplay.png"))
        print("gameplay screenshot saved")

        await page.wait_for_timeout(5000)
        await page.screenshot(path=str(OUT / "03_gameplay_later.png"))
        print("later gameplay screenshot saved")


        errors = [m for m in console_msgs if m.startswith("[error") or m.startswith("[pageerror")]
        print(f"console messages: {len(console_msgs)}, errors: {len(errors)}")
        for e in errors[:20]:
            print("  ", e)
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
