# Presentation selection

Create a registry from an explicit array of adapters; no global singleton or implicit registration. An adapter declares `{id,type,modes,mount}`. The mount function receives `(container,definition,options)` and returns `{shell,host,dispose}`. The adapter must own cleanup; a failure must not leave a partial mount.

```js
const registry = createPresentationRegistry([
  {id:"editorial-tension",type:"harness",modes:["studio","overlay"],mount:mountEditorialHarness},
  {id:"compact-mono",type:"harness",modes:["studio","overlay"],mount:mountCompactMonoHarness},
  {id:"bare",type:"full-bleed",mount:mountFullBleed}
]);
const instance = registry.mount(container, definition,
  {type:"harness",variant:"editorial-tension",mode:"studio"},
  {clockFactory:createTimeline,initial:{amplitude:80}});
instance.dispose();
```

Selection is explicit. Omitted mode defaults to the first declared mode; a mode-less adapter rejects any supplied mode. Unknown type/variant and unsupported modes fail rather than falling back. Options contain mount-time configuration, not a second mode declaration. The registry is constructed from loaded functions, not from untrusted manifest text. Local adapters may be supplied without registration. Mount-time selection does not promise lossless live migration of an engine or its simulation state; remounting creates a new instance. Direct mounting remains valid.

The phase 8 [assembler](../../../../schemas/assembly.md) supplies the declared adapter functions and configuration; this registry still does not fetch, evaluate or bundle source.
