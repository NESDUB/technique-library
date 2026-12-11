# Presentation compositions

Interchangeable presentations mount compatible specimens without reimplementing their rendering. Use the [explicit selection registry](shared/selection/README.md) with loaded adapters or mount directly. [Harness variants](harnesses/README.md) include Editorial Tension and the illustrative Compact Mono skin, each supporting studio and overlay. [Full bleed](layouts/full-bleed/README.md) needs no harness; the [grid specimen board](specimen-boards/grid/README.md) composes independent mounts with mixed variants. Local presentation adapters are first-class and need not be registered as library resources.

Use the shared [specimen host](../../runtime/lifecycle/specimen-host/README.md) and [interaction behavior](../../runtime/interaction/canvas-space/README.md) where applicable. The renderer remains independent. The registry selects already-loaded adapters; it does not perform network fetching or HTML assembly. See the [demonstration](../../tools/examples/presentation-variants/index.html).

Phase 8 assembles selected canonical and local browser resources into standalone HTML. See the [assembly contract](../../schemas/assembly.md); the direct integration API remains available.
