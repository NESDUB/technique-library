"""Dependency planning regressions. Run python3 -m unittest discover -s tools/tests."""
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from library import generate, resolve, serialize, check


class LibraryTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name) / "library"
        self.project = Path(self.tmp.name) / "project"
        self.root.mkdir()
        self.project.mkdir()
        self.add("a")
        self.add("b", ["primitive.test.a"])

    def tearDown(self):
        self.tmp.cleanup()

    def add(self, name, dependencies=()):
        folder = self.root / "primitives" / name
        folder.mkdir(parents=True, exist_ok=True)
        file = folder / "README.md"
        file.write_text(name)
        record = dict(id="primitive.test." + name, name=name, kind="primitive",
                      domain="test", tags=[], path=file.relative_to(self.root).as_posix(),
                      entrypoints=[], applicability="test", origin={"type": "test", "cases": []},
                      dependencies=list(dependencies), status="documented", evidence="fixture")
        (folder / "manifest.json").write_text(serialize(record))
        return record

    def write_project(self, requires, local):
        file = self.project / "project.json"
        (self.project / "renderer.js").write_text("/* local */")
        file.write_text(serialize({"requires": requires, "local": local}))
        return file

    def test_generated_inventory_and_check(self):
        expected = generate(self.root)
        self.assertEqual([r["id"] for r in expected["resources"]],
                         ["primitive.test.a", "primitive.test.b"])
        registry = self.root / "registry"
        registry.mkdir()
        catalog = registry / "catalog.json"
        catalog.write_text(serialize(expected))
        self.assertEqual(check(self.root), 2)
        catalog.write_text("{}")
        with self.assertRaisesRegex(ValueError, "stale"):
            check(self.root)

    def test_dependency_first_and_deduplicated(self):
        plan = resolve(self.root, ["primitive.test.b", "primitive.test.a", "primitive.test.b"])
        self.assertEqual([r["id"] for r in plan["resources"]],
                         ["primitive.test.a", "primitive.test.b"])
        self.assertTrue(all(len(r["files"][0]["sha256"]) == 64 for r in plan["resources"]))

    def test_local_mixed_and_no_registration(self):
        project = self.write_project(["local.renderer"], [
            dict(id="local.renderer", path="renderer.js", dependencies=["primitive.test.b"])])
        plan = resolve(self.root, project_file=project)
        self.assertEqual([r["scope"] for r in plan["resources"]], ["library", "library", "project"])
        self.assertEqual(len(generate(self.root)["resources"]), 2)

    def test_local_only(self):
        project = self.write_project(["local.renderer"], [
            dict(id="local.renderer", path="renderer.js")])
        plan = resolve(self.root, project_file=project)
        self.assertEqual([r["id"] for r in plan["resources"]], ["local.renderer"])

    def test_empty_plan(self):
        self.assertEqual(resolve(self.root)["resources"], [])

    def test_unknown_dependency(self):
        self.add("b", ["primitive.test.missing"])
        with self.assertRaisesRegex(ValueError, "Unknown resource"):
            generate(self.root)

    def test_cycle(self):
        self.add("a", ["primitive.test.b"])
        with self.assertRaisesRegex(ValueError, "Dependency cycle"):
            generate(self.root)

    def test_canonical_cannot_depend_on_local(self):
        self.add("a", ["local.renderer"])
        with self.assertRaisesRegex(ValueError, "Unknown resource"):
            generate(self.root)

    def test_local_cannot_override_canonical(self):
        project = self.write_project(["primitive.test.a"], [
            dict(id="primitive.test.a", path="renderer.js")])
        with self.assertRaisesRegex(ValueError, "local ID"):
            resolve(self.root, project_file=project)

    def test_path_escape(self):
        project = self.write_project(["local.renderer"], [
            dict(id="local.renderer", path="../library/primitives/a/README.md")])
        with self.assertRaisesRegex(ValueError, "Unsafe path"):
            resolve(self.root, project_file=project)

    def test_local_cycle(self):
        project = self.write_project(["local.renderer"], [
            dict(id="local.renderer", path="renderer.js", dependencies=["local.renderer"])])
        with self.assertRaisesRegex(ValueError, "Dependency cycle"):
            resolve(self.root, project_file=project)


if __name__ == "__main__":
    unittest.main()
