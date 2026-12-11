# Optional execution runtime

Style-independent services with explicit inputs and instance-scoped state. Each service is independently consumable. A consumer must not import a monolithic runtime merely to use one function.

| Service | Purpose |
| --- | --- |
| [Observable state](state/observable-state/README.md) | Independent shallow immutable snapshots and notifications |
| [Parameter store](parameters/parameter-store/README.md) | Canonical definitions, defaults, validation and reset |
| [Timeline](time/timeline/README.md) | Optional independent clock and scheduler |
| [Specimen host](lifecycle/specimen-host/README.md) | Mount, resize, render and cleanup |
| [Canvas Space](interaction/canvas-space/README.md) | Focus-scoped playback control |

Algorithms belong to primitives; stylistic settings belong to swatches or presentation variants. No renderer is required to use a runtime service. Static hosts do not require a timeline. Additional services should be introduced only when actual consumers justify them.
