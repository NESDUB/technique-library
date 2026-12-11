# Harness variants

Each variant owns its styling source and relevant integration instructions. Shared style-independent behavior belongs in runtime/, not a copy per variant. Reuse an existing component anatomy when appropriate; structurally distinct adapters are also valid.

- [Editorial Tension](editorial-tension/README.md): canonical Gaussian-derived reference style and studio template.
- [Compact Mono](compact-mono/README.md): illustrative derived skin with its own token overrides, not a second control implementation.

Both support studio and overlay. Select them through the [explicit presentation registry](../shared/selection/README.md). Bare full-bleed needs no harness. A project-local adapter can be passed to the registry without becoming a canonical library variant.
