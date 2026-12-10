---
"@osdk/client": patch
"@osdk/react": patch
---

Expose original fetch errors in list, link, and object set payloads. A failed collection fetch emits `status: "error"` with `error?: Error` through the observer's `next` callback, keeps previously loaded rows visible, and leaves the subscription open. A retry retains the error while loading and clears it when a fetch succeeds. The `error` callback remains for terminal observation failures.

### Migration: handle fetch errors in collection payloads

Code that relied on `Observer.error` for a failed `observeList`, `observeObjectSet`, or `observeLinks` fetch should inspect the payload in `next` instead. The subscription can then receive later loading and loaded payloads without being recreated.

Before:

```ts
observableClient.observeList({ type: Employee }, {
  next: ({ resolvedList }) => render(resolvedList),
  error: (error) => console.error(error),
  complete: () => {},
});
```

After:

```ts
observableClient.observeList({ type: Employee }, {
  next: ({ status, error, resolvedList }) => {
    if (status === "error") {
      console.error(error);
      return;
    }
    if (status === "loaded") {
      render(resolvedList);
    }
  },
  error: (error) => console.error(error),
  complete: () => {},
});
```

The `error` field is optional. `useOsdkObjects`, `useObjectSet`, and `useLinks` now expose the fetch error through their `error` result instead of a generic fallback. During a retry, `error` and `isLoading` can both be set; the error clears after a successful fetch.
