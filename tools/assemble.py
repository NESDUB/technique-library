"""Build one offline HTML artifact from trusted, explicitly declared browser sources."""
import argparse
import hashlib
import json
import re
from html import escape
from pathlib import Path

from library import ROOT, read_json, require, resolve, safe_file

SELECTION = "composition.presentation.selection"
TIMELINE = "runtime.time.timeline"
RUNTIMES = {"Browser JavaScript": (".js", "script"),
            "Browser CSS": (".css", "style"),
            "Browser CSS (scope support required)": (".css", "style")}


def object_value(value, label):
    require(isinstance(value, dict), f"Expected object: {label}")
    return value


def resource_id(value):
    require(isinstance(value, str) and bool(value), "Expected resource ID")
    return value


def js(value):
    return json.dumps(value, ensure_ascii=True, allow_nan=False, separators=(",", ":")).replace("<", "\\u003c")


def symbol(value):
    require(isinstance(value, str) and re.fullmatch(r"[A-Za-z_$][A-Za-z0-9_$]*", value)
            and value not in {"null", "true", "false", "undefined", "this", "eval", "arguments",
                              "class", "function", "return", "const", "let", "var", "import", "export",
                              "new", "delete", "await", "yield", "break", "case", "catch", "continue",
                              "debugger", "default", "do", "else", "extends", "finally", "for", "if",
                              "in", "instanceof", "super", "switch", "throw", "try", "typeof", "void",
                              "while", "with", "enum", "implements", "interface", "package", "private",
                              "protected", "public", "static"}, f"Invalid browser symbol: {value}")
    return value


def mount_spec(entry):
    entry = object_value(entry, "specimen mount")
    p = object_value(entry.get("presentation"), "presentation")
    resource_id(entry.get("specimen"))
    resource_id(p.get("resource"))
    options = object_value(p.get("options", {}), "presentation options")
    require(not {"mode", "clockFactory"} & options.keys(), "Reserved presentation option")
    return entry


def requests(project):
    presentation = project.get("presentation")
    if presentation is None:
        require("specimen" not in project and "items" not in project,
                "Standalone markup does not accept mounted specimens")
        return [], [], None
    p = object_value(presentation, "presentation")
    key = resource_id(p.get("resource"))
    require("body" not in project, "body is reserved for standalone markup")
    if "items" in project:
        items = project["items"]
        require(isinstance(items, list) and items and "specimen" not in project,
                "Board requires nonempty items, not a top-level specimen")
        require("mode" not in p, "Board has no harness mode")
        object_value(p.get("options", {}), "board options")
        entries = [mount_spec(e) for e in items]
        board = key
    else:
        entries = [mount_spec(project)]
        board = None
    roots = [SELECTION]
    if board:
        roots.append(board)
    for entry in entries:
        roots.extend([entry["specimen"], entry["presentation"]["resource"]])
    return roots, entries, board


def bootstrap(plan, entries, board, project):
    if not entries:
        return ""
    records = {r["id"]: r for r in plan["resources"]}

    def metadata(key, role):
        record = records[key]
        b = object_value(record.get("browser"), f"{key} browser metadata")
        require(b.get("role") == role, f"{key} is not a browser {role}")
        symbol(b.get("symbol"))
        return b

    adapters = {}
    cells = []
    for entry in entries:
        p = entry["presentation"]
        key = p["resource"]
        b = metadata(key, "adapter")
        definition = metadata(entry["specimen"], "specimen")["symbol"]
        for field in ("id", "type"):
            require(isinstance(b.get(field), str) and re.fullmatch(r"[a-z][a-z0-9-]*", b[field]),
                    f"Invalid adapter {field}: {key}")
        modes = b.get("modes", [])
        require(isinstance(modes, list) and all(isinstance(m, str) and re.fullmatch(r"[a-z][a-z0-9-]*", m)
                for m in modes) and len(set(modes)) == len(modes), f"Invalid adapter modes: {key}")
        mode = p.get("mode", modes[0] if modes else None)
        require(mode in modes if modes else mode is None, f"Unsupported mode: {key}: {mode}")
        adapter = {"id": b["id"], "type": b["type"], "modes": modes}
        if key not in adapters:
            require(all(old["id"] != adapter["id"] for old, _ in adapters.values()),
                    f"Duplicate adapter ID: {adapter['id']}")
            adapters[key] = (adapter, b["symbol"])
        selection = {"type": b["type"], "variant": b["id"]}
        if mode is not None:
            selection["mode"] = mode
        options = js(p.get("options", {}))
        if TIMELINE in records:
            options = "{..." + options + ",clockFactory:createTimeline}"
        label = entry.get("label", "")
        require(isinstance(label, str), "Invalid specimen label")
        cells.append("{definition:" + definition + ",presentation:" + js(selection) +
                     ",options:" + options + ",label:" + js(label) + "}")
    registry = ",".join("{..." + js(value) + ",mount:" + name + "}"
                        for value, name in adapters.values())
    mount = metadata(board, "board")["symbol"] if board else "null"
    board_options = js(project["presentation"].get("options", {})) if board else "{}"
    # Resolve source symbols at script scope, before introducing bootstrap-local names.
    return ("((adapters,cells,mountBoard,boardOptions)=>{"
            "const root=document.getElementById('showcase-root');"
            "const registry=createPresentationRegistry(adapters);"
            "const cell=cells[0];const mounted=mountBoard?mountBoard(root,registry,cells,boardOptions):"
            "registry.mount(root,cell.definition,cell.presentation,cell.options);"
            "window.addEventListener('pagehide',event=>{if(!event.persisted)mounted.dispose();});"
            "})([" + registry + "],[" + ",".join(cells) + "]," + mount + "," + board_options + ");")


def asset_text(root, project_root, plan):
    blocks = {"style": [], "script": []}
    seen = {}
    included = []
    for record in plan["resources"]:
        owner = root if record["scope"] == "library" else project_root
        digests = {f["path"]: f["sha256"] for f in record["files"]}
        for entry in record["entrypoints"]:
            value = entry["path"]
            runtime = entry["runtime"]
            require(runtime in RUNTIMES, f"Unsupported browser entrypoint: {record['id']}: {runtime}")
            suffix, tag = RUNTIMES[runtime]
            path = safe_file(owner, value)
            require(path.suffix.lower() == suffix, f"Wrong entrypoint extension: {value}")
            raw = path.read_bytes()
            digest = hashlib.sha256(raw).hexdigest()
            require(digest == digests[value], f"Source changed during assembly: {value}")
            if path in seen:
                require(seen[path] == (digest, tag), f"Conflicting entrypoint: {value}")
                continue
            seen[path] = (digest, tag)
            text = raw.decode("utf-8")
            require(not re.search(r"</" + tag, text, re.I), f"Unsafe closing tag in source: {value}")
            blocks[tag].append("<" + tag + ">\n" + text + "\n</" + tag + ">")
            included.append({"scope": record["scope"], "path": value, "sha256": digest})
    return blocks, included


def assemble(project_file, root=ROOT):
    """Return (HTML, report). No source execution, network access or output writes."""
    root = Path(root).resolve()
    project_file = Path(project_file).resolve()
    project_root = project_file.parent
    project = object_value(read_json(project_file), "project")
    roots, entries, board = requests(project)
    plan = resolve(root, roots, project_file)
    boot = bootstrap(plan, entries, board, project)
    blocks, included = asset_text(root, project_root, plan)
    title = project.get("title", "Showcase")
    require(isinstance(title, str), "Invalid title")
    body = '<main id="showcase-root"></main>' if entries else ""
    if "body" in project:
        body_path = safe_file(project_root, project["body"])
        require(body_path.suffix.lower() == ".html", "body must be an HTML fragment file")
        raw = body_path.read_bytes()
        body = raw.decode("utf-8")
        require(not re.search(r"<\s*/?\s*(?:html|head|body|script|style|link|base)\b", body, re.I),
                "body must be a fragment; declare scripts/styles separately")
        included.append({"scope": "project", "path": project["body"], "sha256": hashlib.sha256(raw).hexdigest()})
    html = ("<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\">"
            "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
            "<title>" + escape(title) + "</title>\n<style>html,body{margin:0;min-height:100%;}#showcase-root{min-width:0;}</style>\n"
            + "\n".join(blocks["style"]) + "\n</head><body>\n" + body + "\n"
            + "\n".join(blocks["script"]) + ("\n<script>\n" + boot + "\n</script>" if boot else "")
            + "\n</body></html>\n")
    report = {"resources": [r["id"] for r in plan["resources"]], "included": included,
              "bytes": len(html.encode("utf-8")), "sha256": hashlib.sha256(html.encode("utf-8")).hexdigest()}
    return html, report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--spec", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--report", action="store_true")
    args = parser.parse_args()
    html, report = assemble(args.spec)
    output = args.output.resolve()
    require(output.suffix.lower() == ".html", "Output must be an HTML file")
    for entry in report["included"]:
        owner = ROOT if entry["scope"] == "library" else args.spec.resolve().parent
        require(output != safe_file(owner, entry["path"]), "Refusing to overwrite source")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(html.encode("utf-8"))
    print(json.dumps(report, indent=2) if args.report else f"{output}: {report['bytes']} bytes")


if __name__ == "__main__":
    main()
