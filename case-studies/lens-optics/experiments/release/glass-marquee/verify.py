from pathlib import Path
from playwright.sync_api import sync_playwright
import hashlib,time,statistics
root=Path(__file__).resolve().parent
html=root/'glass-marquee.html'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':720,'height':900},device_scale_factor=1)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(html.read_text());page.evaluate('study.seek(0)')
    page.locator('#hint').evaluate('(e)=>e.style.visibility="hidden"')
    snap=lambda:page.locator('canvas').evaluate('(c)=>c.toDataURL()')
    a=snap();page.screenshot(path=str(root/'preview.png'))
    for i,t in enumerate([0.5,2,4,6,8,9.25]):
        page.evaluate(f'study.seek({t})');assert snap()!=a
        page.screenshot(path=str(root/f'frame-{i+1}.png'))
    page.evaluate('study.seek(0)');assert snap()==a
    page.keyboard.press('h');assert page.locator('#panel').is_visible()
    page.locator('#phrase').fill('GENERATIVE GLASS');assert snap()!=a
    page.locator('#reset').click();assert snap()==a
    page.locator('#dispersion').fill('0');assert snap()!=a
    page.locator('#reset').click();assert snap()==a
    page.keyboard.press('h');page.mouse.move(269,360);page.mouse.down();page.mouse.move(302,382);page.mouse.up();assert snap()!=a
    page.evaluate('study.reset()');assert snap()==a
    page.set_viewport_size({'width':1000,'height':700});assert page.locator('canvas').evaluate('(c)=>[c.width,c.height]')==[720,900]
    ms=page.evaluate('''()=>{const ms=[];for(let i=0;i<40;i++){const t=performance.now();study.render(i/8);ms.push(performance.now()-t)}return ms}''')
    assert not errors,errors
    print('PASS: 7 sampled frames, exact seek/reset, editable text, RGB dispersion, pointer drag, aspect-ratio resize, no page errors')
    print('CPU render-call median %.2f ms; p95 %.2f ms (headless, excludes display/compositing)'%(statistics.median(ms),sorted(ms)[37]))
    print('SHA256',hashlib.sha256(html.read_bytes()).hexdigest())
    browser.close()
