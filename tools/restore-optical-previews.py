"""Reconstruct the two byte-preserved GIF previews from verified binary parts."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def restore(root=ROOT):
    for manifest in sorted((root / "case-studies").glob("*/admission.json")):
        release = manifest.parent / "experiments" / "release"
        for record in json.loads(manifest.read_text(encoding="utf-8"))["files"]:
            split = record.get("split")
            if not split:
                continue
            data = bytearray()
            for part in split["parts"]:
                raw = (release / part["path"]).read_bytes()
                if len(raw) != part["bytes"] or hashlib.sha256(raw).hexdigest() != part["sha256"]:
                    raise ValueError("Invalid preview part: " + part["path"])
                data.extend(raw)
            if len(data) != record["bytes"] or hashlib.sha256(data).hexdigest() != split["sha256"]:
                raise ValueError("Invalid reconstructed preview: " + record["path"])
            output = release / record["path"]
            if output.exists():
                if output.read_bytes() != data:
                    raise FileExistsError(output)
            else:
                with output.open("xb") as stream:
                    stream.write(data)
            print(output.relative_to(root))

if __name__ == "__main__":
    restore()
