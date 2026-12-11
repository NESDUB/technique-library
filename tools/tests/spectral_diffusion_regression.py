"""Historical Phase 10A pixel regression pinned to the previous renderer."""
import asyncio
import json
import os
import sys
from pathlib import Path
from playwright.async_api import async_playwright

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/"tools"))
from library import resolve

CASE=ROOT/"case-studies/spectral-diffusion-typography"

def migrated_page():
    spec=CASE/"showcase.json"
    plan=resolve(ROOT,["runtime.lifecycle.specimen-host",json.loads(spec.read_text())["specimen"]],spec)
    return '<div id="mount"></div>'+'\n'.join(
        '<script>'+((CASE/"experiments/phase10a-renderer.js") if e["path"] == "specimens/typography/spectral-diffusion-typography/renderer.js" else ROOT/e["path"]).read_text()+'</script>'
        for r in plan["resources"] for e in r["entrypoints"]
        if e["runtime"]=="Browser JavaScript"
    )+'<script>const host=mountSpecimen(document.getElementById("mount"),spectralDiffusionTypography);</script>'

async def main():
    async with async_playwright() as pw:
        browser=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM","/usr/bin/chromium"),args=["--no-sandbox"])
        ctx=await browser.new_context(offline=True)
        old,new=await ctx.new_page(),await ctx.new_page()
        errors=[]
        for page in [old,new]:
            page.on("pageerror",lambda e:errors.append(str(e)))
        await old.set_content((CASE/"experiments/gaussian-editorial-studio.html").read_text())
        await new.set_content(migrated_page())
        await old.wait_for_function("window.renderDone>0")
        await new.evaluate("host.export('png').then(()=>true)")
        for mode in ["heat","field","mask"]:
            await old.evaluate("mode=>{document.getElementById('view').value=mode;window.before=renderDone;renderNow()}",mode)
            await old.wait_for_function("renderDone>window.before")
            await new.evaluate("async mode=>{host.parameters.set({view:mode});await host.export('png')}",mode)
            assert await old.locator("#out").evaluate("c=>c.toDataURL()")==await new.locator("canvas").evaluate("c=>c.toDataURL()"),mode
        await new.evaluate("async()=>{host.parameters.set({view:'heat',seed:1});host.parameters.set({seed:2});host.parameters.set({seed:51719});await host.export('png')}")
        await old.evaluate("()=>{document.getElementById('view').value='heat';window.before=renderDone;renderNow()}")
        await old.wait_for_function("renderDone>window.before")
        assert await old.locator("#out").evaluate("c=>c.toDataURL()")==await new.locator("canvas").evaluate("c=>c.toDataURL()")
        assert await new.evaluate("host.timeline===null")
        await new.evaluate("host.dispose()")
        assert await new.locator("canvas").count()==0
        assert not errors,errors
        print("PASS: spectrum, concentration, mask, latest worker request, static lifecycle, disposal")
        await browser.close()

if __name__=="__main__":
    asyncio.run(main())
