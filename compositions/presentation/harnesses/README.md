# Harness variants

Each variant will have a canonical package with its own design tokens, component styling, layout and relevant integration instructions. Shared, style-independent behavior belongs in runtime/, not a copy per variant. Use one canonical editable token source and generate derived representations.

Editorial Tension v1.0.1 is currently a local package; its styling and builder have not been imported here. Its shared canvas-focus Space adapter has been extracted first. Do not infer a second variant exists or fabricate tokens. The actual integration is a separate implementation step.
