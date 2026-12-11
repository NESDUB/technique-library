"""Optional standalone Chromium checks for the shared HD raster pipeline."""
import asyncio
import os
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[2]

async def main():
    source = (ROOT / "runtime/rendering/raster-resolution/quality.js").read_text()
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(
            executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"),
            args=["--no-sandbox"])
        page = await browser.new_page(offline=True)
        await page.set_content("<script>" + source + "</script>")
        checks = await page.evaluate("""async()=>{
          const q=createRasterResolutionPolicy(40,30);
          const c=document.createElement('canvas'),calls=[];
          const hd=createRasterRenderPipeline({canvas:c,policy:q,draw(target,frame,size){
            calls.push({target,frame,size});
            target.getContext('2d').fillRect(0,0,size.width,size.height);
          }});
          hd.renderPreview({n:1});
          const blob=await hd.exportPNG({n:2},'6');
          const im=await createImageBitmap(blob);
          const a=c.width===160&&c.height===120&&im.width===240&&im.height===180;
          im.close();
          let failed=false;
          const rejected=createRasterRenderPipeline({canvas:c,policy:q,draw(target){
            calls.push({target});throw Error('test');
          }});
          try{await rejected.exportPNG({});}catch(e){failed=e.message==='test';}
          const d=document.createElement('canvas');let finished=false;
          const asyncHD=createRasterRenderPipeline({canvas:d,policy:q,async draw(target,frame,size){
            await Promise.resolve();target.getContext('2d').fillRect(0,0,1,1);finished=true;
          }});
          await asyncHD.exportPNG({});
          return {
            "Independent output dimensions":a,
            "Fresh export evaluation":calls[0].target!==calls[1].target&&calls[1].frame.n===2,
            "Preview sample descriptor":calls[0].size.samples===3&&calls[0].size.sampleWidth===480,
            "Export sample descriptor":calls[1].size.samples===2&&calls[1].size.sampleWidth===480,
            "Export canvas released":calls[1].target.width===0&&calls[1].target.height===0,
            "Failed export releases canvas":failed&&calls[2].target.width===0,
            "Async draw awaited":finished,
            "Standard parameter":createRasterExportParameter(q).default==='8'
          };
        }""")
        await browser.close()
        assert all(checks.values()), checks
        print(checks)

if __name__ == "__main__":
    asyncio.run(main())
