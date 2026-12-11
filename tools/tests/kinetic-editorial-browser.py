"""Optional Chromium migration comparison. Requires Playwright and Chromium."""
import os
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from assemble import assemble

CASE = ROOT / "case-studies/kinetic-editorial-typography"
OLD = CASE / "experiments/intelligence-stable-glyphs.html"


def main():
    html, report = assemble(CASE / "showcase.json", root=ROOT)
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
        ctx = browser.new_context(offline=True, viewport={"width":1440,"height":1000}, accept_downloads=True)
        old, new = ctx.new_page(), ctx.new_page()
        errors = []
        for page in (old,new):
            page.on("pageerror", lambda e: errors.append(str(e)))
        old.set_content(OLD.read_text())
        new.set_content(html)
        for page in (old,new):
            page.evaluate("document.fonts.ready.then(()=>true)")
        # Direct host comparison avoids rounding timestamps to the scrub control step.
        paths = [r["path"] for r in report["included"] if r["path"].endswith(".js")]
        direct = '<div id="mount"></div>' + ''.join('<script>'+ (ROOT / path).read_text()+'</script>' for path in paths)
        direct += '<script>const host=mountSpecimen(document.getElementById("mount"),kineticEditorialTypography,{clockFactory:createTimeline});</script>'
        model = ctx.new_page()
        model.on("pageerror", lambda e: errors.append(str(e)))
        model.set_content(direct)
        model.evaluate("document.fonts.ready.then(()=>true)")
        for i in range(63):
            t=i/24
            before=old.evaluate("(t)=>{sequence.render(t);return document.querySelector('canvas').toDataURL()}",t)
            after=model.evaluate("(t)=>{host.timeline.seek(t);return host.stage.querySelector('canvas').toDataURL()}",t)
            assert before == after, f"Frame {i} differs"
        canvas=new.locator("canvas")
        slider=new.get_by_role("slider",name="Time",exact=True)
        slider.fill("0.35")
        first=canvas.evaluate("c=>c.toDataURL()")
        slider.fill("2.5")
        assert canvas.evaluate("c=>c.toDataURL()") != first
        slider.fill("0.35")
        assert canvas.evaluate("c=>c.toDataURL()") == first
        canvas.click(position={"x":100,"y":100})
        new.keyboard.press("Space")
        assert new.get_by_role("button",name="Pause",exact=True).count()==1
        new.keyboard.press("Space")
        assert new.get_by_role("button",name="Play",exact=True).count()==1
        new.get_by_role("button",name="Reset",exact=True).click()
        assert float(slider.input_value())==0
        with new.expect_download() as dl:
            new.get_by_role("button",name="Export PNG",exact=True).click()
        assert dl.value.suggested_filename.endswith(".png")
        assert not errors, errors
        browser.close()
        print("PASS: 63 exact migration frames; 7 assembled showcase checks")


if __name__=="__main__":
    main()
