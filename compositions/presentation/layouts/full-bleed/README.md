# Full bleed

`mountFullBleed(container, definition, options)` mounts the same specimen host with no Editorial Tension CSS, typography, header, footer or parameter grid. Height defaults to 100dvh; fit defaults to cover (contain/fill also supported). Set height for embedded layouts, and optional artBackground. A clock factory is needed only for animated definitions.

By default there is no visible chrome. Animated specimens receive the shared canvas-focused Space binding through a hidden canonical playback action; set playbackControl:true for a visible Play/Pause button. Static specimens get neither. Parameters and export remain available through the returned host; project-owned overlay controls can be supplied by the project. Call dispose to remove listeners, clock and stage.

This is an optional bare presentation, not a requirement for projects that already run entirely independently.
