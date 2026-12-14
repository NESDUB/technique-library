"""Build a self-contained, offline consumer of the Technique Library."""
import argparse
import base64
import copy
import io
import hashlib
import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from library import generate, read_json, safe_file, dependency_order
from assemble import assemble


def script_json(value):
    return json.dumps(value, ensure_ascii=True, separators=(",", ":")).replace("<", "\\u003c")


def package(project, folder):
    """Bundle descriptor and its explicit project-local entrypoints."""
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as archive:
        def add(name, data):
            info = zipfile.ZipInfo(name)
            info.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(info, data)
        add("showcase.json", json.dumps(project, ensure_ascii=False, indent=2) + "\n")
        for path in sorted({r["path"] for r in project.get("local", [])}):
            add(path, safe_file(folder, path).read_bytes())
    return base64.b64encode(buffer.getvalue()).decode("ascii")


def build(root=ROOT, ui=None):
    root = Path(root).resolve()
    ui = Path(ui or root / "gallery")
    resources = generate(root)["resources"]
    records = {r["id"]: r for r in resources}
    catalog = []
    for r in resources:
        item = dict(r)
        item["definition"] = safe_file(root, r["path"]).read_text(encoding="utf-8")
        item["closure"] = dependency_order(records, [r["id"]])[:-1]
        item["usedBy"] = [x["id"] for x in resources if r["id"] in x["dependencies"]]
        item["sources"] = [{"path": e["path"], "text": safe_file(root, e["path"]).read_text(encoding="utf-8")}
                           for e in r["entrypoints"]]
        catalog.append(item)
    adapters = [r for r in resources if r.get("browser", {}).get("role") == "adapter"]
    cases = {}
    for case in resources:
        if case["kind"] != "case-study":
            continue
        folder = (root / case["path"]).parent
        standalone = [e for e in case["entrypoints"] if e["runtime"] == "Standalone HTML"]
        if standalone:
            variants = []
            for entry in standalone:
                path = safe_file(root, entry["path"])
                raw = path.read_bytes()
                html = raw.decode("utf-8")
                if "</body>" not in html.lower():
                    raise ValueError("Incomplete standalone HTML: " + entry["path"])
                project = {"title": path.stem.replace("-", " ").title(),
                           "standalone": True, "source": entry["path"]}
                buffer = io.BytesIO()
                with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as archive:
                    archive.writestr(path.name, raw)
                    archive.writestr("README.md", "Open " + path.name +
                                     " directly. Original controls: H. Full case sources and evidence: " +
                                     case["path"] + "\n")
                variants.append({"label": project["title"] + " / original",
                                 "html": html, "project": project,
                                 "package": base64.b64encode(buffer.getvalue()).decode("ascii"),
                                 "report": {"resources": [case["id"]], "bytes": len(raw),
                                            "sha256": hashlib.sha256(raw).hexdigest()}})
            cases[case["id"]] = {"case": case["id"], "variants": variants}
            continue
        descriptor = folder / "showcase.json"
        if not descriptor.is_file():
            continue
        project = read_json(descriptor)
        key = project.get("specimen")
        if key not in records or records[key].get("browser", {}).get("role") != "specimen":
            continue
        if key in cases:
            raise ValueError("Multiple gallery case descriptors for " + key)
        variants = []
        def add(label, spec, original=False):
            # The assembler resolves and validates every variant. Temporary
            # descriptors sit beside the case to preserve local path scope.
            import tempfile
            if original:
                html, report = assemble(descriptor, root)
            else:
                with tempfile.NamedTemporaryFile(mode="w", suffix=".json", dir=folder,
                                                 encoding="utf-8") as tmp:
                    json.dump(spec, tmp); tmp.flush()
                    html, report = assemble(Path(tmp.name), root)
            variants.append({"label": label, "html": html, "project": spec,
                             "package": package(spec, folder), "report": report})
        add("Original case presentation", project, True)
        for adapter in adapters:
            for mode in adapter["browser"].get("modes", []) or [None]:
                current = project["presentation"]
                if current["resource"] == adapter["id"] and current.get("mode") == mode:
                    continue
                spec = {"title": project["title"], "specimen": key,
                        "presentation": {"resource": adapter["id"],
                                         "options": copy.deepcopy(current.get("options", {}))}}
                if mode is not None:
                    spec["presentation"]["mode"] = mode
                add(adapter["name"] + (" / " + mode if mode else ""), spec)
        cases[key] = {"case": case["id"], "variants": variants}
    payload = {"resources": catalog, "cases": cases}
    template = (ui / "index.html").read_text(encoding="utf-8")
    tokens = safe_file(root, "compositions/presentation/harnesses/editorial-tension/styles/tokens.css").read_text(encoding="utf-8")
    css = tokens + "\n" + (ui / "styles.css").read_text(encoding="utf-8")
    app = (ui / "app.js").read_text(encoding="utf-8")
    if "</style" in css.lower() or "</script" in app.lower():
        raise ValueError("Invalid gallery source closing tag")
    for token, value in (("/* GALLERY_CSS */", css), ("/* GALLERY_DATA */", script_json(payload)), ("/* GALLERY_APP */", app)):
        if template.count(token) != 1:
            raise ValueError("Missing or repeated gallery template slot: " + token)
        template = template.replace(token, value, 1)
    return template, {"resources": len(catalog), "specimens": len(cases),
                      "variants": sum(len(c["variants"]) for c in cases.values())}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "dist/gallery.html")
    args = parser.parse_args()
    output = args.output.resolve()
    if not output.is_relative_to((ROOT / "dist").resolve()) or output.suffix != ".html":
        raise ValueError("Gallery output must be an HTML file under dist/")
    html, report = build()
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding="utf-8")
    print(json.dumps(report))


if __name__ == "__main__":
    main()
