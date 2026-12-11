"""Optional current HD regression using canonical assembly and offline Chromium."""
import asyncio
import os
import sys
import io
import base64
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/"tools"))
from assemble import assemble
CASE=ROOT/"case-studies/spectral-diffusion-typography"
async def main():
    html,report=assemble(CASE/"showcase.json")
    assert "runtime.rendering.raster-resolution" in report["resources"]
    async with async_playwright() as pw:
        browser=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM","/usr/bin/chromium"),args=["--no-sandbox"])
        page=await browser.new_page(offline=True,accept_downloads=True)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        await page.set_content(html)
        canvas=page.locator("canvas")
        async def revision(previous=0):
            await page.wait_for_function("n=>Number(document.querySelector('canvas')?.dataset.renderRevision)>n",arg=previous,timeout=60000)
            return int(await canvas.get_attribute("data-render-revision"))
        async def pixels():
            return await canvas.evaluate("c=>c.toDataURL()")
        async def exported():
            async with page.expect_download(timeout=120000) as dl:
                await page.get_by_role("button",name="Export PNG",exact=True).click()
            return Image.open(await (await dl.value).path()).copy()
        rev=await revision()
        assert await canvas.evaluate("c=>c.width===3620&&c.height===1240")
        before=await pixels()
        image=await exported()
        assert image.size==(7240,2480) and await pixels()==before
        await page.get_by_role("button",name="Reseed",exact=True).click()
        rev=await revision(rev)
        assert await pixels()!=before
        await page.get_by_role("button",name="Reset",exact=True).click()
        rev=await revision(rev)
        assert await pixels()==before
        for value in ("ONE","TWO","SPECTRAL"):
            await page.get_by_role("textbox",name="Text",exact=True).fill(value)
        await page.get_by_role("button",name="PNG resolution: 7240 × 2480",exact=True).click()
        await page.get_by_role("option",name="3620 × 1240",exact=True).click()
        image=await exported()
        await revision(rev)
        visible=Image.open(io.BytesIO(base64.b64decode((await pixels()).split(",")[1])))
        assert image.convert("RGB").tobytes()==visible.convert("RGB").tobytes()
        assert not errors,errors
        await browser.close()
if __name__=="__main__":
    asyncio.run(main())
