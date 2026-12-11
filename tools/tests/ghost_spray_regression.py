"""Optional Ghost Spray migration regression. Requires Playwright and Chromium."""
import asyncio
import os
import sys
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from assemble import assemble

CASE = ROOT / "case-studies" / "ghost-spray-typography"


async def main():
    old_html, _ = assemble(CASE / "experiments/clustered-deposition/project.json")
    new_html, _ = assemble(CASE / "showcase.json")
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(
            executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"),
            args=["--no-sandbox", "--disable-dev-shm-usage"],
        )
        context = await browser.new_context(offline=True, accept_downloads=True)
        old, new = await context.new_page(), await context.new_page()
        errors = []
        for page in (old, new):
            page.on("pageerror", lambda error: errors.append(str(error)))
        await old.set_content(old_html)
        await new.set_content(new_html)

        async def export(page):
            async with page.expect_download(timeout=60000) as result:
                await page.get_by_role("button", name="Export PNG", exact=True).click()
            return (await (await result.value).path()).read_bytes()

        baseline = await export(old)
        assert baseline == await export(new), "Default clustered output"
        for page in (old, new):
            await page.get_by_role("slider", name="Cluster attenuation share", exact=True).fill("0")
        assert await export(old) == await export(new), "Independent control"
        for page in (old, new):
            await page.get_by_role("button", name="Reset", exact=True).click()
            await page.get_by_role("textbox", name="Text", exact=True).fill("TYPE")
        assert await export(old) == await export(new), "Replacement text"
        await new.get_by_role("button", name="Reset", exact=True).click()
        assert await export(new) == baseline, "Exact reset"
        assert await new.get_by_role("button", name="Play", exact=True).count() == 0
        assert not errors, errors
        await browser.close()
        print("PASS: default, independent control, replacement text, reset, static controls, export, no page errors")


if __name__ == "__main__":
    asyncio.run(main())
