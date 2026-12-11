# Procedural-field assembly example

The same project-local specimen definition is consumed by the direct browser demonstrations and the phase 8 builder. It is not a registered library primitive.

From repository root:

```sh
python3 tools/assemble.py --spec tools/examples/editorial-runtime-demo/project.json --output dist/editorial.html --report
python3 tools/assemble.py --spec tools/examples/editorial-runtime-demo/board.json --output dist/board.html --report
```

Open the generated file in a modern browser supporting the existing presentation CSS. The board demonstrates independent instances of Editorial Tension and Compact Mono, sharing one definition and one copy of common source. Modify the JSON selection/options rather than copying or editing generated HTML. See [assembly contract](../../../schemas/assembly.md).
