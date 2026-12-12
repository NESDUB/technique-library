"""Optional full-checkout assembly and browser smoke test for all five cases."""
import asyncio
import os
import sys
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from assemble import assemble
from library import check, search_resources, inspect_resource

CASES = {
    "dynamic-textual-cartography": (3840, 2160),
    "ghost-spray-typography": (1814, 956),
    "kinetic-editorial-typography": (3840, 2160),
    "spectral-diffusion-typography": (7240, 2480),
    "striped-extruded-typography": (4800, 3600),
}

async def main():
    print("Catalog:", check(ROOT), "resources")
    assert len(search_resources("", kind="specimen", root=ROOT)) >= len(CASES)
    assert inspect_resource("specimen.typography.ghost-spray-typography", ROOT)["plan"]["resources"][-1]["id"] == "specimen.typography.ghost-spray-typography"
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
        ctx = await browser.new_context(offline=True, accept_downloads=True)
        for slug, dimensions in CASES.items():
            descriptor = ROOT / "case-studies" / slug / "showcase.json"
            html, report = assemble(descriptor, ROOT)
            assert html == assemble(descriptor, ROOT)[0]
            assert "runtime.rendering.raster-resolution" in report["resources"]
            assert len(report["included"]) == len({(r["scope"], r["path"]) for r in report["included"]})
            page = await ctx.new_page()
            errors, requests = [], []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: requests.append(r.url) if r.url.startswith(("http:", "https:")) else None)
            await page.set_content(html)
            await page.evaluate("document.fonts.ready.then(()=>true)")
            canvas = page.locator("canvas")
            if slug not in ("kinetic-editorial-typography", "dynamic-textual-cartography"):
                await page.wait_for_function("Number(document.querySelector('canvas')?.dataset.renderRevision)>0")
            async with page.expect_download(timeout=60000) as download:
                await page.get_by_role("button", name="Export PNG", exact=True).click()
            with Image.open(await (await download.value).path()) as png:
                assert png.size == dimensions, (slug, png.size)
            assert not errors and not requests, (slug, errors, requests)
            await page.close()
            print(slug, "OK", dimensions)
        board, report = assemble(ROOT / "tools/tests/phase11-mixed-board.json", ROOT)
        assert report["resources"].count("runtime.rendering.raster-resolution") == 1
        page = await ctx.new_page()
        await page.set_content(board)
        assert await page.locator("canvas").count() == 2
        await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
