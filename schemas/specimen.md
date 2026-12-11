# Specimen integration contract (provisional v1)

The executable reference is [mountSpecimen](../runtime/lifecycle/specimen-host/README.md). Parameter definitions are the sole source of defaults and ranges; [parameter store](../runtime/parameters/parameter-store/README.md) validates updates and exposes subscriptions. A specimen declares optional timeline/export capabilities and returns a fresh engine per mount. No dependency on a particular harness or DOM ID convention. Presentation receives the mounted host and updates the store through its explicit methods; the specimen owns rendered output, stateful algorithms, and export implementation.

```js
const definition = {
  parameters: [{id:"amplitude",type:"number",default:64,min:0,max:110,step:1,unit:" px",group:"Motion"}],
  timeline: {duration:3,seekable:true,loop:true},
  create({stage,signal,onDispose}) {
    // Create a renderer local to this stage; register cleanup as necessary.
    return { render({parameters,time,delta,viewport,reason}) { /* draw */ } };
  }
};
const instance = mountSpecimen(container, definition, {clockFactory:createTimeline});
instance.parameters.set({amplitude:80});
instance.timeline.play();
instance.dispose();
```

For a static specimen omit timeline; for a project-local renderer use the same shape without a manifest or bypass the host completely. No forced generalization. This contract supports phases 4–8. Choose an already-loaded presentation adapter using the [explicit selection registry](../compositions/presentation/shared/selection/README.md), or mount directly. A board composes independently mounted instances; a project-local adapter need not be registered. The [standalone assembler](assembly.md) resolves explicitly declared classic browser sources and constructs the mount; it does not require specimen registration or provide general-purpose module bundling.

## Rendering baseline

Follow the [HD rendering baseline](rendering-quality.md) for new or revised visual specimens. The shared raster-resolution resource provides policy, output parameter and preview/PNG evaluation; the specimen supplies its mechanism, frame snapshot, sampling and scheduling. Preserve accepted legacy behavior and document renderer-specific adaptations. No changes to the host lifecycle or capability contract.
