"""Optional Chromium regression for the accepted striped extrusion."""
import asyncio
import os
import sys
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/"tools"))
from assemble import assemble

CASE=ROOT/"case-studies/striped-extruded-typography"

async def main():
    html,report=assemble(CASE/"showcase.json")
    assert "runtime.rendering.raster-resolution" in report["resources"]
    async with async_playwright() as pw:
        browser=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM","/usr/bin/chromium"),args=["--no-sandbox"])
        ctx=await browser.new_context(offline=True,viewport={"width":1440,"height":1000},accept_downloads=True)
        errors=[]; requests=[]
        old,new=await ctx.new_page(),await ctx.new_page()
        for pg,source in [(old,(CASE/"experiments/accepted-hd-showcase.html").read_text()),(new,html)]:
            pg.on("pageerror",lambda e:errors.append(str(e)))
            pg.on("request",lambda r:requests.append(r.url) if r.url.startswith(("http:","https:")) else None)
            await pg.set_content(source)
            await pg.evaluate("document.fonts.ready.then(()=>true)")
            await pg.wait_for_function("Number(document.querySelector('canvas')?.dataset.renderRevision)>0",timeout=60000)

        async def pixels(pg):
            return await pg.locator("canvas").evaluate("c=>c.toDataURL()")

        async def exported(pg):
            async with pg.expect_download(timeout=60000) as dl:
                await pg.get_by_role("button",name="Export PNG",exact=True).click()
            return Image.open(await (await dl.value).path()).convert("RGB")

        assert await pixels(old)==await pixels(new)
        a,b=await exported(old),await exported(new)
        assert a.size==b.size==(4800,3600) and a.tobytes()==b.tobytes()
        assert await new.locator("canvas").evaluate("c=>c.width===2400&&c.height===1800")
        assert await new.get_by_text("Specimen annotation",exact=True).count()==0
        assert await new.get_by_role("button",name="Play",exact=True).count()==0
        for pg in (old,new):
            rev=await pg.locator("canvas").get_attribute("data-render-revision")
            await pg.get_by_role("textbox",name="Specimen",exact=True).fill("Type")
            await pg.wait_for_function("n=>+document.querySelector('canvas').dataset.renderRevision>+n",arg=rev,timeout=60000)
        assert await pixels(old)==await pixels(new)
        rev=await new.locator("canvas").get_attribute("data-render-revision")
        await new.get_by_role("button",name="Reset",exact=True).click()
        await new.wait_for_function("n=>+document.querySelector('canvas').dataset.renderRevision>+n",arg=rev,timeout=60000)
        assert (await exported(new)).tobytes()==b.tobytes()
        assert not errors and not requests,(errors,requests)
        await browser.close()
        print("PASS: assembled HD preview/export, native text, reset, no annotation/timeline, offline")
if __name__=="__main__":
    asyncio.run(main())
