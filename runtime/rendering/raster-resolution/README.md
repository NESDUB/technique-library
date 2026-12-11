# HD Raster Resolution and Rendering Pipeline

The default shared Canvas/PNG implementation for resolution-sensitive visual specimens. See the [HD rendering baseline](../../../schemas/rendering-quality.md) for applicability and adaptations.

`createRasterResolutionPolicy(W,H,options)` returns immutable preview and export descriptors, selector choices, defaultExport and export(value). Logical dimensions and scales/sample factors are positive integers. The reference defaults are preview scale 4 and 3 samples per axis, export scales 4/6/8 and 2 samples per axis, default export 8. Override appropriate factors for larger or dynamic subjects; this policy does not itself allocate sample buffers or enforce a device budget.

`createRasterExportParameter(policy)` creates the standard PNG resolution parameter, using the same policy as the renderer. No duplicated choices or defaults.

`createRasterRenderPipeline({canvas,policy,draw})` is instance-local. The callback `draw(target,frame,size)` receives a pre-sized canvas and a resolution descriptor (scale, samples, width, height, sampleWidth, sampleHeight). It must actually evaluate the mechanism and integrate coverage as appropriate. It may return a promise. `renderPreview(frame)` returns the callback result; callers own scheduling and stale-result handling. `exportPNG(frame,value)` creates a separate canvas, awaits the same callback, encodes PNG and releases that canvas even on failure. It never copies or resizes the preview. Callers supply immutable frame snapshots and own simulation state, rendering allocations and disposal. No timeline or harness dependency.

```js
const policy = createRasterResolutionPolicy(600,450);
const exportParameter = createRasterExportParameter(policy);
const hd = createRasterRenderPipeline({canvas,policy,
  draw(target,frame,size){
    // Evaluate geometry at size.scale and size.samples,
    // integrate material coverage into target.
    drawMechanism(target,frame,size);
  }
});
hd.renderPreview(frame);
const blob = await hd.exportPNG(frame,frame.exportResolution);
```

The worked implementation is [Striped Extruded Typography](../../../specimens/typography/striped-extruded-typography/README.md). This is the default for applicable new or revised specimens, not a forced dependency for unrelated operations or a universal memory budget.
