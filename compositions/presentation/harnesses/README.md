# Harness variants

Each variant owns its design tokens, component styling, layout and integration instructions. Shared style-independent behavior belongs in runtime/, not a copy per variant. Use one editable token source and generate derived representations only when needed.

Available: [Editorial Tension](editorial-tension/README.md) — first integrated variant using the shared specimen host and optional timeline. General variant resolution and a second variant are deliberately deferred to phase 7. Full-bleed use does not require a harness.
