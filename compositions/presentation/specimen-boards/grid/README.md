# Grid specimen board

`mountSpecimenBoard(container,registry,entries,{columns:2,label:"Comparison"})`. Each entry supplies {definition,presentation,options,label?}; the registry mounts each cell. Identical definitions may be reused with different initial parameter values or different variants, or unrelated definitions can coexist. The board adds layout only. Each host owns its own state, resources and optional time. It does not synchronize timelines implicitly.

The board returns shell, children (mounted handles) and dispose. Disposal releases all children in reverse order. If any entry fails to mount, previously mounted cells are disposed and the board is removed. Grid collapses to one column on narrow viewports. The caller provides any selected variant assets and optional clock factories. No HTML bundler is required.
