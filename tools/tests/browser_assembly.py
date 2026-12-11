"""Optional offline Chromium smoke test (requires Playwright and Chromium)."""
import copy
import json
import os
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from assemble import ROOT, assemble
from playwright.sync_api import sync_playwright

EXAMPLE = ROOT / 'tools/examples/editorial-runtime-demo'


def main():
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
        root = Path(tmp)
        (root / 'definition.js').write_bytes((EXAMPLE / 'definition.js').read_bytes())
        spec = json.loads((EXAMPLE / 'project.json').read_text())
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
        ctx = browser.new_context(offline=True, viewport={'width':1440,'height':1000})
        page = ctx.new_page()
        errors, external = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request', lambda r: external.append(r.url) if r.url.startswith(('http:','https:')) else None)

        def load(value):
            nonlocal page
            page.close()
            page = ctx.new_page()
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('request', lambda r: external.append(r.url) if r.url.startswith(('http:','https:')) else None)
            path = root / 'project.json'
            path.write_text(json.dumps(value))
            html, report = assemble(path)
            # set_content avoids environment-specific file:// restrictions.
            page.set_content(html)
            assert not errors, errors
            return report

        load(spec)
        assert page.locator('.et-harness canvas').count() == 1
        overlay = copy.deepcopy(spec)
        overlay['presentation']['mode'] = 'overlay'
        load(overlay)
        assert page.locator('.et-overlay canvas').count() == 1
        bare = copy.deepcopy(spec)
        bare['presentation'] = {'resource':'composition.presentation.layout.full-bleed','options':{'playbackControl':True}}
        load(bare)
        assert page.locator('.specimen-bare canvas').count() == 1
        assert page.locator('.et-harness').count() == 0
        board = json.loads((EXAMPLE / 'board.json').read_text())
        load(board)
        cells = page.locator('.specimen-board-cell')
        assert cells.count() == 2
        first, second = cells.nth(0), cells.nth(1)
        assert first.get_by_label('Amplitude',exact=True).input_value() == '64'
        assert second.get_by_label('Amplitude',exact=True).input_value() == '92'
        before = second.locator('canvas').evaluate('(c)=>c.toDataURL()')
        first.get_by_label('Amplitude',exact=True).fill('80')
        assert first.get_by_label('Amplitude',exact=True).input_value() == '80'
        assert second.get_by_label('Amplitude',exact=True).input_value() == '92'
        assert second.locator('canvas').evaluate('(c)=>c.toDataURL()') == before
        first.get_by_role('button',name='Play',exact=True).click()
        page.wait_for_timeout(120)
        assert float(first.get_by_label('Time',exact=True).input_value()) > 0
        assert float(second.get_by_label('Time',exact=True).input_value()) == 0
        first.get_by_role('button',name='Pause',exact=True).click()
        first.get_by_role('button',name='Reset',exact=True).click()
        assert first.get_by_label('Amplitude',exact=True).input_value() == '64'
        with page.expect_download() as result:
            first.get_by_role('button',name='Export PNG',exact=True).click()
        assert result.value.suggested_filename.endswith('.png')
        assert not errors and not external, (errors,external)
        if os.environ.get('ASSEMBLY_SCREENSHOT'):
            page.screenshot(path=os.environ['ASSEMBLY_SCREENSHOT'],full_page=True)
        print('PASS: offline studio, overlay, full bleed, mixed board, independent parameters/time, reset, PNG export; zero external requests or JS errors')
        browser.close()


if __name__ == '__main__':
    main()
