---
"@osdk/client": minor
"@osdk/react-devtools": patch
---

`applyAction` returns the value produced by a function-backed action as `{ returnValue }` (merged with edits when `$returnEdits` is set), and `ObservableClient.applyAction` types the `returnValue` of a single action. If the return value can't be read as the declared return type, `applyAction` throws the same error as a query result would, even though the action was applied; `ObservableClient` updates its cache with the action's edits before reading the return value.
