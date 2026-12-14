
import sys,base64,json,time,os,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
output=root/"tests"/"output"; output.mkdir(parents=True,exist_ok=True)
exe=os.environ.get("CHROMIUM_PATH") or shutil.which("chromium") or shutil.which("google-chrome")
launch={"executable_path":exe} if exe else {}
with sync_playwright() as pw:
    br=pw.chromium.launch(**launch,headless=True,args=['--no-sandbox','--disable-gpu'])
    page=br.new_page(viewport={'width':192,'height':240},device_scale_factor=1)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def load(path):
        page.set_content(Path(path).read_text(),timeout=10000)
        page.wait_for_function("typeof study !== 'undefined'",timeout=8000)
        page.evaluate("study.seek(0)")
    def capture(t):
        return base64.b64decode(page.evaluate("(t)=>{study.seek(t);return document.querySelector('#art').toDataURL('image/png').split(',')[1]}",t))
    load(root/'resene-mfpre.html')
    start=capture(0)
    assert start==capture(146/30),'loop equality'
    assert start!=capture(.4),'motion'
    page.evaluate("study.seek(0);study.set('optics',0)")
    off=capture(0);assert off!=start
    (output/'optics-off.png').write_bytes(off)
    page.evaluate("study.set('optics',1);study.text('Optics')")
    assert start!=capture(0),'editable word'
    page.evaluate("study.text('Resene')")
    assert start==capture(0),'deterministic reset'
    page.keyboard.press('h');assert page.locator('#panel').is_visible()
    page.keyboard.press('Escape');assert not page.locator('#panel').is_visible()
    page.set_viewport_size({'width':320,'height':400})
    page.wait_for_function("document.querySelector('#art').width===320")
    (output/'preview.png').write_bytes(capture(0))
    page.set_viewport_size({'width':192,'height':240})
    page.wait_for_function("document.querySelector('#art').width===192")
    frame_dir=output/'browser-frames';frame_dir.mkdir(exist_ok=True)
    t0=time.perf_counter()
    for i in range(146):(frame_dir/f'{i:03}.png').write_bytes(capture(i/30))
    print('Rendered all 146 frames, elapsed seconds:',round(time.perf_counter()-t0,2),flush=True)
    assert not errors,errors
    print('PASS: exact loop boundary, animation, optics, editable text, deterministic return, controls, resize',flush=True)
    br.close()
