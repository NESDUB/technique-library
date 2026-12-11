"""Optional stdlib check for the internal catalog; not a Lattice gate."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KINDS = {"methodology", "technique", "primitive", "swatch", "composition", "case-study"}
STATUSES = {"documented", "implementation-present", "experimental", "tested"}
REQUIRED = {"id", "name", "kind", "domain", "tags", "path", "entrypoints",
            "applicability", "origin", "dependencies", "status", "evidence"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_path(value):
    require(isinstance(value, str) and value, "Invalid path")
    path = Path(value)
    require(not path.is_absolute() and ".." not in path.parts, f"Unsafe path: {value}")
    resolved = (ROOT / path).resolve()
    require(resolved.is_relative_to(ROOT) and resolved.is_file(), f"Missing or unsafe file: {value}")


def main():
    catalog = json.loads((ROOT / "registry/catalog.json").read_text())
    require(catalog["schema_version"] == 1, "Unsupported catalog version")
    records = catalog["resources"]
    by_id = {}
    paths = set()
    for record in records:
        require(REQUIRED <= record.keys(), "Missing required fields")
        key = record["id"]
        require(isinstance(key, str) and key and key not in by_id, f"Duplicate or invalid ID: {key}")
        require(record["kind"] in KINDS and record["status"] in STATUSES, f"Invalid kind or status: {key}")
        require(record["path"] not in paths, f"Duplicate canonical path: {record['path']}")
        check_path(record["path"])
        paths.add(record["path"])
        for entry in record["entrypoints"]:
            check_path(entry["path"])
            require(bool(entry["runtime"]), f"Missing runtime: {key}")
        by_id[key] = record
    visiting, visited = set(), set()

    def visit(key):
        require(key in by_id, f"Unknown dependency: {key}")
        require(key not in visiting, f"Dependency cycle: {key}")
        if key in visited:
            return
        visiting.add(key)
        for dep in by_id[key]["dependencies"]:
            visit(dep)
        visiting.remove(key)
        visited.add(key)

    for key, record in by_id.items():
        visit(key)
        for case in record["origin"]["cases"]:
            require(case in by_id and by_id[case]["kind"] == "case-study", f"Invalid case provenance: {case}")
    print(f"Catalog OK: {len(records)} resources")


if __name__ == "__main__":
    main()
