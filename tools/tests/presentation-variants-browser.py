"""Optional phase 7 integration regression. Requires Playwright and Chromium."""
import asyncio
import re
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[2]
DEMO = ROOT / "tools/examples/presentation-variants/index.html"


def page_source():
    source = DEMO.read_text()
    source = re.sub(r'<link rel="stylesheet" href="([^"]+)">',
        lambda m: "" if m[1].startswith("https://") else "<style>" +
        (DEMO.parent / m[1]).resolve().read_text() + "</style>", source)
    return re.sub(r'<script src="([^"]+)"></script>',
        lambda m: "<script>" + (DEMO.parent / m[1]).resolve().read_text() +
        "</script>", source)


async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox","--disable-dev-shm-usage"])
        page = await browser.new_page(viewport={"width":1440,"height":1000})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.set_content(page_source())
        assert await page.locator(".specimen-board-cell").count() == 2
        a, b = page.locator(".specimen-board-cell").nth(0), page.locator(".specimen-board-cell").nth(1)
        assert await a.locator(".et-harness").evaluate("e=>getComputedStyle(e).backgroundColor") == "rgb(40, 40, 40)"
        assert await b.locator(".et-harness").evaluate("e=>getComputedStyle(e).backgroundColor") == "rgb(20, 23, 25)"
        await a.get_by_role("slider", name="Amplitude").fill("85")
        assert await page.evaluate("mounted.children[0].host.parameters.get().amplitude") == 85
        assert await page.evaluate("mounted.children[1].host.parameters.get().amplitude") == 92
        await a.locator("canvas").click(position={"x":30,"y":30})
        await page.keyboard.press("Space")
        assert await page.evaluate("mounted.children[0].host.timeline.get().playing&&!mounted.children[1].host.timeline.get().playing")
        await page.keyboard.press("Space")
        assert not await page.evaluate("mounted.children[0].host.timeline.get().playing")
        await page.evaluate("window.oldHosts=mounted.children.map(x=>x.host)")
        await page.locator("#variant").select_option("editorial-tension")
        assert await page.evaluate("oldHosts.every(x=>x.disposed)")
        assert await page.locator("#preview canvas").count() == 1
        pixels = await page.locator("#preview canvas").evaluate("e=>e.toDataURL()")
        await page.locator("#variant").select_option("compact-mono")
        assert await page.locator("#preview canvas").evaluate("e=>e.toDataURL()") == pixels
        await page.locator("#mode").select_option("overlay")
        assert await page.locator("#preview .et-dock").count() == 1
        assert await page.locator("#preview header").count() == 0
        await page.locator("#variant").select_option("bare")
        assert await page.locator("#preview .et-harness").count() == 0
        assert await page.locator("#preview .specimen-bare-play").is_visible()
        await page.locator("#preview canvas").click(position={"x":100,"y":100})
        await page.keyboard.press("Space")
        assert await page.evaluate("mounted.host.timeline.get().playing")
        await page.keyboard.press("Space")
        assert not await page.evaluate("mounted.host.timeline.get().playing")
        checks = await page.evaluate("""()=>{
          const root=document.createElement('div');document.body.append(root);
          const staticDef={create({stage}){stage.append(document.createElement('canvas'));return {render(){}}}};
          let checks=0;
          const reject=fn=>{let failed=false;try{fn()}catch(e){failed=true}if(!failed)throw Error('Expected rejection');checks++};
          reject(()=>registry.mount(root,staticDef,{type:'harness',variant:'missing'}));
          reject(()=>registry.mount(root,staticDef,{type:'full-bleed',variant:'compact-mono'}));
          reject(()=>registry.mount(root,staticDef,{type:'harness',variant:'compact-mono',mode:'invalid'}));
          reject(()=>createPresentationRegistry([{id:'x',type:'harness',mount:()=>{}},{id:'x',type:'harness',mount:()=>{}}]));
          const bare=registry.mount(root,staticDef,{type:'full-bleed',variant:'bare'},{height:'120px'});
          if(bare.host.timeline||root.querySelector('button'))throw Error('Static bare acquired playback');
          bare.dispose();checks++;
          const local=createPresentationRegistry([{id:'local',type:'layout',mount:mountFullBleed}]);
          const localMount=local.mount(root,staticDef,{type:'layout',variant:'local'},{height:'100px'});
          localMount.dispose();checks++;
          reject(()=>mountSpecimenBoard(root,registry,[{definition:staticDef,presentation:{type:'full-bleed',variant:'bare'}},{definition:staticDef,presentation:{type:'harness',variant:'missing'}}]));
          if(root.children.length)throw Error('Partial board mount leaked');
          checks++;root.remove();return checks;
        }""")
        assert checks == 8
        await page.locator("#variant").select_option("board")
        await page.set_viewport_size({"width":390,"height":844})
        assert await page.locator(".specimen-board").evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length") == 1
        assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        await browser.close()
        print("Presentation variant browser regression passed")


if __name__ == "__main__":
    asyncio.run(main())
