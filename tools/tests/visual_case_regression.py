"""Optional Chromium regressions for the two visual case studies."""
import asyncio
import json
import os
import sys
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from library import resolve

CASES = [
    ("kinetic-editorial-typography", "kineticEditorialTypography", "intelligence-stable-glyphs.html", 63),
    ("dynamic-textual-cartography", "dynamicTextualCartography", "ambient-camera-refined.html", 77),
]

def page_for(slug, symbol):
    p = ROOT / "case-studies" / slug / "showcase.json"
    spec = json.loads(p.read_text())
    plan = resolve(ROOT, ["runtime.lifecycle.specimen-host", spec["specimen"]], p)
    sources = []
    for record in plan["resources"]:
        for entry in record["entrypoints"]:
            if entry["runtime"] == "Browser JavaScript":
                sources.append((ROOT / entry["path"]).read_text())
    return '<div id="mount"></div>' + '\n'.join(
        '<script>' + s + '</script>' for s in sources
    ) + '<script>const host=mountSpecimen(document.getElementById("mount"),'+symbol+', {clockFactory:createTimeline});</script>'

async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=os.getenv("CHROMIUM","/usr/bin/chromium"),args=["--no-sandbox"])
        ctx = await browser.new_context(offline=True)
        for slug,symbol,reference,frames in CASES:
            old,new=await ctx.new_page(),await ctx.new_page()
            errors=[]
            for page in [old,new]:
                page.on("pageerror", lambda e:errors.append(str(e)))
            await old.set_content((ROOT/"case-studies"/slug/"experiments"/reference).read_text())
            await new.set_content(page_for(slug,symbol))
            for page in [old,new]:
                await page.evaluate("document.fonts.ready.then(()=>true)")
            for i in range(frames):
                t=i/24
                a=await old.evaluate("(t)=>{sequence.render(t);return document.querySelector('canvas').toDataURL()}",t)
                b=await new.evaluate("(t)=>{host.timeline.seek(t);return host.stage.querySelector('canvas').toDataURL()}",t)
                assert a==b, (slug,i)
            assert not errors,errors
            print(f"{slug}: {frames}/{frames} exact frames")
            await old.close()
            await new.close()
        await browser.close()
if __name__=="__main__":
    asyncio.run(main())
