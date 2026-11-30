---
"@osdk/client": minor
"@osdk/react-devtools": patch
---

`applyAction` returns the value produced by a function-backed action as `{ returnValue }` (merged with edits when `$returnEdits` is set), and `ObservableClient.applyAction` types the `returnValue` of a single action. If the return value can't be read as the declared return type, `applyAction` throws an `ActionReturnValueError` carrying the raw value and any edits (the action was still applied), and `ObservableClient` still updates its cache with those edits.
