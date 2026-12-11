"""Phase 8 regression tests."""
import hashlib
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from assemble import ROOT, assemble

EXAMPLE = ROOT / 'tools/examples/editorial-runtime-demo'
EDITORIAL = 'composition.presentation.harness.editorial-tension'
COMPACT = 'composition.presentation.harness.compact-mono'
BARE = 'composition.presentation.layout.full-bleed'
CLOCK = 'runtime.time.timeline'


class AssemblyTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        (self.root / 'definition.js').write_bytes((EXAMPLE / 'definition.js').read_bytes())
        self.project = json.loads((EXAMPLE / 'project.json').read_text())

    def tearDown(self):
        self.tmp.cleanup()

    def build(self, spec=None):
        p = self.root / 'project.json'
        p.write_text(json.dumps(self.project if spec is None else spec), encoding='utf-8')
        return assemble(p)

    def test_deterministic_studio(self):
        html, report = self.build()
        self.assertEqual((html, report), self.build())
        self.assertEqual(report['sha256'], hashlib.sha256(html.encode()).hexdigest())
        self.assertEqual(report['bytes'], len(html.encode()))
        self.assertIn(EDITORIAL, report['resources'])
        self.assertNotIn(COMPACT, report['resources'])

    def test_overlay(self):
        self.project['presentation']['mode'] = 'overlay'
        self.assertIn('"mode":"overlay"', self.build()[0])

    def test_board_deduplicates(self):
        spec = json.loads((EXAMPLE / 'board.json').read_text())
        html, report = self.build(spec)
        self.assertIn(COMPACT, report['resources'])
        self.assertEqual(html.count('const definition ='), 1)
        self.assertEqual(len(report['resources']), len(set(report['resources'])))
        paths = [(r['scope'], r['path']) for r in report['included']]
        self.assertEqual(len(paths), len(set(paths)))

    def test_bare_no_harness(self):
        self.project['presentation'] = {'resource': BARE}
        _, report = self.build()
        self.assertNotIn(EDITORIAL, report['resources'])
        self.assertNotIn(COMPACT, report['resources'])

    def test_static_no_clock(self):
        (self.root / 'definition.js').write_text('const definition={create(){return {render(){}}}};')
        self.project['local'][0]['dependencies'] = []
        html, report = self.build()
        self.assertNotIn(CLOCK, report['resources'])
        self.assertNotIn('clockFactory:createTimeline', html)

    def test_standalone_local_only(self):
        (self.root / 'body.html').write_text('<canvas id="art"></canvas>')
        (self.root / 'custom.js').write_text('document.querySelector("canvas").width=400;')
        html, report = self.build({'body': 'body.html', 'local': [{'id': 'local.custom', 'path': 'custom.js', 'runtime': 'Browser JavaScript'}], 'requires': ['local.custom']})
        self.assertEqual(report['resources'], ['local.custom'])
        self.assertIn('id="art"', html)

    def test_local_adapter(self):
        (self.root / 'adapter.js').write_text('function customMount(container,definition,options){return mountFullBleed(container,definition,options)}')
        self.project['local'].append({'id':'local.adapter','path':'adapter.js','runtime':'Browser JavaScript','dependencies':[BARE],'browser':{'role':'adapter','symbol':'customMount','id':'custom','type':'full-bleed'}})
        self.project['presentation'] = {'resource':'local.adapter'}
        html, report = self.build()
        self.assertIn('mount:customMount', html)
        self.assertIn('local.adapter', report['resources'])
        self.assertNotIn(EDITORIAL, report['resources'])

    def test_invalid_mode(self):
        self.project['presentation']['mode'] = 'bogus'
        with self.assertRaisesRegex(ValueError, 'Unsupported mode'):
            self.build()

    def test_role_mismatch(self):
        self.project['local'][0]['browser']['role'] = 'board'
        with self.assertRaisesRegex(ValueError, 'not a browser specimen'):
            self.build()

    def test_missing_dependency(self):
        self.project['local'][0]['dependencies'].append('missing.resource')
        with self.assertRaisesRegex(ValueError, 'Unknown resource'):
            self.build()

    def test_path_escape(self):
        self.project['local'][0]['path'] = '../definition.js'
        with self.assertRaisesRegex(ValueError, 'Unsafe path'):
            self.build()

    def test_unsafe_closing_tag(self):
        (self.root / 'definition.js').write_text('const definition="</script>";')
        with self.assertRaisesRegex(ValueError, 'Unsafe closing tag'):
            self.build()

    def test_data_escaped(self):
        self.project['title'] = '</title><script>bad()</script>'
        self.project['presentation']['options']['title'] = '</script><script>bad()</script>'
        html, _ = self.build()
        self.assertNotIn('<script>bad()', html)
        self.assertIn('\\u003c/script>', html)


if __name__ == '__main__':
    unittest.main()
