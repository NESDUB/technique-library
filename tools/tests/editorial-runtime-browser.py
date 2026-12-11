"""Optional browser integration test; requires Playwright + Chromium."""
import asyncio
import re
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[2]
DEMO = ROOT / "tools/examples/editorial-runtime-demo/index.html"


def page_source():
    # Inline only this known fixture, not a general-purpose assembler.
    source = DEMO.read_text()
    def css(match):
        href = match.group(1)
        if href.startswith("https://"):
            return ""
        return "<style>" + (DEMO.parent / href).resolve().read_text() + "</style>"
    source = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, source)
    return re.sub(r'<script src="([^"]+)"></script>',
                  lambda m: "<script>" + (DEMO.parent / m.group(1)).resolve().read_text() + "</script>",
                  source)


async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path="/usr/bin/chromium", headless=True,
                                          args=["--no-sandbox", "--disable-dev-shm-usage"])
        page = await browser.new_page(viewport={"width":1440,"height":1000}, accept_downloads=True)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.set_content(page_source())
        a, b = page.locator("#first"), page.locator("#second")
        assert await page.locator(".et-harness").count() == 2
        assert await a.locator(".et-harness").evaluate("el=>getComputedStyle(el).backgroundColor") == "rgb(40, 40, 40)"
        assert await b.locator(".et-harness").evaluate("el=>getComputedStyle(el).backgroundColor") == "rgb(201, 200, 192)"
        assert await a.locator(".et-header").evaluate("el=>getComputedStyle(el).paddingLeft") == "32px"
        pixels = lambda: a.locator("canvas").evaluate("el=>el.toDataURL()")
        before = await pixels()
        await a.get_by_role("slider", name="Amplitude").fill("95")
        assert await pixels() != before
        assert await page.evaluate("second.host.parameters.get().amplitude") == 92
        await a.get_by_role("button", name="Display: Wave field").click()
        await page.keyboard.press("End")
        await page.keyboard.press("Enter")
        assert await page.evaluate("first.host.parameters.get().view") == "type"
        assert await page.evaluate("second.host.parameters.get().view") == "wave"
        await a.get_by_role("button", name="Reset").click()
        assert await pixels() == before
        await a.locator("canvas").click(position={"x":30,"y":30})
        await page.keyboard.press("Space")
        assert await page.evaluate("first.host.timeline.get().playing")
        assert not await page.evaluate("second.host.timeline.get().playing")
        await page.keyboard.press("Space")
        assert not await page.evaluate("first.host.timeline.get().playing")
        await a.get_by_role("textbox", name="Text").fill("A")
        await a.get_by_role("textbox", name="Text").press("End")
        await page.keyboard.press("Space")
        assert await a.get_by_role("textbox", name="Text").input_value() == "A "
        assert not await page.evaluate("first.host.timeline.get().playing")
        await a.get_by_role("button", name="Switch surface to light").click()
        assert await a.locator(".et-harness").evaluate("el=>el.classList.contains('surface--light')")
        await a.get_by_role("button", name="Showcase").click()
        assert await a.locator("header").is_hidden() and await b.locator("header").is_visible()
        await page.keyboard.press("Escape")
        assert await a.locator("header").is_visible()
        async with page.expect_download() as download:
            await a.get_by_role("button", name="Export PNG").click()
        assert (await download.value).suggested_filename == "specimen.png"
        await page.evaluate("first.dispose()")
        assert await a.locator(".et-harness").count() == 0
        assert await b.locator(".et-harness").count() == 1
        await page.evaluate("""()=>{
            const root=document.createElement('div');document.body.append(root);
            const mounted=mountEditorialHarness(root,{create({stage}){stage.append(document.createElement('canvas'));return {render(){}}}},{mode:'overlay'});
            if(mounted.host.timeline!==null||root.querySelector('button[aria-pressed]'))throw Error('Static playback');
            mounted.dispose();root.remove();
        }""")
        assert not errors, errors
        await browser.close()
        print("Editorial Tension browser integration checks passed")


if __name__ == "__main__":
    asyncio.run(main())
