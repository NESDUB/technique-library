# Observable state

`createStateStore(initial, validate?)` creates an independent shallow immutable snapshot store with `get()`, `set(patch)`, `subscribe(fn)` (returns unsubscribe), and `dispose()`. A validator receives the entire proposed snapshot before it is committed; if it throws, no partial update is published. Identical snapshots do not notify. Listeners run synchronously. Use flat immutable values; nested objects are not recursively cloned or frozen. No DOM, animation or presentation dependencies. Each caller owns its store. Mutation/subscription after disposal throws.
