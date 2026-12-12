"""Canonical manifest discovery and dependency planning; Python 3.9+, stdlib only."""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KINDS = {
    "methodology": "methodologies", "technique": "techniques",
    "primitive": "primitives", "swatch": "swatches",
    "composition": "compositions", "case-study": "case-studies",
    "specimen": "specimens", "runtime": "runtime",
}
STATUSES = {"documented", "implementation-present", "experimental", "tested"}
REQUIRED = {"id", "name", "kind", "domain", "tags", "path", "entrypoints",
            "applicability", "origin", "dependencies", "status", "evidence"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def serialize(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + "\n"


def safe_file(root, value):
    require(isinstance(value, str) and value, "Expected relative file path")
    path = Path(value)
    require(not path.is_absolute() and ".." not in path.parts, f"Unsafe path: {value}")
    resolved = (root / path).resolve()
    require(resolved.is_relative_to(root.resolve()) and resolved.is_file(),
            f"Missing or unsafe file: {value}")
    return resolved


def strings(value):
    return isinstance(value, list) and all(isinstance(x, str) and x for x in value)


def manifests(root):
    for directory in sorted(set(KINDS.values())):
        parent = root / directory
        if not parent.exists():
            continue
        # A package owns its subtree; examples are not independently registered.
        for path in sorted(parent.rglob("manifest.json")):
            if any((ancestor / "manifest.json").is_file()
                   for ancestor in path.parents if ancestor != path.parent
                   and ancestor.is_relative_to(parent)):
                continue
            yield path


def dependency_order(records, requested):
    visiting, visited, order = set(), set(), []

    def visit(key):
        require(key in records, f"Unknown resource: {key}")
        require(key not in visiting, f"Dependency cycle at: {key}")
        if key in visited:
            return
        visiting.add(key)
        for dependency in records[key]["dependencies"]:
            visit(dependency)
        visiting.remove(key)
        visited.add(key)
        order.append(key)

    for key in requested:
        visit(key)
    return order


def generate(root=ROOT):
    records, paths = {}, set()
    for file in manifests(root):
        record = read_json(safe_file(root, file.relative_to(root).as_posix()))
        require(isinstance(record, dict) and REQUIRED <= record.keys(),
                f"Incomplete manifest: {file}")
        key, kind = record["id"], record["kind"]
        require(isinstance(key, str) and key and not key.startswith("local.")
                and key not in records, f"Duplicate or invalid canonical ID: {key}")
        require(kind in KINDS and record["status"] in STATUSES, f"Invalid kind/status: {key}")
        require(file.relative_to(root).parts[0] == KINDS[kind], f"Wrong knowledge class: {key}")
        require(strings(record["tags"]) and strings(record["dependencies"]), f"Invalid lists: {key}")
        require(isinstance(record["entrypoints"], list), f"Invalid entrypoints: {key}")
        require(isinstance(record["origin"], dict) and strings(record["origin"]["cases"]),
                f"Invalid provenance: {key}")
        for field in ("name", "domain", "applicability", "evidence"):
            require(isinstance(record[field], str) and record[field], f"Invalid {field}: {key}")
        require(record["path"] not in paths, f"Duplicate canonical definition: {record['path']}")
        for value in [record["path"]] + [entry["path"] for entry in record["entrypoints"]]:
            require(safe_file(root, value).is_relative_to(file.parent.resolve()),
                    f"File outside owning package: {value}")
        for entry in record["entrypoints"]:
            require(isinstance(entry["runtime"], str) and entry["runtime"], f"Missing runtime: {key}")
        paths.add(record["path"])
        records[key] = record
    dependency_order(records, sorted(records))
    for key, record in records.items():
        for case in record["origin"]["cases"]:
            require(case in records and records[case]["kind"] == "case-study",
                    f"Invalid case provenance: {key}: {case}")
    return {"schema_version": 1, "status": "provisional-internal",
            "generated_from": "resource manifests",
            "resources": [records[key] for key in sorted(records)]}


def resolve(root=ROOT, requested=(), project_file=None):
    canonical = {r["id"]: r for r in generate(root)["resources"]}
    records = dict(canonical)
    project_root = None
    requested = list(requested)
    if project_file is not None:
        project_file = project_file.resolve()
        project_root = project_file.parent
        project = read_json(project_file)
        require(strings(project.get("requires", [])), "Invalid project requires")
        requested.extend(project.get("requires", []))
        local = project.get("local", [])
        require(isinstance(local, list), "Invalid project local resources")
        for resource in local:
            key = resource["id"]
            require(isinstance(key, str) and key.startswith("local.") and len(key) > 6
                    and key not in records, f"Invalid or duplicate local ID: {key}")
            deps = resource.get("dependencies", [])
            require(strings(deps), f"Invalid dependencies: {key}")
            safe_file(project_root, resource["path"])
            records[key] = {"id": key, "kind": "local", "path": resource["path"],
                            "entrypoints": [{"path": resource["path"],
                                             "runtime": resource.get("runtime", "unspecified")}],
                            "dependencies": deps}
            if "browser" in resource:
                records[key]["browser"] = resource["browser"]
    # Reject invalid local graphs even if a broken node isn't selected.
    dependency_order(records, sorted(records))
    plan = []
    for key in dependency_order(records, requested):
        record = records[key]
        scope = "library" if key in canonical else "project"
        owner = root if scope == "library" else project_root
        files = sorted({record["path"]} | {e["path"] for e in record["entrypoints"]})
        plan.append({"id": key, "scope": scope, "kind": record["kind"],
                     "path": record["path"], "entrypoints": record["entrypoints"],
                     "dependencies": record["dependencies"],
                     "files": [{"path": value, "sha256": hashlib.sha256(
                         safe_file(owner, value).read_bytes()).hexdigest()} for value in files]})
        if "browser" in record:
            plan[-1]["browser"] = record["browser"]
    return {"schema_version": 1, "resources": plan}


def check(root=ROOT):
    expected = serialize(generate(root))
    require((root / "registry/catalog.json").read_text(encoding="utf-8") == expected,
            "Catalog is stale; run python3 tools/library.py generate")
    return len(json.loads(expected)["resources"])



def search_resources(query="", *, kind=None, domain=None, root=ROOT):
    """Deterministic AND-term search; exact IDs and names rank first."""
    import re

    def normalize(value):
        return " ".join(re.findall(r"[^\W_]+", value.casefold()))

    terms = normalize(query).split()
    results = []
    for record in generate(root)["resources"]:
        if kind and record["kind"] != kind:
            continue
        if domain and record["domain"] != domain:
            continue
        headline = normalize(record["id"] + " " + record["name"])
        facets = normalize(" ".join([record["kind"], record["domain"], *record["tags"]]))
        description = normalize(record["applicability"])
        if not all(term in headline or term in facets or term in description for term in terms):
            continue
        exact = query.casefold() in (record["id"].casefold(), record["name"].casefold())
        score = sum(8 * (term in headline) + 4 * (term in facets) + (term in description)
                    for term in terms)
        summary = {key: record[key] for key in
                   ("id", "name", "kind", "domain", "applicability", "path", "status")}
        results.append((not exact, -score, record["id"], summary))
    return [item[3] for item in sorted(results, key=lambda item: item[:3])]


def inspect_resource(key, root=ROOT):
    """Return the owning record and dependency-first plan without execution."""
    records = {record["id"]: record for record in generate(root)["resources"]}
    require(key in records, f"Unknown resource: {key}")
    return {"resource": records[key], "plan": resolve(root, [key])}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    sub.add_parser("generate")
    sub.add_parser("check")
    search = sub.add_parser("search")
    search.add_argument("query", nargs="?", default="")
    search.add_argument("--kind", choices=sorted(KINDS))
    search.add_argument("--domain")
    inspect = sub.add_parser("inspect")
    inspect.add_argument("id")
    plan = sub.add_parser("resolve")
    plan.add_argument("ids", nargs="*")
    plan.add_argument("--project", type=Path)
    args = parser.parse_args()
    if args.action == "generate":
        catalog = generate()
        (ROOT / "registry/catalog.json").write_text(serialize(catalog), encoding="utf-8")
        print(f"Generated {len(catalog['resources'])} resources")
    elif args.action == "check":
        print(f"Catalog OK: {check()} resources")
    elif args.action == "search":
        print(serialize(search_resources(args.query, kind=args.kind, domain=args.domain)), end="")
    elif args.action == "inspect":
        print(serialize(inspect_resource(args.id)), end="")
    else:
        print(serialize(resolve(requested=args.ids, project_file=args.project)), end="")


if __name__ == "__main__":
    main()
