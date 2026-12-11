from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import base64, json
root=Path('/mnt/data'); html=root/'isometric-ray-studio.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); page=b.new_page(viewport={'width':1360,'height':1000},accept_downloads=True); errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.set_content(html.read_text(),wait_until='load',timeout=20000)
 page.wait_for_function('window.geometryStudio && geometryStudio.getState()')
 def save_canvas(name):
  data=page.locator('#art').evaluate('(c)=>c.toDataURL("image/png")'); (root/name).write_bytes(base64.b64decode(data.split(',')[1]))
 state=page.evaluate('geometryStudio.getState()'); print('Initial',json.dumps(state));save_canvas('isometric-browser-initial.png');page.screenshot(path=str(root/'isometric-interface.png'))
 page.locator('#text').fill('Type');page.wait_for_function('geometryStudio.getState().params.text === "Type"');assert page.evaluate('geometryStudio.getState().occupied')>0;save_canvas('isometric-alternate.png')
 page.locator('#font').select_option('Arial');page.wait_for_function('geometryStudio.getState().params.font === "Arial"');
 page.locator('[data-view=depth]').click();page.wait_for_function('geometryStudio.getState().view === "depth"');save_canvas('isometric-depth.png')
 page.locator('#reset').click();page.wait_for_function('geometryStudio.getState().params.text === "Ba"');assert page.evaluate('geometryStudio.getState().view')=='material';
 page.locator('#theme').click();assert page.locator('body').evaluate('(el)=>el.classList.contains("light")');page.locator('#theme').click()
 page.locator('#showcase').click();assert page.locator('body').evaluate('(el)=>el.classList.contains("stage-only")');page.keyboard.press('Escape');assert not page.locator('body').evaluate('(el)=>el.classList.contains("stage-only")')
 with page.expect_download() as download: page.locator('#save').click()
 download.value.save_as(root/'isometric-export-test.png');assert Image.open(root/'isometric-export-test.png').size==(1800,1350)
 with page.expect_download() as download:page.locator('#settings').click()
 download.value.save_as(root/'isometric-export-test.json'); assert json.loads((root/'isometric-export-test.json').read_text())['text']=='Ba'
 print('PASS: text, font, depth mode, reset, theme, showcase, PNG, JSON; errors:',errors);assert not errors
 b.close()
